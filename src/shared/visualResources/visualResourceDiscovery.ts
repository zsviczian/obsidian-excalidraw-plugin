import { getAllTags, type TFile } from "obsidian";
import { IMAGE_TYPES } from "src/constants/constants";
import type ExcalidrawPlugin from "src/core/main";
import type { VisualDiscoveryCandidate } from "src/types/visualResourceTypes";
import { FRAME_ANCHORS_PROPERTY } from "src/utils/frameMetadata";

/** Build the same metadata input for the gallery and the settings rule tester. */
export function readVisualResourceCandidate(plugin: ExcalidrawPlugin, file: TFile): VisualDiscoveryCandidate {
  const extension = file.extension.toLowerCase();
  const metadata = plugin.app.metadataCache.getFileCache(file);
  const tags = metadata && getAllTags(metadata)?.map(tag => tag.replace(/^#/, ""));
  const properties = tags ? { ...metadata.frontmatter, tags } : metadata?.frontmatter;
  return {
    path: file.path, folder: file.parent?.path ?? "", basename: file.basename, extension,
    size: file.stat.size, properties,
    image: IMAGE_TYPES.includes(extension), drawing: plugin.isExcalidrawFile(file),
  };
}

/** Indexed frame names do not identify the type of frame until the scene is read. */
export function indexedVisualFrameNames(candidate: VisualDiscoveryCandidate): string[] {
  const anchors: unknown = candidate.properties?.[FRAME_ANCHORS_PROPERTY];
  return candidate.drawing && Array.isArray(anchors)
    ? anchors.filter((name): name is string => typeof name === "string" && !!name.trim()) : [];
}
