import {
  LOCALE,
  DEVICE,
  FRONTMATTER_KEYS,
  CJK_FONTS,
} from "src/constants/constants";
import {
  TAG_AUTOEXPORT,
  TAG_MDREADINGMODE,
  TAG_PDFEXPORT,
} from "src/constants/constSettingsTags";
import { URLs } from "src/constants/safeUrls";
import {
  labelALT,
  labelCTRL,
  labelMETA,
  labelSHIFT,
} from "src/utils/modifierKeyLabels";
import en from "./locale/en";
import { errorHandler } from "src/utils/ErrorHandler";

declare const PLUGIN_LANGUAGES: Record<string, string>;
declare const PLUGIN_VERSION: string;

let locale: Partial<typeof en> | null = null;

type LocaleFactory = (
  device: typeof DEVICE,
  frontmatterKeys: typeof FRONTMATTER_KEYS,
  cjkFonts: typeof CJK_FONTS,
  tagAutoexport: typeof TAG_AUTOEXPORT,
  tagMdReadingMode: typeof TAG_MDREADINGMODE,
  tagPdfExport: typeof TAG_PDFEXPORT,
  safeUrls: typeof URLs,
  altLabel: typeof labelALT,
  ctrlLabel: typeof labelCTRL,
  metaLabel: typeof labelMETA,
  shiftLabel: typeof labelSHIFT,
  pluginVersion: string,
) => Partial<typeof en> | [values: (string | null)[], extra: Partial<typeof en>];

type LocaleRuntimeGlobals = {
  unpackBase64Deflate?: (value: string) => string;
};

function loadLocale(lang: string): Partial<typeof en> {
  if (lang === "zh") {
    lang = "zh-cn";
  } //https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2247

  if (!Object.prototype.hasOwnProperty.call(PLUGIN_LANGUAGES, lang)) {
    return en;
  }

  try {
    const compressed = PLUGIN_LANGUAGES[lang];
    const runtimeGlobals = window as Window & LocaleRuntimeGlobals;
    const unpack = runtimeGlobals.unpackBase64Deflate;
    if (typeof unpack !== "function") {
      return en;
    }
    const decompressed = unpack(compressed);

    // Construct a factory function string.
    // This allows safeEval (which runs in the global scope) to access our imported variables
    // because we pass them explicitly as arguments to this function.
    const factoryCode = `(function(
      DEVICE, FRONTMATTER_KEYS, CJK_FONTS,
      TAG_AUTOEXPORT, TAG_MDREADINGMODE, TAG_PDFEXPORT,
      URLs,
      labelALT, labelCTRL, labelMETA, labelSHIFT,
      PLUGIN_VERSION
    ) {
      let x = {};
      ${decompressed}
      return x;
    })`;

    // Evaluate the function declaration using your ErrorHandler
    const factoryResult = errorHandler.safeEval<unknown>(
      factoryCode,
      "loadLocale - parsing language pack",
      window,
    );
    if (typeof factoryResult !== "function") {
      return en;
    }
    const factory = factoryResult as LocaleFactory;

    // Execute the evaluated function, injecting the actual imported dependencies
    const x = factory(
      DEVICE,
      FRONTMATTER_KEYS,
      CJK_FONTS,
      TAG_AUTOEXPORT,
      TAG_MDREADINGMODE,
      TAG_PDFEXPORT,
      URLs,
      labelALT,
      labelCTRL,
      labelMETA,
      labelSHIFT,
      PLUGIN_VERSION,
    );

    // Production shares English's key order. Preserve empty translations and
    // omit missing ones so t() keeps its existing per-key English fallback.
    if (Array.isArray(x)) {
      const [values, extra] = x;
      const keys = Object.keys(en);
      if (keys.length !== values.length) {
        throw new Error("Translation key count mismatch");
      }
      const translated: Record<string, string> = {};
      values.forEach((value, index) => {
        if (value !== null) translated[keys[index]] = value;
      });
      return Object.assign(translated, extra);
    }
    return x || en;
  } catch (error) {
    console.error("Error loading locale", loadLocale, error);
    return en;
  }
}

export function t(str: keyof typeof en): string {
  if (!locale) {
    locale = loadLocale(LOCALE);
  }
  return (locale && locale[str]) || en[str];
}

/*
import ar from "./locale/ar";
import cz from "./locale/cz";
import da from "./locale/da";
import de from "./locale/de";
import en from "./locale/en";
import enGB from "./locale/en-gb";
import es from "./locale/es";
import fr from "./locale/fr";
import hi from "./locale/hi";
import id from "./locale/id";
import it from "./locale/it";
import ja from "./locale/ja";
import ko from "./locale/ko";
import nl from "./locale/nl";
import no from "./locale/no";
import pl from "./locale/pl";
import pt from "./locale/pt";
import ptBR from "./locale/pt-br";
import ro from "./locale/ro";
import ru from "./locale/ru";
import tr from "./locale/tr";
import zhCN from "./locale/zh-cn";
import zhTW from "./locale/zh-tw";
import { LOCALE } from "src/constants/constants";

const localeMap: { [k: string]: Partial<typeof en> } = {
  ar,
  cs: cz,
  da,
  de,
  en,
  "en-gb": enGB,
  es,
  fr,
  hi,
  id,
  it,
  ja,
  ko,
  nl,
  nn: no,
  pl,
  pt,
  "pt-br": ptBR,
  ro,
  ru,
  tr,
  "zh-cn": zhCN,
  "zh-tw": zhTW,
};*/
