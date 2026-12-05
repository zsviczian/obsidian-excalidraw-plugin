/**
 * Standardized dictionary of URL purposes.
 * Keeps the audit footprint clean and explains exactly why an external resource is needed.
 */
export const UrlPurpose = {
  AI_API: "AI API Endpoint (User Opt-in)",
  TASKBONE: "Taskbone OCR Endpoint",
  SUPPORT: "Support link, contact, or Ko-Fi button",
  DOCS: "Background information in Settings or Code Suggester",
  RELEASE_LOG: "Referencing issues, changes, or contributors in release log",
  VIDEO: "Supporting video tutorial or thumbnail",
  APP_LOGIC:
    "Internal application logic (embeddables, UI renders, asset fetching)",
  TRANSLATION: "One-time support message translation",
} as const;

const PLUGIN_REPOSITORY_RAW_BASE_URL =
  "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master";
const PLUGIN_REPOSITORY_BLOB_BASE_URL =
  "https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/master";

/** Network endpoints used only under the vault's opt-in font policy. */
export const FONT_URLS = {
  googleCatalog: "https://fonts.google.com/metadata/fonts",
  googleCss: "https://fonts.googleapis.com/css2",
  googleBinaries: "https://fonts.gstatic.com",
  xiaolai: "https://raw.githubusercontent.com/zsviczian/excalidraw/9496e061313d8652af9cc16596b099495e705788/packages/excalidraw/fonts/Xiaolai/",
} as const;

/** Encodes a repository-relative path while leaving the destination visible in source. */
const encodeRepositoryPath = (value: string): string =>
  value
    .split("/")
    .filter(Boolean)
    .map((part) => encodeURIComponent(part))
    .join("/");

export const getPluginRepositoryRawUrl = (repositoryPath: string): string =>
  `${PLUGIN_REPOSITORY_RAW_BASE_URL}/${encodeRepositoryPath(repositoryPath)}`;

export const getPluginRepositoryBlobUrl = (repositoryPath: string): string =>
  `${PLUGIN_REPOSITORY_BLOB_BASE_URL}/${encodeRepositoryPath(repositoryPath)}`;

// Helper to enforce type structure in the registry
const defineUrl = (url: string, purpose: string) => ({ url, purpose });

/**
 * Single source of truth for all external URLs and their security/audit justifications.
 */
export const URL_REGISTRY = {
  VISUAL_FRAMEWORKS_DIRECTORY: defineUrl(
    "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master/visual-frameworks",
    UrlPurpose.APP_LOGIC,
  ),
  VISUAL_FRAMEWORKS_CATALOG: defineUrl(
    "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master/visual-frameworks/directory-info.json",
    UrlPurpose.APP_LOGIC,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-cli",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI_ISSUE_3: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-cli/issues/3",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI_ISSUE_6: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-cli/issues/6",
    UrlPurpose.RELEASE_LOG,
  ),
  RAW_GITHUBUSERCONTENT_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_MASTER_EA_SCRIPTS_DIRECTORY_INFO_JSON:
    defineUrl(
      "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master/ea-scripts/directory-info.json",
      UrlPurpose.APP_LOGIC,
    ),
  RAW_GITHUBUSERCONTENT_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_MASTER_EA_SCRIPTS_SCRIPT_STORE_JSON:
    defineUrl(
      "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master/ea-scripts/script-store.json",
      UrlPurpose.APP_LOGIC,
    ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_EA_SCRIPTING_MD:
    defineUrl(
      "https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/master/docs/ea-scripting.md",
      UrlPurpose.DOCS,
    ),
  RAW_GITHUBUSERCONTENT_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_MASTER_IMAGE_BANNER_AUTOMATE_ANYTHING_PNG:
    defineUrl(
      "https://raw.githubusercontent.com/zsviczian/obsidian-excalidraw-plugin/master/images/banner-automate-anything.png",
      UrlPurpose.APP_LOGIC,
    ),
  API_GITHUB_COM_REPOS_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES: defineUrl(
    "https://api.github.com/repos/zsviczian/obsidian-excalidraw-plugin/releases?per_page=15&page=1",
    UrlPurpose.APP_LOGIC,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-plugin/issues",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUE_3053: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3053",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_EXTRAS_ISSUES: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-extras/issues",
    UrlPurpose.RELEASE_LOG,
  ),
  API_OPENAI_COM_V1: defineUrl("https://api.openai.com/v1", UrlPurpose.AI_API),
  API_ANTHROPIC_COM_V1: defineUrl(
    "https://api.anthropic.com/v1",
    UrlPurpose.AI_API,
  ),
  GENERATIVELANGUAGE_GOOGLEAPIS_COM_V1BETA: defineUrl(
    "https://generativelanguage.googleapis.com/v1beta",
    UrlPurpose.AI_API,
  ),
  API_X_AI_V1: defineUrl("https://api.x.ai/v1", UrlPurpose.AI_API),
  API_OPENAI_COM_V1_CHAT_COMPLETIONS: defineUrl(
    "https://api.openai.com/v1/chat/completions",
    UrlPurpose.AI_API,
  ),
  API_OPENAI_COM_V1_IMAGES_GENERATIONS: defineUrl(
    "https://api.openai.com/v1/images/generations",
    UrlPurpose.AI_API,
  ),
  API_OPENAI_COM_V1_IMAGES_EDITS: defineUrl(
    "https://api.openai.com/v1/images/edits",
    UrlPurpose.AI_API,
  ),
  API_OPENAI_COM_V1_IMAGES_VARIATIONS: defineUrl(
    "https://api.openai.com/v1/images/variations",
    UrlPurpose.AI_API,
  ),
  NOTEBOOKLM_GOOGLE_COM_NOTEBOOK_42D76A2F_C11D_4002_9286_1683C43D0AB0:
    defineUrl(
      "https://notebooklm.google.com/notebook/42d76a2f-c11d-4002-9286-1683c43d0ab0",
      UrlPurpose.DOCS,
    ),
  COMMUNITY_SKETCH_YOUR_MIND_COM_EM: defineUrl(
    "https://community.sketch-your-mind.com/em",
    UrlPurpose.SUPPORT,
  ),
  KO_FI_COM_ZSOLT: defineUrl("https://ko-fi.com/zsolt", UrlPurpose.SUPPORT),
  CDN_KO_FI_COM_CDN_KOFI3_PNG: defineUrl(
    "https://cdn.ko-fi.com/cdn/kofi3.png?v=3",
    UrlPurpose.SUPPORT,
  ),
  COMMUNITY_SKETCH_YOUR_MIND_COM_WIKI: defineUrl(
    "https://community.sketch-your-mind.com/Wiki",
    UrlPurpose.SUPPORT,
  ),
  WWW_YOUTUBE_COM_VISUALPKM: defineUrl(
    "https://www.youtube.com/@visualPKM",
    UrlPurpose.SUPPORT,
  ),
  COMMUNITY_SKETCH_YOUR_MIND_COM_EE: defineUrl(
    "https://community.sketch-your-mind.com/ee",
    UrlPurpose.SUPPORT,
  ),
  TWITTER_COM_ZSVICZIAN: defineUrl(
    "https://twitter.com/zsviczian",
    UrlPurpose.SUPPORT,
  ),
  COMMUNITY_SKETCH_YOUR_MIND_COM_SYM: defineUrl(
    "https://community.sketch-your-mind.com/sym",
    UrlPurpose.SUPPORT,
  ),
  PLATFORM_OPENAI_COM_DOCS_GUIDES_IMAGE_GENERATION: defineUrl(
    "https://platform.openai.com/docs/guides/image-generation",
    UrlPurpose.DOCS,
  ),
  WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP: defineUrl(
    "https://www.w3schools.com/colors/colors_names.asp",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP:
    defineUrl(
      "https://github.com/zsviczian/obsidian-excalidraw-plugin/raw/refs/heads/master/assets/excalidraw-fonts.zip",
      UrlPurpose.DOCS,
    ),
  SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EE_PNG: defineUrl(
    "https://sketch-your-mind.com/images/logo-EE.png",
    UrlPurpose.APP_LOGIC,
  ),
  WWW_YOUTUBE_COM_WATCH: defineUrl(
    "https://www.youtube.com/watch?v=P_Q6avJGoWI",
    UrlPurpose.VIDEO,
  ),
  I_YTIMG_COM: defineUrl("https://i.ytimg.com", UrlPurpose.APP_LOGIC),
  I_YTIMG_COM_VI_P_Q6AVJGOWI_MAXRESDEFAULT_JPG: defineUrl(
    "https://i.ytimg.com/vi/P_Q6avJGoWI/maxresdefault.jpg",
    UrlPurpose.VIDEO,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-plugin/releases",
    UrlPurpose.RELEASE_LOG,
  ),
  PIEROXY_NET_BLOG_PAGES_LZ_STRING_INDEX_HTML: defineUrl(
    "https://pieroxy.net/blog/pages/lz-string/index.html",
    UrlPurpose.DOCS,
  ),
  MOMENTJS_COM_DOCS: defineUrl(
    "https://momentjs.com/docs/#/displaying/format",
    UrlPurpose.DOCS,
  ),
  YOUTUBE_COM_SHORTS_O_1LS9C6WBY: defineUrl(
    "https://youtube.com/shorts/O_1ls9c6wBY?feature=share",
    UrlPurpose.VIDEO,
  ),
  EN_WIKIPEDIA_ORG_WIKI_SCALABLE_VECTOR_GRAPHICS: defineUrl(
    "https://en.wikipedia.org/wiki/Scalable_Vector_Graphics",
    UrlPurpose.DOCS,
  ),
  WWW_YOUTUBE_COM_WATCH_1: defineUrl(
    "https://www.youtube.com/watch?v=yZQoJg2RCKI&t=633s",
    UrlPurpose.VIDEO,
  ),
  GITHUB_COM_DEATHAU_SLIDING_PANES_OBSIDIAN: defineUrl(
    "https://github.com/deathau/sliding-panes-obsidian",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_API_EXCALIDRAWAUTOMATE_D_TS:
    defineUrl(
      "https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/master/docs/API/ExcalidrawAutomate.d.ts",
      UrlPurpose.DOCS,
    ),
  ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN: defineUrl(
    "https://zsviczian.github.io/obsidian-excalidraw-plugin",
    UrlPurpose.DOCS,
  ),
  WWW_TASKBONE_COM_LEGAL_TERMS: defineUrl(
    "https://www.taskbone.com/legal/terms",
    UrlPurpose.TASKBONE,
  ),
  WWW_TASKBONE_COM_LEGAL_PRIVACY: defineUrl(
    "https://www.taskbone.com/legal/privacy",
    UrlPurpose.TASKBONE,
  ),
  WWW_TASKBONE_COM: defineUrl("https://www.taskbone.com", UrlPurpose.TASKBONE),
  COMMUNITY_SKETCH_YOUR_MIND_COM: defineUrl(
    "https://community.sketch-your-mind.com",
    UrlPurpose.SUPPORT,
  ),
  WANGCHUJIANG_COM_FREE_FONT: defineUrl(
    "https://wangchujiang.com/free-font",
    UrlPurpose.DOCS,
  ),
  SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EM_PNG: defineUrl(
    "https://sketch-your-mind.com/images/logo-EM.png",
    UrlPurpose.APP_LOGIC,
  ),
  SKETCH_YOUR_MIND_COM_IMAGES_THUMBNAIL_PODCAST_JPG: defineUrl(
    "https://sketch-your-mind.com/images/Thumbnail-podcast.jpg",
    UrlPurpose.RELEASE_LOG,
  ),
  COMMUNITY_OBSIDIAN_MD_PLUGINS_OBSIDIAN_EXCALIDRAW_PLUGIN: defineUrl(
    "https://community.obsidian.md/plugins/obsidian-excalidraw-plugin",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM: defineUrl("https://github.com", UrlPurpose.RELEASE_LOG),
  GITHUB_COM_EXCALIDRAW_EXCALIDRAW_ISSUES: defineUrl(
    "https://github.com/excalidraw/excalidraw/issues",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL: defineUrl(
    "https://github.com/excalidraw/excalidraw/pull",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_EXCALIDRAW_EXCALIDRAW_CHANGELOG: defineUrl(
    "https://github.com/excalidraw/excalidraw/blob/master/packages/excalidraw/CHANGELOG.md",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-plugin/pull",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_SREEDHARSREERAM: defineUrl(
    "https://github.com/sreedharsreeram",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_TRAVISLEBLANC1: defineUrl(
    "https://github.com/TravisLEBLANC1",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_EA_SCRIPT_DOCS_MINDMAPBUILDERAPI_MD:
    defineUrl(
      "https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/master/docs/ea-script-docs/MindMapBuilderAPI.md",
      UrlPurpose.DOCS,
    ),
  VISUAL_THINKING_WORKSHOP_COM_MINDMAP: defineUrl(
    "https://visual-thinking-workshop.com/mindmap",
    UrlPurpose.SUPPORT,
  ),
  GITHUB_COM_SUPERLE3: defineUrl(
    "https://github.com/superle3",
    UrlPurpose.RELEASE_LOG,
  ),
  WWW_TIMEANDDATE_COM_WORLDCLOCK_FIXEDTIME_HTML: defineUrl(
    "https://www.timeanddate.com/worldclock/fixedtime.html?msg=MindMap+Builder+Launch+Party&iso=20260131T17&p1=%3A&ah=1",
    UrlPurpose.RELEASE_LOG,
  ),
  WWW_TIMEANDDATE_COM_WORLDCLOCK_FIXEDTIME_HTML_1: defineUrl(
    "https://www.timeanddate.com/worldclock/fixedtime.html?msg=MindMap+Builder+Launch+Party&iso=20260201T08&p1=%3A&ah=1",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_STEVERUIZOK_PERFECT_FREEHAND: defineUrl(
    "https://github.com/steveruizok/perfect-freehand#documentation",
    UrlPurpose.DOCS,
  ),
  EASINGS_NET: defineUrl("https://easings.net", UrlPurpose.DOCS),
  VISUAL_THINKING_WORKSHOP_COM: defineUrl(
    "https://community.sketch-your-mind.com/vtw",
    UrlPurpose.SUPPORT,
  ),
  WWW_W3SCHOOLS_COM_COLORS_DEFAULT_ASP: defineUrl(
    "https://www.w3schools.com/colors/default.asp",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_EXCALIDRAW_EXCALIDRAW_TREE_MASTER_SRC_PACKAGES_EXCALIDRAW:
    defineUrl(
      "https://github.com/excalidraw/excalidraw/tree/master/src/packages/excalidraw#ref",
      UrlPurpose.DOCS,
    ),
  ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML:
    defineUrl(
      "https://zsviczian.github.io/obsidian-excalidraw-plugin/ExcalidrawScriptsEngine.html",
      UrlPurpose.DOCS,
    ),
  GITHUB_COM_LBRAGILE_COLORMASTER: defineUrl(
    "https://github.com/lbragile/ColorMaster",
    UrlPurpose.DOCS,
  ),
  LUCIDE_DEV: defineUrl("https://lucide.dev/", UrlPurpose.RELEASE_LOG),
  GITHUB_COM_OBSIDIANMD_PELE: defineUrl(
    "https://github.com/obsidianmd/pele",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_OBSIDIANMD_PELE_COMMITS_AUTHOR_KEPANO: defineUrl(
    "https://github.com/obsidianmd/pele/commits?author=kepano",
    UrlPurpose.RELEASE_LOG,
  ),
  GITHUB_COM_OBSIDIANMD_OBSIDIAN_API_BLOB_MASTER_OBSIDIAN_D_TS: defineUrl(
    "https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts",
    UrlPurpose.DOCS,
  ),
  GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG: defineUrl(
    "https://github.com/zsviczian/obsidian-excalidraw-plugin/releases/tag",
    UrlPurpose.RELEASE_LOG,
  ),
  TRANSLATE_GOOGLE_COM: defineUrl(
    "https://translate.google.com/?sl=en&tl=zh-CN&text=This%20file%20contains%20embedded%20frames%20which%20will%20be%20migrated%20to%20a%20newer%20version%20for%20compatibility%20with%20excalidraw.com.%0A%0AIf%20you%27re%20using%20Obsidian%20on%20multiple%20devices%2C%20you%20may%20proceed%20now%2C%20but%20please%2C%20before%20opening%20this%20file%20on%20your%20other%20devices%2C%20update%20Excalidraw%20on%20those%20as%20well.%0A%0AMore%20info%20is%20available%20here%3A%20https%3A%2F%2Fgithub.com%2Fzsviczian%2Fobsidian-excalidraw-plugin%2Freleases%2Ftag%2F1.9.9%27%3Ehere%3C%2Fa%3E.&op=translate",
    UrlPurpose.TRANSLATION,
  ),
  API_TASKBONE_COM: defineUrl("https://api.taskbone.com", UrlPurpose.TASKBONE),
  CDN_TAILWINDCSS_COM: defineUrl(
    "https://cdn.tailwindcss.com",
    UrlPurpose.APP_LOGIC,
  ),
  YOUTU_BE: defineUrl("https://youtu.be", UrlPurpose.APP_LOGIC),
  WWW_YOUTUBE_COM: defineUrl("https://www.youtube.com", UrlPurpose.APP_LOGIC),
  YOUTUBE_COM: defineUrl("https://youtube.com", UrlPurpose.APP_LOGIC),
  PLAYER_VIMEO_COM: defineUrl("https://player.vimeo.com", UrlPurpose.APP_LOGIC),
  NOEMBED_COM_EMBED_URL: defineUrl(
    "https://noembed.com/embed?url=",
    UrlPurpose.APP_LOGIC,
  ),
} as const;

/**
 * Backward compatibility map.
 * This unpacks the URL_REGISTRY so `URLs.YOUR_KEY` correctly returns the expected string
 * throughout the existing codebase without requiring a mass refactor.
 */
export const URLs = Object.fromEntries(
  Object.entries(URL_REGISTRY).map(([key, data]) => [key, data.url]),
) as { [K in keyof typeof URL_REGISTRY]: string };

export const getYouTubeThumbnailUrl = (id: string) =>
  `${URLs.I_YTIMG_COM}/vi/${id}/maxresdefault.jpg`;
export const getYouTubeUrl = (id: string) =>
  `${URLs.YOUTUBE_COM}/watch?v=${id}`;
