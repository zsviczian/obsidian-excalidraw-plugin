import { App, FuzzyMatch, prepareFuzzySearch, setIcon } from "obsidian";
import { LinkSuggestion } from "src/types/types";
import {
  AUDIO_TYPES,
  CODE_TYPES,
  ICON_NAME,
  IMAGE_TYPES,
  REG_LINKINDEX_INVALIDCHARS,
  VIDEO_TYPES,
} from "src/constants/constants";
import ExcalidrawPlugin from "src/core/main";

const isNonNull = <T>(value: T | null | undefined): value is T => value != null;

/**
 * Returns Obsidian link suggestions (files, aliases, unresolved) filtered for invalid characters.
 */
export const getLinkSuggestionsFiltered = (app: App): LinkSuggestion[] => {
  const suggestions = app.metadataCache.getLinkSuggestions?.();
  if (!suggestions) {
    return [];
  }
  // Consumers rank the fuzzy matches. Sorting here would also rank every nonmatch.
  return suggestions.filter(
    (item) => !item.path.match(REG_LINKINDEX_INVALIDCHARS),
  );
};

/** Keep the displayed filename and alias in the same coordinate system as fuzzy matches. */
export const getLinkSuggestionText = (item: LinkSuggestion, path = item.path): string => {
  return item.alias ? `${path}|${item.alias}` : path;
};

/**
 * Returns fuzzy matches sorted by fuzzy score, then recency, then name for stability.
 */
export const getSortedLinkMatches = (
  term: string,
  items: LinkSuggestion[],
): FuzzyMatch<LinkSuggestion>[] => {
  const search = prepareFuzzySearch(term);
  const matches = items
    .map((item) => {
      const target = getLinkSuggestionText(item);
      const matchFull = search(target);

      if (!item.alias) {
        return matchFull ? { item, match: matchFull } : null;
      }

      // Also search alias alone; if better, shift ranges to alias segment in the full string
      const matchAliasOnly = search(item.alias);
      let best = matchFull;

      if (matchAliasOnly && (!best || matchAliasOnly.score > best.score)) {
        const aliasOffset = target.length - item.alias.length;
        const shiftedMatches = matchAliasOnly.matches.map(
          ([from, to]): [number, number] => [
            from + aliasOffset,
            to + aliasOffset,
          ],
        );
        best = {
          ...matchAliasOnly,
          matches: shiftedMatches,
        };
      }

      return best ? { item, match: best } : null;
    })
    .filter(isNonNull);
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentTime = (item: LinkSuggestion) => {
    const modified = item.file?.stat.mtime ?? 0;
    return modified >= cutoff ? modified : 0;
  };

  return matches.sort((a, b) => {
    const score = b.match.score - a.match.score;
    if (score) return score;
    const recency = recentTime(b.item) - recentTime(a.item);
    if (recency) return recency;
    const aKey = `${a.item.path}${a.item.alias ?? ""}`.toLowerCase();
    const bKey = `${b.item.path}${b.item.alias ?? ""}`.toLowerCase();
    return aKey.localeCompare(bKey);
  });
};

/** Emit contiguous text runs, clipping fuzzy ranges to the displayed part of a path. */
export const renderTextWithHighlights = (
  titleEl: HTMLElement,
  text: string,
  matches: [number, number][],
  offset = 0,
) => {
  if (!matches?.length) {
    titleEl.setText(text.slice(offset));
    return;
  }
  let cursor = offset;
  for (const [from, to] of [...matches].sort((a, b) => a[0] - b[0])) {
    const start = Math.max(cursor, from);
    if (start >= text.length) break;
    if (to <= start) continue;
    if (start > cursor) titleEl.appendText(text.slice(cursor, start));
    titleEl.createSpan("suggestion-highlight").setText(text.slice(start, to));
    cursor = to;
  }
  if (cursor < text.length) titleEl.appendText(text.slice(cursor));
};

export const fuzzyMatchTextItems = <T>(
  term: string,
  items: T[],
  getText: (item: T) => string,
): FuzzyMatch<T>[] => {
  const search = prepareFuzzySearch(term ?? "");
  return items
    .map((item) => {
      const match = search(getText(item));
      return match ? { item, match } : null;
    })
    .filter(isNonNull);
};

export const fuzzyMatchParagraphsWithId = <
  T extends { id?: string; text: string },
>(
  term: string,
  items: T[],
): FuzzyMatch<T>[] => {
  const search = prepareFuzzySearch(term ?? "");
  const needle = term?.trim().replace(/^\^/, "").toLowerCase();
  return items
    .map((item) => {
      const display = `${item.id ? `^${item.id} ` : ""}${item.text}`;
      const match = search(display);
      if (!match) {
        return null;
      }
      if (item.id && needle) {
        const idLower = item.id.toLowerCase();
        if (idLower === needle) {
          match.score = Number.MAX_SAFE_INTEGER; // strongest priority for exact id
        } else if (idLower.includes(needle)) {
          match.score = match.score + 1000; // strong priority if id contains term
        }
      }
      return { item, match };
    })
    .filter(isNonNull)
    .sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0));
};

/**
 * Standard rendering for link suggestions with icons and highlights.
 */
export const renderLinkSuggestion = (
  plugin: ExcalidrawPlugin,
  result: FuzzyMatch<LinkSuggestion>,
  itemEl: HTMLElement,
  emptyStateText: string,
  path = result?.item?.path,
) => {
  const { item, match: matches } = result || {};
  itemEl.addClass("mod-complex");
  const contentEl = itemEl.createDiv("suggestion-content");
  const auxEl = itemEl.createDiv("suggestion-aux");
  const titleEl = contentEl.createDiv("suggestion-title");
  const noteEl = contentEl.createDiv("suggestion-note");

  if (!item) {
    titleEl.setText(emptyStateText);
    itemEl.addClass("is-selected");
    return;
  }

  const offset = item.file ? path.lastIndexOf("/") + 1 : 0;
  renderTextWithHighlights(titleEl, getLinkSuggestionText(item, path), matches.matches, offset);
  noteEl.setText(item.file?.path ?? path);

  if (!item.file) {
    setIcon(auxEl, "ghost");
  } else if (plugin.isExcalidrawFile(item.file)) {
    setIcon(auxEl, ICON_NAME);
  } else if (item.file.extension === "md") {
    setIcon(auxEl, "square-pen");
  } else if (IMAGE_TYPES.includes(item.file.extension)) {
    setIcon(auxEl, "image");
  } else if (VIDEO_TYPES.includes(item.file.extension)) {
    setIcon(auxEl, "monitor-play");
  } else if (AUDIO_TYPES.includes(item.file.extension)) {
    setIcon(auxEl, "file-audio");
  } else if (CODE_TYPES.includes(item.file.extension)) {
    setIcon(auxEl, "file-code");
  } else if (item.file.extension === "canvas") {
    setIcon(auxEl, "layout-dashboard");
  } else if (item.file.extension === "pdf") {
    setIcon(auxEl, "book-open-text");
  } else {
    auxEl.setText(item.file.extension);
  }
};
