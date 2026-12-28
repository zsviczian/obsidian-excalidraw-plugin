import { DEVICE, FRONTMATTER_KEYS, CJK_FONTS } from "src/constants/constants";
import {
  TAG_AUTOEXPORT,
  TAG_MDREADINGMODE,
  TAG_PDFEXPORT,
} from "src/constants/constSettingsTags";
import { URLs } from "src/constants/safeUrls";
import { labelCTRL, labelMETA, labelSHIFT } from "src/utils/modifierKeyLabels";

declare const PLUGIN_VERSION: string;

// 繁體中文
export default {
  // Visual Resources and Thinking Frameworks
  VR_INSERT_SELECTED: "將選取的資源插入繪圖",
  VR_HAS_NAMED_FRAMES: "有命名畫框",
  VR_HAS_NAMED_FRAMES_DESC: "尋找以 Excalidraw 2.29.4 或更新版本儲存且含命名畫框的繪圖。",
  VR_FILTER_DONE: "完成",
  VR_FRAME_SEARCH_RULES: "畫框搜尋規則",
  VR_COPY_PROMPT_DESC: "複製用於請 AI 助手編寫探索規則的說明。",
  VR_PROMPT_COPIED: "已複製提示詞。",
  VR_RULES_DESC: "正規表示式不區分大小寫。使用 (.+) 等擷取群組取得關鍵字。",
  VR_RULE_POSITION: "規則 {CURRENT} / {TOTAL}",
  VR_TEST_PATH: "依名稱或路徑尋找範例檔案",
  VR_EXCLUSIONS_DESC: "使用逗號或換行分隔儲存庫路徑。",
  VR_RULE_ADVANCED: "進階條件",
  VR_NO_LIMIT: "無限制",
  VR_TRANSPARENT: "透明",
  VR_BROWSE_FRAMES: "瀏覽命名畫框",
  VR_ICON_GROUPS: "儲存庫圖示分組",
  VR_DRAWING_GROUPS: "繪圖分組",
  VR_FRAME_GROUPS: "繪圖內的畫框分組",
  VR_INSERT_TARGET: "插入到 {TITLE}",
  VR_INSERT_NOTE: "插入到筆記",
  VR_INSERT_CANVAS: "加入 Canvas",
  VR_SVG_OPTIONS: "SVG 筆畫選項",
  VR_SVG_PROPERTY: "來源連結屬性",
  VR_KPLEX_DIRECTION: "從繪圖到 SVG 的關係方向",
  VR_KPLEX_FIELD: "K-Plex 關係欄位",
  VR_KPLEX_CHOOSE: "選擇關係欄位",
  VR_REL_PARENT: "父層",
  VR_REL_CHILD: "子層",
  VR_REL_LEFT: "左側關聯",
  VR_REL_RIGHT: "右側關聯",
  VR_TITLE: "視覺資源管理員",
  VR_SEARCH: "搜尋視覺資源",
  VR_FILTER: "篩選資源",
  VR_COLLECTIONS: "收藏集",
  VR_POPOUT: "在側欄和獨立視窗間切換",
  VR_HELP: "視覺資源說明",
  VR_HELP_TEXT: "可按標題、路徑或畫框名稱搜尋。用方向鍵移動，按 Enter 插入。在桌面端，按兩下開啟檔案，拖到畫布可在放置處插入。使用選單管理收藏和清單。",
  VR_SETTINGS: "視覺資源管理員設定",
  VR_LAYOUT: "切換網格或清單",
  VR_SELECT_ALL_FILTERS: "全選",
  VR_SELECT_NO_FILTERS: "取消全選",
  VR_EXIT_SELECTION: "退出多選模式",
  VR_SELECTION_COUNT: "已選取 {COUNT} 項",
  VR_RESIZE_FRAMES: "調整圖庫和畫框區域的大小",
  VR_SELECT: "多選資源",
  VR_SELECTED_ACTIONS: "對所選資源執行動作",
  VR_BACK: "返回資源",
  VR_ALL: "所有資源",
  VR_FAVORITES: "最愛",
  VR_NEW_COLLECTION: "新增收藏集",
  VR_RENAME: "重新命名",
  VR_DELETE_COLLECTION: "刪除收藏集",
  VR_ADD_FILE: "加入儲存庫檔案",
  VR_ICON: "儲存庫圖示",
  VR_LUCIDE: "Lucide 圖示",
  VR_ICON_LIBRARY: "圖示庫",
  VR_IMAGE: "影像",
  VR_DRAWING: "繪圖",
  VR_FRAME: "命名畫框",
  VR_MARKER_FRAME: "標記畫框",
  VR_NOTE: "筆記",
  VR_STENCIL: "圖形範本",
  VR_FRAMEWORKS: "思考框架",
  VR_ACTIONS: "資源動作",
  VR_RESOURCE_INFO: "資源資訊",
  VR_INSERT: "插入繪圖",
  VR_INSERT_SVG: "插入連結的 SVG",
  VR_INSERT_STROKES: "插入為可編輯筆畫",
  VR_SVG_RETAIN_LINK: "將 SVG 來源連結加入繪圖屬性",
  VR_OPEN_SOURCE: "在新分頁中開啟",
  VR_REVEAL: "在檔案導覽中顯示",
  VR_REVEAL_SYSTEM: "在系統檔案管理員中顯示",
  VR_REVEAL_LIBRARY: "在檔案導覽中顯示所屬庫",
  VR_REVEAL_LIBRARY_SYSTEM: "在系統檔案管理員中顯示所屬庫",
  VR_DEFAULT_LIBRARY: "預設庫",
  VR_MANAGE_LIBRARIES: "管理圖形範本庫",
  VR_MOVE_LIBRARY: "移至庫",
  VR_CREATE_LIBRARY: "建立庫",
  VR_DELETE_LIBRARY: "刪除庫",
  VR_MOVE_AND_DELETE: "移動項目並刪除庫",
  VR_LEGACY_LIBRARY: "要管理多個庫，請在設定中啟用在儲存庫內儲存圖形範本。",
  VR_LIBRARY_STORAGE: "開啟圖形範本儲存設定",
  VR_DISCOVERY: "探索規則",
  VR_RULE: "新增規則",
  VR_ADD_RULE: "加入規則",
  VR_COPY_PROMPT: "複製 LLM 提示詞",
  VR_PROMPT: "請用範例路徑幫我建立視覺資源探索規則。選擇圖示、繪圖或畫框。同一規則內所有條件均須符合，多個規則符合其一即可。檔名或畫框標題用不區分大小寫的 JavaScript 正規表示式，例如 ^icon - (.+)$，以擷取群組擷取關鍵字。可指定資料夾正規式、副檔名、大小上限（KB）、屬性或標籤及畫框類型。用範例說明符合結果。",
  VR_TEST: "測試篩選",
  VR_EXCLUSIONS: "排除資料夾",
  VR_ICON_WIDTH: "預設圖示寬度",
  VR_THUMB_SIZE: "縮圖大小",
  VR_LIGHT_BG: "淺色模式縮圖背景",
  VR_DARK_BG: "深色模式縮圖背景",
  VR_SAVE: "儲存",
  VR_DELETE: "刪除",
  VR_DELETE_RESOURCES_CONFIRM: "刪除下列資源？",
  VR_NAME: "名稱",
  VR_PATTERN: "檔名或標題正規式",
  VR_FOLDER_PATTERN: "資料夾路徑正規式",
  VR_EXTENSIONS: "副檔名",
  VR_MAX_KB: "大小上限（KB）",
  VR_PROPERTY: "文件屬性或標籤欄位",
  VR_PROPERTY_VALUE: "屬性值",
  VR_FRAME_TYPE: "畫框類型",
  VR_RULE_ERROR: "請檢查規則名稱和正規表示式。",
  VR_LOADING: "正在載入資源…",
  VR_NO_DRAWING: "選擇可編輯的繪圖、筆記或 Canvas 來插入資源。",
  VR_EMPTY: "沒有符合的資源",
  VR_ACTION_FAILED: "視覺資源動作失敗。",
  VR_INSERT_FAILED: "無法插入視覺資源。",
  VR_NEW_WITH_FRAMEWORK: "使用思考框架建立繪圖",
  VR_FRAMEWORK_FOLDER: "思考框架資料夾",
  VR_FRAMEWORK_FOLDER_DESC: "留空會使用 Excalidraw 資料夾中的 Frameworks。",
  VR_PROMPT_ON_BLANK: "建立繪圖時提供思考框架",
  VR_DONT_SHOW: "建立繪圖時不再提供思考框架",
  VR_EMPTY_CANVAS: "空白畫布",
  VR_UNNAMED_FRAMEWORK: "未命名的思考框架",
  VR_FRAMEWORK_LIBRARY: "思考框架庫",
  VR_BROWSE_FRAMEWORK_LIBRARIES: "瀏覽思考框架庫",
  VR_FRAMEWORK_FIRST_RUN: "下載可編輯的框架以開始使用。",
  VR_FRAMEWORK_LIBRARY_PATH: "選取的框架庫會儲存在 {FOLDER}。",
  VR_FRAMEWORK_LIBRARY_LOADING: "正在載入框架庫…",
  VR_FRAMEWORK_LIBRARY_LOAD_FAILED: "無法載入框架目錄。",
  VR_FRAMEWORK_LIBRARY_EMPTY: "沒有可用的框架庫。",
  VR_FRAMEWORK_RETRY: "重試",
  VR_FRAMEWORK_DOWNLOAD_AVAILABLE: "可下載",
  VR_FRAMEWORK_UPDATE_AVAILABLE: "有可用更新",
  VR_FRAMEWORK_UPDATES_AVAILABLE: "思考框架庫（有可用更新）",
  VR_FRAMEWORK_LOCAL_COPY: "本機副本",
  VR_FRAMEWORK_APPLY_SELECTED: "下載或更新所選框架庫",
  VR_FRAMEWORK_INSTALLING: "正在下載所選框架庫…",
  VR_FRAMEWORK_INSTALL_FAILED: "無法下載 {FILES}。",
  VR_REPLACE_FRAMEWORK: "要取代已修改的框架庫嗎？",
  VR_REPLACE_FRAMEWORK_ACTION: "取代框架庫",

  // RankMessage.ts
  RANK_MESSAGE_TITLE: "恭喜你，榮耀的騎士！",
  RANK_MESSAGE_BODY: "你的儲存庫中已有 {{filecount}} 幅 Excalidraw 繪圖，因此獲得了新等級：**{{rank}}**！你的新稱號是 **{{title}}**！\n\n過去 5 年多來，我一直在開發這個外掛。如果你認同我的工作，歡迎透過 [Ko-Fi]({{koFiUrl}}) 支持我，或報名參加下一期 [Visual Thinking Workshop]({{workshopUrl}})。",
  RANK_MESSAGE_BRONZE: "青銅",
  RANK_MESSAGE_BRONZE_TITLE: "視覺筆記學徒",
  RANK_MESSAGE_SILVER: "白銀",
  RANK_MESSAGE_SILVER_TITLE: "空間思維冠軍",
  RANK_MESSAGE_GOLD: "黃金",
  RANK_MESSAGE_GOLD_TITLE: "視覺筆記英雄",
  RANK_MESSAGE_PLATINUM: "白金",
  RANK_MESSAGE_PLATINUM_TITLE: "視覺思考傳奇",

  SHOW_RIBBON_ICON_NAME: "在左側功能區顯示 Excalidraw 圖示",
  SHOW_NEW_DRAWING_EMPTY_TAB_NAME: "在空白分頁顯示「新增繪圖」",
  SHOW_NEW_DRAWING_EMPTY_TAB_DESC: "在新增筆記旁加入繪圖操作，使用你的繪圖資料夾、檔案格式和範本設定。",
  NEW_DRAWING_EMPTY_TAB: "新增繪圖",

  PREVIEW_VIEW_HELP: "在來源繪圖中新增框架或標記框架並為其命名，即可建立檢視。請將預設名稱「Frame」改為有意義的名稱。",
  PREVIEW_OUTER_PADDING: "外部留白",
  EMBED_AREA_SETTINGS: "區域設定",
  PREVIEW_AREA_EXPANSION: "擴展區域",
  PREVIEW_PADDING_HELP: "加入留白。",
  PREVIEW_AREA_HELP: "包含更多周圍內容",
  CLIPPED_AREA: "裁切區域",
  CLIPPED_AREA_SHOW_SHAPE: "顯示參考形狀",
  CLIPPED_AREA_PADDING_HELP: "向外擴展裁切輪廓以顯示更多繪圖內容",
  COPY_IMAGE_REFERENCE: "複製圖片參照",
  COPY_REFERENCE_KIND: "參照類型",
  COPY_REFERENCE_ELEMENT: "元素",
  COPY_REFERENCE_AREA: "區域",
  COPY_REFERENCE_GROUP: "群組",
  COPY_REFERENCE_FRAME: "畫框",
  COPY_REFERENCE_CLIPPED_FRAME: "裁切畫框",
  COPY_REFERENCE_ALIAS: "別名",
  COPY_REFERENCE_CODE: "Markdown 預覽",
  COPY_REFERENCE_IMAGE: "圖片預覽",
  COPY_REFERENCE_LOADING: "正在產生預覽…",
  COPY_REFERENCE_UNAVAILABLE: "此參照沒有繪圖預覽",
  COPY_REFERENCE_LINK_ACTION: "複製連結",
  COPY_REFERENCE_EMBED_ACTION: "複製嵌入",
  INSERT_LINK_TO_ELEMENT_AREA_CLIPPED: "複製所選形狀的裁切區域連結",
  PREVIEW_CONFIGURE: "設定繪圖預覽",
  PREVIEW_CONFIGURE_HELP: "選擇檢視、留白和原始大小。如果此繪圖多次出現，你可以選擇要更新的影像。",
  PREVIEW_VIEW: "檢視",
  PREVIEW_ANCHOR: "鎖定為原始大小（100%）",
  PREVIEW_ANCHOR_HELP: "跟隨來源尺寸，並停用手動調整大小。",
  PREVIEW_SHARED_TITLE: "修改此影像還是所有副本？",
  PREVIEW_SHARED_HELP: "「{drawing}」在此場景中用於 {count} 個影像。將變更套用至所有影像嗎？",
  PREVIEW_ALL: "全部 {count} 個影像",
  PREVIEW_ONLY: "僅此影像",
  PREVIEW_APPLY: "套用",
  PREVIEW_CURRENT: "目前參照",
  FRAME_NAVIGATE: "跳至畫框",
  FRAME_PICK: "選擇畫框",
  EMBED_CLIP_TO_FRAME: "裁切至畫框",
  EMBED_REFERENCE_FRAME_BY_NAME: "依名稱引用畫框",
  FRAME_DEFAULT: "預設縮圖",
  FRAME_WHOLE: "完整場景",
  FRAME_UNNAMED: "未命名畫框",
  FRAME_UNNAMED_MARKER: "未命名標記畫框",
  FRAME_SET_THUMBNAIL: "設為繪圖縮圖",
  FRAME_CLEAR_THUMBNAIL: "清除繪圖縮圖",
  FRAME_THUMBNAIL_HELP: "使用此畫框預覽繪圖。其名稱儲存在文件的 excalidraw-thumbnail 屬性中。",
  FRAME_NEEDS_NAME: "請先為此畫框設定唯一名稱。",
  FRAME_RENAME_POLICY: "重新命名縮圖畫框時",
  FRAME_RENAME_DESC: "選擇重新命名畫框時是否更新 excalidraw-thumbnail 文件屬性。",
  FRAME_RENAME_UNSET: "首次重新命名時詢問",
  FRAME_RENAME_ALWAYS: "一律更新縮圖屬性",
  FRAME_RENAME_ASK: "每次詢問",
  FRAME_RENAME_NEVER: "不執行操作",
  FRAME_RENAME_CONFIRM: "將繪圖縮圖屬性更新為畫框的新名稱嗎？",
  // Drawing embed controls (#3036)
  EMBED_OPEN_MODIFIER: "{keys}+按一下：{action}",
  EMBED_ACTIONS: "嵌入繪圖操作",
  EMBED_TOOLBAR_NAME: "顯示嵌入繪圖工具列",
  EMBED_TOOLBAR_DESC: "在閱讀檢視和即時預覽中顯示 Markdown 筆記內嵌繪圖的操作。",
  EMBED_ADJUST_PADDING: "調整邊距",
  EMBED_RESET_PADDING: "使用預設邊距",
  EMBED_OPEN_DRAWING: "開啟繪圖",
  EMBED_EDIT_SOURCE: "編輯嵌入語法",
  EMBED_RESET_SIZE: "重設嵌入尺寸",
  EMBED_RESIZE: "調整繪圖尺寸。方向鍵調整大小，Home 重設，Escape 取消。",
  EMBED_SOURCE_CHANGED: "此嵌入已變更。請等待預覽重新整理後再試。",
  EMBED_PREVIEW_TITLE: "繪圖預覽",
  EMBED_PREVIEW_ZOOM_OUT: "縮小",
  EMBED_PREVIEW_ZOOM_IN: "放大",
  EMBED_PREVIEW_FIT: "符合預覽視窗",
  EMBED_PREVIEW_CLOSE: "關閉預覽",
  EMBED_PREVIEW_PAN: "繪圖預覽。拖曳以平移，使用 + 或 - 縮放，0 符合視窗，Escape 關閉。",
  EMBED_PREVIEW_LOADING: "正在載入預覽…",
  EMBED_PREVIEW_FAILED: "無法載入此繪圖的預覽。",

  // Native CLI and agent discovery
  CLI_HELP: "顯示 CLI 和代理程式說明",
  CLI_COPY_SKILL: "複製代理程式說明",
  CLI_AGENT_INSTRUCTIONS: `閱讀：${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI}\n\n<<使用者指令>>`,
  CLI_DESCRIPTION: "Excalidraw 原生 CLI",
  CLI_COPY_SELECTION: "複製所選元素供代理程式使用",
  CLI_COPY_SELECTION_ERROR: "無法複製所選元素。請減少所選元素後重試。",

  INITIALIZATION_MESSAGE: "等待所有外掛就緒…",
  // Sugester
  SELECT_FILE_TO_INSERT: "選擇要嵌入到當前繪圖中的檔案",
  // main.ts
  SETTINGS_DATA_INVALID:
    "Excalidraw 正在等待有效的替代 data.json。在復原該檔案，或重新啟動 Obsidian 並選擇重設為預設值之前，設定變更不會儲存。",
  SETTINGS_DATA_REPAIRED_FROM_MEMORY:
    "收到的 Excalidraw 設定檔為空或無法讀取，已拒絕該檔案。目前的設定已寫回，以修復 data.json。",
  SETTINGS_DATA_RECOVERED:
    "Excalidraw 的 data.json 為空或無法讀取。已自動復原最近的有效設定。",
  SETTINGS_RECOVERY_MISSING_TITLE: "Excalidraw 設定檔遺失",
  SETTINGS_RECOVERY_MISSING_DESC:
    "此裝置上有最近的有效設定備份。你可以復原該備份，或將 Excalidraw 重設為出廠預設值。關閉此訊息將復原備份。",
  SETTINGS_RECOVERY_CORRUPT_TITLE: "Excalidraw 設定檔已損壞",
  SETTINGS_RECOVERY_CORRUPT_DESC:
    "設定檔為空或無法讀取，且此裝置上沒有復原備份。你可以將 Excalidraw 重設為出廠預設值，或保持檔案不變，同時從其他來源復原有效的 data.json。關閉此訊息將等待替代檔案。",
  SETTINGS_RECOVERY_RESTORE_BACKUP: "復原備份",
  SETTINGS_RECOVERY_RESET_DEFAULTS: "重設為預設值",
  SETTINGS_RECOVERY_WAIT_FOR_FILE: "等待復原檔案",
  ERROR_INITIALIZING_EA: "初始化 Excalidraw Automate 時出錯",
  CONVERT_URL_TO_FILE: "從 URL 下載圖片到本地",
  UNZIP_CURRENT_FILE: "解壓當前 Excalidraw 檔案",
  PUBLISH_SVG_CHECK: "Obsidian Publish：搜尋過期的 SVG 和 PNG 匯出檔案",
  EMBEDDABLE_PROPERTIES: "Embeddable 元素設定",
  EMBEDDABLE_RELATIVE_ZOOM: "使元素的縮放級別等於當前繪圖的縮放級別",
  OPEN_IMAGE_SOURCE: "開啟 Excalidraw 繪圖",
  OPEN_AS_EXCALIDRAW: "開啟為 Excalidraw 繪圖",
  TOGGLE_MODE: "在 Excalidraw 和 Markdown 模式之間切換",
  DUPLICATE_IMAGE: "複製所選影像，並分配一個不同的影像 ID",
  CONVERT_NOTE_TO_EXCALIDRAW: "轉換：空白 Markdown 文件 => Excalidraw 繪圖",
  CONVERT_EXCALIDRAW: "轉換： *.excalidraw => *.md",
  CREATE_NEW: "新建繪圖檔案",
  CONVERT_FILE_KEEP_EXT: "轉換：*.excalidraw => *.excalidraw.md",
  CONVERT_FILE_REPLACE_EXT: "轉換：*.excalidraw => *.md (相容 Logseq)",
  DOWNLOAD_LIBRARY: "匯出 stencil 庫為 *.excalidrawlib 檔案",
  LIBRARY_MIGRATION_TITLE: "將 Excalidraw 素材庫移入儲存庫",
  LIBRARY_MIGRATION_DESC:
    "Excalidraw 可將素材庫儲存為獨立的儲存庫檔案，而不是放在 data.json 中，讓儲存更穩定。現有素材會與所選本機素材庫檔案合併；放入同一資料夾的 *.excalidrawlib 檔案也會載入。選擇「稍後」可將此訊息隱藏到明天。",
  LIBRARY_MIGRATION_SYNC_WARNING:
    "若要透過 Obsidian Sync 同步素材庫檔案，請在同步設定中啟用「同步所有其他檔案類型」。",
  LIBRARY_MIGRATION_KEEP_DATA_JSON: "繼續使用 data.json",
  LIBRARY_MIGRATION_LATER: "稍後",
  LIBRARY_MIGRATION_MIGRATE: "移動素材庫",
  LIBRARY_MIGRATION_SUCCESS: "Excalidraw 素材庫已移入儲存庫。",
  LIBRARY_MIGRATION_FAILED: "無法移動素材庫。原 data.json 素材庫保持不變。",
  LIBRARY_FILE_READ_ERROR: "無法讀取 Excalidraw 素材庫檔案：{PATH}",
  LIBRARY_STORAGE_NAME: "素材庫儲存位置",
  LIBRARY_STORAGE_DESC: "將素材庫移出 data.json 並使用儲存庫檔案可提升穩定性。",
  LIBRARY_STORAGE_VAULT: "儲存庫資料夾（建議）",
  LIBRARY_STORAGE_DATA_JSON: "外掛 data.json（舊方式）",
  LIBRARY_FOLDER_NAME: "素材庫資料夾",
  LIBRARY_FOLDER_DESC:
    "用於存放本機素材庫和下載的素材庫檔案。素材庫檔案使用 .excalidrawlib 副檔名。要在 Obsidian 檔案列表中查看這些檔案，請在 Obsidian 設定中啟用「顯示所有檔案類型」。",
  LIBRARY_FILE_NAME: "本機素材庫檔名",
  LIBRARY_FILE_DESC: "可編輯本機素材庫的名稱。副檔名會自動加入。",
  LIBRARY_MIGRATE_NOW: "立即移動素材庫",
  LIBRARY_MIGRATE_NOW_DESC: "將 data.json 中的現有素材庫移到設定的儲存庫檔案。",
  LIBRARY_PATH_MISSING: "此路徑目前不存在於儲存庫中。",
  CREATE_FOLDER: "建立資料夾",
  CREATE_FOLDER_CONFIRM: "是否建立資料夾 <b>{PATH}</b>？",
  CREATE_FOLDER_NEVER_MIND: "暫不建立",
  CREATE_FOLDER_YES: "是",
  CREATE_FOLDER_SUCCESS: "已建立資料夾：{PATH}",
  CREATE_FOLDER_FAILED: "無法建立資料夾：{PATH}",
  CREATE_FOLDER_PATH_IS_FILE: "無法建立資料夾，該路徑已有檔案：{PATH}",
  OPEN_SIDEPANEL: "開啟 Excalidraw 側邊面板",
  OPEN_EXISTING_NEW_PANE: "開啟已有的繪圖 - 於新面板",
  OPEN_EXISTING_ACTIVE_PANE: "開啟已有的繪圖 - 於當前面板",
  TRANSCLUDE: "嵌入繪圖 ![[drawing]] 到當前 Markdown 文件中",
  TRANSCLUDE_MOST_RECENT:
    "嵌入最近編輯過的繪圖 ![[drawing]] 到當前 Markdown 文件中",
  TOGGLE_LEFTHANDED_MODE: "切換左手模式",
  TOGGLE_SPLASHSCREEN: "在新繪圖中顯示啟動畫面",
  FLIP_IMAGE: "在彈出視窗中開啟所選繪圖的背景筆記",
  NEW_IN_NEW_PANE: "新建繪圖 - 於新面板",
  NEW_IN_NEW_TAB: "新建繪圖 - 於新標籤頁",
  NEW_IN_ACTIVE_PANE: "新建繪圖 - 於當前面板",
  NEW_IN_POPOUT_WINDOW: "新建繪圖 - 於新視窗",
  NEW_IN_NEW_PANE_EMBED: "新建繪圖 - 於新面板 - 並嵌入到當前 Markdown 文件中",
  NEW_IN_NEW_TAB_EMBED: "新建繪圖 - 於新標籤頁 - 並嵌入到當前 Markdown 文件中",
  NEW_IN_ACTIVE_PANE_EMBED:
    "新建繪圖 - 於當前面板 - 並嵌入到當前 Markdown 文件中",
  NEW_IN_POPOUT_WINDOW_EMBED:
    "新建繪圖 - 於新視窗 - 並嵌入到當前 Markdown 文件中",
  TOGGLE_LOCK: "文字元素：原文模式（RAW）⟺ 預覽模式（PREVIEW）",
  DELETE_FILE: "從倉庫中刪除所選圖片（或以影像形式嵌入的 Markdown）原始檔",
  DELETE_IMAGE_NOTICE: "請選擇一個影像或嵌入的 Markdown 文件",
  MARKER_FRAME_SHOW: "顯示標記畫框",
  MARKER_FRAME_TITLE_SHOW: "顯示標記畫框名稱",
  COPY_ELEMENT_LINK: "複製所選元素的 [[file#^id]] 連結",
  FRAME_WITH_NAME: "按名稱複製畫框連結",
  COPY_DRAWING_LINK: "複製繪圖的 ![[drawing]] 連結",
  INSERT_LINK_TO_ELEMENT: `單擊=複製所選元素的 [[file#^id]] 連結\n${labelCTRL()}=複製元素所在分組為 [[file#^group=id]] 連結\n${labelSHIFT()}=複製所選元素所在區域為 [[file#^area=id]] 連結`,
  INSERT_LINK_TO_ELEMENT_GROUP:
    "複製所選元素所在分組為 ![[file#^group=id]] 連結",
  INSERT_LINK_TO_ELEMENT_AREA: "複製所選元素所在區域為 ![[file#^area=id]] 連結",
  INSERT_LINK_TO_ELEMENT_FRAME: "複製所選畫框為 ![[file#^frame=id]] 連結",
  INSERT_LINK_TO_ELEMENT_FRAME_CLIPPED:
    "複製所選畫框（裁切）為 ![[file#^clippedframe=id]] 連結",
  INSERT_LINK_TO_ELEMENT_NORMAL: "複製所選元素的 [[file#^id]] 連結",
  INSERT_LINK_TO_ELEMENT_ERROR: "選擇場景中的單個元素",
  INSERT_LINK_TO_ELEMENT_READY: "連結已生成並複製到剪貼簿",
  INSERT_LINK: "以連結形式插入檔案",
  INSERT_COMMAND: "插入 Obsidian 命令到當前繪圖中",
  INSERT_IMAGE: "以影像形式嵌入圖片或 Excalidraw 繪圖到當前繪圖中",
  SVG_IMPORT_ERROR: "無法轉換 SVG",
  SVG_IMPORT_WARNING: "SVG 已匯入，但存在以下限制：",
  SVG_IMPORT_COMPOSITING: "重疊物件和群組的不透明度採用近似處理。",
  SVG_IMPORT_STROKE: "部分筆畫端點、接合、縮放或虛線樣式採用近似處理。",
  SVG_IMPORT_UNSUPPORTED: "已省略不支援的功能，例如影像、漸層或裁切。",
  SVG_IMPORT_CSS: "不支援進階 CSS 或外部樣式表。",
  SVG_IMPORT_PAINT: "不支援的 SVG 色彩已使用 SVG 的目前色彩或黑色近似替代。",
  SVG_IMPORT_TEXT: "已使用可用字型匯入文字。複雜的格式和位置可能有所不同。",
  SVG_IMPORT_VIEWPORT: "不會重現檢視區域裁切。",
  IMPORT_SVG: "匯入 SVG 檔案為可編輯元素（SVG 支援有限）",
  IMPORT_SVG_CONTEXTMENU: "轉換 SVG 為可編輯元素 - 有限制",
  IMPORT_SVG_AS_ELEMENTS: "將 SVG 匯入為 Excalidraw 元素",
  SVG_CONVERT_ELEMENTS: "轉換為元素",
  SVG_KEEP_IMAGE: "保留 SVG 影像",
  MERMAID_SVG_CONVERSION_PROMPT: "此圖表是 SVG 影像。要將其轉換為可編輯的形狀和文字嗎？字型、格式和部分效果可能有所不同。",
  SVG_CONVERSION_CROP: "轉換為元素前，請先重設影像裁切。",
  INSERT_MD: "以影像形式嵌入 Markdown 文件到當前繪圖中",
  INSERT_MARKDOWN_IMAGE: "插入可編輯的 Markdown 圖像",
  EDIT_MARKDOWN_IMAGE: "編輯 Markdown 圖像",
  MARKDOWN_IMAGE_SELECT_ERROR: "請選擇一個 Markdown 圖像後重試",
  MARKDOWN_IMAGE_TITLE: "Markdown 圖像",
  MARKDOWN_IMAGE_INSERT_ERROR: "無法插入 Markdown 圖像",
  MARKDOWN_IMAGE_APPEARANCE: "外觀",
  MARKDOWN_IMAGE_WIDTH: "寬度",
  MARKDOWN_IMAGE_WIDTH_DESC: "以畫布單位表示的 Markdown 排版寬度",
  MARKDOWN_IMAGE_BOTTOM_PADDING: "底部內距",
  MARKDOWN_IMAGE_BOTTOM_PADDING_DESC:
    "算繪後的 Markdown 下方額外空間（像素）",
  MARKDOWN_IMAGE_FONT: "字型",
  MARKDOWN_IMAGE_FONT_COLOR: "字型顏色",
  MARKDOWN_IMAGE_BORDER: "邊框",
  MARKDOWN_IMAGE_BORDER_COLOR: "邊框顏色",
  MARKDOWN_IMAGE_CSS: "CSS",
  MARKDOWN_IMAGE_CSS_DESC:
    "CSS 僅套用於此 Markdown 圖像。複製下方的 SVG，讓你選擇的 LLM 產生所需的 CSS。",
  MARKDOWN_IMAGE_CSS_IMPORTANT_HINT:
    "如果規則沒有作用，請在宣告中加入 !important。",
  MARKDOWN_IMAGE_CSS_EDITOR_ARIA: "此 Markdown 圖像的 CSS 編輯器",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_EDITOR_ARIA:
    "嵌入 Markdown 的 CSS 編輯器",
  MARKDOWN_IMAGE_INSERT_CSS_BOILERPLATE: "插入含註解的 CSS 範本",
  MARKDOWN_IMAGE_COPY_SVG: "複製目前 Markdown 圖像的 SVG",
  MARKDOWN_IMAGE_SVG_COPIED: "已複製 Markdown 圖像 SVG",
  MARKDOWN_IMAGE_SVG_COPY_ERROR: "無法複製 Markdown 圖像 SVG",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE: "為嵌入內容使用不同樣式",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE_DESC:
    "顯示嵌入 Markdown 的獨立外觀設定。",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE: "嵌入內容外觀",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE_DESC:
    "啟用後，這些設定將套用於此 Markdown 圖像中的 ![[嵌入文字]]。",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS: "嵌入內容 CSS",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_DESC: "僅套用於嵌入 Markdown 的 CSS 規則。",
  MARKDOWN_IMAGE_SET_DEFAULT: "設為預設",
  MARKDOWN_IMAGE_SAVE_DEFAULT_ARIA: "將目前外觀設定儲存為預設值",
  MARKDOWN_IMAGE_DEFAULT_SAVED: "Markdown 圖像預設設定已儲存",
  MARKDOWN_IMAGE_RENDER_NOW: "立即渲染",
  MARKDOWN_IMAGE_UPDATING: "正在更新圖像…",
  MARKDOWN_IMAGE_EXTERNAL_SOURCE: "外部 Markdown 來源",
  MARKDOWN_IMAGE_OPEN_EXTERNAL_SOURCE_NEW_TAB:
    "在新分頁中開啟外部 Markdown 來源",
  MARKDOWN_IMAGE_MAKE_LOCAL: "建立本機副本",
  MARKDOWN_IMAGE_EXTERNAL_TARGET: "外部筆記、標題或區塊",
  MARKDOWN_IMAGE_EXTERNAL_DESC: "輸入 Obsidian 連結作為外部來源",
  MARKDOWN_IMAGE_USE_SOURCE: "使用來源",
  MARKDOWN_IMAGE_EXTRACT_LOCAL: "將本機 Markdown 擷取到筆記",
  MARKDOWN_IMAGE_EXTRACT: "擷取到筆記",
  MARKDOWN_IMAGE_DUPLICATE_ERROR: "無法複製 Markdown 圖像",
  MARKDOWN_IMAGE_SELECT_SOURCE: "請選擇 Markdown 筆記、標題或區塊",
  MARKDOWN_IMAGE_CHANGE_SOURCE_ERROR: "無法變更 Markdown 圖像來源",
  MARKDOWN_IMAGE_LOCAL_COPY_ERROR: "無法建立本機 Markdown 副本",
  MARKDOWN_IMAGE_EXTRACT_TITLE: "將 Markdown 圖像擷取到筆記",
  PROMPT_ERROR_INVALID_FILE_PATH: "請輸入有效的檔案名稱和儲存庫資料夾。",
  FILE_AND_FOLDER_SELECTOR_FOLDER: "資料夾",
  FILE_AND_FOLDER_SELECTOR_FILENAME: "檔案名稱",
  FILE_AND_FOLDER_SELECTOR_EXPORT_TITLE: "匯出到儲存庫",
  FILE_AND_FOLDER_SELECTOR_EXPORT: "匯出",
  MARKDOWN_IMAGE_DEFAULT_NOTE: "Markdown 圖像.md",
  MARKDOWN_IMAGE_CREATE_NOTE_ERROR: "無法建立 Markdown 筆記",
  MARKDOWN_IMAGE_UNKNOWN_ERROR: "未知錯誤",
  MARKDOWN_IMAGE_SOURCE_UNAVAILABLE: "Markdown 圖像來源無法使用。",
  MARKDOWN_IMAGE_RESERVED_MARKER: "Markdown 內容包含保留的 Markdown 圖像標記行。",
  MARKDOWN_IMAGE_EMPTY_PLACEHOLDER: "開始在 Markdown 圖像編輯器中輸入…",
  MARKDOWN_IMAGE_NO_SELECTION: "選擇一個 Markdown 圖像進行編輯。",
  MARKDOWN_IMAGE_ATTACHED_TO: "附加到 {file}",
  MARKDOWN_IMAGE_FOCUS_OWNER: "聚焦所屬的 Excalidraw 文件：{file}",
  MARKDOWN_IMAGE_OWNER_UNAVAILABLE: "所屬的 Excalidraw 文件已無法使用。",
  MARKDOWN_IMAGE_RESIZE_EDITOR: "調整 Markdown 編輯器大小",
  CONVERT_EMBEDDABLE_TO_MARKDOWN_IMAGE: "轉換為 Markdown 圖像",
  CONVERT_MARKDOWN_IMAGE_TO_EMBEDDABLE: "轉換為嵌入內容",
  MARKDOWN_IMAGE_CONVERSION_ERROR: "無法轉換 Markdown 內容。",
  MARKDOWN_IMAGE_H1_WARNING:
    "本機 Markdown 圖像轉換為嵌入內容時只能包含一個一級標題。該標題必須是首個內容，且名稱在繪圖中必須唯一。",
  MARKDOWN_IMAGE_SECTION_NAME: "命名筆記末尾的章節",
  MARKDOWN_IMAGE_SECTION_NAME_PLACEHOLDER: "輸入唯一的章節名稱",
  MARKDOWN_IMAGE_DELETE_TEXT_PROMPT:
    "是否刪除為此圖像儲存的 Markdown 文字？無論如何，該圖像都會從場景中移除。",
  MARKDOWN_IMAGE_KEEP_TEXT: "保留 Markdown 文字",
  MARKDOWN_IMAGE_DELETE_TEXT: "刪除 Markdown 文字",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE: "將此選擇用於今後的刪除操作",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE_DESC:
    '在 Excalidraw 外掛設定中，將「本地 Markdown 影像刪除」重設為「每次詢問」。',
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_NAME: "本地 Markdown 影像刪除",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DESC:
    "選擇刪除本地 Markdown 影像時是否同時刪除其筆記背面的 Markdown 文字。",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_ASK: "每次詢問",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_KEEP: "保留文字，不再詢問",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DELETE: "刪除文字，不再詢問",
  INSERT_PDF: "以影像形式嵌入 PDF 到當前繪圖中",
  INSERT_LAST_ACTIVE_PDF_PAGE_AS_IMAGE: "以影像形式嵌入最後啟用的 PDF 頁面",
  UNIVERSAL_ADD_FILE: "嵌入檔案 / Insert ANY file",
  // Compatibility keys consumed by upstream Excalidraw via ExcalidrawPlugin.getLabel().
  // Keep this group in sync across maintained locales.
  ABOUT_LIBRARIES: "如何載入素材庫",
  // Lucide icon picker
  INSERT_LUCIDE_ICON: "插入 Lucide 圖示",
  LUCIDE_SEARCH: "搜尋圖示",
  LUCIDE_SIZE: "圖示大小",
  LUCIDE_SMALL: "小（48）",
  LUCIDE_MEDIUM: "中（96）",
  LUCIDE_LARGE: "大（192）",
  LUCIDE_PREVIOUS: "上一頁",
  LUCIDE_NEXT: "下一頁",
  LUCIDE_EMPTY: "沒有符合的圖示。",
  LUCIDE_NO_DRAWING: "請選取可編輯的 Excalidraw 繪圖以插入圖示。",
  LUCIDE_APPROXIMATION: "此圖示使用近似的原生筆畫或不透明度表示。",
  LUCIDE_INSERT_FAILED: "無法完成圖示插入。請檢查繪圖並儲存未儲存的變更後再試。",
  INSERT_CARD: "插入“背景筆記”卡片",
  COMP_IMG: "圖片 & 檔案",
  COMP_IMG_FROM_SYSTEM: "從系統匯入",
  COMP_IMG_ANY_FILE: "倉庫中任意檔案",
  COMP_IMG_LaTeX: "LaTeX 公式",
  COMP_FRAME: "畫框操作",
  COMP_FRAME_HINT:
    "切換標記畫框。標記畫框僅用於引導，用於定義幻燈片/列印區域/[[file#^frame=id]]，" +
    "匯出時會隱藏；也不會包含元素。透過上下文選單顯示/隱藏標記畫框。",
  CONVERT_CARD_TO_FILE: "將“背景筆記”卡片儲存到檔案",
  ERROR_TRY_AGAIN: "請重試。",
  PASTE_CODEBLOCK: "貼上程式碼塊",
  PASTE_CODEBLOCK_AS: "程式碼區塊貼上方式",
  PASTE_CODEBLOCK_AS_DESC: "選擇從剪貼簿或「貼上程式碼塊」選單插入程式碼的方式。",
  PASTE_CODEBLOCK_ASK: "一律詢問",
  PASTE_CODEBLOCK_EMBEDDABLE: "互動式嵌入",
  PASTE_CODEBLOCK_CHOOSE: "要將此程式碼區塊插入為互動式嵌入還是 Markdown 圖片？",
  PASTE_CODEBLOCK_REMEMBER: "記住我的選擇",
  PASTE_CODEBLOCK_REMEMBER_DESC: "之後可在 Excalidraw 設定的「嵌入到繪圖中的檔案」中變更。",
  PASTE_CODEBLOCK_LANGUAGE: "程式碼區塊語言",
  PASTE_CODEBLOCK_LANGUAGE_PLACEHOLDER: "javascript、html、python 等",
  PASTE_CODEBLOCK_TITLE: "程式碼區塊標題",
  PASTE_CODEBLOCK_TITLE_PLACEHOLDER: "輸入標題，或留空以自動命名",
  PASTE_CODEBLOCK_DEFAULT_TITLE: "程式碼區塊",
  INVERT_IMAGES_IN_DARK_MODE: "深色主題下反轉顏色",
  INSERT_LATEX: `插入 LaTeX 公式到當前繪圖中`,
  ENTER_LATEX: "輸入 LaTeX 公式",
  EDIT_LATEX: "編輯 LaTeX 公式",
  READ_RELEASE_NOTES: "閱讀本外掛的更新說明",
  ABOUT_EXCALIDRAW: "關於 Excalidraw",
  RUN_OCR: "OCR 整個繪圖：識別塗鴉和圖片裡的文字並複製到剪貼簿和筆記屬性中",
  TASKBONE_NOT_ENABLED: "Taskbone OCR 未啟用。請前往外掛設定將其開啟。",
  OCR_ABORT_NO_ELEMENTS: "正在中止 OCR，因為畫布上沒有圖像或手繪元素。",
  OCR_ALREADY_PROCESSED:
    "此繪圖已經處理過，您可以在 Markdown 檢視模式下的 frontmatter 中找到結果。如果您是從 Excalidraw 的 Obsidian 面板執行此命令，可以按住 ctrl(cmd) 並點擊該命令以強制重新掃描。",
  RERUN_OCR:
    "重新 OCR 整個繪圖：識別塗鴉和圖片裡的文字並複製到剪貼簿和筆記屬性中",
  RUN_OCR_ELEMENTS: "OCR 選中的元素：識別塗鴉和圖片裡的文字並複製到剪貼簿",
  UI_MODE: "切換 UI 模式",
  SEARCH: "搜尋文字",
  CROP_PAGE: "裁剪所選頁面並新增蒙版",
  CROP_IMAGE: "裁剪圖片並新增蒙版",
  ANNOTATE_IMAGE: "在 Excalidraw 中標註圖片",
  ANNOTATE_IMAGE_ERROR: "未找到檔案。新建繪圖超時。請重試。",
  INSERT_ACTIVE_PDF_PAGE_AS_IMAGE: "以影像形式嵌入當前啟用的 PDF 頁面",
  RESET_IMG_TO_100: "重置影像尺寸為 100%",
  RESET_IMG_ASPECT_RATIO: "重置所選影像的縱橫比",
  TEMPORARY_DISABLE_AUTOSAVE:
    "臨時停用自動儲存功能，重啟 Obsidian 不延續狀態（小白慎用！）",
  TEMPORARY_ENABLE_AUTOSAVE: "啟用自動儲存功能",
  TEMPORARY_TOGGLE_VIEW_MODE_FOR_ALL_DRAWINGS:
    "所有 Excalidraw 繪圖切換檢視模式，重啟 Obsidian 不延續狀態",
  FONTS_LOADED: "Excalidraw: CJK 字型已載入",
  FONTS_LOAD_ERROR: "Excalidraw: 在資原始檔夾下找不到 CJK 字型\n",
  TOGGLE_ENABLE_CONTEXT_MENU: "切換是否啟用上下文選單（在移動裝置上很有用）",

  //Prompt.ts
  SELECT_LINK_TO_OPEN: "選擇要開啟的連結",

  //ExcalidrawView.ts
  ERROR_CANT_READ_FILEPATH: "錯誤，無法讀取檔案路徑。正在改為匯入檔案",
  NO_SEARCH_RESULT: "在繪圖中未找到匹配的元素",
  FORCE_SAVE_ABORTED: "自動儲存被中止，因為檔案正在儲存中",
  DRAWING_RELOAD_FAILED:
    "Excalidraw 拒絕了無效的傳入繪圖資料。當前畫布上開啟的繪圖已保留。請在關閉此檢視前儲存或匯出它，並檢查同步檔案或其版本歷史記錄。",
  LINKLIST_SECOND_ORDER_LINK: "二級連結",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT_TITLE: "自定義嵌入檔案連結",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT:
    "請不要在檔名周圍新增 [[方括號]]！<br>" +
    "對於 Markdown 影像，在編輯連結時請遵循以下格式：<mark>檔名#^塊引用|寬度x最大高度</mark><br>" +
    "您可以透過在連結末尾新增 <code>|100%</code> 來將 Excalidraw 影像錨定為 100% 的大小。<br>" +
    "您可以透過將 <code>#page=1</code> 更改為 <code>#page=2</code> 等來更改 PDF 頁碼。<br>" +
    "PDF 矩形裁剪值為：<code>左, 下, 右, 上</code>。例如：<code>#rect=0,0,500,500</code><br>",
  FRAME_CLIPPING_ENABLED: "畫框渲染：已啟用",
  FRAME_CLIPPING_DISABLED: "畫框渲染：已停用",
  FRAME_CLIP_NOTICE_ENABLED: "畫框裁切：已啟用",
  FRAME_CLIP_NOTICE_DISABLED: "畫框裁切：已停用",
  ARROW_BINDING_INVERSE_MODE:
    "反轉模式：預設方向按鍵已停用。需要時請使用 Ctrl/CMD 臨時啟用。",
  ARROW_BINDING_NORMAL_MODE:
    "正常模式：方向鍵已啟用。需要時請使用 Ctrl/CMD 臨時停用。",
  WARNING_SERIOUS_ERROR:
    "警告：Excalidraw 遇到了未知的問題!\n\n" +
    "您最近的更改可能無法儲存。\n\n" +
    "為了安全起見，請按以下步驟操作：\n" +
    "1) 使用 Ctrl/CMD+A 選擇您的繪圖，然後使用 Ctrl/CMD+C 進行複製。\n" +
    "2) 然後在新窗格中，透過 Ctrl/CMD 點選 Excalidraw 功能區按鈕建立一個空白繪圖。\n" +
    "3) 最後，使用 Ctrl/CMD+V 將您的作品貼上到新檔案中。",
  ARIA_LABEL_TRAY_MODE:
    "切換 3 種 UI 模式：完整模式（桌面端）、緊湊模式、托盤模式。手機端只有手機端模式。",
  TRAY_TRAY_MODE: "切換 UI 模式",
  TRAY_SCRIPT_LIBRARY: "指令碼庫",
  TRAY_SCRIPT_LIBRARY_ARIA: "瀏覽 Excalidraw 指令碼庫",
  TRAY_EXPORT: "匯出繪圖…",
  TRAY_EXPORT_ARIA: "匯出繪圖為 PNG、SVG、或 Excalidraw",
  TRAY_SAVE: "儲存",
  TRAY_SWITCH_TO_MD: "開啟為 Markdown",
  TRAY_SWITCH_TO_MD_ARIA: "切換至 Markdown 檢視模式",
  MASK_FILE_NOTICE: "這是一個蒙版影像。長按本提示觀看幫助影片。",
  INSTALL_SCRIPT_BUTTON: "安裝或更新 Excalidraw 指令碼",
  OPEN_AS_MD: "開啟為 Markdown",
  EXPORT_IMAGE: `匯出為圖片`,
  SHOW_TAB_TITLEBAR_BUTTONS: "顯示標籤頁標題欄按鈕",
  OPEN_LINK: "開啟所選元素裡的連結 \n（按住 Shift 在新面板開啟）",
  EXCALIDRAW_SIDEPANEL: "Excalidraw 側邊面板",
  SIDEPANEL_POPOUT_NAME: "在獨立視窗中開啟 Excalidraw 側邊面板",
  SIDEPANEL_POPOUT_DESC: "在桌面端啟用後，下次顯示 Excalidraw 側邊面板時會在獨立視窗中開啟。停用後，面板會停駐回側邊欄，但不會展開側邊欄。之後手動移動的位置會保留。",
  LINK_BUTTON_CLICK_NO_TEXT: "請選擇一個包含內部或外部連結的元素。\n",
  LINEAR_ELEMENT_LINK_CLICK_ERROR:
    `箭頭和線條元素的連結無法透過 ${labelCTRL()} + 點選元素來跳轉，因為這也會啟用線條編輯器。\n` +
    `請使用右鍵上下文選單開啟連結，或點選元素右上角的連結指示器。\n`,
  FILENAME_INVALID_CHARS: '檔名不能包含以下符號： * " \\ < > : | ? #',
  FORCE_SAVE: "儲存（同時更新嵌入了該繪圖的 Markdown 文件）",
  RAW: "正以 RAW 模式顯示連結\n點選切換到 PREVIEW 模式",
  PARSED: "正以 PREVIEW 模式顯示連結\n點選切換到 RAW 模式",
  NOFILE: "Excalidraw（沒有檔案）",
  COMPATIBILITY_MODE:
    "*.excalidraw 是相容舊版的繪圖檔案格式。需要轉換為新格式才能解鎖本外掛的全部功能。",
  CONVERT_FILE: "轉換為新格式",
  DRAWING_LOAD_ERROR_TITLE: "無法載入繪圖：{filename}",
  DRAWING_LOAD_ERROR_MESSAGE: "此檔案無法作為 Excalidraw 繪圖載入。",
  DRAWING_LOAD_ERROR_NO_BACKUP: "此裝置上沒有可用的本機備份。",
  DRAWING_LOAD_ERROR_CACHE_WAIT: "本機備份快取仍在載入。選取 OK 以再次檢查，或選取取消以繼續。",
  DRAWING_LOAD_ERROR_BACKUP_AVAILABLE: "有可用的本機備份。是否載入？",
  DRAWING_LOAD_ERROR_MORE_INFO: "更多資訊",
  DRAWING_LOAD_ERROR_DISMISS: "關閉",
  DRAWING_LOAD_ERROR_REPORTED_ERROR: "回報的錯誤",
  DRAWING_LOAD_ERROR_DETAILS: "包含 excalidraw-plugin 前置屬性的筆記會被視為 Excalidraw 繪圖。如果繪圖資料區段缺失或格式錯誤，就無法載入繪圖。一般 Markdown 筆記也可能因誤操作而包含此屬性。\n\n同步衝突或裝置之間的資料協調遭到中斷，是繪圖 JSON 格式錯誤的一種可能原因。僅憑錯誤訊息無法確定原因。\n\n本機備份可能包含可讀取的較早繪圖版本。備份分別儲存在各裝置上，因此最後編輯繪圖的裝置可能有較新的備份。載入備份會取代繪圖檔案。此資訊視窗不會變更檔案。",
  BACKUP_AVAILABLE:
    "載入繪圖檔案時出錯，可能是由於 Obsidian 在上次儲存時意外退出了（移動裝置上更容易發生這種意外）。<br><br><b>好訊息：</b>這臺裝置上存在備份。您是否想要恢復本裝置上的備份？<br><br>（我建議您先嚐試在最近使用過的其他裝置上開啟該繪圖，以檢查是否有更新的備份。）",
  BACKUP_SAVE_AS_FILE:
    "此繪圖為空。但有一個非空的備份可用。您想將其恢復為新檔案並在新標籤頁中開啟嗎？",
  BACKUP_SAVE: "恢復",
  BACKUP_DELETE: "刪除備份",
  BACKUP_CANCEL: "取消",
  CACHE_NOT_READY:
    "抱歉，載入繪圖檔案時出錯。<br><br><mark>現在有耐心，將來更省心。</mark><br><br>外掛有備份機制，但您似乎剛開啟 Obsidian，需要等待一分鐘或更長的時間來讀取快取。快取讀取完畢時，您會在右上角收到通知。<br><br>請點選 OK 並耐心等待，或者，選擇點選取消後手動修復檔案。<br>",
  OBSIDIAN_TOOLS_PANEL: "Obsidian 工具面板",
  ERROR_SAVING_IMAGE:
    "獲取圖片時發生未知錯誤。可能是由於某種原因，圖片不可用或拒絕了 Obsidian 的獲取請求。",
  WARNING_PASTING_ELEMENT_AS_TEXT: "不能將 Excalidraw 元素貼上為文字元素！",
  USE_INSERT_FILE_MODAL: "使用“嵌入檔案”功能來嵌入 Markdown 文件",
  RECURSIVE_INSERT_ERROR:
    "不能將影像的一部分嵌入到此影像中，因為這可能導致無限迴圈。",
  CONVERT_TO_MARKDOWN: "轉存為 Markdown 文件（並嵌入當前繪圖）",
  SELECT_TEXTELEMENT_ONLY: "只選擇文字元素（非容器）",
  REMOVE_LINK: "移除文字元素連結",
  WELCOME_RANK_NEXT: "張繪圖之後，到達下一等級！",
  WELCOME_RANK_LEGENDARY: "您已是繪圖大師，續寫傳奇吧！",
  WELCOME_COMMAND_PALETTE: '在命令面板中輸入 "Excalidraw"',
  WELCOME_OBSIDIAN_MENU: "瀏覽右上角的 Obsidian 選單",
  WELCOME_SCRIPT_LIBRARY: "訪問指令碼庫",
  WELCOME_HELP_MENU: "點選漢堡選單（三橫線）獲取幫助",
  WELCOME_YOUTUBE_ARIA: "Visual PKM 的 YouTube 頻道",
  WELCOME_YOUTUBE_LINK: "檢視 Visual PKM 的 YouTube 頻道",
  WELCOME_SYM_ARIA: "學習 Excalidraw，掌握 PKM，加入社群",
  WELCOME_SYM_LINK: "學習 Excalidraw，掌握 PKM，加入社群",
  WELCOME_TWITTER_ARIA: "在 Twitter 上關注我",
  WELCOME_TWITTER_LINK: "在 Twitter 上關注我",
  WELCOME_DONATE_ARIA: "捐贈以支援 Excalidraw-Obsidian",
  WELCOME_DONATE_LINK: "感謝並支援此外掛。",
  SAVE_IS_TAKING_LONG: "儲存您之前的檔案花費的時間較長，請稍候…",
  SAVE_IS_TAKING_VERY_LONG:
    "為了更好的效能，請考慮將大型繪圖拆分成幾個較小的檔案。",

  //ContentSearcher.ts
  SEARCH_COPIED_TO_CLIPBOARD: "Markdown 內容已複製到剪貼簿",
  SEARCH_COPY_TO_CLIPBOARD_ARIA:
    "將整個設定對話方塊以 Markdown 格式複製到剪貼簿。適合與 ChatGPT 等工具配合使用進行搜尋和理解。",
  SEARCH_SHOWHIDE_ARIA: "顯示/隱藏搜尋欄",
  SEARCH_NEXT: "下一個",
  SEARCH_PREVIOUS: "上一個",
  SETTINGS_TOOLBAR_COPY: "複製設定",
  SETTINGS_TOOLBAR_NOTEBOOKLM: "NotebookLM",
  SETTINGS_TOOLBAR_BUGS: "問題",
  SETTINGS_TOOLBAR_WIKI: "Wiki",
  SETTINGS_TOOLBAR_YOUTUBE: "YouTube",
  SETTINGS_TOOLBAR_LEARN: "學習",
  SETTINGS_TOOLBAR_FOLLOW: "Twitter",
  SETTINGS_TOOLBAR_READ: "閱讀書籍",
  SETTINGS_TOOLBAR_KOFI: "Ko-fi",
  USE_DECLARATIVE_SETTINGS_NAME: "使用可搜尋設定",
  USE_DECLARATIVE_SETTINGS_DESC:
    "使用 Obsidian 可搜尋的多頁面設定介面。關閉後將使用 Excalidraw 的舊版單頁面設定。需要重新啟動 Obsidian。",

  //settings.ts
  FOLDER_PLACEHOLDER: "e.g.: Excalidraw",
  CROP_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/Cropped",
  ANNOTATE_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/Annotations",
  TEMPLATE_PLACEHOLDER: "e.g.: Excalidraw/Template",
  SCRIPT_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/Scripts",
  FILENAME_PREFIX_PLACEHOLDER: "e.g.: Drawing ",
  CROP_PREFIX_PLACEHOLDER: "e.g.: cropped_",
  CROP_SUFFIX_PLACEHOLDER: "e.g.: _cropped",
  ANNOTATE_PREFIX_PLACEHOLDER: "e.g.: annotated_",
  ANNOTATE_SUFFIX_PLACEHOLDER: "e.g.: _annotated",
  DYNAMICSTYLE_OPTION_NONE: "關閉動態樣式",
  DYNAMICSTYLE_OPTION_COLORFUL: "匹配顏色",
  DYNAMICSTYLE_OPTION_GRAY: "灰色，匹配色調",
  DEFAULT_OPEN_MODE_OPTION_NORMAL: "普通模式",
  DEFAULT_OPEN_MODE_OPTION_ZEN: "禪模式",
  DEFAULT_OPEN_MODE_OPTION_VIEW: "檢視模式",
  DEFAULT_OPEN_MODE_OPTION_VIEW_MOBILE: "普通但手機端為檢視模式",
  DEFAULT_PEN_MODE_OPTION_NEVER: "從不",
  DEFAULT_PEN_MODE_OPTION_MOBILE: "僅在 Obsidian 移動端",
  DEFAULT_PEN_MODE_OPTION_ALWAYS: "始終",
  EMBED_PREVIEW_IMAGETYPE_OPTION_PNG: "PNG",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVG: "Native SVG",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVGIMG: "SVG",
  DEFAULT_COLOR_MD_DESC: "CSS 顏色名或 RGB-HEX",
  MD_CSS_PLACEHOLDER: "倉庫中的 CSS 檔名",
  CJK_ASSETS_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/FontAssets",
  DISABLE_CONTEXT_MENU_NAME: "停用 Excalidraw 上下文選單",
  DISABLE_CONTEXT_MENU_DESC:
    "停用 Excalidraw 的上下文選單。這在移動裝置上很有用，因為上下文選單有時會在不需要的時候彈出。",
  NOTEBOOKLM_LINK_ARIA:
    "向 NotebookLM 諮詢有關外掛的幫助。此模型已預載入了我所有的影片轉錄稿、釋出說明和其他幫助內容。與 NotebookLM 聊天，瀏覽我的 250+ 影片和 Excalidraw 檔案。",
  EXCALIDRAW_MASTERY: "Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_ARIA: "開啟 Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_HTML: `<p><b>在各種開關和選單裡找不著北？</b></p><p>Excalidraw 是一款為高強度工作流打造的 Visual PKM 強力工具，適合 <b>Visual-First Daily Notes</b>、深度 <b>PDF 研究</b>、<b>自動化</b>、<b>AI 整合</b> 和 <b>Visual Zettelkasten</b>。但強大能力也伴隨著複雜度。</p><p>跳過反覆試錯。<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EM}" target="_blank">👉 加入 Excalidraw Mastery</a>，一步一步學會這些具體配置。減少工具摩擦，與視覺思維社群夥伴一起掌握知識！</p>`,
  EXCALIDRAW_MASTERY_PROMO_SHOW: "顯示",
  EXCALIDRAW_MASTERY_PROMO_HIDE: "隱藏",
  LINKS_BUGS_ARIA: "在外掛的 GitHub 頁面報告錯誤和提交功能請求",
  LINKS_BUGS: "報告錯誤",
  LINKS_YT_ARIA: "訪問我的 YouTube 頻道學習視覺思維和 Excalidraw",
  LINKS_YT: "在 YouTube 學習",
  LINKS_JOIN_SYM_ARIA: "學習 Excalidraw，掌握視覺思維，加入社群",
  LINKS_JOIN_SYM: "學習 Excalidraw",
  LINKS_TWITTER: "關注我",
  LINKS_BOOK_ARIA: "閱讀我的視覺思維著作《Sketch Your Mind》",
  LINKS_BOOK: "閱讀書籍",
  LINKS_WIKI: "外掛維基",
  LINKS_WIKI_ARIA: "瀏覽 Excalidraw 外掛維基",

  RELEASE_NOTES_NAME: "顯示更新說明",
  RELEASE_NOTES_DESC:
    `<b>開啟：</b>每次更新本外掛後，顯示最新發行版本的說明。<br>` +
    `<b>關閉：</b>您仍可以在 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES}">GitHub</a> 上閱讀更新說明。`,
  WARN_ON_MANIFEST_MISMATCH_NAME: "警告外掛更新不完整",
  WARN_ON_MANIFEST_MISMATCH_DESC:
    "檢查已安裝的 Excalidraw 執行檔是否與 Obsidian 外掛列表中顯示的版本一致。如果不一致（通常源於同步不完整），你會看到警告並可以選擇更新。關閉該項可停用檢查。",
  NEWVERSION_NOTIFICATION_NAME: "外掛更新通知",
  NEWVERSION_NOTIFICATION_DESC:
    "<b>開啟：</b>當本外掛存在可用更新時，顯示通知。<br>" +
    "<b>關閉：</b>您需要手動檢查外掛更新（設定 - 第三方外掛 - 檢查更新）。",

  BASIC_HEAD: "基本",
  BASIC_UPDATES_STARTUP_HEAD: "更新與啟動",
  BASIC_UPDATES_STARTUP_DESC: "版本說明、更新檢查與通知，以及啟動歡迎畫面。",
  BASIC_FILES_FOLDERS_HEAD: "檔案與資料夾",
  BASIC_FILES_FOLDERS_DESC:
    "設定繪圖、裁切、註解、範本和 Excalidraw Automate 指令碼的預設資料夾與路徑。",
  BASIC_STENCIL_LIBRARY_HEAD: "素材庫",
  BASIC_STENCIL_LIBRARY_DESC:
    "選擇素材庫資料的儲存位置，並設定其儲存庫資料夾和本機素材庫檔案。",
  BASIC_DESC: `包括：更新說明，更新通知，新繪圖檔案、模板檔案、指令碼檔案的儲存路徑等。`,
  FOLDER_NAME: "Excalidraw 資料夾（區分大小寫！）",
  FOLDER_DESC: "新繪圖的預設儲存路徑。若為空，將在倉庫根目錄中建立新繪圖。",
  CROP_SUFFIX_NAME: "裁剪檔案的字尾",
  CROP_SUFFIX_DESC:
    "裁剪影像時建立的新繪圖檔名的最後部分。" + "如果不需要字尾，請留空。",
  CROP_PREFIX_NAME: "裁剪檔案的字首",
  CROP_PREFIX_DESC:
    "裁剪影像時建立的新繪圖檔名的第一部分。" + "如果不需要字首，請留空。",
  ANNOTATE_SUFFIX_NAME: "標註檔案的字尾",
  ANNOTATE_SUFFIX_DESC:
    "標註影像時建立的新繪圖檔名的最後部分。" + "如果不需要字尾，請留空。",
  ANNOTATE_PREFIX_NAME: "標註檔案的字首",
  ANNOTATE_PREFIX_DESC:
    "標註影像時建立的新繪圖檔名的第一部分。" + "如果不需要字首，請留空。",
  ANNOTATE_PRESERVE_SIZE_NAME: "在標註時保留影像尺寸",
  ANNOTATE_PRESERVE_SIZE_DESC:
    "當在 Markdown 中標註影像時，替換後的影像連結將包含原始影像的寬度。",
  CROP_FOLDER_NAME: "裁剪檔案所在資料夾（區分大小寫！）",
  CROP_FOLDER_DESC:
    "裁剪影像時建立的新繪圖的預設儲存路徑。如果留空，將按照倉庫附件設定建立。",
  ANNOTATE_FOLDER_NAME: "標註檔案所在資料夾（區分大小寫！）",
  ANNOTATE_FOLDER_DESC:
    "標註影像時建立的新繪圖的預設儲存路徑。如果留空，將按照倉庫附件設定建立。",
  FOLDER_EMBED_NAME: "將 Excalidraw 資料夾用於“新建繪圖”系列命令",
  FOLDER_EMBED_DESC:
    "在命令面板中執行“新建繪圖”系列命令時，" +
    "新建的繪圖檔案的儲存路徑。<br>" +
    "<b>開啟：</b>使用上面的 Excalidraw 資料夾。<br><b>關閉：</b>使用 Obsidian 設定的新附件預設位置。",
  TEMPLATE_NAME: "Excalidraw 模板檔案（區分大小寫！）",
  TEMPLATE_DESC:
    "Excalidraw 模板檔案（資料夾）的儲存路徑。<br>" +
    "<b>模板檔案：</b>例如：您的模板在預設的 Excalidraw 資料夾中且檔名是 Template.md，" +
    "則該項應設為 Excalidraw/Template.md 或 Excalidraw/Template（省略 .md 副檔名）。<br>" +
    "如果您在相容模式下使用 Excalidraw，那麼您的模板檔案也必須是舊的 *.excalidraw 格式，" +
    "如 Excalidraw/Template.excalidraw。<br><b>模板資料夾：</b> 您還可以將資料夾設定為模板。" +
    "這時，建立新繪圖時將提示您選擇使用哪個模板。<br>" +
    "<b>專業提示：</b> 如果您正在使用 Obsidian Templater 外掛，您可以將 Templater 程式碼新增到不同的" +
    "Excalidraw 模板中，以自動配置您的繪圖。",
  SCRIPT_FOLDER_NAME: "Excalidraw 自動化指令碼所在資料夾（區分大小寫！）",
  SCRIPT_FOLDER_DESC:
    "此資料夾用於存放 Excalidraw 自動化指令碼。" +
    "您可以在 Obsidian 命令面板中執行這些指令碼，" +
    "還可以為喜歡的指令碼分配熱鍵，就像為其他 Obsidian 命令分配熱鍵一樣。<br>" +
    "該項不能設為倉庫根目錄。",
  AI_HEAD: "AI（實驗性）",
  AI_DESC:
    `OpenAI GPT API 的設定。` +
    `目前 OpenAI API 還處於測試階段，您需要使用自己的 API key。` +
    `建立 OpenAI 賬戶，充值至少 5 美元，生成 API key，` +
    `然後就可以在 Excalidraw 中配置並使用 AI。` +
    `適用於 ExcalidrawAutomate、Mermaid chat、diagram-to-code 以及相關的 AI 功能。舊的 OpenAI 專用 AI 設定會在首次執行時自動遷移到這裡。`,
  AI_ENABLED_NAME: "啟用 AI 功能",
  AI_ENABLED_DESC: "重新開啟 Excalidraw 後生效。",
  AI_VERBOSE_LOGGING_NAME: "啟用詳細 AI 日誌",
  AI_VERBOSE_LOGGING_DESC:
    "將詳細的 AI 請求和回應診斷資訊寫入開發者控制台。除非您正在排查問題，否則請保持關閉。",
  AI_PROVIDER_NAME: "定義可用的提供商",
  AI_PROVIDER_DESC:
    "配置可供下方模型列表使用的提供商。文字、視覺和影像模型各自獨立選擇提供商。",
  AI_PROVIDER_PROFILE_ROW_DESC: "型別：{{providerType}}<br>API：{{apiKey}}",
  AI_PROVIDER_OPTION_OPENAI: "OpenAI",
  AI_PROVIDER_OPTION_ANTHROPIC: "Anthropic / Claude",
  AI_PROVIDER_OPTION_GOOGLE: "Google / Gemini",
  AI_PROVIDER_OPTION_XAI: "xAI / Grok",
  AI_PROVIDER_OPTION_OPENAI_COMPATIBLE: "OpenAI 相容 / 本地",
  AI_PROVIDER_API_KEY_SET: "已配置",
  AI_PROVIDER_API_KEY_NOT_SET: "未配置",
  AI_PROVIDER_EDIT: "編輯提供商",
  AI_PROVIDER_ADD: "新增提供商",
  AI_PROVIDER_REMOVE: "刪除提供商",
  AI_PROVIDER_RESTORE_DEFAULTS: "恢復預設提供商",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_NAME: "文字與多模態模型",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_DESC:
    "用於文字聊天和影像理解請求的模型，例如 Mermaid chat、diagram-to-code 和線框圖分析。<br>提供商：{{provider}}（{{providerType}}）<br>API key：{{apiKey}}<br>模型名稱：{{model}}<br>Endpoint：{{endpoint}}<br>多模態支援：{{multimodalSupport}}",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_NAME: "影像模型",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_DESC:
    "用於影像生成、基於提示詞的影像變換和蒙版編輯的模型。使用“編輯”“新增”“刪除”按鈕修改列表。<br>提供商：{{provider}}（{{providerType}}）<br>API key：{{apiKey}}<br>模型名稱：{{model}}<br>支援的解析度：{{sizes}}<br>提示詞影像變換：{{supportsPromptImageTransforms}}<br>蒙版編輯：{{supportsMaskImageEdits}}",
  AI_MODEL_CONFIG_DERIVED_ENDPOINT: "由所選提供商推導",
  AI_MODEL_EDIT: "編輯模型",
  AI_MODEL_ADD: "新增模型",
  AI_MODEL_REMOVE: "刪除模型",
  AI_MODEL_RESTORE_DEFAULTS: "恢復預設模型",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_NAME: "支援的解析度",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_PLACEHOLDER:
    "1024x1024, 1536x1024, 1024x1536",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_NAME: "提示詞影像變換",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_DESC:
    "當模型支援使用輸入影像加文字提示詞進行非蒙版編輯時，請啟用該項。",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_NAME: "蒙版影像編輯",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_DESC:
    "當模型支援使用蒙版替換輸入影像的區域性區域時，請啟用該項。",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_YES: "是",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_NO: "否",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_ADD_TITLE: "新增影像模型條目",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_EDIT_TITLE: "編輯影像模型條目",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_NAME: "模型 ID",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_DESC:
    "使用提供商暴露的精確模型名稱。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_PLACEHOLDER: "例如：gpt-image-2",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZES_DESC: "每行新增一個支援的解析度。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_LABEL: "解析度",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_ADD_SIZE: "新增解析度",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_REMOVE_SIZE: "刪除",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_REQUIRED: "必須填寫模型 ID。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_REQUIRED: "至少新增一個支援的解析度。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_DUPLICATE_MODEL: "已存在同 ID 的模型條目。",
  AI_PROVIDER_PROFILE_MODAL_ADD_TITLE: "新增提供商配置",
  AI_PROVIDER_PROFILE_MODAL_EDIT_TITLE: "編輯提供商配置",
  AI_PROVIDER_PROFILE_MODAL_NAME_NAME: "配置名稱",
  AI_PROVIDER_PROFILE_MODAL_NAME_DESC: "模型列表中顯示的名稱。",
  AI_PROVIDER_PROFILE_MODAL_NAME_PLACEHOLDER: "e.g.: OpenAI",
  AI_PROVIDER_PROFILE_MODAL_TYPE_NAME: "提供商型別",
  AI_PROVIDER_PROFILE_MODAL_TYPE_DESC: "選擇該配置使用的 API family。",
  // AI credentials and text-model reasoning
  AI_REASONING_NAME: "推理強度",
  AI_REASONING_DESC: "使用 API 預設值或此 OpenAI 模型支援的強度。未知模型僅支援預設值。",
  AI_REASONING_DEFAULT: "預設（API 設定）",
  AI_REASONING_INVALID: "所選模型不支援此推理強度。請選擇預設值或支援的等級。",
  API_KEY_SOURCE_NAME: "API 金鑰儲存",
  API_KEY_SOURCE_DESC: "設定中的金鑰經過混淆，不以明文儲存。混淆可逆，並非加密。選擇 SecretStorage 會從 Excalidraw 設定中移除已儲存的金鑰。",
  API_KEY_SOURCE_SETTINGS: "混淆後的設定（隨儲存庫同步）",
  API_KEY_SOURCE_SECRET: "Obsidian SecretStorage（此裝置）",
  API_KEY_SECRET_NAME: "機密",
  API_KEY_SECRET_DESC: "選擇在 Obsidian 設定中管理的機密。儲存庫僅儲存其名稱；請在每台裝置上設定該機密。需要 Obsidian 1.11.4 或更新版本。",
  API_KEY_SECRET_SELECT: "選擇機密",
  API_KEY_MISSING: "沒有可用的 API 金鑰。請在 Excalidraw 設定中輸入金鑰，或選擇此裝置上設定的機密。",
  AI_REASONING_NONE: "無",
  AI_REASONING_MINIMAL: "最低",
  AI_REASONING_LOW: "低",
  AI_REASONING_MEDIUM: "中",
  AI_REASONING_HIGH: "高",
  AI_REASONING_XHIGH: "極高",
  AI_REASONING_MAX: "最高",

  AI_PROVIDER_PROFILE_MODAL_API_KEY_NAME: "API key",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_DESC:
    "設定中的金鑰經過混淆，不以明文儲存。混淆可逆，並非加密。選擇 SecretStorage 會從 Excalidraw 設定中移除已儲存的金鑰。",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_PLACEHOLDER: "提供商 API key",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_NAME: "Base URL",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_DESC: "用於推導 endpoints 的基礎地址。",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_PLACEHOLDER:
    "e.g.: http" + "s://api.openai" + ".com/v1",
  AI_PROVIDER_PROFILE_MODAL_OPENAI_COMPATIBLE_HINT:
    "對於本地的 OpenAI 相容 LLM，如果無需真實的 API key，請填寫一個虛擬 key，以便 Excalidraw 識別為已配置。",
  AI_PROVIDER_PROFILE_MODAL_NAME_REQUIRED: "必須填寫提供商配置名稱。",
  AI_PROVIDER_PROFILE_MODAL_DUPLICATE_NAME: "已存在同名的提供商配置。",
  AI_MODEL_CONFIG_MODAL_NAME_NAME: "條目名稱",
  AI_MODEL_CONFIG_MODAL_NAME_DESC: "模型列表中顯示的名稱。",
  AI_MODEL_CONFIG_MODAL_NAME_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_PROVIDER_NAME: "提供商",
  AI_MODEL_CONFIG_MODAL_PROVIDER_DESC: "選擇模型使用的提供商配置。",
  AI_MODEL_CONFIG_MODAL_MODEL_NAME: "模型名稱",
  AI_MODEL_CONFIG_MODAL_MODEL_DESC: "傳送至 API 的精確模型名稱。",
  AI_MODEL_CONFIG_MODAL_MODEL_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_NAME: "Endpoint 覆蓋",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_DESC:
    "獨立的完整介面地址覆蓋。留空則由所選提供商配置推導。",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_PLACEHOLDER: "可選的完整 endpoint",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_NAME: "多模態支援",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_DESC:
    "允許該文字模型接收影像輸入，用於分析和 diagram-to-code 類任務。",
  AI_MODEL_CONFIG_MODAL_NAME_REQUIRED: "必須填寫條目名稱。",
  AI_MODEL_CONFIG_MODAL_PROVIDER_REQUIRED: "選擇提供商配置。",
  AI_MODEL_CONFIG_MODAL_MODEL_REQUIRED: "必須填寫模型名稱。",
  AI_MODEL_CONFIG_MODAL_DUPLICATE_NAME: "已存在同名的模型條目。",
  AI_TEXT_MODEL_MODAL_ADD_TITLE: "新增文字模型",
  AI_TEXT_MODEL_MODAL_EDIT_TITLE: "編輯文字模型",
  AI_VISION_MODEL_MODAL_ADD_TITLE: "新增視覺模型",
  AI_VISION_MODEL_MODAL_EDIT_TITLE: "編輯視覺模型",
  AI_IMAGE_MODEL_MODAL_ADD_TITLE: "新增影像模型",
  AI_IMAGE_MODEL_MODAL_EDIT_TITLE: "編輯影像模型",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_NAME: "AI 預設 outgoing token 預算",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_DESC:
    "AIRequest.maxOutgoingTokens 的預設值。Excalidraw 以此為近似預算來限制傳送的文字，優先修剪較長的提示詞或較早的聊天歷史。這也會影響隨影像請求傳送的文字。",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_PLACEHOLDER: "例如：8000",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_NAME: "AI 預設 response token 上限",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_DESC:
    "AIRequest.maxTokens 的預設值。它限制模型返回的文字或多模態回應，不影響直接影像生成或影像編輯 endpoints。",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_PLACEHOLDER: "例如：4096",
  // AI Usage Metering - AIUsageModal
  AI_USAGE_MODAL_TITLE: "AI 用量（本次會話）",
  AI_USAGE_MODAL_TEXT_MODELS_HEADING: "文字 / 多模態模型",
  AI_USAGE_MODAL_IMAGE_MODELS_HEADING: "影像生成模型",
  AI_USAGE_MODAL_TABLE_COL_MODEL: "模型",
  AI_USAGE_MODAL_TABLE_COL_INPUT: "輸入 Token",
  AI_USAGE_MODAL_TABLE_COL_OUTPUT: "輸出 Token",
  AI_USAGE_MODAL_TABLE_COL_IMAGE_MODEL: "模型",
  AI_USAGE_MODAL_TABLE_COL_GENERATIONS: "已生成影像數",
  AI_USAGE_MODAL_TABLE_TOTAL: "合計",
  AI_USAGE_MODAL_NO_USAGE: "本次會話尚未發起任何 AI 請求。",
  AI_USAGE_MODAL_SESSION_NOTE: "僅合計當前 Obsidian 會話用量，重啟後將重置。",
  AI_USAGE_MODAL_COPY_MARKDOWN: "複製為 Markdown",
  AI_USAGE_MODAL_COPY_SUCCESS: "用量表已複製到剪貼簿。",
  AI_USAGE_MODAL_COPY_FAILURE: "複製到剪貼簿失敗。",
  AI_USAGE_MODAL_TABLE_MARKDOWN_TITLE: "## AI 用量（本次會話）",
  // AI Usage button - Settings
  AI_USAGE_SETTINGS_BUTTON_NAME: "會話 Token 用量",
  AI_USAGE_SETTINGS_BUTTON_DESC:
    "按模型檢視當前 Obsidian 會話的 AI Token 消耗明細。重啟後將重置。",
  SAVING_HEAD: "儲存",
  SAVING_STORAGE_AUTOSAVE_HEAD: "儲存與自動儲存",
  SAVING_STORAGE_AUTOSAVE_DESC:
    "控制繪圖 JSON 壓縮，並選擇桌面版和行動版的自動儲存間隔。",
  SAVING_DESC: "包括：壓縮，自動儲存的時間間隔，檔案的命名格式和副檔名等。",
  COMPRESS_NAME: "壓縮 Excalidraw JSON",
  COMPRESS_DESC:
    `Excalidraw 預設將元素記錄為 JSON 格式。開啟該項，可將元素的 JSON 資料以 Base64 編碼` +
    `(使用 <a href="${URLs.PIEROXY_NET_BLOG_PAGES_LZ_STRING_INDEX_HTML}">LZ-String</a> 演算法)。` +
    `這樣一方面可以避免原來的明文 JSON 資料干擾 Obsidian 的文字搜尋結果，` +
    `另一方面減小了繪圖檔案的體積。<br>` +
    `當您透過選單按鈕或命令將繪圖切換至 Markdown 檢視模式時，` +
    `資料將被解碼回 JSON 格式以便閱讀和編輯；` +
    `而當您切換回 Excalidraw 模式時，資料就會被再次編碼。<br>` +
    `開啟該項後，對於之前已存在但未壓縮的繪圖檔案，` +
    `需要重新開啟並儲存才能生效。`,
  DECOMPRESS_FOR_MD_NAME: "在 Markdown 檢視中解壓縮 Excalidraw JSON",
  DECOMPRESS_FOR_MD_DESC:
    "透過啟用此功能，Excalidraw 將在切換到 Markdown 檢視時自動解壓縮繪圖 JSON。" +
    "這將使您能夠輕鬆閱讀和編輯 JSON 字串。" +
    "一旦您切換回 Excalidraw 檢視並儲存繪圖（Ctrl+S），繪圖將再次被壓縮。<br>" +
    "我建議關閉此功能，因為這可以獲得更小的檔案尺寸，並避免在 Obsidian 搜尋中出現不必要的結果。" +
    "您始終可以使用命令面板中的“Excalidraw: 解壓縮當前 Excalidraw 檔案”命令" +
    "在需要閱讀或編輯時手動解壓縮繪圖 JSON。",
  AUTOSAVE_INTERVAL_DESKTOP_NAME: "桌面端自動儲存時間間隔",
  AUTOSAVE_INTERVAL_DESKTOP_DESC:
    "每隔多長時間自動儲存一次。如果繪圖檔案沒有發生改變，將不會儲存。" +
    "當 Obsidian 應用內的焦點離開活動檔案，如關閉某個標籤頁、點選功能區、切換到其他標籤頁等時，也會觸發自動儲存；" +
    "直接退出 Obsidian 應用（不管是結束程式還是點關閉按鈕）不會觸發自動儲存。",
  AUTOSAVE_INTERVAL_MOBILE_NAME: "移動端自動儲存時間間隔",
  AUTOSAVE_INTERVAL_MOBILE_DESC:
    "建議在移動端設定更短的時間間隔。" +
    "當 Obsidian 應用內的焦點離開活動檔案時，也會觸發自動儲存；" +
    "直接退出 Obsidian 應用（在應用切換器中劃掉）不會觸發自動儲存。" +
    "此外，當您切換到其他應用時，有時系統會自動清理 Obsidian 後臺以釋放資源。這種情況下，自動儲存會失效。",
  FILENAME_HEAD: "檔名",
  FILENAME_GROUP_DESC:
    "設定新建、嵌入、裁切和註解繪圖檔名的產生方式。",
  FILENAME_DESC: `<p>點選閱讀 <a href="${URLs.MOMENTJS_COM_DOCS}">日期和時間格式參考</a>。</p>`,
  FILENAME_SAMPLE: "“新建繪圖”系列命令建立的檔名如：",
  FILENAME_EMBED_SAMPLE:
    "“新建繪圖並嵌入到當前 Markdown 文件中”系列命令建立的檔名如：",
  FILENAME_PREFIX_NAME: "“新建繪圖”系列命令建立的檔名字首",
  FILENAME_PREFIX_DESC: "“新建繪圖”系列命令建立的檔名的第一部分",
  FILENAME_PREFIX_EMBED_NAME:
    "“新建繪圖並嵌入到當前 Markdown 文件中”系列命令建立的檔名字首",
  FILENAME_PREFIX_EMBED_DESC:
    "執行“新建繪圖並嵌入到當前 Markdown 文件中”系列命令時，" +
    "建立的繪圖檔名是否以當前檔名作為字首？<br>" +
    "<b>開啟：</b>是。<b>關閉：</b>否。",
  FILENAME_POSTFIX_NAME:
    "“新建繪圖並嵌入到當前 Markdown 文件中”系列命令建立的檔名的中間部分",
  FILENAME_POSTFIX_DESC:
    "介於檔名字首和日期時間之間的文字。僅對“新建繪圖並嵌入到當前 Markdown 文件中”系列命令建立的繪圖生效。",
  FILENAME_DATE_NAME: "檔名裡的日期時間",
  FILENAME_DATE_DESC: "檔名的最後一部分。允許留空。",
  FILENAME_EXCALIDRAW_EXTENSION_NAME: "副檔名（.excalidraw.md 或 .md）",
  FILENAME_EXCALIDRAW_EXTENSION_DESC:
    "該項在非 Excalidraw Markdown 文件（相容模式）不會生效。<br>" +
    "<b>開啟：</b>使用 .excalidraw.md 作為副檔名。<br><b>關閉：</b>使用 .md 作為副檔名。",
  DISPLAY_HEAD: "介面 & 行為",
  DISPLAY_DESC:
    "包括：左手模式、動態樣式、匹配 Excalidraw 和 Obsidian 主題、預設執行模式等。",
  DISPLAY_EDITOR_PREVIEWS_HEAD: "編輯與預覽",
  DISPLAY_EDITOR_PREVIEWS_DESC:
    "設定畫布編輯手勢，以及 Excalidraw 檔案在閱讀模式和懸停預覽中的顯示方式。",
  OVERRIDE_OBSIDIAN_FONT_SIZE_NAME: "限制 Obsidian 字型大小為編輯器文字",
  OVERRIDE_OBSIDIAN_FONT_SIZE_DESC:
    "Obsidian 的自定義字型大小設定會影響整個介面，包括 Excalidraw 和依賴預設字型大小的主題。" +
    "啟用該項將限制字型大小更改為編輯器文字，這將改善 Excalidraw 的外觀。" +
    "如果啟用後發現介面的某些部分看起來不正確，請嘗試關閉該項。",
  DYNAMICSTYLE_NAME: "動態樣式",
  DYNAMICSTYLE_DESC: "根據繪圖顏色自動調整 Excalidraw 介面顏色",
  LEFTHANDED_MODE_NAME: "左手模式",
  LEFTHANDED_MODE_DESC:
    "目前只在托盤模式下生效。控制托盤（繪圖工具屬性頁）位置。" +
    "<br><b>開啟：</b>左手模式 - 位於右側。<b>關閉：</b>右手模式 - 位於左側。",
  IFRAME_MATCH_THEME_NAME: "使 Embeddable 匹配 Excalidraw 主題",
  IFRAME_MATCH_THEME_DESC:
    "<b>開啟：</b>當 Obsidian 和 Excalidraw 一個使用深色主題、一個使用淺色主題時，" +
    "開啟該項後，以互動形式嵌入到繪圖中的元素將會匹配 Excalidraw 主題。<br>" +
    "<b>關閉：</b>如果您想要 Embeddable 匹配 Obsidian 主題，請關閉該項。",
  MATCH_THEME_NAME: "使新建的繪圖匹配 Obsidian 主題",
  MATCH_THEME_DESC:
    "如果 Obsidian 使用深色主題，新建的繪圖檔案也將使用深色主題。<br>" +
    "但是若設定了模板，新建的繪圖檔案將跟隨模板主題；另外，此功能不會作用於已有的繪圖。" +
    "<br><b>開啟：</b>跟隨 Obsidian 主題。<br><b>關閉：</b>跟隨模板主題。",
  MATCH_THEME_ALWAYS_NAME: "使已有的繪圖匹配 Obsidian 主題",
  MATCH_THEME_ALWAYS_DESC:
    "如果 Obsidian 使用深色主題，則繪圖檔案也將以深色主題開啟；反之亦然。" +
    "<br><b>開啟：</b>匹配 Obsidian 主題。<br><b>關閉：</b>採用上次儲存時的主題。",
  MATCH_THEME_TRIGGER_NAME: "Excalidraw 主題跟隨 Obsidian 主題變化",
  MATCH_THEME_TRIGGER_DESC:
    "開啟該項，則切換 Obsidian 的深色/淺色主題時，已開啟的 Excalidraw 面板的主題會隨之改變。" +
    "<br><b>開啟：</b>跟隨主題變化。<br><b>關閉：</b>不跟隨主題變化。",
  DEFAULT_OPEN_MODE_NAME: "Excalidraw 的預設執行模式",
  DEFAULT_OPEN_MODE_DESC:
    "設定 Excalidraw 的執行模式：普通模式（Normal）/禪模式（Zen）/檢視模式（View）。<br>" +
    "可為某個繪圖單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-default-mode: normal/zen/view</code> 的鍵值對。",
  PHONE_FOOTER_SAFE_AREA_PADDING_NAME: "手機端控制項額外底部邊距",
  PHONE_FOOTER_SAFE_AREA_PADDING_DESC:
    "為 Excalidraw 底部控制項新增額外底部空白邊距，保持縮放和撤銷按鈕位於系統導航欄上方。僅在手機端生效。",
  TABLET_FOOTER_SAFE_AREA_PADDING_NAME: "平板端控制項額外底部邊距",
  TABLET_FOOTER_SAFE_AREA_PADDING_DESC:
    "為 Excalidraw 底部控制項新增額外底部空白邊距，保持縮放和撤銷按鈕位於系統導航欄上方。僅在平板端生效。",
  DEFAULT_PEN_MODE_NAME: "觸控筆模式（Pen mode）",
  DEFAULT_PEN_MODE_DESC: "開啟繪圖時，是否自動開啟觸控筆模式？",
  ENABLE_DOUBLE_CLICK_TEXT_EDITING_NAME: "啟用雙擊文字建立",
  DISABLE_DOUBLE_TAP_ERASER_NAME: "啟用手寫模式下的雙擊橡皮擦功能",
  DISABLE_SINGLE_FINGER_PANNING_NAME: "啟用手寫模式下的單指平移功能",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_NAME: "在觸控筆模式下顯示十字準星（+）",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_DESC:
    "在觸控筆模式下使用塗鴉功能會顯示十字準星。<b>開啟：</b>顯示。<b>關閉：</b>隱藏。<br>" +
    "效果取決於裝置。十字準星通常在繪圖板、MS Surface 上可見，但在 iOS 上不可見。",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_NAME:
    "滑鼠懸停預覽時 Excalidraw 將渲染為影像",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_DESC:
    "…即使檔案具有 <code>excalidraw-open-md: true</code> 筆記屬性。<br>" +
    "當該項關閉且設定了預設開啟為 Markdown 時，" +
    "懸停預覽將顯示 Markdown 模式的繪圖。<br>" +
    "注意：<b>excalidraw-open-md</b> 不同於 <b>excalidraw-embed-md</b>。如果 <b>excalidraw-embed-md</b> 設定為 true，則懸停預覽始終顯示 Markdown 模式的繪圖，不受該項影響。要強制將嵌入到 Markdown 文件的繪圖渲染為影像，請使用 <code>![[drawing#^as-image]]</code>。",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_NAME:
    "Markdown 模式的 Excalidraw 在閱讀模式將渲染為影像",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_DESC:
    `當您在 Markdown Reading 模式（又名“閱讀繪圖的背景筆記”）時，Excalidraw 繪圖是否渲染為影像。<br>` +
    `該項不會影響：Excalidraw 模式的、嵌入到 Markdown 文件的、或懸停預覽時的繪圖顯示。<br>` +
    `請參閱餘下部分中與 <a href='#${
      TAG_MDREADINGMODE
    }'>Markdown Reading 模式</a> 相關的其他設定。<br>` +
    `⚠️ 關閉並重新開啟 Excalidraw/Markdown 檔案後生效。`,
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_NAME:
    "在 Obsidian 中匯出為 PDF 時 Excalidraw 將渲染為圖片",
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_DESC:
    `該項控制在使用 Obsidian 內建的 <b>匯出為 PDF</b> 功能，如何將 Excalidraw 檔案匯出為 PDF。<br>` +
    `<ul><li><b>啟用：</b>PDF 將包含 Excalidraw 繪圖圖片。</li>` +
    `<li><b>停用：</b>PDF 將包含 Markdown 模式的繪圖。</li></ul>` +
    `注意：該項不會影響 Excalidraw 本身的 PDF 匯出功能。<br>` +
    `請參閱下方 <a href='#${TAG_PDFEXPORT}'>PDF 匯出設定</a>。<br>` +
    `⚠️ 關閉並重新開啟 Excalidraw/Markdown 檔案後生效。`,
  MODES_HEAD: "UI 模式",
  MODES_DESC:
    "選擇不同裝置的 Excalidraw 介面配置、標題列控制項和左右手托盤位置。",
  DESKTOP_UI_MODE_NAME: "桌面端偏好模式",
  DESKTOP_UI_MODE_DESC: "桌面端裝置預設 UI 模式。",
  TABLET_UI_MODE_NAME: "平板端偏好模式",
  TABLET_UI_MODE_DESC: "平板端裝置預設 UI 模式。",
  PHONE_UI_MODE_NAME: "手機端偏好模式",
  PHONE_UI_MODE_DESC: "手機端裝置預設 UI 模式。",
  MODE_FULL: "Desktop-mode",
  MODE_COMPACT: "Compact-mode",
  MODE_TRAY: "Tray-mode",
  MODE_PHONE: "Phone-mode",
  REAPPLY_UI_MODE_BUTTON: "重新應用 UI 模式",
  HOTKEY_OVERRIDE_HEAD: "熱鍵覆蓋",
  HOTKEY_OVERRIDE_GROUP_DESC:
    "管理應優先於衝突 Obsidian 熱鍵的 Excalidraw 按鍵組合。",
  HOTKEY_OVERRIDE_CONTROL_NAME: "管理熱鍵覆蓋",
  HOTKEY_OVERRIDE_DESC:
    `一些 Excalidraw 的熱鍵，如 ${labelCTRL()}+Enter 用於編輯文字，或 ${labelCTRL()}+K 用於建立元素連結，` +
    "與 Obsidian 的熱鍵設定衝突。您在下面新增的熱鍵組合將在使用 Excalidraw 時覆蓋 Obsidian 的熱鍵設定，" +
    `因此如果您希望在 Excalidraw 中預設“編組”，而不是“檢視關係圖譜”（核心外掛 - 關係圖譜），您可以新增 ${labelCTRL()}+G。`,
  THEME_HEAD: "主題和樣式",
  THEME_DESC:
    "控制介面樣式、繪圖和嵌入主題、開啟模式以及行動裝置安全區域間距。",
  ZOOM_AND_PAN_HEAD: "縮放和平移",
  ZOOM_AND_PAN_DESC:
    "設定滑鼠、觸控、開啟、調整大小和縮放範圍行為。",
  DEFAULT_PINCHZOOM_NAME: "允許在觸控筆模式下進行雙指縮放",
  DEFAULT_PINCHZOOM_DESC:
    "在觸控筆模式下使用自由畫筆工具時，雙指縮放可能造成干擾。<br>" +
    "<b>開啟：</b>允許雙指縮放。<b>關閉： </b>禁止雙指縮放。",

  DEFAULT_WHEELZOOM_NAME: "反轉繪圖的滾輪縮放設定",
  DEFAULT_WHEELZOOM_DESC:
    "套用於所有繪圖，並反轉繪圖中的<b>輸入裝置</b>設定（滑鼠滾輪用於縮放還是捲動）。繪圖中的設定僅適用於目前繪圖，也可以儲存到範本中。",

  ZOOM_TO_FIT_NAME: "調整面板尺寸後自動縮放",
  ZOOM_TO_FIT_DESC:
    "調整面板尺寸後，自適應地縮放繪圖。" +
    "<br><b>開啟：</b>自動縮放。<b>關閉：</b>停用自動縮放。",
  ZOOM_TO_FIT_ONOPEN_NAME: "開啟繪圖時自動縮放",
  ZOOM_TO_FIT_ONOPEN_DESC:
    "開啟繪圖檔案時，自適應地縮放繪圖。" +
    "<br><b>開啟：</b>自動縮放。<b>關閉：</b>停用自動縮放。",
  ZOOM_TO_FIT_MAX_LEVEL_NAME: "自動縮放的最高級別",
  ZOOM_TO_FIT_MAX_LEVEL_DESC:
    "自動縮放繪圖時，允許放大的最高級別。該值不能低於 0.5（50%）且不能超過 10（1000%）。",
  ZOOM_STEP_NAME: "縮放增量",
  ZOOM_STEP_DESC:
    "執行縮放操作時，每次縮放的百分比增量。該值越小，控制精度越高，但完成同樣的縮放需要操作更多次。預設：5%。",
  ZOOM_MIN_NAME: "最小縮放",
  ZOOM_MIN_DESC:
    "繪圖縮小（顯示更多內容）的極限。預設：10%。低於 10% 可能不穩定——謹慎調低，出現問題請重置為 10%。",
  ZOOM_MAX_NAME: "最大縮放",
  ZOOM_MAX_DESC:
    "繪圖放大的極限。預設：3000%。通常無需修改，考慮完整性而提供。",
  PEN_HEAD: "手寫筆",
  PEN_DESC: "設定自動手寫筆模式、觸控手勢、橡皮擦和自由繪製十字線。",
  GRID_HEAD: "網格",
  GRID_DESC: "設定網格方向、自動或自訂顏色以及不透明度。",
  GRID_DYNAMIC_COLOR_NAME: "動態網格顏色",
  GRID_DYNAMIC_COLOR_DESC:
    "<b>開啟：</b>更改網格顏色以匹配繪圖顏色。<br><b>關閉：</b>將以下顏色用作網格顏色。",
  GRID_COLOR_NAME: "網格顏色",
  GRID_OPACITY_NAME: "網格不透明度",
  GRID_OPACITY_DESC: "設定網格的不透明度。0 全透明 ⟺ 100 不透明。",
  GRID_DIRECTION_NAME: "網格方向",
  GRID_DIRECTION_DESC:
    "第一個開關顯示/隱藏水平網格，第二個開關顯示/隱藏垂直網格。",
  GRID_HORIZONTAL: "渲染水平網格",
  GRID_VERTICAL: "渲染垂直網格",
  LASER_HEAD: "雷射筆工具（更多工具 > 雷射筆）",
  LASER_DESC: "設定雷射筆顏色及其軌跡淡出的速度和長度。",
  LASER_COLOR: "雷射筆顏色",
  LASER_DECAY_TIME_NAME: "雷射筆消失時間",
  LASER_DECAY_TIME_DESC: "單位是毫秒，預設 1000（即 1 秒）。",
  LASER_DECAY_LENGTH_NAME: "雷射筆軌跡長度",
  LASER_DECAY_LENGTH_DESC: "預設 50。",
  LINKS_HEAD:
    "連結 & 待辦任務（Todo）& 嵌入到繪圖中的 Markdown 文件（MD-Transclusion）",
  LINKS_HEAD_DESC:
    "包括：連結的開啟和顯示，Todo 的顯示，MD-Transclusion 的顯示等。",
  LINKS_DESC:
    `按住 ${labelCTRL()} 並點選包含 <code>[[連結]]</code> 的文字元素可以開啟其中的連結。<br>` +
    "如果所選文字元素包含多個 <code>[[有效的內部連結]]</code> ，只會開啟第一個連結；<br>" +
    "如果所選文字元素包含有效的 URL 連結（如 <code>http" +
    "s://</code> 或 <code>http://</code>），" +
    "外掛會在瀏覽器中開啟連結。<br>" +
    "連結的原始檔被重新命名時，繪圖中相應的 <code>[[內部連結]]</code> 也會同步更新。" +
    "若您不願繪圖中的連結外觀因此而變化，可使用 <code>[[內部連結|別名]]</code>。",
  DRAG_MODIFIER_NAME: "修飾鍵",
  DRAG_MODIFIER_GROUP_DESC:
    "設定連結開啟手勢，以及點擊和拖放操作的平台特定修飾鍵組合。",
  LINK_OPENING_GESTURES_HEAD: "連結開啟手勢",
  LINK_OPENING_GESTURES_DESC:
    "設定嵌入繪圖和檢視模式中的長按延遲與雙擊開啟連結。",
  WEB_BROWSER_DRAG_ACTION_DESC:
    "選擇從網頁瀏覽器拖入連結、圖片、匯入項目和嵌入內容時的修飾鍵組合。",
  LOCAL_FILE_DRAG_ACTION_DESC:
    "選擇從作業系統拖入連結、圖片、匯入項目和嵌入內容時的修飾鍵組合。",
  INTERNAL_DRAG_ACTION_DESC:
    "選擇在 Obsidian 內拖動連結、圖片、完整尺寸圖片和嵌入內容時的修飾鍵組合。",
  PANE_TARGET_DESC: "選擇決定點擊連結開啟位置的修飾鍵組合。",
  MODIFIER_KEY_USAGE_NAME: "設定修飾鍵",
  MODIFIER_KEY_COMBINATIONS: "修飾鍵組合",
  DRAG_MODIFIER_DESC:
    `在您按住點選連結或拖動元素時，可以觸發某些行為。您可以為這些行為新增修飾鍵。` +
    `Excalidraw 不會檢查您的設定是否合理，因此請謹慎設定，避免衝突。` +
    `以下選項在蘋果和非蘋果裝置上區別很大，如果您在多個硬體平臺上使用 Obsidian，需要分別進行設定。` +
    `選項裡的 4 個開關依次代表 ${
      DEVICE.isIOS || DEVICE.isMacOS
        ? "Shift, CMD, OPT, CONTROL."
        : "Shift, Ctrl, Alt, Meta (Win 鍵)。"
    }`,
  LONG_PRESS_DESKTOP_NAME: "長按開啟（電腦端）",
  LONG_PRESS_DESKTOP_DESC:
    "長按開啟在 Markdown 文件中嵌入的 Excalidraw 繪圖。單位：毫秒。",
  LONG_PRESS_MOBILE_NAME: "長按開啟（移動端）",
  LONG_PRESS_MOBILE_DESC:
    "長按開啟在 Markdown 文件中嵌入的 Excalidraw 繪圖。單位：毫秒。",
  DOUBLE_CLICK_LINK_OPEN_VIEW_MODE: "在檢視模式下允許雙擊開啟連結",
  ELEMENT_LINK_SYNC_NAME: "文字元素同步正文連結",
  ELEMENT_LINK_SYNC_DESC:
    "若開啟，Excalidraw 將匹配 2.19.0 之前的行為：始終將正文第一個連結複製到元素連結欄位。匯出 SVG/PNG 僅在元素連結欄位包含單個連結（不包括正文內的連結）時保留連結。開啟：若你依賴正文連結並希望元素連結始終映象第一個連結。關閉：若你獨立管理元素連結，用於標籤、行內連結本體等元資料、或多個連結，如 Dataview 風格的筆記 '(reminds me of:: [[link]]) #noteToSelf'。",
  FOCUS_ON_EXISTING_TAB_NAME: "聚焦於當前標籤頁",
  FOCUS_ON_EXISTING_TAB_DESC:
    "當開啟一個連結時，如果該檔案已經開啟，Excalidraw 將會聚焦到現有的標籤頁上。" +
    "啟用該項時，如果檔案已開啟，將覆蓋“在相鄰面板中開啟”，但“開啟所選繪圖的背景筆記”命令面板操作除外。",
  SECOND_ORDER_LINKS_NAME: "顯示二級連結",
  SECOND_ORDER_LINKS_DESC:
    "在 Excalidraw 中開啟連結時顯示連結及二級連結。二級連結是指向被點選連結的反向連結。" +
    "當使用例如圖示的嵌入連結時，二級連結可以直達組成它的相關筆記，無需點選兩次。" +
    `觀看 <a href="${URLs.YOUTUBE_COM_SHORTS_O_1LS9C6WBY}">這個 YouTube Shorts 影片</a> 以瞭解更多資訊。`,
  ADJACENT_PANE_NAME: "在相鄰面板中開啟",
  ADJACENT_PANE_DESC:
    `按住 ${labelCTRL()}+${labelSHIFT()} 並點選繪圖裡的內部連結時，外掛預設會在新面板中開啟該連結。<br>` +
    "若開啟該項，Excalidraw 會先嚐試尋找已有的相鄰面板（按照右側、左側、上方、下方的順序），" +
    "並在其中開啟該連結。如果找不到，" +
    "再在新面板中開啟。",
  MAINWORKSPACE_PANE_NAME: "在主工作區中開啟",
  MAINWORKSPACE_PANE_DESC:
    `按住 ${labelCTRL()}+${labelSHIFT()} 並點選繪圖裡的內部連結時，外掛預設會在當前視窗的新面板中開啟該連結。<br>` +
    "若開啟該項，Excalidraw 會在主工作區的面板中開啟該連結。",
  LINK_BRACKETS_NAME: "在連結的兩側顯示 <code>[[中括號]]</code>",
  LINK_BRACKETS_DESC: `${
    "文字元素處於 PREVIEW 模式時，在內部連結的兩側顯示中括號。<br>" +
    "可為某個繪圖單獨設定該項，方法是在其 frontmatter 中新增如 <code>"
  }${FRONTMATTER_KEYS["link-brackets"].name}: true/false</code> 的鍵值對。`,
  LINK_PREFIX_NAME: "內部連結的字首",
  LINK_PREFIX_DESC: `${
    "文字元素處於 PREVIEW 模式時，如果其中包含連結，則新增此字首。<br>" +
    "可為某個繪圖單獨設定該項，方法是在其 frontmatter 中新增如 <code>"
  }${FRONTMATTER_KEYS["link-prefix"].name}: "📍 "</code> 的鍵值對。`,
  URL_PREFIX_NAME: "外部連結的字首",
  URL_PREFIX_DESC: `${
    "文字元素處於 PREVIEW 模式時，如果其中包含外部連結，則新增此字首。<br>" +
    "可為某個繪圖單獨設定該項，方法是在其 frontmatter 中新增如 <code>"
  }${FRONTMATTER_KEYS["url-prefix"].name}: "🌐 "</code> 的鍵值對。`,
  PARSE_TODO_NAME: "待辦任務（Todo）",
  PARSE_TODO_DESC:
    "將文字元素中的 <code>- [ ]</code> 和 <code>- [x]</code> 字首顯示為方框。",
  TODO_NAME: "未完成專案",
  TODO_DESC: "未完成的待辦專案的符號",
  DONE_NAME: "已完成專案",
  DONE_DESC: "已完成的待辦專案的符號",
  HOVERPREVIEW_NAME: "滑鼠懸停預覽內部連結",
  HOVERPREVIEW_DESC:
    `<b>開啟：</b>在 Excalidraw <u>檢視模式（View）</u>下，滑鼠懸停在 <code>[[內部連結]]</code> 上即可預覽；` +
    "而在<u>普通模式（Normal）</u>下，滑鼠懸停在內部連結右上角的藍色標識上即可預覽。<br>" +
    `<b>關閉：</b>滑鼠懸停在 <code>[[內部連結]]</code> 上，並且按住 ${labelCTRL()} 才能預覽。`,
  LINKOPACITY_NAME: "連結標識的不透明度",
  LINKOPACITY_DESC:
    "含有連結的元素，其右上角的連結標識的不透明度。0 全透明 ⟺ 100 不透明。",
  LINK_CTRL_CLICK_NAME: `按住 ${labelCTRL()} 並點選含有 [[連結]] 或 [別名](連結) 的文字來開啟連結`,
  LINK_CTRL_CLICK_DESC:
    "如果此功能影響到您使用某些原版 Excalidraw 功能，可將其關閉。" +
    `關閉後，您可以使用 ${labelCTRL()} + ${labelMETA()} 或者元素右上角的連結指示器來開啟連結。`,
  TRANSCLUSION_WRAP_NAME: "MD-Transclusion 的折行方式",
  TRANSCLUSION_WRAP_DESC:
    "中的 number 表示嵌入的文字溢位時，在第幾個字元處進行折行。<br>" +
    "此開關控制具體的折行方式。<b>開啟：</b>嚴格在 number 處折行，禁止溢位；" +
    "<b>關閉：</b>允許在 number 位置後最近的空格處折行。",
  TRANSCLUSION_DEFAULT_WRAP_NAME: "MD-Transclusion 的預設折行位置",
  TRANSCLUSION_DEFAULT_WRAP_DESC:
    "您可以在此設定/覆蓋 <code>![[doc#^block]]{number}</code> 中 number 的預設值。<br>" +
    "一般設為 0 即可，表示不設定固定的預設值，" +
    "這樣 Excalidraw 會自動處理折行。",
  PAGE_TRANSCLUSION_CHARCOUNT_NAME: "MD-Transclusion 的最大顯示字元數",
  PAGE_TRANSCLUSION_CHARCOUNT_DESC:
    "透過 <code>![[內部連結]]</code> 或 <code>![](內部連結)</code> 格式，將文件以文字形式嵌入到繪圖中時，" +
    "該文件在繪圖中可顯示的最大字元數量。",
  QUOTE_TRANSCLUSION_REMOVE_NAME: "隱藏 MD-Transclusion 行首的引用符號",
  QUOTE_TRANSCLUSION_REMOVE_DESC:
    "不顯示 MD-Transclusion 中每一行行首的 > 符號，以提高純文字 MD-Transclusion 的可讀性。<br>" +
    "<b>開啟：</b>隱藏 > 符號。<b>關閉：</b>不隱藏 > 符號。<br>注意，由於 Obsidian API 的原因，首行行首的 > 符號不會被隱藏。",
  GET_URL_TITLE_NAME: "使用 oEmbed 獲取頁面標題",
  GET_URL_TITLE_DESC:
    "拖動連結到 Excalidraw 時，使用 <code>http" +
    "s://noembed" +
    ".com/embed?url=</code> 來獲取 HTTPS 頁面標題。",
  LINK_BEHAVIOR_HEAD: "連結行為",
  LINK_BEHAVIOR_DESC:
    "設定連結同步、相關連結、懸停預覽、點擊處理和網頁標題查詢。",
  LINK_USAGE_NAME: "在 Excalidraw 中使用連結",
  LINK_OPENING_HEAD: "窗格和分頁行為",
  LINK_OPENING_DESC:
    "選擇連結是否重複使用、聚焦或切換窗格、分頁和主要工作區。",
  LINK_APPEARANCE_HEAD: "連結外觀",
  LINK_APPEARANCE_DESC: "設定連結顯示時使用的括號、前綴、圖示和不透明度。",
  TODO_HEAD: "待辦事項",
  TODO_GROUP_DESC: "設定待辦事項解析以及未完成和已完成任務使用的圖示。",
  TRANSCLUSION_HEAD: "文字嵌入",
  TRANSCLUSION_DESC:
    "設定嵌入 Markdown 文字的字元限制、換行和引用符號清理。",
  PDF_TO_IMAGE: "以影像形式嵌入到繪圖中的 PDF",
  PDF_TO_IMAGE_SCALE_NAME: "解析度",
  PDF_TO_IMAGE_SCALE_DESC:
    "解析度越高，影像越清晰，但記憶體佔用也越大。" +
    "此外，如果您想要複製這些影像到 Excalidraw.com，可能會超出其 2MB 大小的限制。",
  EMBED_TOEXCALIDRAW_HEAD: "嵌入到繪圖中的檔案",
  EMBED_TOEXCALIDRAW_DESC:
    "包括：以影像形式嵌入到繪圖中的 PDF、以互動或影像形式嵌入到繪圖中的 Markdown 文件等。",
  MD_HEAD: "以影像形式嵌入到繪圖中的 Markdown 文件（MD-Embed）",
  MD_GROUP_DESC:
    "設定以影像呈現的 Markdown 檔案之尺寸、字型、顏色、邊框和 CSS。",
  MD_EMBED_CUSTOMDATA_HEAD_NAME:
    "以互動形式嵌入到繪圖中的 Markdown 文件（MD-Embeddable）",
  MD_EMBED_CUSTOMDATA_GROUP_DESC:
    "設定未來互動式 Markdown 嵌入的編輯方式和預設外觀。",
  MD_EMBED_DEFAULTS_CONTROL_NAME: "互動式 Markdown 預設外觀",
  MD_EMBED_CUSTOMDATA_HEAD_DESC: `以下設定只會影響以後的嵌入。已存在的嵌入保持不變。嵌入框的主題設定位於“介面 & 行為”部分。`,
  MD_EMBED_SINGLECLICK_EDIT_NAME: "單擊編輯嵌入的 Markdown",
  MD_EMBED_SINGLECLICK_EDIT_DESC:
    "單擊以編輯嵌入的 Markdown 文件。" +
    "當此功能關閉時，Markdown 文件將首先以預覽模式開啟，再次單擊切換到編輯模式。",
  MD_TRANSCLUDE_WIDTH_NAME: "MD-Embed 的預設寬度",
  MD_TRANSCLUDE_WIDTH_DESC:
    "該項會影響到折行，以及影像的寬度。<br>" +
    "可為繪圖中的某個 MD-Embed 單獨設定，方法是將繪圖切換至 Markdown 檢視模式，" +
    "並修改相應的 <code>[[Embed 檔名#標題|寬度x最大高度]]</code>。",
  MD_TRANSCLUDE_HEIGHT_NAME: "MD-Embed 的預設最大高度",
  MD_TRANSCLUDE_HEIGHT_DESC:
    "MD-Embed 的高度取決於 Markdown 文件內容的多少，但最大不會超過該值。<br>" +
    "可為繪圖中的某個 MD-Embed 單獨設定，方法是將繪圖切換至 Markdown 檢視模式，並修改相應的 <code>[[Embed 檔名#^塊引ID|寬度x最大高度]]</code>。",
  MD_DEFAULT_FONT_NAME: "MD-Embed 的預設字型",
  MD_DEFAULT_FONT_DESC:
    "可以設為 Virgil、Casadia 或其他有效的 .ttf/.woff/.woff2 字型檔案，如 <code>我的字型.woff2</code>。<br>" +
    "可為某個 MD-Embed 單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-font: 字型名或檔名</code> 的鍵值對。",
  MD_DEFAULT_COLOR_NAME: "MD-Embed 的預設文字顏色",
  MD_DEFAULT_COLOR_DESC:
    `可以填寫 HTML 顏色名，如 steelblue（參考 <a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">HTML Color Names</a>），或者有效的 16 進位制顏色值，如 #e67700，或者任何其他有效的 CSS 顏色。<br>` +
    `可為某個 MD-Embed 單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-font-color: steelblue</code> 的鍵值對。`,
  MD_DEFAULT_BORDER_COLOR_NAME: "MD-Embed 的預設邊框顏色",
  MD_DEFAULT_BORDER_COLOR_DESC:
    `可以填寫 HTML 顏色名，如 steelblue（參考 <a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">HTML Color Names</a>），或者有效的 16 進位制顏色值，如 #e67700，或者任何其他有效的 CSS 顏色。<br>` +
    `可為某個 MD-Embed 單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-border-color: gray</code> 的鍵值對。<br>` +
    `如果您不想要邊框，請留空。`,
  MD_CSS_NAME: "MD-Embed 的預設 CSS 樣式表",
  MD_CSS_DESC:
    "MD-Embed 影像所採用的 CSS 樣式表檔名。需包含副檔名，如 md-embed.css。" +
    "允許使用 Markdown 文件（如 md-embed-css.md），但其內容應符合 CSS 語法。<br>" +
    "如果您要查詢 CSS 所作用的 HTML 節點，請在 Obsidian 開發者控制台（Ctrl+Shift+I）中鍵入命令：" +
    "<code>ExcalidrawAutomate.mostRecentMarkdownSVG</code> —— 這將顯示 Excalidraw 最近生成的 SVG。<br>" +
    "此外，在 CSS 中不能任意地設定字型，您一般只能使用系統預設的標準字型（詳見 README），" +
    "但可以透過上面的選項來額外新增一個自定義字型。<br>" +
    "可為某個 MD-Embed 單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-css: 倉庫中的 CSS 檔案或 CSS 片段</code> 的鍵值對。",
  EMBED_HEAD: "嵌入到 Markdown 文件中的繪圖",
  EMBED_DESC: `包括：嵌入到 Markdown 文件中的繪圖的預覽圖型別（SVG、PNG）、原始檔型別（Excalidraw、SVG、PNG）、快取、影像尺寸、影像主題，以及嵌入的語法等。
    此外，還有自動匯出 SVG 或 PNG 檔案並保持與繪圖檔案狀態同步的設定。`,
  EMBED_PREVIEW_LINKS_HEAD: "預覽、連結與 Canvas",
  EMBED_PREVIEW_LINKS_DESC:
    "選擇預覽和插入檔案的格式、來源連結行為、預留影像及沉浸式 Canvas 嵌入。",
  EMBED_CANVAS: "Obsidian 白板支援",
  EMBED_CANVAS_NAME: "沉浸式嵌入",
  EMBED_CANVAS_DESC:
    "當嵌入繪圖到 Obsidian 白板中時，隱藏節點的邊界和背景。" +
    "注意：如果想要背景完全透明，您依然需要設定匯出背景為透明（關閉“匯出圖片包含背景”）。",
  EMBED_CACHING: "影像快取和渲染最佳化",
  EMBED_CACHING_DESC:
    "調整平行渲染和本機圖片快取、清除快取圖片或備份，並可重用已匯出的預覽。",
  RENDERING_CONCURRENCY_NAME: "影像渲染併發性",
  RENDERING_CONCURRENCY_DESC:
    "用於影像渲染的並行工作執行緒數。增加該值可以加快渲染速度，但可能會減慢系統其他部分的執行速度。" +
    "預設值為 3。如果您的系統性能強大，可以增加該值。",
  IMAGE_CACHE_RETENTION_DAYS_NAME: "本地影像快取保留時間",
  IMAGE_CACHE_RETENTION_DAYS_DESC:
    "清理未使用快取前，Excalidraw 保留渲染資源（如巢狀 Excalidraw 影像和 PDF 頁面）本地快取的天數。" +
    "快取項被讀取時會重新整理其保留時間。<br><br>" +
    "這隻影響當前裝置上 Excalidraw 的本地快取。它<b>不會</b>改變您的庫體積、附件檔案或同步資料量。" +
    "實際影響在於 Obsidian 內部的本地磁碟或瀏覽器儲存佔用。在手機以及瀏覽器儲存配額較緊、剩餘磁碟空間有限的桌面裝置上需要留意。<br><br>" +
    "較小的值會更快回收本地快取空間，但可能導致 PDF 和嵌入繪圖更頻繁地重新渲染。較大的值會保留更久的快取，以換取更快的載入速度。",
  EXPORT_SUBHEAD: "匯出",
  EXPORT_SUBHEAD_DESC:
    "設定 PDF 渲染、匯出的場景資料、影像尺寸、主題與背景、PDF 預設值及自動 PNG/SVG 副本。",
  EMBED_SIZING: "影像尺寸",
  EMBED_SIZING_DESC: "設定嵌入影像的預設尺寸、PNG 縮放比例和匯出邊距。",
  EMBED_THEME_BACKGROUND: "影像的主題和背景色",
  EMBED_THEME_BACKGROUND_DESC:
    "選擇匯出影像的背景和主題，以及預覽是否跟隨 Obsidian 主題。",
  EMBED_IMAGE_CACHE_NAME: "快取轉譯影像與縮圖",
  EMBED_IMAGE_CACHE_DESC:
    "在此裝置上快取 Markdown 嵌入影像及視覺資源中的繪圖縮圖。繪圖或其相依的倉庫檔案發生變更時，快取會重新整理。",
  SCENE_IMAGE_CACHE_NAME: "快取場景中巢狀的繪圖",
  SCENE_IMAGE_CACHE_DESC:
    "Excalidraw 會識別巢狀繪圖及其嵌入倉庫檔案來源的變化，並相應更新快取。" +
    "這將加快渲染過程，特別是在您的場景中有深度巢狀的繪圖時。<br>" +
    "如果您懷疑快取未能正確更新，您可能需要關閉此功能。",
  EMBED_IMAGE_CACHE_CLEAR: "清除快取",
  REFRESH_SCENE_IMAGES: "重新整理目前繪圖中的選取影像或所有影像",
  BACKUP_CACHE_CLEAR: "清除備份",
  BACKUP_CACHE_CLEAR_CONFIRMATION:
    "該操作將刪除所有繪圖檔案的備份。備份是繪圖檔案損壞時的一種補救手段。每次您開啟 Obsidian 時，本外掛會自動清理無用的備份。您確定要現在刪除所有備份嗎？",
  EMBED_REUSE_EXPORTED_IMAGE_NAME: "將之前已匯出圖片作為預覽圖",
  EMBED_REUSE_EXPORTED_IMAGE_DESC:
    `該項與下方“匯出”部分“匯出設定”中的 <a href='#${
      TAG_AUTOEXPORT
    }'>自動匯出 SVG/PNG 副本</a> 選項配合使用。如果嵌入到 Markdown 文件中的繪圖檔案存在同名的 SVG/PNG 副本，則將其作為預覽圖，而不再重新生成。<br>` +
    `該項能夠提高 Markdown 文件的開啟速度，尤其是當嵌入到 Markdown 文件中的繪圖檔案中含有大量圖片或 MD-Embed 時。` +
    `但是，該項也可能導致預覽圖無法立即回應繪圖檔案或者 Obsidian 主題的修改。<br>` +
    `該項僅作用於嵌入到 Markdown 文件中的繪圖。` +
    `該項無法提升繪圖檔案的開啟速度。詳見 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/1.6.23" target='_blank'>此說明</a>。`,
  EMBED_PREVIEW_IMAGETYPE_NAME: "預覽圖的格式",
  EMBED_PREVIEW_IMAGETYPE_DESC:
    `<b>Native SVG：</b>高品質、可互動。<br>` +
    `<b>SVG：</b>高品質、不可互動。<br>` +
    `<b>PNG：</b>高效能、<a href="${URLs.WWW_YOUTUBE_COM_WATCH_1}" target='_blank'>不可互動</a>。`,
  PREVIEW_MATCH_OBSIDIAN_NAME: "預覽圖匹配 Obsidian 主題",
  PREVIEW_MATCH_OBSIDIAN_DESC:
    "開啟該項，則當 Obsidian 處於深色主題時，嵌入到 Markdown 文件中的繪圖的預覽圖也會以深色主題渲染；當 Obsidian 處於淺色主題時，預覽圖也會以淺色主題渲染。<br>" +
    "您可能還需要關閉“匯出圖片包含背景”，來獲得與 Obsidian 更加協調的觀感。",
  EMBED_WIDTH_NAME: "預覽圖的預設寬度",
  EMBED_WIDTH_DESC:
    "嵌入到 Markdown 文件中的繪圖的預覽圖的預設寬度。該項也適用於滑鼠懸停時浮現的預覽圖。<br>" +
    "可為某個要嵌入到 Markdown 文件中的繪圖單獨設定，" +
    "方法是修改相應的內部連結格式為如 <code>![[drawing.excalidraw|100]]</code> 或 <code>[[drawing.excalidraw|100x100]]</code>。",
  EMBED_HEIGHT_NAME: "預覽圖的預設高度",
  EMBED_HEIGHT_DESC:
    "嵌入到 Markdown 文件中的繪圖的預覽圖得預設高度。該項也適用於即時預覽編輯和閱讀模式，以及懸停預覽。" +
    "您可以在使用 <code>![[drawing.excalidraw|100]]</code> 或者 <code>[[drawing.excalidraw|100x100]]</code>" +
    "格式在嵌入影像時指定自定義高度。",
  EMBED_TYPE_NAME: "“嵌入繪圖到當前 Markdown 文件中”系列命令的原始檔型別",
  EMBED_TYPE_DESC:
    `執行“嵌入繪圖到當前 Markdown 文件中”系列命令時，要嵌入繪圖檔案本身，還是嵌入其 SVG 或 PNG 副本。<br>` +
    `如果您想選擇 SVG/PNG 副本，需要先開啟下方“匯出”部分“匯出設定”中的 <a href='#${
      TAG_AUTOEXPORT
    }'>自動匯出 SVG/PNG 副本</a>。<br>` +
    `對於那些沒有現成副本的繪圖，該命令將會插入一條損壞的連結，您需要開啟繪圖檔案並手動匯出副本才能修復。` +
    `也就是說，該項不會自動幫您生成 SVG/PNG 副本，只會引用已有的 SVG/PNG 副本。`,
  EMBED_MARKDOWN_COMMENT_NAME: "將連結作為註釋插入",
  EMBED_MARKDOWN_COMMENT_DESC:
    "在影像下方以 Markdown 連結形式插入原始 Excalidraw 檔案的連結，如 <code>%%[[drawing.excalidraw]]%%</code>。<br>" +
    "除了新增 Markdown 註釋之外，您還可以選擇嵌入的 SVG 或 PNG，並使用命令面板：" +
    "'<code>Excalidraw: 開啟 Excalidraw 繪圖</code>'來開啟該繪圖",
  EMBED_WIKILINK_NAME:
    "“嵌入繪圖到當前 Markdown 文件中”系列命令產生的內部連結型別",
  EMBED_WIKILINK_DESC:
    "<b>開啟：</b>將產生 <code>![[Wiki 連結]]</code>。<b>關閉：</b>將產生 <code>![](Markdown 連結)</code>。",
  EMBED_PLACEHOLDER_NAME: "嵌入佔位影像",
  EMBED_PLACEHOLDER_DESC:
    "如果啟用，當沒有繪圖時，將嵌入佔位影像。如果停用，則不嵌入任何影像。",
  EXPORT_PNG_SCALE_NAME: "匯出 PNG 圖片的比例",
  EXPORT_PNG_SCALE_DESC: "匯出 PNG 圖片的大小比例",
  EXPORT_BACKGROUND_NAME: "匯出圖片包含背景",
  EXPORT_BACKGROUND_DESC: "如果關閉，將匯出透明背景的圖片。",
  EXPORT_PADDING_NAME: "匯出圖片的空白邊距",
  EXPORT_PADDING_DESC:
    "匯出 SVG/PNG 圖片四周的空白邊距。單位：畫素。對於 ![[file#^clippedframe=id]]，邊距被設定為 0。<br>" +
    "增加該值，可以避免在匯出圖片時，圖片邊緣的部分被裁掉。<br>" +
    "可為某個繪圖單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-export-padding: 5</code> 的鍵值對。",
  EXPORT_THEME_NAME: "匯出圖片匹配主題",
  EXPORT_THEME_DESC:
    "匯出與繪圖的深色/淺色主題匹配的圖片。" +
    "如果關閉，深色主題下的匯出圖片將和淺色主題一樣。",
  EXPORT_EMBED_SCENE_NAME: "在匯出圖片中嵌入場景",
  EXPORT_EMBED_SCENE_DESC:
    "在匯出圖片中嵌入 Excalidraw 場景。可以在其 frontmatter 中新增如 <code>excalidraw-export-embed-scene: true/false</code> 的鍵值對來覆蓋該項。" +
    "該項僅在您下次（重新）開啟繪圖時生效。",
  PDF_EXPORT_SETTINGS: "PDF 匯出設定",
  PDF_EXPORT_SETTINGS_DESC:
    "選擇預設 PDF 頁面大小、方向、分頁、邊距、紙張顏色和對齊方式。",
  PDF_EXPORT_DEFAULTS_CONTROL_NAME: "預設 PDF 匯出配置",
  EXPORT_HEAD: "匯出設定",
  EXPORT_AUTOEXPORT_DESC:
    "保持匯出檔案同步，並自動建立 SVG、PNG、淺色和深色版本。",
  SETTINGS_NAVIGATION_OPEN: "開啟",
  SETTINGS_BREADCRUMB_ARIA: "設定路徑",
  SETTINGS_RELATED_AUTOEXPORT_DESC:
    "啟用自動 PNG 或 SVG 副本，使這些格式可在插入檔案類型下拉清單中選擇。",
  SETTINGS_RELATED_EMBED_TYPE_DESC:
    "選擇在文件中嵌入繪圖時插入 Excalidraw、PNG 還是 SVG。",
  EXPORT_SYNC_NAME: "保持 SVG/PNG 檔名與繪圖檔案同步",
  EXPORT_SYNC_DESC:
    "開啟後，當繪圖檔案被重新命名時，外掛將同步更新同資料夾下的同名 .SVG 和 .PNG 檔案。" +
    "當繪圖檔案被刪除時，外掛將自動刪除同資料夾下的同名 .SVG 和 .PNG 檔案。",
  EXPORT_SVG_NAME: "自動匯出 SVG 副本",
  EXPORT_SVG_DESC:
    "自動匯出和繪圖檔案同名的 SVG 副本。" +
    "外掛會將副本儲存到繪圖檔案所在資料夾中。" +
    "在文件中嵌入 SVG 檔案，相比直接嵌入繪圖檔案，具有更強的跨平臺能力。<br>" +
    "此開關開啟時，每次您編輯 Excalidraw 繪圖，其 SVG 檔案副本都會同步更新。<br>" +
    "可為某個繪圖單獨設定，方法是在其 frontmatter 中新增如 <code>excalidraw-autoexport: none/both/svg/png</code>" +
    "的鍵值對。",
  EXPORT_PNG_NAME: "自動匯出 PNG 副本",
  EXPORT_PNG_DESC: "和“自動匯出 SVG 副本”類似，但是匯出格式為 *.PNG。",
  EXPORT_BOTH_DARK_AND_LIGHT_NAME: "同時匯出深色和淺色主題的圖片",
  EXPORT_BOTH_DARK_AND_LIGHT_DESC:
    "若開啟，Excalidraw 將匯出兩個檔案：filename.dark.png（或 .svg）和 filename.light.png（或 .svg）。<br>" +
    "該項可作用於“自動匯出 SVG 副本”、“自動匯出 PNG 副本”，以及其他的手動的匯出命令。",
  COMPATIBILITY_HEAD: "相容性設定",
  COMPATIBILITY_DESC:
    "如果沒有特殊原因（例如：您想同時在 VSCode/Logseq 和 Obsidian 中使用 Excalidraw），建議您使用 Markdown 格式的繪圖檔案，而不是舊的 Excalidraw.com 格式，因為本外掛的很多功能在舊格式中無法使用。",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_NAME: "相容程式碼格式化（Linting）",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_DESC:
    "Excalidraw 對 <code># Excalidraw Data</code> 下的檔案結構非常敏感。文件的自動格式化可能會在 Excalidraw 資料中造成錯誤。" +
    "雖然我已經努力使資料載入對自動格式化變更具有一定的抗性，但這種解決方案並非萬無一失。<br>" +
    "<mark>最好的方法是避免使用不同的外掛對 Excalidraw 檔案進行自動更改。</mark><br>" +
    "如果出於某些合理的原因，您決定忽略我的建議並配置了 Excalidraw 檔案的自動格式化，那麼可以啟用該項。<br>" +
    "<code>## Text Elements</code> 部分對空行很敏感。一種常見的程式碼格式化是在章節標題後新增一個空行。但對於 Excalidraw 來說，這將破壞/改變您繪圖中的第一個文字元素。" +
    "為了解決這個問題，您可以啟用該項。啟用後 Excalidraw 將在 <code>## Text Elements</code> 的開頭新增一個虛擬元素，供自動格式化工具修改。",
  PRESERVE_TEXT_AFTER_DRAWING_NAME: "相容 Zotero 和腳註（footnotes）",
  PRESERVE_TEXT_AFTER_DRAWING_DESC:
    "保留 Excalidraw Markdown 中 <code>## Drawing</code> 部分之後的文字內容。儲存非常大的繪圖時，這可能產生微小的效能影響。",
  SLIDING_PANES_NAME: "支援 Sliding Panes 外掛",
  SLIDING_PANES_DESC:
    "該項需要重啟 Obsidian 才能生效。<br>" +
    `如果您使用 <a href="${URLs.GITHUB_COM_DEATHAU_SLIDING_PANES_OBSIDIAN}" target='_blank'>Sliding Panes 外掛</a>，` +
    "您可以開啟該項來使 Excalidraw 繪圖相容此外掛。<br>" +
    "注意，開啟後會產生一些與 Obsidian 工作空間的相容性問題。<br>" +
    "另外，Obsidian 現在已經原生支援 Stack Tabs（堆疊標籤），基本實現了 Sliding Panes 外掛的功能。",
  EXPORT_EXCALIDRAW_NAME: "自動匯出 Excalidraw 舊格式副本",
  EXPORT_EXCALIDRAW_DESC:
    "和“自動匯出 SVG 副本”類似，但是匯出格式為 *.excalidraw。",
  SYNC_EXCALIDRAW_NAME: "新舊格式繪圖檔案的內容保持同步",
  SYNC_EXCALIDRAW_DESC:
    "如果舊格式（*.excalidraw）繪圖檔案的修改日期比新格式（*.md）更新，" +
    "則根據舊格式檔案的內容來更新新格式檔案。",
  COMPATIBILITY_MODE_NAME: "以舊格式建立新繪圖",
  COMPATIBILITY_MODE_DESC:
    "⚠️ 慎用！99.9% 的情況下您無需開啟該項。" +
    "開啟此功能後，您透過功能區按鈕、命令面板、" +
    "檔案瀏覽器等建立的繪圖都將是舊格式（*.excalidraw）。" +
    "此外，您開啟舊格式繪圖檔案時將不再收到警告訊息。",
  LATEX_DEFAULT_NAME: "插入 LaTeX 時的預設公式",
  LATEX_DEFAULT_DESC:
    "允許留空。允許使用類似 <code>\\color{white}</code> 的格式化表示式。",
  LATEX_PREAMBLE_NAME: "LaTeX 前言檔案（區分大小寫！）",
  LATEX_PREAMBLE_DESC:
    "前言檔案的完整路徑，留空則使用預設值。如果檔案不存在，該項將被忽略。<br><strong>重要：</strong>更改後需要重新載入 Obsidian 才能生效！",
  NONSTANDARD_HEAD: "非 Excalidraw.com 官方支援的特性",
  NONSTANDARD_DESC: `這些特性不受 Excalidraw.com 官方支援。如果在 Excalidraw.com 匯入繪圖，這些特性將會發生不可預知的變化。
    包括：自定義畫筆工具的數量，自定義字型等。`,
  RENDER_TWEAK_HEAD: "渲染最佳化",
  MAX_IMAGE_ZOOM_IN_NAME: "最大圖片放大倍數",
  MAX_IMAGE_ZOOM_IN_DESC:
    "為節省記憶體，並且因為 Apple Safari (Obsidian on iOS) 存在硬編碼的限制，Excalidraw.com 在放大時會限制圖片和大型物件的最大解析度。您可以設定一個倍數來覆蓋這個限制。" +
    "倍數越大，放大後的圖片解析度越高，但記憶體佔用也越大。" +
    "您可以多試幾個設定值。當您放大一張較大的 PNG 圖片時，如果圖片突然從檢視中消失，說明已經達到了極限。預設值為 1。該項對 iOS 無效。",
  CUSTOM_PEN_HEAD: "自定義畫筆",
  CUSTOM_PEN_NAME: "自定義畫筆工具的數量",
  CUSTOM_PEN_DESC:
    "在繪圖上的 Obsidian 選單按鈕旁邊切換自定義畫筆。長按（雙擊）畫筆按鈕可以修改其樣式。",
  EXPERIMENTAL_HEAD: "雜項",
  EXPERIMENTAL_DESC:
    "設定 LaTeX 預設值、檔案類型標記、即時預覽行為、屬性建議，以及實驗性的 Taskbone OCR 整合。",
  EA_HEAD: "Excalidraw 自動化",
  EA_GROUP_DESC:
    "設定 Excalidraw Automate 指令碼、啟動與自動啟動行為、命令連結，以及已安裝指令碼提供的設定。",
  EA_DESC:
    `ExcalidrawAutomate 是用於 Excalidraw 自動化指令碼的 API，但是目前說明文件還不夠完善，` +
    `建議閱讀 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_API_EXCALIDRAWAUTOMATE_D_TS}">ExcalidrawAutomate.d.ts</a> 檔案原始碼，` +
    `參考 <a href="${URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN}">ExcalidrawAutomate How-to</a> 網頁（不過該網頁` +
    `有一段時間未更新了），並開啟下方的欄位建議。欄位建議功能能夠在您鍵入時提示可用的` +
    `函式及相應的引數，而且附帶描述，相當於最新的“文件”。`,
  FIELD_SUGGESTER_NAME: "開啟欄位建議",
  FIELD_SUGGESTER_DESC:
    "開啟後，當您在編輯器中輸入 <code>excalidraw-</code> 或者 <code>ea.</code> 時，會彈出一個帶有函式說明的自動補全提示選單。<br>" +
    "該功能借鑑了 Breadcrumbs 和 Templater 外掛。",
  ALLOW_JS_FILES_NAME: "從 Scripts 資料夾載入 JavaScript 檔案",
  ALLOW_JS_FILES_DESC:
    "啟用後，Excalidraw Automate 會監視並執行 Scripts 資料夾中的 <code>.js</code> 檔案，也允許使用 <code>.js</code> 啟動指令碼。" +
    "預設情況下，Obsidian Sync 不會同步非 Markdown 檔案，Obsidian 不會開啟 <code>.js</code> 檔案進行編輯，檔案總管也會隱藏它們。需要時請在 Obsidian 中啟用<b>同步所有其他檔案類型</b>和<b>顯示所有檔案類型</b>。如果存在同名的 <code>.md</code> 和 <code>.js</code> 指令碼，將使用 Markdown 檔案。",
  STORE_SCRIPTS_AS_JS_NAME: "將下載的指令碼儲存為",
  STORE_SCRIPTS_AS_JS_DESC:
    "選擇指令碼庫新下載與更新在本機使用的檔案類型。無論遠端來源是 <code>.md</code> 或 <code>.js</code>，都會使用此設定。",
  SCRIPT_FILE_EXTENSION_MARKDOWN: "Markdown (.md)",
  SCRIPT_FILE_EXTENSION_JAVASCRIPT: "JavaScript (.js)",
  MIGRATE_SCRIPT_FILES_NAME: "遷移現有指令碼檔案",
  MIGRATE_SCRIPTS_TO_JS_BUTTON: "將現有指令碼遷移為 .js",
  MIGRATE_SCRIPTS_TO_MD_BUTTON: "將現有指令碼遷移為 .md",
  MIGRATE_SCRIPT_FILES_STATUS:
    "有 {eligible} 個指令碼檔案可遷移為 {extension}。{skipped}",
  MIGRATE_SCRIPT_FILES_CONFIRM:
    "繼續前請先備份儲存庫。<br><br><b>{count}</b> 個指令碼檔案將重新命名為 <code>{extension}</code>，釘選指令碼的路徑也會更新。{startup} {skipped}",
  MIGRATE_SCRIPT_FILES_STARTUP_INCLUDED:
    "已設定的啟動指令碼及其設定也會更新。",
  MIGRATE_SCRIPT_FILES_SKIPPED:
    "有 {count} 對同名 .md/.js 檔案不會被遷移。",
  MIGRATE_SCRIPT_FILES_SKIPPED_DETAILS:
    "因目標檔案已存在，已略過 {count} 個指令碼檔案：\n{files}",
  MIGRATE_SCRIPT_FILES_NONE: "找不到可遷移的指令碼檔案。",
  MIGRATE_SCRIPT_FILES_COMPLETE:
    "已將 {count} 個指令碼檔案遷移為 {extension}。",
  MIGRATE_SCRIPT_FILES_FAILED:
    "無法遷移指令碼檔案。已盡可能回復完成的重新命名。",
  ENABLE_ONLOAD_SCRIPTS_NAME: "載入期指令碼（onload）",
  ENABLE_ONLOAD_SCRIPTS_CONFIRMATION:
    "此檔案包含 <code>excalidraw-onload-script</code>。是否啟用載入期指令碼？",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_ENABLE: "啟用指令碼",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_DENY: "不允許",
  ENABLE_ONLOAD_SCRIPTS_DESC:
    "啟用後，Excalidraw 會在你之後開啟的所有繪圖中執行檔案級別的 <code>excalidraw-onload-script</code>，直到你關閉此設定。" +
    "如果你從未知來源下載 Markdown 檔案，這會帶來風險：惡意行為者可以利用 <code>excalidraw-onload-script</code> " +
    "在 Obsidian 中執行任意命令，並且有可能將資料傳輸到網際網路。只有在你信任該檔案及其來源時才啟用此功能。",
  AUTOSTART_SCRIPT_PROMPT:
    "希望在你每次開啟 Excalidraw 繪圖時自動執行。是否允許？",
  AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT:
    "你之後可以在命令選擇區（「自動啟動指令碼」）或設定 → Excalidraw 自動化 → 自動啟動指令碼中變更此設定。",
  AUTOSTART_SCRIPT_ALLOW: "自動啟動",
  AUTOSTART_SCRIPT_DENY: "僅手動啟動",
  AUTOSTART_SCRIPT_ASK_LATER: "每次都詢問",
  AUTOSTART_SCRIPTS_HEAD: "自動啟動指令碼",
  AUTOSTART_SCRIPTS_DESC:
    "指令碼在請求權限以便每次開啟新的 Excalidraw 繪圖時自動執行後會出現在這裡（手動執行一次指令碼即可觸發該請求）。你可以隨時變更指令碼的設定。",
  AUTOSTART_SCRIPTS_EMPTY: "尚無指令碼請求自動啟動權限。",
  AUTOSTART_SCRIPT_FAILED_WARNING: "該指令碼上次自動啟動時失敗了。",
  ENABLE_COMMAND_LINKS_NAME: "啟用命令連結（cmd://）",
  ENABLE_COMMAND_LINKS_CONFIRMATION:
    "此連結會透過 <code>cmd://</code> 觸發 Obsidian 命令。是否啟用命令連結？",
  ENABLE_COMMAND_LINKS_CONFIRM_ENABLE: "啟用命令連結",
  ENABLE_COMMAND_LINKS_CONFIRM_DENY: "不允許",
  ENABLE_COMMAND_LINKS_DESC:
    "啟用後，Excalidraw 將允許以 <code>cmd://</code> 開頭的連結在你之後開啟的繪圖中執行 Obsidian 命令面板動作，直到你關閉此設定。" +
    "如果你開啟未知來源的繪圖，這會帶來風險：惡意繪圖可以讓一次普通點選觸發高許可權命令。" +
    "只有在你信任該檔案及其來源時才啟用此功能。",
  STARTUP_SCRIPT_NAME: "啟動期指令碼（startup）",
  STARTUP_SCRIPT_JS_DISABLED:
    "JavaScript 啟動指令碼已停用。請先在 Excalidraw Automate 設定中啟用 JavaScript 檔案。",
  STARTUP_SCRIPT_DESC:
    "外掛啟動時將自動執行該指令碼，可用於設定 Excalidraw Automate 鉤子。沒有副檔名的路徑使用 Markdown 檔案；啟用 JavaScript 檔案載入後可使用 <code>.js</code> 檔案。",
  STARTUP_SCRIPT_BUTTON_CREATE: "建立啟動期指令碼",
  STARTUP_SCRIPT_BUTTON_OPEN: "開啟啟動期指令碼",
  FILETYPE_NAME: "在檔案瀏覽器中為 excalidraw.md 檔案新增型別識別符號（如 ✏️）",
  FILETYPE_DESC: "可透過下一選項來自定義型別識別符號。",
  FILETAG_NAME: "excalidraw.md 檔案的型別識別符號",
  FILETAG_DESC: "要顯示為型別識別符號的 emoji 或文字。",
  INSERT_EMOJI: "插入 emoji",
  LIVEPREVIEW_NAME: "嵌入繪圖到文件時，模擬嵌入圖片的語法",
  LIVEPREVIEW_DESC:
    "開啟該項，則可在 Obsidian 即時預覽模式的編輯檢視下，用如 <code>![[繪圖|寬度|樣式]]</code> 的語法來嵌入繪圖。<br>" +
    "對於已開啟的文件，需要重新開啟來使設定生效。" +
    "",
  FADE_OUT_EXCALIDRAW_MARKUP_NAME: "淡化 Excalidraw 標記",
  FADE_OUT_EXCALIDRAW_MARKUP_DESC:
    "在 Markdown 檢視模式下，Markdown 註釋 %% " +
    "之後的部分會淡化。文字仍然存在，但視覺雜亂感會減少。請注意，您可以將 %% 放在 # Text Elements 行的上一行，" +
    "這樣，整個 Excalidraw Markdown 都會淡化，包括 # Text Elements。副作用是您將無法在其他 Markdown 筆記中引用文字塊，即 %% 註釋部分之後的內容。這應該不是大問題。" +
    "如果您想編輯 Excalidraw Markdown 指令碼，只需切換至 Markdown 檢視模式並暫時刪除 %% 註釋。",
  EXCALIDRAW_PROPERTIES_NAME: "將 Excalidraw 屬性載入到 Obsidian 的自動提示中",
  EXCALIDRAW_PROPERTIES_DESC:
    "在 Obsidian 的屬性建議中顯示 Excalidraw 屬性。變更這項設定後請重新啟動外掛。" +
    "在 Obsidian 1.16 或更新版本中，註冊在外掛卸載時失效。儲存庫中已儲存的屬性類型會保留。",
  FONTS_HEAD: "字型",
  FONTS_DESC: "管理儲存庫字型、Google 字型、收藏和離線 CJK 字型套件。",
  CUSTOM_FONT_HEAD: "本地字型",
  ENABLE_FOURTH_FONT_NAME: "啟用附加字型 1",
  ENABLE_FOURTH_FONT_DESC:
    "啟用該項將在文字元素的屬性面板的字型列表中新增一個本地字型。" +
    "請注意，使用這個本地字型可能會破壞平臺的獨立性。" +
    "使用自定義字型的檔案在不同倉庫中開啟或在以後開啟時，根據字型設定，可能會以不同的方式呈現。" +
    "此外，在 Excalidraw.com 或其他 Excalidraw 版本中，預設的本地字型字型將使用系統字型。",
  ADDITIONAL_FONTS_NAME: "字型集合",
  ADDITIONAL_FONTS_DESC: "選擇要在選擇器中顯示的已註冊字型。隱藏字型後，繪圖仍會保留對它的參照。",
  FONT_FILE_MISSING: "缺少字型檔案",
  FONT_OPERATION_FAILED: "字型操作失敗。",
  FONT_ASSET_FOLDER: "字型資源資料夾",
  FONT_NETWORK: "字型下載",
  FONT_OFFLINE_ONLY: "僅使用已有字型",
  FONT_IMPORT_RESULT: "無法註冊或移動 {count} 個檔案。可變字型需要固定字形。既有檔案已保留。",
  FONT_POLICY_OFFLINE: "使用內建字型和儲存庫中已有的字型。字型下載已關閉。",
  FONT_POLICY_MANUAL_NAME: "預先下載字型",
  FONT_POLICY_MANUAL: "在字型設定中將 Google 和 CJK 字型下載到儲存庫。",
  FONT_POLICY_SESSION_NAME: "按需載入",
  FONT_POLICY_SESSION: "在需要時取得 Google 和 CJK 字型。Obsidian 可以重複使用瀏覽器快取，字型檔案不會儲存到儲存庫。",
  FONT_POLICY_CACHE_NAME: "按需載入並儲存",
  FONT_POLICY_CACHE: "在需要時取得 Google 和 CJK 字型並儲存到儲存庫。",
  FONT_SETUP_TITLE: "設定額外字型",
  FONT_SETUP_INTRO: "透過這次初始設定，可以加入儲存庫裡的字型檔案，並儲存 Google 字型和中日韓字型以供離線使用。",
  FONT_SETUP_STEPS: "字型設定步驟",
  FONT_SETUP_STEP_TYPES: "字型類別",
  FONT_SETUP_CHOOSE: "選擇字型",
  FONT_SETUP_CONTINUE: "繼續",
  FONT_SETUP_LATER: "稍後設定",
  FONT_SETUP_BACK: "返回",
  FONT_SETUP_FINISH: "完成設定",
  FONT_SETUP_DOWNLOAD_MODE: "設定完成後的下載方式",
  FONT_SETUP_DOWNLOADS: "完成設定時下載",
  FONT_SETUP_RECOMMENDED_DESC: "建議。儲存全部九款字型以供離線使用。",
  FONT_SETUP_VAULT_DESC: "將儲存庫中的字型檔案新增到字型選擇器。",
  FONT_KIND_BUILT_IN: "內建字型",
  FONT_KIND_BUILT_IN_DESC: "隨外掛提供，Excalidraw.com 也支援。",
  FONT_KIND_CJK: "中日韓字型",
  FONT_KIND_CJK_DESC: "為內建手寫字型加入中文、日文和韓文字符。",
  FONT_KIND_COMPATIBLE: "與 Excalidraw.com 相容的 Google 字型",
  FONT_KIND_COMPATIBLE_DESC: "將字型儲存到儲存庫即可離線使用。",
  FONT_KIND_MORE_GOOGLE: "更多 Google 字型",
  FONT_KIND_MORE_GOOGLE_DESC: "Excalidraw.com 可能會使用替代字型顯示。",
  FONT_KIND_VAULT: "儲存庫字型",
  FONT_KIND_VAULT_DESC: "從儲存庫中的檔案新增的字型。",
  FONT_KIND_LEGACY_VAULT_DESC: "儲存庫中的字型檔案，包括舊版的本地字型。",
  FONT_SYSTEM_TITLE: "系統字型（此裝置）",
  FONT_SYSTEM_OVERVIEW: "使用已安裝的字型，無需將檔案複製到儲存庫。如果其他裝置或 SVG 檢視器無法存取相同字面，文字與配置可能改變。",
  FONT_SYSTEM_ACCESS_DESC: "允許 Excalidraw 列出已安裝的字型，並在需要時讀取字型檔案。此存取不會上傳、複製或同步字型清單或檔案。",
  FONT_SYSTEM_SHARING_DESC: "繪圖會儲存所選字面的名稱。其他裝置需要能使用相同的字面和版本，否則可能使用備用字型並改變文字配置。某些已安裝的字型（包括部分可變字型和字型集合）可能無法使用。",
  FONT_SYSTEM_SVG_DESC: "除非嵌入符合條件的字型資料，否則 SVG 會使用檢視器可用的字型。預設關閉嵌入，開啟後分享的檔案可能包含字型資料。",
  FONT_SYSTEM_UNSUPPORTED: "Obsidian 無法在此裝置上探索系統字型。將字型檔案加入儲存庫後即可使用。",
  FONT_SYSTEM_ALLOW: "允許存取系統字型",
  FONT_SYSTEM_REFRESH: "重新整理系統字型",
  FONT_SYSTEM_SHOW: "在字型選擇器顯示系統字型",
  FONT_SYSTEM_SHOW_DESC: "隱藏這個來源會保留已儲存的字型選擇，現有繪圖仍可使用 Excalidraw 已能存取的字型。",
  FONT_SYSTEM_EMBED: "在 SVG 中嵌入符合條件的系統字型",
  FONT_SYSTEM_EMBED_DESC: "請僅在授權條款允許嵌入和分享時開啟。取得 SVG 的人可能可以擷取字型資料。嵌入權限未知或受限的字型不會嵌入。",
  FONT_SYSTEM_DISCONNECT: "中斷系統字型存取",
  FONT_SYSTEM_DISCONNECT_DESC: "停止 Excalidraw 在此裝置上存取系統字型。繪圖會保留字型參照，但可能改用備用字型。",
  FONT_SYSTEM_IDLE: "須經授權才能使用系統字型。",
  FONT_SYSTEM_LOADING: "正在檢查已安裝的字型…",
  FONT_SYSTEM_READY: "此裝置的系統字型可用。",
  FONT_SYSTEM_EMPTY: "Obsidian 找不到可存取的系統字型。",
  FONT_SYSTEM_DENIED: "Obsidian 拒絕存取系統字型。取得存取權後可以重試。",
  FONT_SYSTEM_FAILED: "無法載入系統字型。請在此視窗可見時重試。",
  FONT_SYSTEM_LABEL: "系統",
  FONT_SYSTEM_MANAGE: "管理系統字型",
  FONT_SYSTEM_MANAGE_DESC: "選擇要在此裝置的字型選擇器中顯示的已安裝字型。",
  FONT_SYSTEM_SEARCH: "搜尋系統字型",
  FONT_SYSTEM_MANAGE_EMPTY: "請在字型設定中重新整理系統字型，以查看可用的字型。",
  FONT_SYSTEM_ACKNOWLEDGE: "我已閱讀並理解這些限制。",
  FONT_SYSTEM_INFO: "關於系統字型",
  FONT_SYSTEM_PICKER_MISSING: "此系統字型在這裡無法使用。請在「設定字型」中檢查存取權或重新整理清單。",
  FONT_SYSTEM_EXPORT_WARNING: "部分系統字型不會嵌入 SVG。缺少這些字型時，文字外觀可能不同。",
  FONT_SHARING: "繪圖儲存的是字型參照。如果你分享使用自訂字型的繪圖，其他人需要安裝相同的字型，才能看到你設計的效果。",
  FONT_SHARING_WEB: "Excalidraw.com 支援顯示內建字型和九款相容的 Google 字型。儲存庫字型和其他 Google 字型會以備用字型顯示。",
  FONT_MANAGE_DOWNLOADS: "設定字型下載偏好",
  FONT_SELECT_ALL: "在選擇器中顯示篩選出的所有字型",
  FONT_CLEAR_SELECTION: "在選擇器中隱藏篩選出的所有字型",
  FONT_VAULT_PENDING: "有變更的字型數：{count}",
  FONT_VAULT_VARIABLE: "可變字型。請選擇固定樣式檔案以在字型選擇器中顯示。",
  FONT_SETUP_FINISH_SAVE_ONE: "完成設定並儲存 1 款字型",
  FONT_SETUP_FINISH_SAVE: "完成設定並儲存 {count} 款字型",
  FONT_SETUP_SAVE_CJK: "設定時也會下載中日韓擴充。",
  FONT_SETUP_MOVE_VAULT: "所選檔案將移至字型資料夾。",
  FONT_SETUP_KEEP_LOCAL: "本機字型將留在目前的資料夾中。",
  FONT_CJK_DOWNLOAD_START: "正在啟動中日韓字型下載…",
  FONT_CJK_COPY_START: "正在準備複製中日韓字型…",
  FONT_CJK_DOWNLOADING: "正在下載中日韓字型 · {done}/{total} 個子集",
  FONT_CJK_COPYING: "正在複製中日韓字型 · {done}/{total} 個子集",
  FONT_PICKER_SAVE_OFFLINE: "儲存 {font} 以供離線使用",
  FONT_PICKER_ENABLE_DOWNLOADS: "請變更下載偏好以下載字型。",
  FONT_FILTER_VAULT: "篩選字型檔案",
  FONT_DOWNLOADING: "正在下載 {font}…",
  FONT_CJK_DOWNLOAD: "下載中日韓字型",
  FONT_COMPATIBLE_STATUS: "已儲存 {done}/{total} 款以供離線使用",
  FONT_COMPATIBLE_ALL_STORED: "所有相容字型皆已儲存，可離線使用。",
  FONT_MANAGE_OFFLINE: "管理離線字型",
  FONT_OFFLINE_LIST_DESC: "選擇要儲存到儲存庫的字型。移除下載後，繪圖可能會改用備用字型。",
  FONT_GOOGLE_PREVIEW_DESC: "瀏覽時會從 Google 載入字型預覽。",
  FONT_OFFLINE_CACHE_NOTE: "依下載設定，繪圖使用的字型可能會再次儲存。",
  FONT_FILTER_GOOGLE: "搜尋 Google Fonts",
  FONT_NO_GOOGLE_RESULTS: "沒有相符的字型。",
  FONT_STORE_OFFLINE: "儲存供離線使用",
  FONT_LINKED_VAULT_FILE: "已連結的儲存庫檔案",
  FONT_OFFLINE_PENDING: "待下載 {save} 項 · 待移除 {remove} 項",
  FONT_APPLY_CHANGES: "套用變更",
  FONT_OFFLINE_FAILED: "無法更新 {count} 個字型。請再試一次。",
  FONT_OPEN_FOLDER: "開啟字型資料夾",
  FONT_CUSTOM_BADGE: "自訂",
  FONT_CUSTOM_BADGE_DESC: "Excalidraw.com 可能會使用備用字型顯示自訂字型。",
  FONT_MOVE_FOLDER: "移動資料夾",
  FONT_FOLDER_CONFLICT: "請選擇沒有衝突字型子資料夾的資料夾。",
  FONT_FILTER_CATEGORY: "字型類別",
  FONT_FILTER_ALL_CATEGORIES: "所有類別",
  FONT_FILTER_SERIF: "襯線",
  FONT_FILTER_SANS: "無襯線",
  FONT_FILTER_HANDWRITING: "手寫",
  FONT_FILTER_MONOSPACE: "等寬",
  FONT_FILTER_DISPLAY: "展示",
  FONT_FILTER_STORAGE: "離線可用性",
  FONT_FILTER_ALL_STORAGE: "任何離線狀態",
  FONT_FILTER_OFFLINE: "可離線使用",
  FONT_FILTER_NOT_OFFLINE: "未離線儲存",
  FONT_CJK_STARTUP: "中日韓字型啟動選項",
  FONT_DOWNLOAD_CATALOG: "下載目錄",
  FONT_UPDATE_CATALOG: "更新目錄",
  FONT_MANAGE_VAULT: "管理儲存庫字型",
  FONT_SCANNING_VAULT: "正在掃描儲存庫字型…",
  FONT_MOVE_TO_FOLDER: "移動到字型資料夾",
  FONT_VAULT_APPLYING: "正在更新 {path}…",
  FONT_VAULT_REGISTER_FAILED: "無法將此檔案加入字型選擇器。請試用支援的固定樣式字型檔案。",
  FONT_VAULT_MOVE_CONFLICT: "目的地已有同名檔案。請重新命名其中一個檔案後再試。",
  FONT_VAULT_MOVE_CHANGED: "檔案或目的地已變更。請重新開啟「管理保管庫字型」後再試。",
  FONT_VAULT_MOVE_FAILED: "Obsidian 無法移動此檔案。請確認字型資料夾可寫入後再試。",
  FONT_CATALOG_UPDATING: "正在更新目錄…",
  FONT_CATALOG_UPDATED: "目錄已更新。",
  FONT_CATALOG_CURRENT: "目錄已是最新版本。",
  FONT_CATALOG_FAILED: "無法更新目錄。請再試一次。",
  FONT_NO_VAULT_MATCHES: "沒有相符的儲存庫字型。",
  FONT_VAULT_VISIBILITY: "字型選擇器可見性",
  FONT_ALL_VAULT_FONTS: "所有儲存庫字型",
  FONT_SHOWN_IN_PICKER: "在選擇器中顯示",
  FONT_HIDDEN_FROM_PICKER: "在選擇器中隱藏",
  FONT_FILE_OPTIONS: "檔案選項",
  FONT_RETRY_OPERATION: "無法完成，請重試。",
  FONT_GOOGLE_NAME: "Google 字型",
  FONT_OFFER: "顯示在選擇器",
  FONT_CJK_PROGRESS: "已有 {done}/{total} 個子集 · {mb} MB",
  FONT_IMPORT_DOWNLOADED: "複製現有 CJK 資源",
  FONT_ALLOW_SVG: "允許嵌入外部 SVG",
  FONT_SVG_EMBED_DESC: "將字型檔案嵌入 SVG，以便在其他裝置上顯示此文字。",
  FONT_SVG_EMBED_RESTRICTED: "此字型的嵌入權限不允許將它嵌入匯出的 SVG。",
  FONT_SVG_EMBED_FIXED_STYLE: "請使用固定樣式的字型檔案嵌入 SVG。",
  FONT_SVG_EMBED_UNREADABLE: "無法讀取此檔案的嵌入權限。",
  FONT_RELINK: "重新連結",
  FONT_CONFIRM_GOOGLE: "確認 Google Fonts 對應關係",
  FONT_CONFIRM_GOOGLE_DESC: "請在確認字型和版本一致後，才將此標準字形用於 Google 字型識別碼。其他應用程式可能使用不同的副本。",
  ADDITIONAL_FONT_SLOT: "附加字型 {number}",
  ADDITIONAL_FONT_EMPTY: "未選擇字型",
  ADDITIONAL_FONT_MISSING: "找不到字型（{path}）",
  CONFIGURE_FONTS: "設定字型",
  FOURTH_FONT_NAME: "附加字型 1",
  FOURTH_FONT_DESC:
    "從倉庫中選擇一個 .otf/.ttf/.woff/.woff2 字型檔案作為本地字型使用。" +
    "Excalidraw 預設使用 Virgil 字型。" +
    "為了獲得最佳效能，建議使用 .woff2 檔案，因為當匯出 SVG 格式的圖片時，Excalidraw 只會編碼必要的字形。" +
    `其他字型格式將在匯出檔案中嵌入整個字型，可能會導致檔案大小顯著增加。<b>譯者注：</b>可在 <a href="${URLs.WANGCHUJIANG_COM_FREE_FONT}" target='_blank'>Free Font</a> 獲取免費商用中文手寫字型。`,
  OFFLINE_CJK_NAME: "離線 CJK 字型支援",
  OFFLINE_CJK_GROUP_DESC:
    "保留舊 CJK 資料夾，並選擇啟動時要載入的已安裝語言子集。",
  OFFLINE_CJK_DESC: `<strong>該項需要重啟 Obsidian 才能生效。</strong><br>
    Excalidraw.com 提供手寫風格的 CJK 字型。預設情況下，這些字型不會包含在外掛本地，而是從網際網路獲取。
    如果您希望 Excalidraw 完全本地化，以便在沒有網際網路連線的情況下使用，可以從 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}" target="_blank">GitHub 下載所需的字型檔案</a>。
    下載後，將內容解壓到您的倉庫中的一個資料夾內。<br>
    預載入字型會影響啟動效能。因此，您可以選擇載入哪些字型。`,
  CJK_ASSETS_FOLDER_NAME: "CJK 字型資料夾（區分大小寫！）",
  CJK_ASSETS_FOLDER_DESC: `您可以在此設定 CJK 字型資料夾的位置。例如：<code>Excalidraw/CJK Fonts</code>。<br>
    <strong>重要：</strong> 請勿將此資料夾設定為倉庫根目錄！請勿在此資料夾中放置其他字型。<br>
    <strong>注意：</strong> 如果您使用 Obsidian Sync 並希望在裝置之間同步這些字型檔案，請確保 Obsidian Sync 設定為同步“所有其他檔案型別”。`,
  LOAD_CHINESE_FONTS_NAME: "啟動時從檔案載入中文字型",
  LOAD_JAPANESE_FONTS_NAME: "啟動時從檔案載入日文字型",
  LOAD_KOREAN_FONTS_NAME: "啟動時從檔案載入韓文字型",
  SCRIPT_SETTINGS_HEAD: "已安裝指令碼的設定",
  SCRIPT_SETTINGS_DESC:
    "有些 Excalidraw 自動化指令碼包含設定項，當執行這些指令碼時，它們會在該列表下新增設定項。",
  TASKBONE_HEAD: "Taskbone OCR（光學符號識別）",
  TASKBONE_GROUP_DESC:
    "設定選用的 Taskbone 線上 OCR 服務，從繪圖與影像中擷取可搜尋文字。",
  TASKBONE_DESC:
    "這是一個將 OCR 融入 Excalidraw 的實驗性功能。請注意，Taskbone 是一項獨立的外部服務，而不是由 Excalidraw 或 obsidian-excalidraw-plugin 專案提供的。" +
    "OCR 能夠對繪圖上用自由畫筆工具寫下的塗鴉或者嵌入的影像進行文字識別，並將識別出來的文字寫入繪圖檔案的 frontmatter，同時複製到剪貼簿。" +
    "之所以要寫入 frontmatter 是為了便於您在 Obsidian 中能夠搜尋到這些文字。" +
    "注意，識別的過程不是在本地進行的，而是透過線上 API，影像會被上傳到 taskbone 的伺服器（僅用於識別目的）。如果您介意，請不要使用這個功能。",
  TASKBONE_ENABLE_NAME: "啟用 Taskbone",
  TASKBONE_ENABLE_DESC:
    `啟用意味著您同意 Taskbone <a href="${URLs.WWW_TASKBONE_COM_LEGAL_TERMS}" target='_blank'>條款及細則</a> 以及 ` +
    `<a href="${URLs.WWW_TASKBONE_COM_LEGAL_PRIVACY}" target='_blank'>隱私政策</a>。`,
  TASKBONE_APIKEY_NAME: "Taskbone API Key",
  TASKBONE_APIKEY_DESC:
    `Taskbone 的免費 API key 提供了一定數量的每月識別次數。如果您非常頻繁地使用此功能，或者想要支援 ` +
    `Taskbone 的開發者（您懂的，沒有人能用愛發電，Taskbone 開發者也需要投入資金來維持這項 OCR 服務），您可以` +
    `到 <a href="${URLs.WWW_TASKBONE_COM}" target='_blank'>taskbone.com</a> 購買一個商用 API key。購買後請將它填寫到旁邊這個文字框裡，替換掉原本自動生成的免費 API key。`,

  //HotkeyEditor
  HOTKEY_PRESS_COMBO_NANE: "按下您的組合鍵",
  HOTKEY_PRESS_COMBO_DESC: "請按下所需的組合鍵",
  HOTKEY_BUTTON_ADD_OVERRIDE: "新增新的熱鍵覆蓋",
  HOTKEY_BUTTON_REMOVE: "移除",

  //openDrawings.ts
  SELECT_FILE: "選擇一個檔案後按 Enter",
  SELECT_COMMAND: "選擇一個命令後按 Enter",
  SELECT_FILE_WITH_OPTION_TO_SCALE: `選擇一個檔案後按 Enter，或者 ${labelSHIFT()}+${labelMETA()}+Enter 以 100% 尺寸嵌入。`,
  NO_MATCH: "查詢不到匹配的檔案",
  NO_MATCHING_COMMAND: "查詢不到匹配的命令",
  SELECT_FILE_TO_LINK: "選擇要以連結形式插入到當前繪圖中的檔案",
  SELECT_COMMAND_PLACEHOLDER: "選擇要插入到當前繪圖中的命令",
  SELECT_DRAWING: "選擇要以影像形式嵌入到當前繪圖中的圖片或繪圖檔案",
  TYPE_FILENAME: "輸入要選擇的繪圖名稱",
  SELECT_FILE_OR_TYPE_NEW:
    "選擇已有繪圖，或者輸入新繪圖檔案的名稱，然後按 Enter。",
  SELECT_TO_EMBED: "選擇要嵌入到當前 Markdown 文件中的繪圖",
  SELECT_MD: "選擇要以影像形式嵌入到當前繪圖中的 Markdown 文件",

  //SelectCard.ts
  TYPE_SECTION: "輸入章節標題進行選擇",
  SELECT_SECTION_OR_TYPE_NEW:
    "選擇現有章節標題或輸入新的章節標題，然後按 Enter。",
  INVALID_SECTION_NAME: "無效的章節標題",
  EMPTY_SECTION_MESSAGE: "輸入章節標題以建立",

  //EmbeddedFileLoader.ts
  INFINITE_LOOP_WARNING:
    "EXCALIDRAW 警告\n停止載入嵌入的影像，因為此檔案中存在死迴圈：\n",

  //Scripts.ts
  SCRIPT_EXECUTION_ERROR: "指令碼執行錯誤。請在開發者控制台中檢視錯誤資訊。",

  //ScriptInstallPrompt.ts
  SCRIPT_INSTALL_PROMPT_FETCH_ERROR:
    "指令碼庫訪問失敗。" +
    "請檢查網路連線。" +
    "連結已記錄在控制台（CTRL+SHIFT+i）",
  SCRIPT_INSTALL_PROMPT_OPEN_ERROR: "無法開啟指令碼引擎倉庫。",

  //ExcalidrawViewUtils.ts
  MARKER_FRAME_RENDERING_DISABLED_NOTICE: "場景中有隱藏的標記畫框。",
  //DRAWING_HAS_BACK_OF_THE_CARD: "There are notes on the back of this drawing.",

  //ExcalidrawData.ts
  FONT_LOAD_SLOW:
    "正在載入字型…\n\n這比預期花費的時間更長。如果這種延遲經常發生，您可以將字型下載到您的倉庫中。\n\n" +
    "(點選=忽略提示，右鍵=更多資訊)",
  FONT_INFO_TITLE: "從網際網路載入 v2.5.3 字型",
  FONT_INFO_DETAILED: `
      <p>
        為了提高 Obsidian 的啟動時間並管理大型 <strong>CJK 字型系列</strong>，
        我已將 CJK 字型移出外掛的 <code>main.js</code>。預設情況下，CJK 字型將從網際網路載入。
        這通常不會造成問題，因為 Obsidian 在首次使用後會快取這些檔案。
      </p>
      <p>
        如果您希望 Obsidian 完全離線或遇到效能問題，可以下載字型資源。
      </p>
      <h3>說明：</h3>
      <ol>
        <li>從 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}">GitHub</a> 下載字型。</li>
        <li>解壓並將檔案複製到倉庫資料夾中（預設：<code>Excalidraw/${CJK_FONTS}</code>; 資料夾名稱區分大小寫！）。</li>
        <li><mark>請勿</mark>將此資料夾設定為倉庫根目錄或與其他本地字型混合。</li>
      </ol>
      <h3>對於 Obsidian Sync 使用者：</h3>
      <p>
        確保 Obsidian Sync 設定為同步“所有其他檔案型別”，或者在所有裝置上下載並解壓檔案。
      </p>
      <h3>注意：</h3>
      <p>
        如果您覺得這個過程繁瑣，請向 Obsidian.md 提交功能請求，以支援外掛資料夾中的資源。
        目前，僅支援（同步）單個 <code>main.js</code>，這導致大型檔案和複雜外掛（如 Excalidraw）啟動時間較慢。
        對此帶來的不便，我深表歉意。
      </p>
    `,

  //ObsidianMenu.tsx
  GOTO_FULLSCREEN: "進入全螢幕模式",
  EXIT_FULLSCREEN: "退出全螢幕模式",
  TOGGLE_FULLSCREEN: "切換全螢幕模式",
  TOGGLE_DISABLEBINDING: "開啟或關閉繫結",
  TOGGLE_FRAME_RENDERING: "開啟或關閉畫框渲染",
  TOGGLE_FRAME_CLIPPING: "開啟或關閉畫框裁切",
  OPEN_LINK_CLICK: "開啟所選元素裡的連結",
  OPEN_LINK_PROPS: "開啟影像連結或 LaTeX 公式編輯器",

  //IFrameActionsMenu.tsx
  NARROW_TO_HEADING: "縮放至標題",
  PIN_VIEW: "鎖定檢視",
  DO_NOT_PIN_VIEW: "解鎖檢視",
  NARROW_TO_BLOCK: "縮放至塊",
  SHOW_ENTIRE_FILE: "顯示全部",
  SELECT_SECTION: "從文件選擇章節",
  SELECT_VIEW: "從 base 選擇檢視",
  ZOOM_TO_FIT: "縮放至合適大小",
  RELOAD: "過載連結",
  OPEN_IN_BROWSER: "在瀏覽器中開啟",
  PROPERTIES: "屬性",
  COPYCODE: "複製原始檔",

  //EmbeddableSettings.tsx
  ES_TITLE: "Embeddable 元素設定",
  ES_RENAME: "重新命名",
  ES_ZOOM: "縮放",
  ES_YOUTUBE_START: "YouTube 起始時間",
  ES_YOUTUBE_START_DESC: "ss, mm:ss, hh:mm:ss",
  ES_YOUTUBE_START_INVALID: "YouTube 起始時間無效。請檢查格式並重試",
  ES_FILENAME_VISIBLE: "顯示頁內標題",
  ES_LOCKED_READING_MODE_HEAD: "鎖定閱讀模式",
  ES_LOCKED_READING_MODE_DESC:
    "開啟後，與 MD-Embeddable 互動時不會自動切換到編輯模式。可用於待辦列表和習慣追蹤。",
  LOCK_READING_MODE: "鎖定閱讀模式",
  UNLOCK_READING_MODE: "解鎖閱讀模式",
  ES_BACKGROUND_HEAD: "背景色",
  ES_BACKGROUND_DESC_INFO: "點選此處檢視更多顏色資訊",
  ES_BACKGROUND_DESC_DETAIL:
    "背景色僅影響預覽模式的 MD-Embeddable。在編輯模式，它會根據場景（透過筆記屬性設定）或外掛設定，遵循 Obsidian 的深色/淺色主題。背景色有兩層：元素背景色（下層顏色）和上層顏色。選擇“匹配元素”表示兩層都遵循元素背景色。選擇“匹配繪圖”或特定背景色不會改變元素背景色。設定不透明度（如 50%）會將繪圖或所選顏色與元素背景色混合。要移除元素背景色，可以在 Excalidraw 的元素屬性編輯器中將元素背景色設定為透明，這樣只有上層顏色生效。",
  ES_BACKGROUND_MATCH_ELEMENT: "匹配元素背景色",
  ES_BACKGROUND_MATCH_CANVAS: "匹配繪圖背景色",
  ES_BACKGROUND_COLOR: "背景色",
  ES_BORDER_HEAD: "邊框顏色",
  ES_BORDER_COLOR: "邊框顏色",
  ES_BORDER_MATCH_ELEMENT: "匹配元素邊框顏色",
  ES_BACKGROUND_OPACITY: "背景不透明度",
  ES_BORDER_OPACITY: "邊框不透明度",
  ES_EMBEDDABLE_SETTINGS: "MD-Embeddable 設定",
  ES_USE_OBSIDIAN_DEFAULTS: "使用 Obsidian 預設設定",
  ES_ZOOM_100_RELATIVE_DESC: "使元素的縮放級別等於當前繪圖的縮放級別",
  ES_ZOOM_100: "Relative 100%",
  ES_PROPERTIES_VISIBLE_HEAD: "顯示筆記屬性",
  ES_PROPERTIES_VISIBLE_DESC:
    "在嵌入檔案頂部顯示筆記屬性（YAML frontmatter）。",
  ES_PROPERTIES_VISIBLE_WARNING:
    "全域性 Obsidian 設定已隱藏筆記屬性。請先更改為“顯示”或“原始碼”。",
  SHOW_PROPERTIES: "顯示屬性",
  HIDE_PROPERTIES: "隱藏屬性",

  //Prompts.ts
  PROMPT_FILE_DOES_NOT_EXIST: "檔案不存在。要建立嗎？",
  PROMPT_ERROR_NO_FILENAME: "錯誤：檔名不能為空",
  PROMPT_ERROR_DRAWING_CLOSED: "未知錯誤。繪圖檔案可能已關閉或丟失",
  PROMPT_TITLE_NEW_FILE: "新建檔案",
  PROMPT_TITLE_CONFIRMATION: "確認",
  PROMPT_BUTTON_CREATE_EXCALIDRAW: "建立 Excalidraw 繪圖",
  PROMPT_BUTTON_CREATE_EXCALIDRAW_ARIA:
    "建立 Excalidraw 繪圖並在新標籤頁中開啟",
  PROMPT_BUTTON_CREATE_MARKDOWN: "建立 Markdown 文件",
  PROMPT_BUTTON_CREATE_MARKDOWN_ARIA: "建立 Markdown 文件並在新標籤頁中開啟",
  PROMPT_BUTTON_EMBED_MARKDOWN: "嵌入",
  PROMPT_BUTTON_EMBED_MARKDOWN_ARIA: "將所選元素替換為 MD-Embeddable",
  PROMPT_BUTTON_NEVERMIND: "算了",
  PROMPT_BUTTON_OK: "OK",
  PROMPT_BUTTON_CANCEL: "取消",
  PROMPT_BUTTON_CLOSE: "關閉",
  PROMPT_BUTTON_INSERT_LINE: "插入一行",
  PROMPT_BUTTON_INSERT_SPACE: "插入空格",
  PROMPT_BUTTON_INSERT_LINK: "插入內部連結",
  PROMPT_BUTTON_UPPERCASE: "大寫",
  PROMPT_BUTTON_SPECIAL_CHARS: "特殊字元",
  PROMPT_SELECT_TEMPLATE: "選擇一個模板",
  PROMPT_BLANK_DRAWING: "空白繪圖",
  LATEX_SUITE_PLUGIN_SUGGESTION:
    "安裝 Obsidian 社群外掛 'Latex Suite' 即可在輸入公式時啟用即時預覽。",

  //ModifierKeySettings
  WEB_BROWSER_DRAG_ACTION: "從瀏覽器拖入時",
  LOCAL_FILE_DRAG_ACTION: "從本地檔案系統拖入時",
  INTERNAL_DRAG_ACTION: "在 Obsidian 內部拖動時",
  PANE_TARGET: "點選連結時",
  DEFAULT_ACTION_DESC: "無修飾鍵時的行為：",

  //FrameSettings.ts
  FRAME_SETTINGS_TITLE: "畫框設定",
  FRAME_SETTINGS_ENABLE: "啟用畫框",
  FRAME_SETTIGNS_NAME: "顯示畫框名稱",
  FRAME_SETTINGS_OUTLINE: "顯示畫框邊框",
  FRAME_SETTINGS_CLIP: "啟用畫框裁切",

  //InsertPDFModal.ts
  IPM_PAGES_TO_IMPORT_NAME: "要匯入的頁面",
  IPM_PAGES_TO_IMPORT_DESC: "例如：1,3-5,7,9-10",
  IPM_SELECT_PAGES_TO_IMPORT: "請選擇頁面以進行匯入",
  IPM_ADD_BORDER_BOX_NAME: "新增帶邊框的盒子容器",
  IPM_ADD_FRAME_NAME: "新增頁面到畫框",
  IPM_ADD_FRAME_DESC:
    "為了更方便的操作，我建議將頁面鎖定在畫框內。" +
    "但是，如果您確實將頁面鎖定在畫框內，則唯一的解鎖方法是右鍵點選畫框，選擇“從畫框中移除元素”，然後解鎖頁面。",
  IPM_GROUP_PAGES_NAME: "編組頁面",
  IPM_GROUP_PAGES_DESC:
    "這將把所有頁面編為一個組。如果您在匯入後鎖定頁面，建議使用此方法，因為這樣可以更方便地解鎖整個組，而不是逐個解鎖。",
  IPM_SELECT_PDF: "請選擇一個 PDF",

  //Utils.ts
  UPDATE_AVAILABLE: `Excalidraw 的新版本已在社群外掛中可用。\n\n您正在使用 ${PLUGIN_VERSION}。\n最新版本是`,
  SCRIPT_UPDATES_AVAILABLE: `指令碼更新可用 - 請檢查指令碼儲存。\n\n${DEVICE.isDesktop ? `此訊息可在控制台日誌中檢視 (${DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"})\n\n` : ""}只檢查 Downloaded 資料夾下的社群指令碼更新。指令碼資料夾中其他位置的副本會被忽略。`,
  ERROR_PNG_EXPORT: "無法匯出 PNG。",
  ERROR_PNG_TOO_LARGE: "此 PNG 太大，無法匯出。請降低縮放比例、縮小選取範圍或改用 SVG。",

  //modifierkeyHelper.ts
  // WebBrowserDragAction
  WEB_DRAG_IMPORT_IMAGE: "匯入圖片到倉庫",
  WEB_DRAG_IMAGE_URL: "透過 URL 嵌入圖片或 YouTube 縮圖",
  WEB_DRAG_LINK: "連結形式插入",
  WEB_DRAG_EMBEDDABLE: "互動形式嵌入",

  // LocalFileDragAction
  LOCAL_DRAG_IMPORT: "匯入檔案到倉庫，或在路徑來自倉庫時複用現有檔案",
  LOCAL_DRAG_IMAGE:
    "影像形式嵌入：使用本地 URI，或在路徑來自倉庫時使用內部連結",
  LOCAL_DRAG_LINK: "連結形式插入：使用本地 URI，或在路徑來自倉庫時使用內部連結",
  LOCAL_DRAG_EMBEDDABLE:
    "互動形式嵌入：使用本地 URI，或在路徑來自倉庫時使用內部連結",

  // InternalDragAction
  INTERNAL_DRAG_IMAGE: "影像形式嵌入",
  INTERNAL_DRAG_IMAGE_FULL: "影像形式嵌入（100% 尺寸）",
  INTERNAL_DRAG_LINK: "連結形式插入",
  INTERNAL_DRAG_EMBEDDABLE: "互動形式嵌入",

  // LinkClickAction
  LINK_CLICK_ACTIVE: "在當前活動視窗中開啟",
  LINK_CLICK_NEW_PANE: "在相鄰的新視窗中開啟",
  LINK_CLICK_POPOUT: "在彈出視窗中開啟",
  LINK_CLICK_NEW_TAB: "在新標籤頁中開啟",
  LINK_CLICK_MD_PROPS:
    "顯示 Markdown 圖片屬性對話方塊（僅在以影像形式嵌入 Markdown 文件時適用）",

  //ExportDialog
  // Dialog and tabs
  EXPORTDIALOG_TITLE: "匯出為",
  EXPORTDIALOG_TAB_IMAGE: "圖片",
  EXPORTDIALOG_TAB_PDF: "PDF",
  // Settings persistence
  EXPORTDIALOG_SAVE_SETTINGS: "將圖片設定儲存到檔案 doc.properties 嗎？",
  EXPORTDIALOG_SAVE_SETTINGS_SAVE: "儲存為預設",
  EXPORTDIALOG_SAVE_SETTINGS_ONETIME: "僅本次使用",
  // Image settings
  EXPORTDIALOG_IMAGE_SETTINGS: "圖片",
  EXPORTDIALOG_IMAGE_DESC:
    "PNG 支援透明。外部檔案可以包含 Excalidraw 場景資料。",
  EXPORTDIALOG_PADDING: "邊距",
  EXPORTDIALOG_SCALE: "縮放",
  EXPORTDIALOG_CURRENT_PADDING: "當前邊距：",
  EXPORTDIALOG_SIZE_DESC: "縮放會影響輸出大小",
  EXPORTDIALOG_SCALE_VALUE: "縮放：",
  EXPORTDIALOG_IMAGE_SIZE: "大小：",
  // Theme and background
  EXPORTDIALOG_EXPORT_THEME: "主題",
  EXPORTDIALOG_THEME_LIGHT: "淺色",
  EXPORTDIALOG_THEME_DARK: "深色",
  EXPORTDIALOG_BACKGROUND: "背景",
  EXPORTDIALOG_BACKGROUND_TRANSPARENT: "透明",
  EXPORTDIALOG_BACKGROUND_USE_COLOR: "使用場景顏色",
  EXPORTDIALOG_INCLUDE_INTERNAL_LINKS: "匯出內部連結為 SVG/PDF？",
  // Selection
  EXPORTDIALOG_SELECTED_ELEMENTS: "匯出",
  EXPORTDIALOG_SELECTED_ALL: "整個場景",
  EXPORTDIALOG_SELECTED_SELECTED: "僅選中部分",
  // Export options
  EXPORTDIALOG_EMBED_SCENE: "包含場景資料嗎？",
  EXPORTDIALOG_EMBED_YES: "是",
  EXPORTDIALOG_EMBED_NO: "否",
  // PDF settings
  EXPORTDIALOG_PDF_SETTINGS: "PDF",
  EXPORTDIALOG_PAGE_SIZE: "頁面大小",
  EXPORTDIALOG_PAGE_ORIENTATION: "方向",
  EXPORTDIALOG_ORIENTATION_PORTRAIT: "縱向",
  EXPORTDIALOG_ORIENTATION_LANDSCAPE: "橫向",
  EXPORTDIALOG_PDF_FIT_TO_PAGE: "頁面適配",
  EXPORTDIALOG_PDF_FIT_OPTION: "適配頁面",
  EXPORTDIALOG_PDF_FIT_2_OPTION: "適配至最多 2 頁",
  EXPORTDIALOG_PDF_FIT_4_OPTION: "適配至最多 4 頁",
  EXPORTDIALOG_PDF_FIT_6_OPTION: "適配至最多 6 頁",
  EXPORTDIALOG_PDF_FIT_8_OPTION: "適配至最多 8 頁",
  EXPORTDIALOG_PDF_FIT_12_OPTION: "適配至最多 12 頁",
  EXPORTDIALOG_PDF_FIT_16_OPTION: "適配至最多 16 頁",
  EXPORTDIALOG_PDF_SCALE_OPTION: "使用圖片縮放（可能跨多頁）",
  EXPORTDIALOG_PDF_PAPER_COLOR: "紙張顏色",
  EXPORTDIALOG_PDF_PAPER_WHITE: "白色",
  EXPORTDIALOG_PDF_PAPER_SCENE: "使用場景顏色",
  EXPORTDIALOG_PDF_PAPER_CUSTOM: "自定義顏色",
  EXPORTDIALOG_PDF_ALIGNMENT: "頁面位置",
  EXPORTDIALOG_PDF_ALIGN_CENTER: "居中",
  EXPORTDIALOG_PDF_ALIGN_CENTER_LEFT: "左對齊居中",
  EXPORTDIALOG_PDF_ALIGN_CENTER_RIGHT: "右對齊居中",
  EXPORTDIALOG_PDF_ALIGN_TOP_LEFT: "左上角",
  EXPORTDIALOG_PDF_ALIGN_TOP_CENTER: "頂部居中",
  EXPORTDIALOG_PDF_ALIGN_TOP_RIGHT: "右上角",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_LEFT: "左下角",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_CENTER: "底部居中",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_RIGHT: "右下角",
  EXPORTDIALOG_PDF_MARGIN: "邊距",
  EXPORTDIALOG_PDF_MARGIN_NONE: "無",
  EXPORTDIALOG_PDF_MARGIN_TINY: "小",
  EXPORTDIALOG_PDF_MARGIN_NORMAL: "正常",
  EXPORTDIALOG_SAVE_PDF_SETTINGS: "儲存 PDF 設定",
  EXPORTDIALOG_SAVE_CONFIRMATION: "PDF 配置已儲存為外掛預設設定",
  // Buttons
  EXPORTDIALOG_PNGTOFILE: "匯出 PNG",
  EXPORTDIALOG_PNG_PREPARING: "正在準備匯出 PNG…",
  EXPORTDIALOG_PNG_LARGE_CONFIRM:
    "要匯出 {width} × {height} 的 PNG 嗎？這可能需要很長時間，而且部分圖片檢視器可能無法開啟該檔案。",
  EXPORTDIALOG_PNG_FULL_SIZE: "以完整尺寸匯出",
  EXPORTDIALOG_PNG_ENCODING: "正在編碼 PNG…",
  EXPORTDIALOG_SVGTOFILE: "匯出 SVG",
  EXPORTDIALOG_PNGTOVAULT: "PNG 儲存到倉庫",
  EXPORTDIALOG_SVGTOVAULT: "SVG 儲存到倉庫",
  EXPORTDIALOG_EXCALIDRAW: "Excalidraw",
  EXPORTDIALOG_PNGTOCLIPBOARD: "PNG 複製到剪貼簿",
  EXPORTDIALOG_SVGTOCLIPBOARD: "SVG 複製到剪貼簿",
  EXPORTDIALOG_PDF: "匯出 PDF",

  EXPORTDIALOG_PDF_PROGRESS_NOTICE:
    "正在匯出 PDF。如果影像較大，可能需要一些時間。",
  EXPORTDIALOG_PDF_PROGRESS_DONE: "匯出完成",
  EXPORTDIALOG_PDF_PROGRESS_ERROR:
    "匯出 PDF 時出錯，請檢查開發者控制台以獲取詳細資訊",

  // Screenshot tab
  EXPORTDIALOG_NOT_AVAILALBE:
    "抱歉，此功能僅在繪圖在主 Obsidian 工作區開啟時可用。",
  EXPORTDIALOG_TAB_SCREENSHOT: "截圖",
  EXPORTDIALOG_SCREENSHOT_DESC:
    "截圖將包含可嵌入的內容，如 Markdown 頁面、YouTube、網站等。它們僅在桌面端可用，無法自動匯出，並且僅支援 PNG 格式。",
  SCREENSHOT_DESKTOP_ONLY: "截圖功能僅在桌面端可用",
  SCREENSHOT_ERROR: "截圖出錯 - 請檢視控制台日誌",

  //exportUtils.ts
  PDF_EXPORT_DESKTOP_ONLY: "PDF 匯出功能僅限桌面端使用",

  //UniversalInsertFileModal.ts
  UIFM_TITLE: "從倉庫中嵌入檔案",
  UIFM_SECTION_HEAD: "選擇章節標題",
  UIFM_FRAME_DESC: "選擇完整場景或具名畫框以插入為圖片。選擇預設選項以將繪圖插入為可嵌入元素。",
  UIFM_ANCHOR: "錨定為原始大小的 100%",
  UIFM_ANCHOR_DESC:
    "這是一個專業功能，請在瞭解其作用的情況下再使用。啟用後，即使你在 Excalidraw 中調整了匯入影像的大小，下次開啟繪圖時，該影像仍會恢復為原始大小的 100%。當你將一個獨立的 Excalidraw 點子嵌入到另一份筆記中，並希望保持文字和圖示的相對尺寸時，這會很有用。",
  UIFM_BTN_EMBEDDABLE: "以互動形式",
  UIFM_BTN_PDF: "PDF 頁面",
  UIFM_BTN_IMAGE: "以影像形式",

  //ReleaseNotes.ts
  RN_WELCOME: "歡迎使用 Excalidraw",
  FIRST_RUN: `
Obsidian 的 Excalidraw 外掛遠不只是畫圖工具。由於它與 Obsidian 深度整合，它為視覺化個人知識管理（Visual PKM）帶來了全新的工作範式。

<div style="text-align:center;margin-top:10px;">
<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE}" target="_blank"><img src="${URLs.SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EE_PNG}" style="width:50%;"></a>
</div>

為助你輕裝上陣，我非常推薦免費的 **[Excalidraw Essentials](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE})** 微課程。它能幫你快速、系統地掌握核心基礎。

你也不必獨自摸索。歡迎加入 **[Sketch Your Mind 社群](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM})**，結識其他視覺思維者、分享工作流，一起構建更順滑的 PKM 系統。

如果你想看看它現在能做到什麼，下方有一個核心功能展示。想持續瞭解最新更新並探索 Visual PKM，也歡迎訂閱我的 YouTube 頻道：[Visual PKM](${URLs.WWW_YOUTUBE_COM_VISUALPKM})。

感謝使用 & Enjoy！

<div class="excalidraw-videoWrapper">
<a href="${URLs.WWW_YOUTUBE_COM_WATCH}" target="_blank"><img src="${URLs.I_YTIMG_COM_VI_P_Q6AVJGOWI_MAXRESDEFAULT_JPG}" style="width:100%;"></a>
</div>
`,

  //CustomEmbeddable.tsx
  NOTICE_PDF_THEME:
    "已覆蓋 PDF 主題。\n" +
    "透過檔案的 'excalidraw-embeddable-theme' 筆記屬性設定（將覆蓋外掛設定）。\n\n" +
    "值：dark/light/auto/default，表示深色、淺色、跟隨 Excalidraw 或 Obsidian 主題。",

  //EmbeddableActionsMenu.tsx
  BOOKMARK_PAGE: "儲存當前進度",
  CAPTURE_PAGE: "以影像形式擷取當前頁面",

  //VersionMismatch.ts
  //WARNING: Do not change the {VAL_RECORDED} and {VAL_ACTUAL} strings, they are replaced by the actual version values at runtime!
  VERSION_MISMATCH_NOTICE: `Obsidian 顯示的版本是 <b>{VAL_RECORDED}</b>，但已安裝的 Excalidraw 程式碼顯示的版本是 <b>{VAL_ACTUAL}</b>。`,

  VERSION_MISMATCH_HEADING: "Excalidraw 版本不匹配",
  VERSION_MISMATCH_CAUSE:
    "通常源於同步不完整，大檔案未能同步（如使用 Obsidian Sync Standard，main.js > 5MB），只更新了 <code>manifest.json</code>。",
  VERSION_MISMATCH_OPTIONS:
    "選項：<br><b>1.</b> 重新下載外掛（推薦）。<br><b>2.</b> 暫時忽略。",
  VERSION_MISMATCH_NOTE:
    "注意：手動更新版本資訊可能會影響依賴 manifest.json 的工具（如 Plugin Update Tracker、BRAT），直到你完全重灌外掛。",
  VERSION_MISMATCH_DISABLE_NAME: "停用版本不匹配警告",
  VERSION_MISMATCH_DISABLE_DESC:
    "可在以下位置重新啟用：設定 → Excalidraw → 基本 → 警告外掛更新不完整",
  VERSION_MISMATCH_REDOWNLOAD: "重新下載外掛",
  VERSION_MISMATCH_IGNORE: "忽略",

  //InlineLinkSuggester.ts
  INLINE_HINT: "輸入 [[ 以搜尋並插入連結",

  //SuggestionModal.ts
  SUGGESTION_NOMATCH: "未找到匹配結果",

  // Excalidraw Extras Gateway Components
  EXTRAS_GATEWAY_COMP_MATHJAX: "MathJax (LaTeX)",
  EXTRAS_GATEWAY_COMP_MERMAID: "Mermaid 轉 Excalidraw",
  EXTRAS_GATEWAY_COMP_PDF: "PDF 匯出",
  EXTRAS_GATEWAY_COMP_FILESYSTEM: "本地檔案系統訪問",

  // Gateway Modals & Texts
  EXTRAS_GATEWAY_TITLE: "需要 Excalidraw Extras",
  EXTRAS_GATEWAY_DESC:
    "“{component}”功能已移動至配套外掛 Excalidraw Extras，以保持外掛精簡，避免超出 Obsidian Sync 的大小限制，並讓您更明確地控制所需的擴充套件庫及高許可權功能。",
  EXTRAS_GATEWAY_INSTALL_BTN: "從社群外掛安裝",
  EXTRAS_GATEWAY_MANUAL_ENABLE_NOTICE:
    "我原本實現了根據需要自動啟停 Excalidraw Extras 的工作流，但因被 Obsidian 程式碼掃描器標記為高風險項而被迫移除，儘管我認為相關程式碼被誤判了。目前您需要手動啟用 Excalidraw Extras。如果您希望未來有更便捷的體驗，請考慮向 Obsidian 官方建議，為安全的自動化工作流提供支援。",
  EXTRAS_GATEWAY_ENABLE_FEATURE_PERM_BTN: "永久啟用 {component}",
  EXTRAS_GATEWAY_TEMP_ENABLE_TITLE: "臨時啟用",
  EXTRAS_GATEWAY_TEMP_ENABLE_DESC: "臨時開啟此功能。計時器到期後自動關閉。",
  EXTRAS_GATEWAY_SESSION_ENABLE_DESC: "僅在當前 Obsidian 會話啟用此功能。",
  EXTRAS_GATEWAY_ENABLE_CURRENT_SESSION: "僅在本次會話啟用",
  EXTRAS_GATEWAY_FEATURE_TIMER_EXPIRED:
    "Excalidraw Extras: {component} 計時器到期，功能已停用。",
  EXTRAS_GATEWAY_API_MISSING:
    "Excalidraw Extras 已啟用，但 API 載入失敗。請更新該外掛。",
  EXTRAS_GATEWAY_FEATURE_TITLE: "功能已停用",
  EXTRAS_GATEWAY_FEATURE_DESC:
    "“{component}”功能目前在您的 Excalidraw Extras 設定中處於停用狀態。",
  EXTRAS_GATEWAY_IGNORE_SESSION: "在本次會話忽略",
  EXTRAS_GATEWAY_UPDATE_EXACT:
    "需要更新 Excalidraw Extras。{component} 功能需要版本 = v{reqVersion} (當前為 v{currentVersion})。",
  EXTRAS_GATEWAY_UPDATE_MIN:
    "需要更新 Excalidraw Extras。{component} 功能需要版本 >= v{reqVersion} (當前為 v{currentVersion})。",
  EXTRAS_GATEWAY_COMP_PLUGIN: "Excalidraw Extras 外掛",
  EXTRAS_GATEWAY_UPDATE_TITLE: "Excalidraw 需要新版本的 Extras 外掛",
  EXTRAS_GATEWAY_UPDATE_BTN: "開啟社群外掛",

  // PenSettingsModal.ts
  PEN_SETTINGS_TITLE: "畫筆設定",
  PEN_SETTINGS_HEADING: "畫筆設定",
  PEN_SETTINGS_TYPE_NAME: "畫筆類型",
  PEN_SETTINGS_TYPE_DESC: "選擇畫筆類型",
  PEN_SETTINGS_TYPE_DEFAULT: "Excalidraw 預設",
  PEN_SETTINGS_TYPE_HIGHLIGHTER: "螢光筆",
  PEN_SETTINGS_TYPE_FINETIP: "細字筆",
  PEN_SETTINGS_TYPE_FOUNTAIN: "鋼筆",
  PEN_SETTINGS_TYPE_MARKER: "帶外框的麥克筆",
  PEN_SETTINGS_TYPE_THICK_THIN: "心智圖（粗-細）",
  PEN_SETTINGS_TYPE_THIN_THICK_THIN: "心智圖（細-粗-細）",
  PEN_SETTINGS_APPLY: "套用新範本",
  PEN_SETTINGS_SCOPE_FREEDRAW_ONLY: "筆畫與填充套用於：<b>僅自由繪製</b>",
  PEN_SETTINGS_SCOPE_ALL_SHAPES: "筆畫與填充套用於：<b>所有圖形</b>",
  PEN_SETTINGS_SCOPE_DESC: `<b>「所有圖形」</b>：例如您選了一支藍色、虛線填充的畫筆，之後切換到其他工具（直線、圓形、箭頭等，即非自由繪製工具），這些圖形都會沿用相同的藍色筆畫和虛線填充。<br><b>「僅自由繪製」</b>：例如您正在用黑色書寫，接著選了一支自訂畫筆（如黃色螢光筆），用完螢光筆再切換工具時，圖形會恢復使用先前的設定（如黑色筆畫）。`,
  PEN_SETTINGS_STROKE_CURRENT: "筆畫顏色：<b>沿用目前</b>",
  PEN_SETTINGS_STROKE_PRESET: "筆畫顏色：<b>指定顏色</b>",
  PEN_SETTINGS_STROKE_DESC:
    "使用畫布<b>目前</b>的筆畫顏色，或為此畫筆指定<b>固定顏色</b>",
  PEN_SETTINGS_STROKE_SELECT: "選擇筆畫顏色",
  PEN_SETTINGS_USE_CANVAS_CURRENT: "使用畫布目前值",
  PEN_SETTINGS_BG_CURRENT: "背景顏色：<b>沿用目前</b>",
  PEN_SETTINGS_BG_PRESET: "背景顏色：<b>指定顏色</b>",
  PEN_SETTINGS_BG_DESC:
    "切換為使用畫布<b>目前的背景顏色</b>，或使用<b>指定顏色</b>",
  PEN_SETTINGS_BG_TRANSPARENT: "背景：<b>透明</b>",
  PEN_SETTINGS_BG_COLOR_PRESET: "顏色：<b>指定顏色</b>",
  PEN_SETTINGS_BG_TRANSPARENT_DESC: "背景有顏色，或為透明",
  PEN_SETTINGS_BG_COLOR: "背景顏色",
  PEN_SETTINGS_FILL_STYLE: "填充樣式",
  PEN_SETTINGS_FILL_UNSET: "不設定",
  PEN_SETTINGS_FILL_DOTS: "點狀（⚠ 圖形較大時效能極慢！）",
  PEN_SETTINGS_FILL_ZIGZAG: "鋸齒",
  PEN_SETTINGS_FILL_ZIGZAG_LINE: "鋸齒線",
  PEN_SETTINGS_FILL_DASHED: "虛線",
  PEN_SETTINGS_FILL_HACHURE: "斜線",
  PEN_SETTINGS_FILL_CROSS_HATCH: "交叉線",
  PEN_SETTINGS_FILL_SOLID: "實心",
  PEN_SETTINGS_SLOPPINESS: "線條風格：",
  PEN_SETTINGS_NOT_SET: "未設定",
  PEN_SETTINGS_SLOPPINESS_ARCHITECT: "樸素",
  PEN_SETTINGS_SLOPPINESS_ARTIST: "藝術家",
  PEN_SETTINGS_SLOPPINESS_CARTOONIST: "漫畫家",
  PEN_SETTINGS_SLOPPINESS_DESC: "圖形填充圖案的線條風格",
  PEN_SETTINGS_STROKE_WIDTH: "筆跡寬度",
  PEN_SETTINGS_STROKE_PRESET_UNSET: "---",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_THIN: "特細",
  PEN_SETTINGS_STROKE_PRESET_THIN: "細",
  PEN_SETTINGS_STROKE_PRESET_MEDIUM: "中等",
  PEN_SETTINGS_STROKE_PRESET_BOLD: "粗",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_BOLD: "特粗",
  PEN_SETTINGS_HIGHLIGHTER: "作為螢光筆？",
  PEN_SETTINGS_PRESSURE: "支援壓感？",
  PEN_SETTINGS_PRESSURE_DESC:
    "<b>開啟</b>：筆跡粗細隨壓力變化<br><b>關閉</b>：粗細固定",
  PEN_SETTINGS_OUTLINE_NONE: "無外框",
  PEN_SETTINGS_OUTLINE_WIDTH: "外框寬度",
  PEN_SETTINGS_OUTLINE_DESC:
    "若筆跡帶有外框，則「筆畫顏色」指外框的顏色，「背景顏色」指筆跡內部的填充顏色。若筆跡沒有外框，則畫筆顏色就是筆畫顏色。「填充樣式」作用於筆跡圍成的封閉圖形內部，而不是線條本身；線條本身只能是實心填充。",
  PEN_SETTINGS_PF_HEADING: "Perfect Freehand 設定",
  PEN_SETTINGS_PF_DOCS: `請透過<a href="${URLs.GITHUB_COM_STEVERUIZOK_PERFECT_FREEHAND}" target="_blank">此連結</a>閱讀 Perfect Freehand 文件。`,
  PEN_SETTINGS_PF_THINNING: "變細幅度",
  PEN_SETTINGS_PF_THINNING_DESC: `壓力對筆跡粗細的影響程度。<br>若要畫出粗細均勻的線條，請將此值設為 0。<br>若要讓筆跡隨壓力加大而變細（而不是變粗），請使用負數。`,
  PEN_SETTINGS_PF_SMOOTHING: "平滑度",
  PEN_SETTINGS_PF_SMOOTHING_DESC: "筆跡邊緣的柔化程度。",
  PEN_SETTINGS_PF_STREAMLINE: "流線化",
  PEN_SETTINGS_PF_STREAMLINE_DESC: "筆跡的流線化程度。",
  PEN_SETTINGS_EASING: "緩動函式",
  PEN_SETTINGS_EASING_DESC: `控制筆跡兩端漸細效果的緩動函式。更多資訊請<a href="${URLs.EASINGS_NET}" target="_blank">點擊此處</a>。`,
  PEN_SETTINGS_SIMULATE_PRESSURE: "模擬壓力",
  PEN_SETTINGS_SIMULATE_PRESSURE_DESC: "是否依據書寫速度模擬壓力。",
  PEN_SETTINGS_SIMULATE_PRESSURE_ALWAYS: "一律模擬",
  PEN_SETTINGS_SIMULATE_PRESSURE_NEVER: "從不模擬",
  PEN_SETTINGS_SIMULATE_PRESSURE_MOUSE: "滑鼠模擬，手寫筆不模擬",
  PEN_SETTINGS_START_HEADING: "起點",
  PEN_SETTINGS_START_DESC: "線條起點的漸細設定。",
  PEN_SETTINGS_CAP_START: "起點端帽",
  PEN_SETTINGS_CAP_DESC: "是否繪製端帽",
  PEN_SETTINGS_TAPER: "漸細：",
  PEN_SETTINGS_TAPER_DESC:
    "漸細的長度。若設為 true，漸細會貫穿整條筆跡。",
  PEN_SETTINGS_END_HEADING: "終點",
  PEN_SETTINGS_END_DESC: "線條終點的漸細設定。",
  PEN_SETTINGS_CAP_END: "終點端帽",
  PEN_SETTINGS_SAVE: "儲存變更",
  PEN_SETTINGS_CANCEL: "取消",

  //ObserverManager.ts
  ERROR_ADDING_OBSERVER_MANAGER: "新增 ObserverManager 時發生錯誤",

  //PublishOutOfDateFiles.ts
  POODF_TITLE: "過期的 SVG 檔案",
  POODF_CHECK_RECURSIVE: "遞迴檢查",
  POODF_OPEN_SELECTED: "開啟所選項",

  //ImageCache.ts
  IMAGE_CACHE_INITIALIZED:
    "Excalidraw 圖片快取已初始化 - 您現在可以重試開啟損壞的繪圖。",

  //carveout.ts
  NEW_DRAWING_TIMEOUT: "找不到檔案。建立新的 Excalidraw 繪圖耗時過長。請重試。",
  SCRIPT_INSTALLED_NOTICE: "已安裝",
  SCRIPT_INSTALL_ERROR_NOTICE: "指令碼安裝失敗",
  SCRIPT_STORE_TITLE: "社群指令碼",
  SCRIPT_STORE_LOADING: "正在載入社群指令碼...",
  SCRIPT_STORE_MASTERY_TITLE: "Excalidraw Mastery",
  SCRIPT_STORE_MASTERY_DESC: "掌握 Excalidraw 與 Visual PKM",
  SCRIPT_STORE_COFFEE_TITLE: "請我喝杯咖啡",
  SCRIPT_STORE_COFFEE_DESC: "支持 Excalidraw 持續開發",
  SCRIPT_STORE_SCRIPTING_BANNER_ALT: "用 Excalidraw 指令碼自動化任何事情",
  SCRIPT_STORE_SCRIPTING_BANNER_CAPTION: "建立你自己的 Excalidraw 指令碼。點擊這裡了解更多。",
  SCRIPT_STORE_UPDATES_TITLE: "有可用更新",
  SCRIPT_STORE_UPDATES_DESC: "不必逐一翻找目錄，就能更新已安裝的社群指令碼。",
  SCRIPT_STORE_UPDATE_ALL: "全部更新",
  SCRIPT_STORE_UPDATING: "正在更新...",
  SCRIPT_STORE_UPDATE_ALL_DONE: "所有社群指令碼都已是最新版本。",
  SCRIPT_STORE_UPDATE_ALL_PARTIAL: "部分指令碼無法更新。失敗數量：",
  SCRIPT_STORE_BROWSE_TITLE: "瀏覽指令碼",
  SCRIPT_STORE_BROWSE_DESC: "可依名稱、作者、描述或分類搜尋。",
  SCRIPT_STORE_SEARCH_PLACEHOLDER: "搜尋社群指令碼",
  SCRIPT_STORE_CATEGORY_LABEL: "指令碼分類",
  SCRIPT_STORE_ALL_CATEGORIES: "全部分類",
  SCRIPT_STORE_ALL_SCRIPTS: "全部",
  SCRIPT_STORE_INSTALLED_SCRIPTS: "已安裝",
  SCRIPT_STORE_RESULTS: "個指令碼",
  SCRIPT_STORE_NO_RESULTS: "找不到指令碼",
  SCRIPT_STORE_NO_RESULTS_DESC: "請嘗試其他搜尋詞或分類。",
  SCRIPT_STORE_DETAILS: "指令碼詳細資料",
  SCRIPT_STORE_FEATURED: "精選",
  SCRIPT_STORE_BY: "作者",
  SCRIPT_STORE_UPDATE_BADGE: "更新",
  SCRIPT_STORE_INSTALLED_BADGE: "已安裝",
  SCRIPT_STORE_CHECK_FAILED: "檢查失敗",
  SCRIPT_STORE_INSTALL: "安裝",
  SCRIPT_STORE_UPDATE: "更新",
  SCRIPT_STORE_REINSTALL: "重新安裝",
  SCRIPT_STORE_BACK: "返回指令碼列表",
  SCRIPT_STORE_VIEW_SOURCE: "檢視原始碼",
  SCRIPT_STORE_LOCAL_TITLE: "已安裝指令碼",
  SCRIPT_STORE_MULTIPLE_COPIES:
    "找到多個受管理的副本。更新檢查使用下方第一個副本。你可以分別開啟、移動或解除安裝每個副本。",
  SCRIPT_STORE_PRIMARY_COPY: "用於更新檢查",
  SCRIPT_STORE_ADDITIONAL_COPY: "其他副本",
  SCRIPT_STORE_LOCAL_FILE: "本機檔案",
  SCRIPT_STORE_OPEN_LOCAL: "開啟本機檔案",
  SCRIPT_STORE_OPEN_LOCAL_FAILED: "無法開啟本機指令碼檔案。",
  SCRIPT_STORE_JS_OPEN_NOTE:
    "Obsidian 預設不支援編輯 JavaScript 檔案。如果沒有外掛提供 .js 編輯器，開啟檔案時可能會交給外部應用程式。",
  SCRIPT_STORE_UNINSTALL: "解除安裝",
  SCRIPT_STORE_UNINSTALLED: "已解除安裝",
  SCRIPT_STORE_UNINSTALL_FAILED: "無法解除安裝",
  SCRIPT_STORE_GROUP_LABEL: "指令碼群組",
  SCRIPT_STORE_GROUP_ROOT: "不分組（Downloaded）",
  SCRIPT_STORE_NEW_GROUP_PLACEHOLDER: "新群組名稱",
  SCRIPT_STORE_MOVE_TO_GROUP: "移動",
  SCRIPT_STORE_MOVED_TO_GROUP: "指令碼已移動",
  SCRIPT_STORE_MOVE_FAILED: "無法移動指令碼",
};
