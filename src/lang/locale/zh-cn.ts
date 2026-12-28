import { DEVICE, FRONTMATTER_KEYS, CJK_FONTS } from "src/constants/constants";
import {
  TAG_AUTOEXPORT,
  TAG_MDREADINGMODE,
  TAG_PDFEXPORT,
} from "src/constants/constSettingsTags";
import { URLs } from "src/constants/safeUrls";
import { labelALT, labelCTRL, labelMETA, labelSHIFT } from "src/utils/modifierKeyLabels";

declare const PLUGIN_VERSION: string;

// 简体中文
export default {
  // Visual Resources and Thinking Frameworks
  VR_INSERT_SELECTED: "将选中资源插入绘图",
  VR_HAS_NAMED_FRAMES: "有命名画框",
  VR_HAS_NAMED_FRAMES_DESC: "查找用 Excalidraw 2.29.4 或更高版本保存且含命名画框的绘图。",
  VR_FILTER_DONE: "完成",
  VR_FRAME_SEARCH_RULES: "画框搜索规则",
  VR_COPY_PROMPT_DESC: "复制用于让 AI 助手编写发现规则的说明。",
  VR_PROMPT_COPIED: "已复制提示词。",
  VR_RULES_DESC: "正则表达式不区分大小写。使用 (.+) 等捕获组提取关键词。",
  VR_RULE_POSITION: "规则 {CURRENT} / {TOTAL}",
  VR_TEST_PATH: "按名称或路径查找示例文件",
  VR_EXCLUSIONS_DESC: "使用逗号或换行分隔仓库路径。",
  VR_RULE_ADVANCED: "高级条件",
  VR_NO_LIMIT: "无限制",
  VR_TRANSPARENT: "透明",
  VR_BROWSE_FRAMES: "浏览命名画框",
  VR_ICON_GROUPS: "仓库图标分组",
  VR_DRAWING_GROUPS: "绘图分组",
  VR_FRAME_GROUPS: "绘图内的画框分组",
  VR_INSERT_TARGET: "插入到 {TITLE}",
  VR_INSERT_NOTE: "插入到笔记",
  VR_INSERT_CANVAS: "添加到 Canvas",
  VR_SVG_OPTIONS: "SVG 笔画选项",
  VR_SVG_PROPERTY: "来源链接属性",
  VR_KPLEX_DIRECTION: "从绘图到 SVG 的关系方向",
  VR_KPLEX_FIELD: "K-Plex 关系字段",
  VR_KPLEX_CHOOSE: "选择关系字段",
  VR_REL_PARENT: "父级",
  VR_REL_CHILD: "子级",
  VR_REL_LEFT: "左侧关联",
  VR_REL_RIGHT: "右侧关联",
  VR_TITLE: "视觉资源管理器",
  VR_SEARCH: "搜索视觉资源",
  VR_FILTER: "筛选资源",
  VR_COLLECTIONS: "收藏集",
  VR_POPOUT: "在侧栏和独立窗口间切换",
  VR_HELP: "视觉资源帮助",
  VR_HELP_TEXT: "可按标题、路径或画框名称搜索。用方向键移动，按 Enter 插入。在桌面端，双击打开文件，拖到画布可在放置处插入。使用菜单管理收藏和列表。",
  VR_SETTINGS: "视觉资源管理器设置",
  VR_LAYOUT: "切换网格或列表",
  VR_SELECT_ALL_FILTERS: "全选",
  VR_SELECT_NO_FILTERS: "全不选",
  VR_EXIT_SELECTION: "退出多选模式",
  VR_SELECTION_COUNT: "已选择 {COUNT} 项",
  VR_RESIZE_FRAMES: "调整图库和画框区域的大小",
  VR_SELECT: "多选资源",
  VR_SELECTED_ACTIONS: "对所选资源执行操作",
  VR_BACK: "返回资源",
  VR_ALL: "所有资源",
  VR_FAVORITES: "收藏",
  VR_NEW_COLLECTION: "新建收藏集",
  VR_RENAME: "重命名",
  VR_DELETE_COLLECTION: "删除收藏集",
  VR_ADD_FILE: "添加库文件",
  VR_ICON: "库图标",
  VR_LUCIDE: "Lucide 图标",
  VR_ICON_LIBRARY: "图标库",
  VR_IMAGE: "图像",
  VR_DRAWING: "绘图",
  VR_FRAME: "命名画框",
  VR_MARKER_FRAME: "标记画框",
  VR_NOTE: "笔记",
  VR_STENCIL: "图形模板",
  VR_FRAMEWORKS: "思考框架",
  VR_ACTIONS: "资源操作",
  VR_RESOURCE_INFO: "资源信息",
  VR_INSERT: "插入绘图",
  VR_INSERT_SVG: "插入链接的 SVG",
  VR_INSERT_STROKES: "插入为可编辑笔画",
  VR_SVG_RETAIN_LINK: "将 SVG 来源链接添加到绘图属性",
  VR_OPEN_SOURCE: "在新标签页中打开",
  VR_REVEAL: "在文件导航中显示",
  VR_REVEAL_SYSTEM: "在系统文件管理器中显示",
  VR_REVEAL_LIBRARY: "在文件导航中显示所属库",
  VR_REVEAL_LIBRARY_SYSTEM: "在系统文件管理器中显示所属库",
  VR_DEFAULT_LIBRARY: "默认库",
  VR_MANAGE_LIBRARIES: "管理图形模板库",
  VR_MOVE_LIBRARY: "移动到库",
  VR_CREATE_LIBRARY: "创建库",
  VR_DELETE_LIBRARY: "删除库",
  VR_MOVE_AND_DELETE: "移动项目并删除库",
  VR_LEGACY_LIBRARY: "要管理多个库，请在设置中启用将图形模板存储在库中。",
  VR_LIBRARY_STORAGE: "打开图形模板存储设置",
  VR_DISCOVERY: "发现规则",
  VR_RULE: "新规则",
  VR_ADD_RULE: "添加规则",
  VR_COPY_PROMPT: "复制 LLM 提示词",
  VR_PROMPT: "请用示例路径帮我创建视觉资源发现规则。选择图标、绘图或画框。同一规则内所有条件必须匹配，多个规则满足其一即可。文件名或画框标题用不区分大小写的 JavaScript 正则表达式，例如 ^icon - (.+)$，捕获组用于提取关键词。可指定文件夹正则、扩展名、大小上限（KB）、属性或标签及画框类型。用例子说明匹配结果。",
  VR_TEST: "测试筛选",
  VR_EXCLUSIONS: "排除文件夹",
  VR_ICON_WIDTH: "默认图标宽度",
  VR_THUMB_SIZE: "缩略图大小",
  VR_LIGHT_BG: "浅色模式缩略图背景",
  VR_DARK_BG: "深色模式缩略图背景",
  VR_SAVE: "保存",
  VR_DELETE: "删除",
  VR_DELETE_RESOURCES_CONFIRM: "删除下列资源？",
  VR_NAME: "名称",
  VR_PATTERN: "文件名或标题正则",
  VR_FOLDER_PATTERN: "文件夹路径正则",
  VR_EXTENSIONS: "文件扩展名",
  VR_MAX_KB: "最大大小（KB）",
  VR_PROPERTY: "文档属性或标签字段",
  VR_PROPERTY_VALUE: "属性值",
  VR_FRAME_TYPE: "画框类型",
  VR_RULE_ERROR: "请检查规则名称和正则表达式。",
  VR_LOADING: "正在加载资源…",
  VR_NO_DRAWING: "选择可编辑的绘图、笔记或 Canvas 来插入资源。",
  VR_EMPTY: "没有匹配的资源",
  VR_ACTION_FAILED: "视觉资源操作失败。",
  VR_INSERT_FAILED: "无法插入视觉资源。",
  VR_NEW_WITH_FRAMEWORK: "用思考框架创建绘图",
  VR_FRAMEWORK_FOLDER: "思考框架文件夹",
  VR_FRAMEWORK_FOLDER_DESC: "留空则使用 Excalidraw 文件夹中的 Frameworks。",
  VR_PROMPT_ON_BLANK: "创建绘图时推荐思考框架",
  VR_DONT_SHOW: "创建绘图时不再推荐思考框架",
  VR_EMPTY_CANVAS: "空白画布",
  VR_UNNAMED_FRAMEWORK: "未命名的思考框架",
  VR_FRAMEWORK_LIBRARY: "思维框架库",
  VR_BROWSE_FRAMEWORK_LIBRARIES: "浏览思维框架库",
  VR_FRAMEWORK_FIRST_RUN: "下载可编辑的框架以开始使用。",
  VR_FRAMEWORK_LIBRARY_PATH: "选定的框架库将保存在 {FOLDER}。",
  VR_FRAMEWORK_LIBRARY_LOADING: "正在加载框架库…",
  VR_FRAMEWORK_LIBRARY_LOAD_FAILED: "无法加载框架目录。",
  VR_FRAMEWORK_LIBRARY_EMPTY: "没有可用的框架库。",
  VR_FRAMEWORK_RETRY: "重试",
  VR_FRAMEWORK_DOWNLOAD_AVAILABLE: "可下载",
  VR_FRAMEWORK_UPDATE_AVAILABLE: "有可用更新",
  VR_FRAMEWORK_UPDATES_AVAILABLE: "思维框架库（有可用更新）",
  VR_FRAMEWORK_LOCAL_COPY: "本地副本",
  VR_FRAMEWORK_APPLY_SELECTED: "下载或更新所选框架库",
  VR_FRAMEWORK_INSTALLING: "正在下载所选框架库…",
  VR_FRAMEWORK_INSTALL_FAILED: "无法下载 {FILES}。",
  VR_REPLACE_FRAMEWORK: "替换已修改的框架库？",
  VR_REPLACE_FRAMEWORK_ACTION: "替换框架库",

  // RankMessage.ts
  RANK_MESSAGE_TITLE: "恭喜你，荣耀的骑士！",
  RANK_MESSAGE_BODY: "你的仓库中已有 {{filecount}} 幅 Excalidraw 绘图，因此获得了新等级：**{{rank}}**！你的新称号是 **{{title}}**！\n\n过去 5 年多来，我一直在开发这个插件。如果你认可我的工作，欢迎通过 [Ko-Fi]({{koFiUrl}}) 支持我，或报名参加下一期 [Visual Thinking Workshop]({{workshopUrl}})。",
  RANK_MESSAGE_BRONZE: "青铜",
  RANK_MESSAGE_BRONZE_TITLE: "视觉笔记学徒",
  RANK_MESSAGE_SILVER: "白银",
  RANK_MESSAGE_SILVER_TITLE: "空间思维冠军",
  RANK_MESSAGE_GOLD: "黄金",
  RANK_MESSAGE_GOLD_TITLE: "视觉笔记英雄",
  RANK_MESSAGE_PLATINUM: "铂金",
  RANK_MESSAGE_PLATINUM_TITLE: "视觉思维传奇",

  SHOW_RIBBON_ICON_NAME: "在左侧功能区显示 Excalidraw 图标",
  SHOW_NEW_DRAWING_EMPTY_TAB_NAME: "在空白标签页显示「新建绘图」",
  SHOW_NEW_DRAWING_EMPTY_TAB_DESC: "在新建笔记旁添加绘图操作，使用你的绘图文件夹、文件格式和模板设置。",
  NEW_DRAWING_EMPTY_TAB: "新建绘图",

  PREVIEW_VIEW_HELP: "在源绘图中添加画框或标记画框并为其命名，即可创建视图。请将默认名称“Frame”改为有意义的名称。",
  PREVIEW_OUTER_PADDING: "外部留白",
  EMBED_AREA_SETTINGS: "区域设置",
  PREVIEW_AREA_EXPANSION: "扩展区域",
  PREVIEW_PADDING_HELP: "添加留白。",
  PREVIEW_AREA_HELP: "包含更多周边内容",
  CLIPPED_AREA: "裁剪区域",
  CLIPPED_AREA_SHOW_SHAPE: "显示参考形状",
  CLIPPED_AREA_PADDING_HELP: "向外扩展裁剪轮廓以显示更多绘图内容",
  COPY_IMAGE_REFERENCE: "复制图像引用",
  COPY_REFERENCE_KIND: "引用类型",
  COPY_REFERENCE_ELEMENT: "元素",
  COPY_REFERENCE_AREA: "区域",
  COPY_REFERENCE_GROUP: "群组",
  COPY_REFERENCE_FRAME: "画框",
  COPY_REFERENCE_CLIPPED_FRAME: "裁剪画框",
  COPY_REFERENCE_ALIAS: "别名",
  COPY_REFERENCE_CODE: "Markdown 预览",
  COPY_REFERENCE_IMAGE: "图像预览",
  COPY_REFERENCE_LOADING: "正在生成预览…",
  COPY_REFERENCE_UNAVAILABLE: "此引用没有绘图预览",
  COPY_REFERENCE_LINK_ACTION: "复制链接",
  COPY_REFERENCE_EMBED_ACTION: "复制嵌入",
  INSERT_LINK_TO_ELEMENT_AREA_CLIPPED: "复制所选形状的裁剪区域链接",
  PREVIEW_CONFIGURE: "配置绘图预览",
  PREVIEW_CONFIGURE_HELP: "选择视图、留白和原始大小。如果此绘图多次出现，你可以选择要更新的图像。",
  PREVIEW_VIEW: "视图",
  PREVIEW_ANCHOR: "锁定为原始大小（100%）",
  PREVIEW_ANCHOR_HELP: "跟随源图尺寸，并禁用手动调整大小。",
  PREVIEW_SHARED_TITLE: "修改此图像还是所有副本？",
  PREVIEW_SHARED_HELP: "“{drawing}”在此场景中用于 {count} 个图像。将更改应用于所有图像吗？",
  PREVIEW_ALL: "全部 {count} 个图像",
  PREVIEW_ONLY: "仅此图像",
  PREVIEW_APPLY: "应用",
  PREVIEW_CURRENT: "当前引用",
  FRAME_NAVIGATE: "跳转到画框",
  FRAME_PICK: "选择画框",
  EMBED_CLIP_TO_FRAME: "裁剪至画框",
  EMBED_REFERENCE_FRAME_BY_NAME: "按名称引用画框",
  FRAME_DEFAULT: "默认缩略图",
  FRAME_WHOLE: "完整场景",
  FRAME_UNNAMED: "未命名画框",
  FRAME_UNNAMED_MARKER: "未命名标记画框",
  FRAME_SET_THUMBNAIL: "设为绘图缩略图",
  FRAME_CLEAR_THUMBNAIL: "清除绘图缩略图",
  FRAME_THUMBNAIL_HELP: "使用此画框预览绘图。其名称保存在文档的 excalidraw-thumbnail 属性中。",
  FRAME_NEEDS_NAME: "请先为此画框设置唯一名称。",
  FRAME_RENAME_POLICY: "重命名缩略图画框时",
  FRAME_RENAME_DESC: "选择重命名画框时是否更新 excalidraw-thumbnail 文档属性。",
  FRAME_RENAME_UNSET: "首次重命名时询问",
  FRAME_RENAME_ALWAYS: "始终更新缩略图属性",
  FRAME_RENAME_ASK: "每次询问",
  FRAME_RENAME_NEVER: "不执行操作",
  FRAME_RENAME_CONFIRM: "将绘图缩略图属性更新为画框的新名称吗？",
  // Drawing embed controls (#3036)
  EMBED_OPEN_MODIFIER: "{keys}+单击：{action}",
  EMBED_ACTIONS: "嵌入绘图操作",
  EMBED_TOOLBAR_NAME: "显示嵌入绘图工具栏",
  EMBED_TOOLBAR_DESC: "在阅读视图和实时预览中显示 Markdown 笔记内嵌绘图的操作。",
  EMBED_ADJUST_PADDING: "调整边距",
  EMBED_RESET_PADDING: "使用默认边距",
  EMBED_OPEN_DRAWING: "打开绘图",
  EMBED_EDIT_SOURCE: "编辑嵌入语法",
  EMBED_RESET_SIZE: "重置嵌入尺寸",
  EMBED_RESIZE: "调整嵌入尺寸。方向键调整大小，Home 重置，Escape 取消。",
  EMBED_SOURCE_CHANGED: "此嵌入已更改。请等待预览刷新后重试。",
  EMBED_PREVIEW_TITLE: "绘图预览",
  EMBED_PREVIEW_ZOOM_OUT: "缩小",
  EMBED_PREVIEW_ZOOM_IN: "放大",
  EMBED_PREVIEW_FIT: "适应预览窗口",
  EMBED_PREVIEW_CLOSE: "关闭预览",
  EMBED_PREVIEW_PAN: "绘图预览。拖动以平移，使用 + 或 - 缩放，0 适应窗口，Escape 关闭。",
  EMBED_PREVIEW_LOADING: "正在加载预览…",
  EMBED_PREVIEW_FAILED: "无法加载此绘图的预览。",

  // Native CLI and agent discovery
  CLI_HELP: "显示 CLI 和智能体说明",
  CLI_COPY_SKILL: "复制智能体说明",
  CLI_AGENT_INSTRUCTIONS: `阅读：${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI}\n\n<<用户指令>>`,
  CLI_DESCRIPTION: "Excalidraw 原生 CLI",
  CLI_COPY_SELECTION: "复制所选元素供智能体使用",
  CLI_COPY_SELECTION_ERROR: "无法复制所选元素。请减少所选元素后重试。",

  INITIALIZATION_MESSAGE: "等待所有插件就绪…",
  // Sugester
  SELECT_FILE_TO_INSERT: "选择要嵌入到当前绘图中的文件",
  // main.ts
  SETTINGS_DATA_INVALID:
    "Excalidraw 正在等待有效的替代 data.json。在恢复该文件，或重新启动 Obsidian 并选择重置为默认值之前，设置更改不会保存。",
  SETTINGS_DATA_REPAIRED_FROM_MEMORY:
    "收到的 Excalidraw 设置文件为空或无法读取，已拒绝该文件。当前设置已写回，以修复 data.json。",
  SETTINGS_DATA_RECOVERED:
    "Excalidraw 的 data.json 为空或无法读取。已自动恢复最近的有效设置。",
  SETTINGS_RECOVERY_MISSING_TITLE: "Excalidraw 设置文件缺失",
  SETTINGS_RECOVERY_MISSING_DESC:
    "此设备上存在最近的有效设置备份。你可以恢复该备份，或将 Excalidraw 重置为出厂默认值。关闭此消息将恢复备份。",
  SETTINGS_RECOVERY_CORRUPT_TITLE: "Excalidraw 设置文件已损坏",
  SETTINGS_RECOVERY_CORRUPT_DESC:
    "设置文件为空或无法读取，并且此设备上没有恢复备份。你可以将 Excalidraw 重置为出厂默认值，或保持文件不变，同时从其他来源恢复有效的 data.json。关闭此消息将等待替代文件。",
  SETTINGS_RECOVERY_RESTORE_BACKUP: "恢复备份",
  SETTINGS_RECOVERY_RESET_DEFAULTS: "重置为默认值",
  SETTINGS_RECOVERY_WAIT_FOR_FILE: "等待恢复文件",
  ERROR_INITIALIZING_EA: "初始化 Excalidraw Automate 时出错",
  CONVERT_URL_TO_FILE: "从 URL 下载图片到本地",
  UNZIP_CURRENT_FILE: "解压当前 Excalidraw 文件",
  PUBLISH_SVG_CHECK: "Obsidian Publish：搜索过期的 SVG 和 PNG 导出文件",
  EMBEDDABLE_PROPERTIES: "Embeddable 元素设置",
  EMBEDDABLE_RELATIVE_ZOOM: "按当前画布缩放反向换算，将选中的嵌入元素显示为 100% 实际大小",
  OPEN_IMAGE_SOURCE: "打开 Excalidraw 绘图",
  OPEN_AS_EXCALIDRAW: "打开为 Excalidraw 绘图",
  TOGGLE_MODE: "在 Excalidraw 和 Markdown 模式之间切换",
  DUPLICATE_IMAGE: "复制所选图像，并分配一个不同的图像 ID",
  CONVERT_NOTE_TO_EXCALIDRAW: "转换：将 Markdown 文档转为 Excalidraw 绘图",
  CONVERT_EXCALIDRAW: "转换： *.excalidraw => *.md",
  CREATE_NEW: "新建绘图文件",
  CONVERT_FILE_KEEP_EXT: "转换：*.excalidraw => *.excalidraw.md",
  CONVERT_FILE_REPLACE_EXT: "转换：*.excalidraw => *.md (兼容 Logseq)",
  DOWNLOAD_LIBRARY: "把模板库导出为 *.excalidrawlib 文件",
  LIBRARY_MIGRATION_TITLE: "将 Excalidraw 素材库移入仓库",
  LIBRARY_MIGRATION_DESC:
    "Excalidraw 可将素材库保存为独立的仓库文件，而不是放在 data.json 中，从而提升保存稳定性。现有素材会与所选本地素材库文件合并；放入同一文件夹的 *.excalidrawlib 文件也会自动加载。选择“稍后”可将此消息隐藏到明天。",
  LIBRARY_MIGRATION_SYNC_WARNING:
    "若要通过 Obsidian Sync 同步素材库文件，请在同步设置中启用“同步所有其他文件类型”。",
  LIBRARY_MIGRATION_KEEP_DATA_JSON: "继续使用 data.json",
  LIBRARY_MIGRATION_LATER: "稍后",
  LIBRARY_MIGRATION_MIGRATE: "移动素材库",
  LIBRARY_MIGRATION_SUCCESS: "Excalidraw 素材库已移入仓库。",
  LIBRARY_MIGRATION_FAILED: "无法移动素材库。原 data.json 素材库保持不变。",
  LIBRARY_FILE_READ_ERROR: "无法读取 Excalidraw 素材库文件：{PATH}",
  LIBRARY_STORAGE_NAME: "素材库存储位置",
  LIBRARY_STORAGE_DESC: "将素材库移出 data.json 并使用仓库文件可提升保存稳定性。",
  LIBRARY_STORAGE_VAULT: "仓库文件夹（推荐）",
  LIBRARY_STORAGE_DATA_JSON: "插件 data.json（旧方式）",
  LIBRARY_FOLDER_NAME: "素材库文件夹",
  LIBRARY_FOLDER_DESC:
    "用于存放本地素材库和下载的素材库文件。素材库文件使用 .excalidrawlib 扩展名。要在 Obsidian 文件列表中查看这些文件，请在 Obsidian 设置中启用“显示所有文件类型”。",
  LIBRARY_FILE_NAME: "本地素材库文件名",
  LIBRARY_FILE_DESC: "可编辑本地素材库的名称。扩展名会自动添加。",
  LIBRARY_MIGRATE_NOW: "立即移动素材库",
  LIBRARY_MIGRATE_NOW_DESC: "将 data.json 中的现有素材库移到设定的仓库文件。",
  LIBRARY_PATH_MISSING: "此路径目前不存在于仓库中。",
  CREATE_FOLDER: "创建文件夹",
  CREATE_FOLDER_CONFIRM: "是否创建文件夹 <b>{PATH}</b>？",
  CREATE_FOLDER_NEVER_MIND: "暂不创建",
  CREATE_FOLDER_YES: "是",
  CREATE_FOLDER_SUCCESS: "已创建文件夹：{PATH}",
  CREATE_FOLDER_FAILED: "无法创建文件夹：{PATH}",
  CREATE_FOLDER_PATH_IS_FILE: "无法创建文件夹，该路径已有文件：{PATH}",
  OPEN_SIDEPANEL: "打开 Excalidraw 侧边面板",
  OPEN_EXISTING_NEW_PANE: "打开已有的绘图 - 于新窗格",
  OPEN_EXISTING_ACTIVE_PANE: "打开已有的绘图 - 于当前窗格",
  TRANSCLUDE: "嵌入绘图 ![[drawing]] 到当前 Markdown 文档中",
  TRANSCLUDE_MOST_RECENT:
    "嵌入最近编辑过的绘图 ![[drawing]] 到当前 Markdown 文档中",
  TOGGLE_LEFTHANDED_MODE: "切换左手模式",
  TOGGLE_SPLASHSCREEN: "在新绘图中显示启动画面",
  FLIP_IMAGE: "在弹出窗口中打开所选绘图的背景笔记",
  NEW_IN_NEW_PANE: "新建绘图 - 于新窗格",
  NEW_IN_NEW_TAB: "新建绘图 - 于新标签页",
  NEW_IN_ACTIVE_PANE: "新建绘图 - 于当前窗格",
  NEW_IN_POPOUT_WINDOW: "新建绘图 - 于新窗口",
  NEW_IN_NEW_PANE_EMBED: "新建绘图 - 于新窗格 - 并嵌入到当前文档中",
  NEW_IN_NEW_TAB_EMBED: "新建绘图 - 于新标签页 - 并嵌入到当前 Markdown 文档中",
  NEW_IN_ACTIVE_PANE_EMBED:
    "新建绘图 - 于当前窗格 - 并嵌入到当前文档中",
  NEW_IN_POPOUT_WINDOW_EMBED:
    "新建绘图 - 于新窗口 - 并嵌入到当前 Markdown 文档中",
  TOGGLE_LOCK: "文本元素：原文模式（RAW）⟺ 预览模式（PREVIEW）",
  DELETE_FILE: "从仓库中删除所选图片（或以图像形式嵌入的 Markdown）源文件",
  DELETE_IMAGE_NOTICE: "请选择一个图像或嵌入的 Markdown 文档",
  MARKER_FRAME_SHOW: "显示标记画框",
  MARKER_FRAME_TITLE_SHOW: "显示标记画框名称",
  COPY_ELEMENT_LINK: "复制所选元素的 [[file#^id]] 链接",
  FRAME_WITH_NAME: "按名称复制画框链接",
  COPY_DRAWING_LINK: "复制绘图的 ![[drawing]] 链接",
  INSERT_LINK_TO_ELEMENT: `单击=复制所选元素的 [[file#^id]] 链接\n${labelCTRL()}=复制元素所在分组为 [[file#^group=id]] 链接\n${labelSHIFT()}=复制所选元素所在区域为 [[file#^area=id]] 链接`,
  INSERT_LINK_TO_ELEMENT_GROUP:
    "复制所选元素所在分组为 ![[file#^group=id]] 链接",
  INSERT_LINK_TO_ELEMENT_AREA: "复制所选元素所在区域为 ![[file#^area=id]] 链接",
  INSERT_LINK_TO_ELEMENT_FRAME: "复制所选画框为 ![[file#^frame=id]] 链接",
  INSERT_LINK_TO_ELEMENT_FRAME_CLIPPED:
    "复制所选画框（裁切）为 ![[file#^clippedframe=id]] 链接",
  INSERT_LINK_TO_ELEMENT_NORMAL: "复制所选元素的 [[file#^id]] 链接",
  INSERT_LINK_TO_ELEMENT_ERROR: "选择场景中的单个元素",
  INSERT_LINK_TO_ELEMENT_READY: "链接已生成并复制到剪贴板",
  INSERT_LINK: "以链接形式插入文件",
  INSERT_COMMAND: "以链接形式插入 Obsidian 命令",
  INSERT_IMAGE: "以图像形式嵌入图片或 Excalidraw 绘图到当前绘图中",
  SVG_IMPORT_ERROR: "无法转换 SVG",
  SVG_IMPORT_WARNING: "SVG 已导入，但存在以下限制：",
  SVG_IMPORT_COMPOSITING: "重叠对象和组的不透明度采用近似处理。",
  SVG_IMPORT_STROKE: "部分描边端点、连接、缩放或虚线样式采用近似处理。",
  SVG_IMPORT_UNSUPPORTED: "已省略不支持的功能，例如图像、渐变或裁剪。",
  SVG_IMPORT_CSS: "不支持高级 CSS 或外部样式表。",
  SVG_IMPORT_PAINT: "不支持的 SVG 颜色已使用 SVG 的当前颜色或黑色近似替代。",
  SVG_IMPORT_TEXT: "已使用可用字体导入文本。复杂的格式和位置可能有所不同。",
  SVG_IMPORT_VIEWPORT: "不会重现视口裁剪。",
  IMPORT_SVG: "导入 SVG 文件为可编辑元素（SVG 支持有限）",
  IMPORT_SVG_CONTEXTMENU: "转换 SVG 为可编辑元素 - 有限制",
  IMPORT_SVG_AS_ELEMENTS: "将 SVG 导入为 Excalidraw 元素",
  SVG_CONVERT_ELEMENTS: "转换为元素",
  SVG_KEEP_IMAGE: "保留 SVG 图像",
  MERMAID_SVG_CONVERSION_PROMPT: "此图表是 SVG 图像。要将其转换为可编辑的形状和文本吗？字体、格式和部分效果可能有所不同。",
  SVG_CONVERSION_CROP: "转换为元素前，请先重置图像裁剪。",
  INSERT_MD: "以图像形式嵌入 Markdown 文档到当前绘图中",
  INSERT_MARKDOWN_IMAGE: "插入可编辑的 Markdown 图像",
  EDIT_MARKDOWN_IMAGE: "编辑 Markdown 图像",
  MARKDOWN_IMAGE_SELECT_ERROR: "请选择一个 Markdown 图像后重试",
  MARKDOWN_IMAGE_TITLE: "Markdown 图像",
  MARKDOWN_IMAGE_INSERT_ERROR: "无法插入 Markdown 图像",
  MARKDOWN_IMAGE_APPEARANCE: "外观",
  MARKDOWN_IMAGE_WIDTH: "宽度",
  MARKDOWN_IMAGE_WIDTH_DESC: "以画布单位表示的 Markdown 排版宽度",
  MARKDOWN_IMAGE_BOTTOM_PADDING: "底部内边距",
  MARKDOWN_IMAGE_BOTTOM_PADDING_DESC:
    "渲染后的 Markdown 下方额外空间（像素）",
  MARKDOWN_IMAGE_FONT: "字体",
  MARKDOWN_IMAGE_FONT_COLOR: "字体颜色",
  MARKDOWN_IMAGE_BORDER: "边框",
  MARKDOWN_IMAGE_BORDER_COLOR: "边框颜色",
  MARKDOWN_IMAGE_CSS: "CSS",
  MARKDOWN_IMAGE_CSS_DESC:
    "CSS 仅应用于此 Markdown 图像。复制下方的 SVG，让你选择的 LLM 生成所需的 CSS。",
  MARKDOWN_IMAGE_CSS_IMPORTANT_HINT:
    "如果规则没有效果，请在声明中添加 !important。",
  MARKDOWN_IMAGE_CSS_EDITOR_ARIA: "此 Markdown 图像的 CSS 编辑器",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_EDITOR_ARIA:
    "嵌入 Markdown 的 CSS 编辑器",
  MARKDOWN_IMAGE_INSERT_CSS_BOILERPLATE: "插入带注释的 CSS 模板",
  MARKDOWN_IMAGE_COPY_SVG: "复制当前 Markdown 图像的 SVG",
  MARKDOWN_IMAGE_SVG_COPIED: "已复制 Markdown 图像 SVG",
  MARKDOWN_IMAGE_SVG_COPY_ERROR: "无法复制 Markdown 图像 SVG",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE: "为嵌入内容使用不同样式",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE_DESC:
    "显示嵌入 Markdown 的独立外观设置。",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE: "嵌入内容外观",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE_DESC:
    "启用后，这些设置将应用于此 Markdown 图像中的 ![[嵌入文本]]。",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS: "嵌入内容 CSS",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_DESC: "仅应用于嵌入 Markdown 的 CSS 规则。",
  MARKDOWN_IMAGE_SET_DEFAULT: "设为默认",
  MARKDOWN_IMAGE_SAVE_DEFAULT_ARIA: "将当前外观设置保存为默认值",
  MARKDOWN_IMAGE_DEFAULT_SAVED: "Markdown 图像默认设置已保存",
  MARKDOWN_IMAGE_RENDER_NOW: "立即渲染",
  MARKDOWN_IMAGE_UPDATING: "正在更新图像…",
  MARKDOWN_IMAGE_EXTERNAL_SOURCE: "外部 Markdown 来源",
  MARKDOWN_IMAGE_OPEN_EXTERNAL_SOURCE_NEW_TAB:
    "在新标签页中打开外部 Markdown 来源",
  MARKDOWN_IMAGE_MAKE_LOCAL: "创建本地副本",
  MARKDOWN_IMAGE_EXTERNAL_TARGET: "外部笔记、标题或块",
  MARKDOWN_IMAGE_EXTERNAL_DESC: "输入 Obsidian 链接作为外部来源",
  MARKDOWN_IMAGE_USE_SOURCE: "使用来源",
  MARKDOWN_IMAGE_EXTRACT_LOCAL: "将本地 Markdown 提取到笔记",
  MARKDOWN_IMAGE_EXTRACT: "提取到笔记",
  MARKDOWN_IMAGE_DUPLICATE_ERROR: "无法复制 Markdown 图像",
  MARKDOWN_IMAGE_SELECT_SOURCE: "请选择 Markdown 笔记、标题或块",
  MARKDOWN_IMAGE_CHANGE_SOURCE_ERROR: "无法更改 Markdown 图像来源",
  MARKDOWN_IMAGE_LOCAL_COPY_ERROR: "无法创建本地 Markdown 副本",
  MARKDOWN_IMAGE_EXTRACT_TITLE: "将 Markdown 图像提取到笔记",
  PROMPT_ERROR_INVALID_FILE_PATH: "请输入有效的文件名和仓库文件夹。",
  FILE_AND_FOLDER_SELECTOR_FOLDER: "文件夹",
  FILE_AND_FOLDER_SELECTOR_FILENAME: "文件名",
  FILE_AND_FOLDER_SELECTOR_EXPORT_TITLE: "导出到仓库",
  FILE_AND_FOLDER_SELECTOR_EXPORT: "导出",
  MARKDOWN_IMAGE_DEFAULT_NOTE: "Markdown 图像.md",
  MARKDOWN_IMAGE_CREATE_NOTE_ERROR: "无法创建 Markdown 笔记",
  MARKDOWN_IMAGE_UNKNOWN_ERROR: "未知错误",
  MARKDOWN_IMAGE_SOURCE_UNAVAILABLE: "Markdown 图像来源不可用。",
  MARKDOWN_IMAGE_RESERVED_MARKER: "Markdown 正文包含保留的 Markdown 图像标记行。",
  MARKDOWN_IMAGE_EMPTY_PLACEHOLDER: "开始在 Markdown 图像编辑器中输入…",
  MARKDOWN_IMAGE_NO_SELECTION: "选择一个 Markdown 图像进行编辑。",
  MARKDOWN_IMAGE_ATTACHED_TO: "附加到 {file}",
  MARKDOWN_IMAGE_FOCUS_OWNER: "聚焦所属的 Excalidraw 文档：{file}",
  MARKDOWN_IMAGE_OWNER_UNAVAILABLE: "所属的 Excalidraw 文档已不可用。",
  MARKDOWN_IMAGE_RESIZE_EDITOR: "调整 Markdown 编辑器大小",
  CONVERT_EMBEDDABLE_TO_MARKDOWN_IMAGE: "转换为 Markdown 图像",
  CONVERT_MARKDOWN_IMAGE_TO_EMBEDDABLE: "转换为嵌入内容",
  MARKDOWN_IMAGE_CONVERSION_ERROR: "无法转换 Markdown 内容。",
  MARKDOWN_IMAGE_H1_WARNING:
    "本地 Markdown 图像转换为嵌入内容时只能包含一个一级标题。该标题必须是首个内容，且名称在绘图中必须唯一。",
  MARKDOWN_IMAGE_SECTION_NAME: "命名笔记末尾的章节",
  MARKDOWN_IMAGE_SECTION_NAME_PLACEHOLDER: "输入唯一的章节名称",
  MARKDOWN_IMAGE_DELETE_TEXT_PROMPT:
    "是否删除为此图像保存的 Markdown 文本？无论如何，该图像都会从场景中移除。",
  MARKDOWN_IMAGE_KEEP_TEXT: "保留 Markdown 文本",
  MARKDOWN_IMAGE_DELETE_TEXT: "删除 Markdown 文本",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE: "将此选择用于今后的删除操作",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE_DESC:
    '在 Excalidraw 插件设置中，将“本地 Markdown 图像删除”重置为“每次询问”。',
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_NAME: "本地 Markdown 图像删除",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DESC:
    "选择删除本地 Markdown 图像时是否同时删除其背景笔记的 Markdown 文本。",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_ASK: "每次询问",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_KEEP: "保留文本，不再询问",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DELETE: "删除文本，不再询问",
  INSERT_PDF: "以图像形式嵌入 PDF 到当前绘图中",
  INSERT_LAST_ACTIVE_PDF_PAGE_AS_IMAGE: "以图像形式嵌入最后激活的 PDF 页面",
  UNIVERSAL_ADD_FILE: "嵌入文件 / Insert ANY file",
  // Compatibility keys consumed by upstream Excalidraw via ExcalidrawPlugin.getLabel().
  // Keep this group in sync across maintained locales.
  ABOUT_LIBRARIES: "如何加载素材库",
  // Lucide icon picker
  INSERT_LUCIDE_ICON: "插入 Lucide 图标",
  LUCIDE_SEARCH: "搜索图标",
  LUCIDE_SIZE: "图标大小",
  LUCIDE_SMALL: "小（48）",
  LUCIDE_MEDIUM: "中（96）",
  LUCIDE_LARGE: "大（192）",
  LUCIDE_PREVIOUS: "上一页",
  LUCIDE_NEXT: "下一页",
  LUCIDE_EMPTY: "没有匹配的图标。",
  LUCIDE_NO_DRAWING: "请选择可编辑的 Excalidraw 绘图以插入图标。",
  LUCIDE_APPROXIMATION: "该图标已插入，但只能用近似的描边或透明度呈现，外观可能与原图略有差异。",
  LUCIDE_INSERT_FAILED: "无法完成图标插入。请检查绘图并保存未保存的更改后重试。",
  INSERT_CARD: "插入“背景笔记”卡片",
  COMP_IMG: "图片 & 文件",
  COMP_IMG_FROM_SYSTEM: "从系统导入",
  COMP_IMG_ANY_FILE: "仓库中任意文件",
  COMP_IMG_LaTeX: "LaTeX 公式",
  COMP_FRAME: "画框操作",
  COMP_FRAME_HINT:
    "切换标记画框。标记画框仅用于引导，用来定义幻灯片/打印区域/图像引用，" +
    "导出时会被隐藏，也不会包含元素。可通过画布右键菜单显示或隐藏标记画框。",
  CONVERT_CARD_TO_FILE: "将“背景笔记”卡片保存到文件",
  ERROR_TRY_AGAIN: "请重试。",
  PASTE_CODEBLOCK: "粘贴代码块",
  PASTE_CODEBLOCK_AS: "代码块粘贴方式",
  PASTE_CODEBLOCK_AS_DESC: "选择从剪贴板或“粘贴代码块”菜单插入代码的方式。",
  PASTE_CODEBLOCK_ASK: "始终询问",
  PASTE_CODEBLOCK_EMBEDDABLE: "交互式嵌入",
  PASTE_CODEBLOCK_CHOOSE: "将此代码块插入为交互式嵌入还是 Markdown 图像？",
  PASTE_CODEBLOCK_REMEMBER: "记住我的选择",
  PASTE_CODEBLOCK_REMEMBER_DESC: "之后可在 Excalidraw 设置的“嵌入到绘图中的文件”中更改。",
  PASTE_CODEBLOCK_LANGUAGE: "代码块语言",
  PASTE_CODEBLOCK_LANGUAGE_PLACEHOLDER: "javascript、html、python 等",
  PASTE_CODEBLOCK_TITLE: "代码块标题",
  PASTE_CODEBLOCK_TITLE_PLACEHOLDER: "输入标题，或留空以自动命名",
  PASTE_CODEBLOCK_DEFAULT_TITLE: "代码块",
  INVERT_IMAGES_IN_DARK_MODE: "深色主题下反转图像颜色",
  INSERT_LATEX: `插入 LaTeX 公式到当前绘图中`,
  ENTER_LATEX: "输入 LaTeX 公式",
  EDIT_LATEX: "编辑 LaTeX 公式",
  READ_RELEASE_NOTES: "阅读本插件的更新说明",
  ABOUT_EXCALIDRAW: "关于 Excalidraw",
  RUN_OCR: "OCR 整个绘图：识别涂鸦和图片里的文本并复制到剪贴板和笔记属性中",
  TASKBONE_NOT_ENABLED: "Taskbone OCR 未启用。请前往插件设置将其开启。",
  OCR_ABORT_NO_ELEMENTS: "正在中止 OCR，因为画布上没有图像或自由绘制元素。",
  OCR_ALREADY_PROCESSED:
    "该绘图已经处理过，您可以在 Markdown 视图模式下的 frontmatter 中找到结果。如果您是从 Excalidraw 的 Obsidian 面板运行此命令，可以按住 ctrl(cmd) 并点击该命令以强制重新扫描。",
  RERUN_OCR:
    "重新 OCR 整个绘图：识别涂鸦和图片里的文本并复制到剪贴板和笔记属性中",
  RUN_OCR_ELEMENTS: "OCR 选中的元素：识别涂鸦和图片里的文本并复制到剪贴板",
  UI_MODE: "切换 UI 模式",
  SEARCH: "搜索文本",
  CROP_PAGE: "裁剪所选页面并添加蒙版",
  CROP_IMAGE: "裁剪图片并添加蒙版",
  ANNOTATE_IMAGE: "在 Excalidraw 中标注图片",
  ANNOTATE_IMAGE_ERROR: "未找到文件。新建绘图超时。请重试。",
  INSERT_ACTIVE_PDF_PAGE_AS_IMAGE: "以图像形式嵌入当前激活的 PDF 页面",
  RESET_IMG_TO_100: "重置图像尺寸为 100%",
  RESET_IMG_ASPECT_RATIO: "重置所选图像的纵横比",
  TEMPORARY_DISABLE_AUTOSAVE:
    "临时禁用自动保存功能，重启 Obsidian 不延续状态（小白慎用！）",
  TEMPORARY_ENABLE_AUTOSAVE: "启用自动保存功能",
  TEMPORARY_TOGGLE_VIEW_MODE_FOR_ALL_DRAWINGS:
    "所有 Excalidraw 绘图切换查看模式，重启 Obsidian 不延续状态",
  FONTS_LOADED: "Excalidraw: CJK 字体已加载",
  FONTS_LOAD_ERROR: "Excalidraw: 在资源文件夹下找不到 CJK 字体\n",
  TOGGLE_ENABLE_CONTEXT_MENU: "切换是否启用上下文菜单（在移动设备上很有用）",

  //Prompt.ts
  SELECT_LINK_TO_OPEN: "选择要打开的链接",

  //ExcalidrawView.ts
  ERROR_CANT_READ_FILEPATH: "错误，无法读取文件路径。正在改为导入文件",
  NO_SEARCH_RESULT: "在绘图中未找到匹配的元素",
  FORCE_SAVE_ABORTED: "强制保存已中止：文件正在保存中",
  DRAWING_RELOAD_FAILED:
    "Excalidraw 拒绝了无效的传入绘图数据。当前画布上打开的绘图已保留。请在关闭此视图前保存或导出它，并检查同步文件或其版本历史记录。",
  LINKLIST_SECOND_ORDER_LINK: "二级链接",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT_TITLE: "自定义嵌入文件链接",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT:
    "请不要在文件名周围添加 [[方括号]]！<br>" +
    "对于 Markdown 图像，在编辑链接时请遵循以下格式：<mark>filename#^blockid|WIDTHxMAXHEIGHT</mark><br>" +
    "您可以通过在链接末尾添加 <code>|100%</code> 来将 Excalidraw 图像锚定为 100% 的大小。<br>" +
    "您可以通过将 <code>#page=1</code> 更改为 <code>#page=2</code> 等来更改 PDF 页码。<br>" +
    "PDF 矩形裁剪值为：<code>左, 下, 右, 上</code>。例如：<code>#rect=0,0,500,500</code><br>",
  FRAME_CLIPPING_ENABLED: "画框渲染：已启用",
  FRAME_CLIPPING_DISABLED: "画框渲染：已禁用",
  FRAME_CLIP_NOTICE_ENABLED: "画框裁切：已启用",
  FRAME_CLIP_NOTICE_DISABLED: "画框裁切：已禁用",
  ARROW_BINDING_INVERSE_MODE:
    "反转模式：箭头绑定默认已关闭。按住 Ctrl/Cmd 可临时开启。",
  ARROW_BINDING_NORMAL_MODE:
    "正常模式：箭头绑定已开启。按住 Ctrl/Cmd 可临时关闭。",
  WARNING_SERIOUS_ERROR:
    "警告：Excalidraw 遇到了未知的问题!\n\n" +
    "您最近的更改可能无法保存。\n\n" +
    "为了安全起见，请按以下步骤操作：\n" +
    "1) 使用 Ctrl/CMD+A 选择您的绘图，然后使用 Ctrl/CMD+C 进行复制。\n" +
    "2) 然后在新窗格中，通过 Ctrl/CMD 点击 Excalidraw 功能区按钮创建一个空白绘图。\n" +
    "3) 最后，使用 Ctrl/CMD+V 将您的作品粘贴到新文件中。",
  ARIA_LABEL_TRAY_MODE:
    "切换 3 种 UI 模式：完整模式、紧凑模式、托盘模式（桌面端和平板）。手机端只有手机模式。",
  TRAY_TRAY_MODE: "切换 UI 模式",
  TRAY_SCRIPT_LIBRARY: "脚本库",
  TRAY_SCRIPT_LIBRARY_ARIA: "浏览 Excalidraw 脚本库",
  TRAY_EXPORT: "导出绘图…",
  TRAY_EXPORT_ARIA: "导出绘图为 PNG、SVG、或 Excalidraw",
  TRAY_SAVE: "保存",
  TRAY_SWITCH_TO_MD: "打开为 Markdown",
  TRAY_SWITCH_TO_MD_ARIA: "切换至 Markdown 视图模式",
  MASK_FILE_NOTICE: "这是一个蒙版图像，用于裁剪图片、遮住部分内容。长按本提示可观看帮助视频。",
  INSTALL_SCRIPT_BUTTON: "安装或更新 Excalidraw 脚本",
  OPEN_AS_MD: "打开为 Markdown",
  EXPORT_IMAGE: `导出为图片`,
  SHOW_TAB_TITLEBAR_BUTTONS: "显示标签页标题栏按钮",
  OPEN_LINK: "打开所选元素里的链接 \n（按住 Shift 在新面板打开）",
  EXCALIDRAW_SIDEPANEL: "Excalidraw 侧边面板",
  SIDEPANEL_POPOUT_NAME: "在弹出窗口中打开 Excalidraw 侧边面板",
  SIDEPANEL_POPOUT_DESC: "在桌面端启用后，下次显示 Excalidraw 侧边面板时会在弹出窗口中打开。停用后，面板会停靠回侧边栏，但不会展开侧边栏。之后手动移动的位置会保留。",
  LINK_BUTTON_CLICK_NO_TEXT: "请选择一个包含内部或外部链接的元素。\n",
  LINEAR_ELEMENT_LINK_CLICK_ERROR:
    `箭头和线条元素的链接无法通过 ${labelCTRL()} + 点击元素来跳转，因为这也会激活线条编辑器。\n` +
    `请使用右键上下文菜单打开链接，或点击元素右上角的链接指示器。\n`,
  FILENAME_INVALID_CHARS: '文件名不能包含以下符号： * " \\ < > : | ? #',
  FORCE_SAVE: "保存（同时更新嵌入了该绘图的 Markdown 文档）",
  RAW: "正以 RAW 模式显示链接\n点击切换到 PREVIEW 模式",
  PARSED: "正以 PREVIEW 模式显示链接\n点击切换到 RAW 模式",
  NOFILE: "Excalidraw（没有文件）",
  COMPATIBILITY_MODE:
    "*.excalidraw 是兼容旧版的绘图文件格式。需要转换为新格式才能解锁本插件的全部功能。",
  CONVERT_FILE: "转换为新格式",
  DRAWING_LOAD_ERROR_TITLE: "无法加载绘图：{filename}",
  DRAWING_LOAD_ERROR_MESSAGE: "此文件无法作为 Excalidraw 绘图加载。",
  DRAWING_LOAD_ERROR_NO_BACKUP: "此设备上没有可用的本地备份。",
  DRAWING_LOAD_ERROR_CACHE_WAIT: "本地备份缓存仍在加载。选择 OK 以再次检查，或选择取消以继续。",
  DRAWING_LOAD_ERROR_BACKUP_AVAILABLE: "有可用的本地备份。是否加载？",
  DRAWING_LOAD_ERROR_MORE_INFO: "更多信息",
  DRAWING_LOAD_ERROR_DISMISS: "关闭",
  DRAWING_LOAD_ERROR_REPORTED_ERROR: "报告的错误",
  DRAWING_LOAD_ERROR_DETAILS: "包含 excalidraw-plugin 前置属性的笔记会被视为 Excalidraw 绘图。如果绘图数据部分缺失或格式错误，就无法加载绘图。普通 Markdown 笔记也可能因误操作而包含此属性。\n\n同步冲突或设备之间的数据协调被中断，是绘图 JSON 格式错误的一种可能原因。仅凭错误信息无法确定原因。\n\n本地备份可能包含可读取的较早绘图版本。备份分别保存在各设备上，因此最后编辑绘图的设备可能有更新的备份。加载备份会替换绘图文件。此信息窗口不会更改文件。",
  BACKUP_AVAILABLE:
    "加载绘图文件时出错，可能是由于 Obsidian 在上次保存时意外退出了（移动设备上更容易发生这种意外）。<br><br><b>好消息：</b>这台设备上存在备份。您是否想要恢复本设备上的备份？<br><br>（我建议您先尝试在最近使用过的其他设备上打开该绘图，以检查是否有更新的备份。）",
  BACKUP_SAVE_AS_FILE:
    "此绘图为空。但有一个非空的备份可用。您想将其恢复为新文件并在新标签页中打开吗？",
  BACKUP_SAVE: "恢复",
  BACKUP_DELETE: "删除备份",
  BACKUP_CANCEL: "取消",
  CACHE_NOT_READY:
    "抱歉，加载绘图文件时出错。<br><br><mark>现在有耐心，将来更省心。</mark><br><br>插件有备份机制，但您似乎刚打开 Obsidian，需要等待一分钟或更长的时间来读取缓存。缓存读取完毕时，您会在右上角收到通知。<br><br>请点击 OK 并耐心等待，或者，选择点击取消后手动修复文件。<br>",
  OBSIDIAN_TOOLS_PANEL: "Obsidian 工具面板",
  ERROR_SAVING_IMAGE:
    "获取图片时发生未知错误。可能是由于某种原因，图片不可用或拒绝了 Obsidian 的获取请求。",
  WARNING_PASTING_ELEMENT_AS_TEXT: "不能将 Excalidraw 元素粘贴为文本元素！",
  USE_INSERT_FILE_MODAL: "使用“嵌入文件”功能来嵌入 Markdown 文档",
  RECURSIVE_INSERT_ERROR:
    "不能将图像的一部分嵌入到此图像中，因为这可能导致无限循环。",
  CONVERT_TO_MARKDOWN: "转存为 Markdown 文档（并嵌入当前绘图）",
  SELECT_TEXTELEMENT_ONLY: "只选择文本元素（非容器）",
  REMOVE_LINK: "移除文字元素链接",
  WELCOME_RANK_NEXT: "张绘图之后，到达下一等级！",
  WELCOME_RANK_LEGENDARY: "您已是绘图大师，续写传奇吧！",
  WELCOME_COMMAND_PALETTE: '在命令面板中输入 "Excalidraw"',
  WELCOME_OBSIDIAN_MENU: "浏览右上角的 Obsidian 菜单",
  WELCOME_SCRIPT_LIBRARY: "访问脚本库",
  WELCOME_HELP_MENU: "点击汉堡菜单（三横线）获取帮助",
  WELCOME_YOUTUBE_ARIA: "Visual PKM 的 YouTube 频道",
  WELCOME_YOUTUBE_LINK: "查看 Visual PKM 的 YouTube 频道",
  WELCOME_SYM_ARIA: "学习 Excalidraw，掌握 PKM，加入社区",
  WELCOME_SYM_LINK: "学习 Excalidraw，掌握 PKM，加入社区",
  WELCOME_TWITTER_ARIA: "在 Twitter 上关注我",
  WELCOME_TWITTER_LINK: "在 Twitter 上关注我",
  WELCOME_DONATE_ARIA: "捐赠以支持 Excalidraw-Obsidian",
  WELCOME_DONATE_LINK: "感谢并支持此插件。",
  SAVE_IS_TAKING_LONG: "保存您之前的文件花费的时间较长，请稍候…",
  SAVE_IS_TAKING_VERY_LONG:
    "为了更好的性能，请考虑将大型绘图拆分成几个较小的文件。",

  //ContentSearcher.ts
  SEARCH_COPIED_TO_CLIPBOARD: "Markdown 内容已复制到剪贴板",
  SEARCH_COPY_TO_CLIPBOARD_ARIA:
    "将整个设置对话框以 Markdown 格式复制到剪贴板。适合与 ChatGPT 等工具配合使用进行搜索和理解。",
  SEARCH_SHOWHIDE_ARIA: "显示/隐藏搜索栏",
  SEARCH_NEXT: "下一个",
  SEARCH_PREVIOUS: "上一个",
  SETTINGS_TOOLBAR_COPY: "复制设置",
  SETTINGS_TOOLBAR_NOTEBOOKLM: "NotebookLM",
  SETTINGS_TOOLBAR_BUGS: "问题",
  SETTINGS_TOOLBAR_WIKI: "Wiki",
  SETTINGS_TOOLBAR_YOUTUBE: "YouTube",
  SETTINGS_TOOLBAR_LEARN: "学习",
  SETTINGS_TOOLBAR_FOLLOW: "Twitter",
  SETTINGS_TOOLBAR_READ: "阅读书籍",
  SETTINGS_TOOLBAR_KOFI: "Ko-fi",
  USE_DECLARATIVE_SETTINGS_NAME: "使用可搜索设置",
  USE_DECLARATIVE_SETTINGS_DESC:
    "使用 Obsidian 可搜索的多页面设置界面。关闭后将使用 Excalidraw 的旧版单页面设置。需要重启 Obsidian。",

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
  DYNAMICSTYLE_OPTION_NONE: "关闭动态样式",
  DYNAMICSTYLE_OPTION_COLORFUL: "匹配颜色",
  DYNAMICSTYLE_OPTION_GRAY: "灰色，匹配色调",
  DEFAULT_OPEN_MODE_OPTION_NORMAL: "始终为普通模式",
  DEFAULT_OPEN_MODE_OPTION_ZEN: "禅模式",
  DEFAULT_OPEN_MODE_OPTION_VIEW: "查看模式",
  DEFAULT_OPEN_MODE_OPTION_VIEW_MOBILE: "普通但手机端为查看模式",
  DEFAULT_PEN_MODE_OPTION_NEVER: "从不",
  DEFAULT_PEN_MODE_OPTION_MOBILE: "仅在 Obsidian 移动端",
  DEFAULT_PEN_MODE_OPTION_ALWAYS: "始终",
  EMBED_PREVIEW_IMAGETYPE_OPTION_PNG: "PNG",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVG: "Native SVG",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVGIMG: "SVG",
  DEFAULT_COLOR_MD_DESC: "CSS 颜色名或 RGB-HEX",
  MD_CSS_PLACEHOLDER: "仓库中的 CSS 文件名",
  CJK_ASSETS_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/FontAssets",
  DISABLE_CONTEXT_MENU_NAME: "禁用 Excalidraw 上下文菜单",
  DISABLE_CONTEXT_MENU_DESC:
    "禁用 Excalidraw 的上下文菜单。这在移动设备上很有用，因为上下文菜单有时会在不需要的时候弹出。",
  NOTEBOOKLM_LINK_ARIA:
    "向 NotebookLM 咨询有关插件的帮助。此模型已预加载了我所有的视频转录稿、发布说明和其他帮助内容。与 NotebookLM 聊天，浏览我的 250+ 视频和 Excalidraw 文档。",
  EXCALIDRAW_MASTERY: "Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_ARIA: "打开 Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_HTML: `<p><b>在各种开关和菜单里找不着北？</b></p><p>Excalidraw 是一款为高强度工作流打造的 Visual PKM 强力工具，适合 <b>Visual-First Daily Notes</b>、深度 <b>PDF 研究</b>、<b>自动化</b>、<b>AI 集成</b> 和 <b>Visual Zettelkasten</b>。但强大能力也伴随着复杂度。</p><p>跳过反复试错。<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EM}" target="_blank">👉 加入 Excalidraw Mastery</a>，一步一步学会这些具体配置。减少工具摩擦，与视觉思维社区伙伴一起掌握知识！</p>`,
  EXCALIDRAW_MASTERY_PROMO_SHOW: "显示",
  EXCALIDRAW_MASTERY_PROMO_HIDE: "隐藏",
  LINKS_BUGS_ARIA: "在插件的 GitHub 页面报告错误和提交功能请求",
  LINKS_BUGS: "报告错误",
  LINKS_YT_ARIA: "访问我的 YouTube 频道学习视觉思维和 Excalidraw",
  LINKS_YT: "在 YouTube 学习",
  LINKS_JOIN_SYM_ARIA: "学习 Excalidraw，掌握视觉思维，加入社区",
  LINKS_JOIN_SYM: "学习 Excalidraw",
  LINKS_TWITTER: "关注我",
  LINKS_BOOK_ARIA: "阅读我的视觉思维著作《Sketch Your Mind》",
  LINKS_BOOK: "阅读书籍",
  LINKS_WIKI: "插件维基",
  LINKS_WIKI_ARIA: "浏览 Excalidraw 插件维基",

  RELEASE_NOTES_NAME: "显示更新说明",
  RELEASE_NOTES_DESC:
    `<b>开启：</b>每次更新本插件后，显示最新发行版本的说明。<br>` +
    `<b>关闭：</b>您仍可以在 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES}">GitHub</a> 上阅读更新说明。`,
  WARN_ON_MANIFEST_MISMATCH_NAME: "警告插件更新不完整",
  WARN_ON_MANIFEST_MISMATCH_DESC:
    "检查已安装的 Excalidraw 可执行文件是否与 Obsidian 插件列表中显示的版本一致。如果不一致（通常源于同步不完整），你会看到警告并可以选择更新。关闭该项可禁用检查。",
  NEWVERSION_NOTIFICATION_NAME: "插件更新通知",
  NEWVERSION_NOTIFICATION_DESC:
    "<b>开启：</b>当本插件存在可用更新时，显示通知。<br>" +
    "<b>关闭：</b>您需要手动检查插件更新（设置 - 第三方插件 - 检查更新）。",

  BASIC_HEAD: "基本",
  BASIC_UPDATES_STARTUP_HEAD: "更新与启动",
  BASIC_UPDATES_STARTUP_DESC: "发行说明、更新检查与通知，以及启动欢迎画面。",
  BASIC_FILES_FOLDERS_HEAD: "文件与文件夹",
  BASIC_FILES_FOLDERS_DESC:
    "设置绘图、裁剪、标注、模板和 Excalidraw Automate 脚本的默认文件夹与路径。",
  BASIC_STENCIL_LIBRARY_HEAD: "素材库",
  BASIC_STENCIL_LIBRARY_DESC:
    "选择素材库数据的存储位置，并配置其仓库文件夹和本地素材库文件。",
  BASIC_DESC: `包括：更新说明，更新通知，新绘图文件、模板文件、脚本文件的存储路径等。`,
  FOLDER_NAME: "Excalidraw 文件夹（區分大小寫！）",
  FOLDER_DESC: "新绘图的默认存储路径。若为空，将在仓库根目录中创建新绘图。",
  CROP_SUFFIX_NAME: "裁剪文件的后缀",
  CROP_SUFFIX_DESC:
    "裁剪图像时创建的新绘图文件名的最后部分。" + "如果不需要后缀，请留空。",
  CROP_PREFIX_NAME: "裁剪文件的前缀",
  CROP_PREFIX_DESC:
    "裁剪图像时创建的新绘图文件名的第一部分。" + "如果不需要前缀，请留空。",
  ANNOTATE_SUFFIX_NAME: "标注文件的后缀",
  ANNOTATE_SUFFIX_DESC:
    "标注图像时创建的新绘图文件名的最后部分。" + "如果不需要后缀，请留空。",
  ANNOTATE_PREFIX_NAME: "标注文件的前缀",
  ANNOTATE_PREFIX_DESC:
    "标注图像时创建的新绘图文件名的第一部分。" + "如果不需要前缀，请留空。",
  ANNOTATE_PRESERVE_SIZE_NAME: "在标注时保留图像尺寸",
  ANNOTATE_PRESERVE_SIZE_DESC:
    "当在 Markdown 中标注图像时，替换后的图像链接将包含原始图像的宽度。",
  CROP_FOLDER_NAME: "裁剪文件所在文件夹（區分大小寫！）",
  CROP_FOLDER_DESC:
    "裁剪图像时创建的新绘图的默认存储路径。如果留空，将按照仓库附件设置创建。",
  ANNOTATE_FOLDER_NAME: "标注文件所在文件夹（區分大小寫！）",
  ANNOTATE_FOLDER_DESC:
    "标注图像时创建的新绘图的默认存储路径。如果留空，将按照仓库附件设置创建。",
  FOLDER_EMBED_NAME: "新建绘图并嵌入当前文档时使用 Excalidraw 文件夹",
  FOLDER_EMBED_DESC:
    "执行“新建绘图并嵌入到当前文档”命令时，" +
    "新建绘图文件的存放位置。<br>" +
    "<b>开启：</b>使用上面的 Excalidraw 文件夹。<br><b>关闭：</b>使用 Obsidian 设置的新附件默认位置。",
  TEMPLATE_NAME: "Excalidraw 模板文件或文件夹（区分大小写！）",
  TEMPLATE_DESC:
    "Excalidraw 模板文件（文件夹）的存储路径。<br>" +
    "<b>模板文件：</b>例如：您的模板在默认的 Excalidraw 文件夹中且文件名是 Template.md，" +
    "则该项应设为 Excalidraw/Template.md 或 Excalidraw/Template（省略 .md 扩展名）。<br>" +
    "如果您在兼容模式下使用 Excalidraw，那么您的模板文件也必须是旧的 *.excalidraw 格式，" +
    "如 Excalidraw/Template.excalidraw。<br><b>模板文件夹：</b> 您还可以将文件夹设置为模板。" +
    "这时，创建新绘图时将提示您选择使用哪个模板。<br>" +
    "<b>专业提示：</b> 如果您正在使用 Obsidian Templater 插件，您可以将 Templater 代码添加到不同的" +
    "Excalidraw 模板中，以自动配置您的绘图。",
  SCRIPT_FOLDER_NAME: "Excalidraw 自动化脚本所在文件夹（區分大小寫！）",
  SCRIPT_FOLDER_DESC:
    "此文件夹用于存放 Excalidraw 自动化脚本。" +
    "您可以在 Obsidian 命令面板中执行这些脚本，" +
    "还可以为喜欢的脚本分配热键，就像为其他 Obsidian 命令分配热键一样。<br>" +
    "该项不能设为仓库根目录。",
  AI_HEAD: "AI（实验性）",
  AI_DESC:
    `OpenAI GPT API 的设置。` +
    `目前 OpenAI API 还处于测试阶段，您需要使用自己的 API key。` +
    `创建 OpenAI 账户，充值至少 5 美元，生成 API key，` +
    `然后就可以在 Excalidraw 中配置并使用 AI。` +
    `适用于 ExcalidrawAutomate、Mermaid chat、diagram-to-code 以及相关的 AI 功能。配置一个或多个提供商配置，再为这些提供商分配文本、视觉和图像模型。旧的 OpenAI 专用 AI 设置会在首次运行时自动迁移到这里。`,
  AI_ENABLED_NAME: "启用 AI 功能",
  AI_ENABLED_DESC: "重新打开 Excalidraw 后生效。",
  AI_VERBOSE_LOGGING_NAME: "启用详细 AI 日志",
  AI_VERBOSE_LOGGING_DESC:
    "将详细的 AI 请求和响应诊断信息写入开发者控制台。除非您正在排查问题，否则请保持关闭。",
  AI_PROVIDER_NAME: "定义可用的提供商",
  AI_PROVIDER_DESC:
    "配置可供下方模型列表使用的提供商。文本、视觉和图像模型各自独立选择提供商。",
  AI_PROVIDER_PROFILE_ROW_DESC: "类型：{{providerType}}<br>API：{{apiKey}}",
  AI_PROVIDER_OPTION_OPENAI: "OpenAI",
  AI_PROVIDER_OPTION_ANTHROPIC: "Anthropic / Claude",
  AI_PROVIDER_OPTION_GOOGLE: "Google / Gemini",
  AI_PROVIDER_OPTION_XAI: "xAI / Grok",
  AI_PROVIDER_OPTION_OPENAI_COMPATIBLE: "OpenAI 兼容 / 本地",
  AI_PROVIDER_API_KEY_SET: "已配置",
  AI_PROVIDER_API_KEY_NOT_SET: "未配置",
  AI_PROVIDER_EDIT: "编辑提供商",
  AI_PROVIDER_ADD: "添加提供商",
  AI_PROVIDER_REMOVE: "删除提供商",
  AI_PROVIDER_RESTORE_DEFAULTS: "恢复默认提供商列表",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_NAME: "文本与多模态模型",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_DESC:
    "用于文本聊天和图像理解请求的模型，例如 Mermaid chat、diagram-to-code 和线框图分析。<br>提供商：{{provider}}（{{providerType}}）<br>API key：{{apiKey}}<br>模型名称：{{model}}<br>Endpoint：{{endpoint}}<br>多模态支持：{{multimodalSupport}}",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_NAME: "图像模型",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_DESC:
    "用于图像生成、基于提示词的图像变换和蒙版编辑的模型。使用“编辑”“添加”“删除”按钮修改列表。<br>提供商：{{provider}}（{{providerType}}）<br>API key：{{apiKey}}<br>模型名称：{{model}}<br>支持的分辨率：{{sizes}}<br>提示词图像变换：{{supportsPromptImageTransforms}}<br>蒙版编辑：{{supportsMaskImageEdits}}",
  AI_MODEL_CONFIG_DERIVED_ENDPOINT: "由所选提供商推导",
  AI_MODEL_EDIT: "编辑模型",
  AI_MODEL_ADD: "添加模型",
  AI_MODEL_REMOVE: "删除模型",
  AI_MODEL_RESTORE_DEFAULTS: "恢复默认模型列表",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_NAME: "支持的分辨率",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_PLACEHOLDER:
    "1024x1024, 1536x1024, 1024x1536",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_NAME: "提示词图像变换",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_DESC:
    "当模型支持使用输入图像加文本提示词进行非蒙版编辑时，请启用该项。",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_NAME: "蒙版图像编辑",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_DESC:
    "当模型支持使用蒙版替换输入图像的局部区域时，请启用该项。",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_YES: "是",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_NO: "否",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_ADD_TITLE: "添加图像模型条目",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_EDIT_TITLE: "编辑图像模型条目",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_NAME: "模型 ID",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_DESC:
    "使用提供商暴露的精确模型名称。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_PLACEHOLDER: "例如：gpt-image-2",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZES_DESC: "每行添加一个支持的分辨率。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_LABEL: "分辨率",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_ADD_SIZE: "添加分辨率",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_REMOVE_SIZE: "删除",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_REQUIRED: "必须填写模型 ID。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_REQUIRED: "至少添加一个支持的分辨率。",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_DUPLICATE_MODEL: "已存在同 ID 的模型条目。",
  AI_PROVIDER_PROFILE_MODAL_ADD_TITLE: "添加提供商配置",
  AI_PROVIDER_PROFILE_MODAL_EDIT_TITLE: "编辑提供商配置",
  AI_PROVIDER_PROFILE_MODAL_NAME_NAME: "配置名称",
  AI_PROVIDER_PROFILE_MODAL_NAME_DESC: "模型列表中显示的名称。",
  AI_PROVIDER_PROFILE_MODAL_NAME_PLACEHOLDER: "e.g.: OpenAI",
  AI_PROVIDER_PROFILE_MODAL_TYPE_NAME: "提供商类型",
  AI_PROVIDER_PROFILE_MODAL_TYPE_DESC: "选择该配置使用的 API 系列（API family）。",
  // AI credentials and text-model reasoning
  AI_REASONING_NAME: "推理强度",
  AI_REASONING_DESC: "使用 API 默认值或此 OpenAI 模型支持的强度。未知模型仅支持默认值。",
  AI_REASONING_DEFAULT: "默认（API 设置）",
  AI_REASONING_INVALID: "所选模型不支持此推理强度。请选择默认值或支持的级别。",
  API_KEY_SOURCE_NAME: "API 密钥存储",
  API_KEY_SOURCE_DESC: "设置中的密钥经过混淆，不以明文存储。混淆可逆，并非加密。选择 SecretStorage 会从 Excalidraw 设置中移除已保存的密钥。",
  API_KEY_SOURCE_SETTINGS: "混淆后的设置（随仓库同步）",
  API_KEY_SOURCE_SECRET: "Obsidian SecretStorage（此设备）",
  API_KEY_SECRET_NAME: "机密",
  API_KEY_SECRET_DESC: "选择在 Obsidian 设置中管理的机密。仓库仅保存其名称；请在每台设备上配置该机密。需要 Obsidian 1.11.4 或更新版本。",
  API_KEY_SECRET_SELECT: "选择机密",
  API_KEY_MISSING: "没有可用的 API 密钥。请在 Excalidraw 设置中输入密钥，或选择此设备上配置的机密。",
  AI_REASONING_NONE: "无",
  AI_REASONING_MINIMAL: "最低",
  AI_REASONING_LOW: "低",
  AI_REASONING_MEDIUM: "中",
  AI_REASONING_HIGH: "高",
  AI_REASONING_XHIGH: "极高",
  AI_REASONING_MAX: "最高",

  AI_PROVIDER_PROFILE_MODAL_API_KEY_NAME: "API key",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_DESC:
    "设置中的密钥经过混淆，不以明文存储。混淆可逆，并非加密。选择 SecretStorage 会从 Excalidraw 设置中移除已保存的密钥。",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_PLACEHOLDER: "提供商 API key",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_NAME: "Base URL",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_DESC: "用于推导各接口地址（endpoint）的基础 URL。",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_PLACEHOLDER:
    "e.g.: http" + "s://api.openai" + ".com/v1",
  AI_PROVIDER_PROFILE_MODAL_OPENAI_COMPATIBLE_HINT:
    "对于本地的 OpenAI 兼容 LLM，如果无需真实的 API key，请填写一个虚拟 key，以便 Excalidraw 识别为已配置。",
  AI_PROVIDER_PROFILE_MODAL_NAME_REQUIRED: "必须填写提供商配置名称。",
  AI_PROVIDER_PROFILE_MODAL_DUPLICATE_NAME: "已存在同名的提供商配置。",
  AI_MODEL_CONFIG_MODAL_NAME_NAME: "条目名称",
  AI_MODEL_CONFIG_MODAL_NAME_DESC: "模型列表中显示的名称。",
  AI_MODEL_CONFIG_MODAL_NAME_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_PROVIDER_NAME: "提供商",
  AI_MODEL_CONFIG_MODAL_PROVIDER_DESC: "选择模型使用的提供商配置。",
  AI_MODEL_CONFIG_MODAL_MODEL_NAME: "模型名称",
  AI_MODEL_CONFIG_MODAL_MODEL_DESC: "发送至 API 的精确模型名称。",
  AI_MODEL_CONFIG_MODAL_MODEL_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_NAME: "接口地址覆盖",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_DESC:
    "独立的完整接口地址覆盖。留空则由所选提供商配置推导。",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_PLACEHOLDER: "可选的完整接口地址",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_NAME: "多模态支持",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_DESC:
    "允许该文本模型接收图像输入，用于分析和 diagram-to-code 类任务。",
  AI_MODEL_CONFIG_MODAL_NAME_REQUIRED: "必须填写条目名称。",
  AI_MODEL_CONFIG_MODAL_PROVIDER_REQUIRED: "选择提供商配置。",
  AI_MODEL_CONFIG_MODAL_MODEL_REQUIRED: "必须填写模型名称。",
  AI_MODEL_CONFIG_MODAL_DUPLICATE_NAME: "已存在同名的模型条目。",
  AI_TEXT_MODEL_MODAL_ADD_TITLE: "添加文本模型",
  AI_TEXT_MODEL_MODAL_EDIT_TITLE: "编辑文本模型",
  AI_VISION_MODEL_MODAL_ADD_TITLE: "添加视觉模型",
  AI_VISION_MODEL_MODAL_EDIT_TITLE: "编辑视觉模型",
  AI_IMAGE_MODEL_MODAL_ADD_TITLE: "添加图像模型",
  AI_IMAGE_MODEL_MODAL_EDIT_TITLE: "编辑图像模型",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_NAME: "AI 每次请求的 token 预算（outgoing）",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_DESC:
    "AIRequest.maxOutgoingTokens 的默认值。Excalidraw 以此为近似预算来限制发送的文本，优先修剪较长的提示词或较早的聊天历史。这也会影响随图像请求发送的文本。",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_PLACEHOLDER: "例如：8000",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_NAME: "AI 响应的 token 上限（response）",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_DESC:
    "AIRequest.maxTokens 的默认值。它限制模型返回的文本或多模态响应，不影响直接图像生成或图像编辑 endpoints。",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_PLACEHOLDER: "例如：4096",
  // AI Usage Metering - AIUsageModal
  AI_USAGE_MODAL_TITLE: "AI 用量（本次会话）",
  AI_USAGE_MODAL_TEXT_MODELS_HEADING: "文本 / 多模态模型",
  AI_USAGE_MODAL_IMAGE_MODELS_HEADING: "图像生成模型",
  AI_USAGE_MODAL_TABLE_COL_MODEL: "模型",
  AI_USAGE_MODAL_TABLE_COL_INPUT: "输入 Token",
  AI_USAGE_MODAL_TABLE_COL_OUTPUT: "输出 Token",
  AI_USAGE_MODAL_TABLE_COL_IMAGE_MODEL: "模型",
  AI_USAGE_MODAL_TABLE_COL_GENERATIONS: "已生成图像数",
  AI_USAGE_MODAL_TABLE_TOTAL: "合计",
  AI_USAGE_MODAL_NO_USAGE: "本次会话尚未发起任何 AI 请求。",
  AI_USAGE_MODAL_SESSION_NOTE: "仅合计当前 Obsidian 会话用量，重启后将重置。",
  AI_USAGE_MODAL_COPY_MARKDOWN: "复制为 Markdown",
  AI_USAGE_MODAL_COPY_SUCCESS: "用量表已复制到剪贴板。",
  AI_USAGE_MODAL_COPY_FAILURE: "复制到剪贴板失败。",
  AI_USAGE_MODAL_TABLE_MARKDOWN_TITLE: "## AI 用量（本次会话）",
  // AI Usage button - Settings
  AI_USAGE_SETTINGS_BUTTON_NAME: "会话 Token 用量",
  AI_USAGE_SETTINGS_BUTTON_DESC:
    "按模型查看当前 Obsidian 会话的 AI Token 消耗明细。重启后将重置。",
  SAVING_HEAD: "保存",
  SAVING_STORAGE_AUTOSAVE_HEAD: "存储与自动保存",
  SAVING_STORAGE_AUTOSAVE_DESC:
    "控制绘图 JSON 压缩，并选择桌面端和移动端的自动保存间隔。",
  SAVING_DESC: "包括：压缩，自动保存的时间间隔，文件的命名格式和扩展名等。",
  COMPRESS_NAME: "压缩 Excalidraw JSON",
  COMPRESS_DESC:
    `Excalidraw 默认将元素记录为 JSON 格式。开启该项，可将元素的 JSON 数据以 Base64 编码` +
    `(使用 <a href="${URLs.PIEROXY_NET_BLOG_PAGES_LZ_STRING_INDEX_HTML}">LZ-String</a> 算法)。` +
    `这样一方面可以避免原来的明文 JSON 数据干扰 Obsidian 的文本搜索结果，` +
    `另一方面减小了绘图文件的体积。<br>` +
    `当您通过菜单按钮或命令将绘图切换至 Markdown 视图模式时，` +
    `数据将被解码回 JSON 格式以便阅读和编辑；` +
    `而当您切换回 Excalidraw 模式时，数据就会被再次编码。<br>` +
    `开启该项后，对于之前已存在但未压缩的绘图文件，` +
    `需要重新打开并保存才能生效。`,
  DECOMPRESS_FOR_MD_NAME: "在 Markdown 视图中解压缩 Excalidraw JSON",
  DECOMPRESS_FOR_MD_DESC:
    "通过启用此功能，Excalidraw 将在切换到 Markdown 视图时自动解压缩绘图 JSON。" +
    "这将使您能够轻松阅读和编辑 JSON 字符串。" +
    "一旦您切换回 Excalidraw 视图并保存绘图（Ctrl+S），绘图将再次被压缩。<br>" +
    "我建议关闭此功能，因为这可以获得更小的文件尺寸，并避免在 Obsidian 搜索中出现不必要的结果。" +
    "您始终可以使用命令面板中的“Excalidraw: 解压缩当前 Excalidraw 文件”命令" +
    "在需要阅读或编辑时手动解压缩绘图 JSON。",
  AUTOSAVE_INTERVAL_DESKTOP_NAME: "桌面端自动保存时间间隔",
  AUTOSAVE_INTERVAL_DESKTOP_DESC:
    "每隔多长时间自动保存一次。如果绘图文件没有发生改变，将不会保存。" +
    "当 Obsidian 应用内的焦点离开活动文件，如关闭某个标签页、点击功能区、切换到其他标签页等时，也会触发自动保存；" +
    "直接退出 Obsidian 应用（不管是终结进程还是点关闭按钮）不会触发自动保存。",
  AUTOSAVE_INTERVAL_MOBILE_NAME: "移动端自动保存时间间隔",
  AUTOSAVE_INTERVAL_MOBILE_DESC:
    "建议在移动端设置更短的时间间隔。" +
    "当 Obsidian 应用内的焦点离开活动文件时，也会触发自动保存；" +
    "直接退出 Obsidian 应用（在应用切换器中划掉）不会触发自动保存。" +
    "此外，当您切换到其他应用时，有时系统会自动清理 Obsidian 后台以释放资源。这种情况下，自动保存会失效。",
  FILENAME_HEAD: "文件名",
  FILENAME_GROUP_DESC:
    "配置新建、嵌入、裁剪和标注绘图文件名的生成方式。",
  FILENAME_DESC: `<p>点击阅读 <a href="${URLs.MOMENTJS_COM_DOCS}">日期和时间格式参考</a>。</p>`,
  FILENAME_SAMPLE: "“新建绘图”系列命令创建的文件名如：",
  FILENAME_EMBED_SAMPLE:
    "“新建绘图并嵌入到当前 Markdown 文档中”系列命令创建的文件名如：",
  FILENAME_PREFIX_NAME: "“新建绘图”系列命令创建的文件名前缀",
  FILENAME_PREFIX_DESC: "“新建绘图”系列命令创建的文件名的第一部分",
  FILENAME_PREFIX_EMBED_NAME:
    "“新建绘图并嵌入到当前 Markdown 文档中”系列命令创建的文件名前缀",
  FILENAME_PREFIX_EMBED_DESC:
    "执行“新建绘图并嵌入到当前 Markdown 文档中”系列命令时，" +
    "创建的绘图文件名是否以当前文档名作为前缀？<br>" +
    "<b>开启：</b>是。<b>关闭：</b>否。",
  FILENAME_POSTFIX_NAME:
    "嵌入绘图时追加在文件名之后的文本（用于“新建绘图并嵌入到当前文档”系列命令）",
  FILENAME_POSTFIX_DESC:
    "介于文件名前缀和日期时间之间的文本。仅对“新建绘图并嵌入到当前 Markdown 文档中”系列命令创建的绘图生效。",
  FILENAME_DATE_NAME: "文件名里的日期时间",
  FILENAME_DATE_DESC: "文件名的最后一部分，可留空。",
  FILENAME_EXCALIDRAW_EXTENSION_NAME: "文件扩展名（.excalidraw.md 或 .md）",
  FILENAME_EXCALIDRAW_EXTENSION_DESC:
    "该项在非 Excalidraw Markdown 文档（兼容模式）不会生效。<br>" +
    "<b>开启：</b>使用 .excalidraw.md 作为扩展名。<br><b>关闭：</b>使用 .md 作为扩展名。",
  DISPLAY_HEAD: "界面 & 行为",
  DISPLAY_DESC:
    "包括：左手模式、动态样式、匹配 Excalidraw 和 Obsidian 主题、默认运行模式等。",
  DISPLAY_EDITOR_PREVIEWS_HEAD: "编辑与预览",
  DISPLAY_EDITOR_PREVIEWS_DESC:
    "配置画布编辑手势，以及 Excalidraw 文件在阅读模式和悬停预览中的显示方式。",
  OVERRIDE_OBSIDIAN_FONT_SIZE_NAME: "仅将 Obsidian 的字号设置应用于编辑器文本",
  OVERRIDE_OBSIDIAN_FONT_SIZE_DESC:
    "Obsidian 的自定义字体大小设置会影响整个界面，包括 Excalidraw 和依赖默认字体大小的主题。" +
    "启用该项将限制字体大小更改为编辑器文本，这将改善 Excalidraw 的外观。" +
    "如果启用后发现界面的某些部分看起来不正确，请尝试关闭该项。",
  DYNAMICSTYLE_NAME: "动态样式",
  DYNAMICSTYLE_DESC: "根据画布颜色自动调整 Excalidraw 界面颜色",
  LEFTHANDED_MODE_NAME: "左手模式",
  LEFTHANDED_MODE_DESC:
    "目前只在托盘模式下生效。控制托盘（绘图工具属性页）位置。" +
    "<br><b>开启：</b>左手模式 - 位于右侧。<b>关闭：</b>右手模式 - 位于左侧。",
  IFRAME_MATCH_THEME_NAME: "使 Embeddable 匹配 Excalidraw 主题",
  IFRAME_MATCH_THEME_DESC:
    "<b>开启：</b>当 Obsidian 和 Excalidraw 一个使用深色主题、一个使用浅色主题时，" +
    "开启该项后，以交互形式嵌入到绘图中的元素将会匹配 Excalidraw 主题。<br>" +
    "<b>关闭：</b>如果您想要 Embeddable 匹配 Obsidian 主题，请关闭该项。",
  MATCH_THEME_NAME: "使新建的绘图匹配 Obsidian 主题",
  MATCH_THEME_DESC:
    "如果 Obsidian 使用深色主题，新建的绘图文件也将使用深色主题。<br>" +
    "但是若设置了模板，新建的绘图文件将跟随模板主题；另外，此功能不会作用于已有的绘图。" +
    "<br><b>开启：</b>跟随 Obsidian 主题。<br><b>关闭：</b>跟随模板主题。",
  MATCH_THEME_ALWAYS_NAME: "使已有的绘图匹配 Obsidian 主题",
  MATCH_THEME_ALWAYS_DESC:
    "如果 Obsidian 使用深色主题，则绘图文件也将以深色主题打开；反之亦然。" +
    "<br><b>开启：</b>匹配 Obsidian 主题。<br><b>关闭：</b>采用上次保存时的主题。",
  MATCH_THEME_TRIGGER_NAME: "Excalidraw 主题跟随 Obsidian 主题变化",
  MATCH_THEME_TRIGGER_DESC:
    "开启该项，则切换 Obsidian 的深色/浅色主题时，已打开的 Excalidraw 面板的主题会随之改变。" +
    "<br><b>开启：</b>跟随主题变化。<br><b>关闭：</b>不跟随主题变化。",
  DEFAULT_OPEN_MODE_NAME: "Excalidraw 的默认运行模式",
  DEFAULT_OPEN_MODE_DESC:
    "设置 Excalidraw 的运行模式：普通模式（Normal）/禅模式（Zen）/查看模式（View）。<br>" +
    "可为某个绘图单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-default-mode: normal/zen/view</code> 的键值对。",
  PHONE_FOOTER_SAFE_AREA_PADDING_NAME: "手机端控件额外底部边距",
  PHONE_FOOTER_SAFE_AREA_PADDING_DESC:
    "为 Excalidraw 底部控件添加额外底部空白边距，保持缩放和撤销按钮位于系统导航栏上方。仅在手机端生效。",
  TABLET_FOOTER_SAFE_AREA_PADDING_NAME: "平板端控件额外底部边距",
  TABLET_FOOTER_SAFE_AREA_PADDING_DESC:
    "为 Excalidraw 底部控件添加额外底部空白边距，保持缩放和撤销按钮位于系统导航栏上方。仅在平板端生效。",
  DEFAULT_PEN_MODE_NAME: "触控笔模式（Pen mode）",
  DEFAULT_PEN_MODE_DESC: "打开绘图时，是否自动开启触控笔模式？",
  ENABLE_DOUBLE_CLICK_TEXT_EDITING_NAME: "启用双击文本创建",
  DISABLE_DOUBLE_TAP_ERASER_NAME: "启用手写模式下的双击橡皮擦功能",
  DISABLE_SINGLE_FINGER_PANNING_NAME: "启用手写模式下的单指平移功能",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_NAME: "在触控笔模式下显示十字准星（+）",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_DESC:
    "在触控笔模式下使用涂鸦功能会显示十字准星。<b>开启：</b>显示。<b>关闭：</b>隐藏。<br>" +
    "效果取决于设备。十字准星通常在绘图板、MS Surface 上可见，但在 iOS 上不可见。",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_NAME:
    "鼠标悬停预览时 Excalidraw 将渲染为图像",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_DESC:
    "…即使文件具有 <code>excalidraw-open-md: true</code> 笔记属性。<br>" +
    "当该项关闭且设置了默认打开为 Markdown 时，" +
    "悬停预览将显示 Markdown 模式的绘图。<br>" +
    "注意：<b>excalidraw-open-md</b> 不同于 <b>excalidraw-embed-md</b>。如果 <b>excalidraw-embed-md</b> 设置为 true，则悬停预览始终显示 Markdown 模式的绘图，不受该项影响。要强制将嵌入到 Markdown 文档的绘图渲染为图像，请使用 <code>![[drawing#^as-image]]</code>。",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_NAME:
    "在阅读模式下将 Excalidraw 文件的 Markdown 模式渲染为图像",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_DESC:
    `当您处于 Markdown 阅读模式（即阅读绘图的背景笔记）时，Excalidraw 绘图是否渲染为图像。<br>` +
    `该项不会影响：Excalidraw 模式的、嵌入到 Markdown 文档的、或悬停预览时的绘图显示。<br>` +
    `<ul><li>请参阅下方“嵌入与导出”部分中与 <a href='#${
      TAG_PDFEXPORT
    }'>PDF 导出</a> 相关的其他设置。</li></ul><br>` +
    `⚠️ 关闭并重新打开 Excalidraw/Markdown 文件后生效。`,
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_NAME:
    "在 Obsidian 中导出为 PDF 时 Excalidraw 将渲染为图片",
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_DESC:
    `该项控制在使用 Obsidian 内置的 <b>导出为 PDF</b> 功能，如何将 Excalidraw 文件导出为 PDF。<br>` +
    `<ul><li><b>启用：</b>PDF 将包含 Excalidraw 绘图图片。</li>` +
    `<li><b>禁用：</b>PDF 将包含 Markdown 内容的文本。</li></ul>` +
    `注意：该项不会影响 Excalidraw 本身的 PDF 导出功能。<br>` +
    `请参阅上方“外观与行为”部分中与 <a href='#${TAG_MDREADINGMODE}'>Markdown 阅读模式</a> 相关的其他设置。<br>` +
    `⚠️ 关闭并重新打开 Excalidraw/Markdown 文件后生效。`,
  MODES_HEAD: "UI 模式",
  MODES_DESC:
    "选择不同设备的 Excalidraw 界面布局、标题栏控件和左右手托盘位置。",
  DESKTOP_UI_MODE_NAME: "桌面端偏好模式",
  DESKTOP_UI_MODE_DESC: "桌面端设备默认 UI 模式。",
  TABLET_UI_MODE_NAME: "平板端偏好模式",
  TABLET_UI_MODE_DESC: "平板端设备默认 UI 模式。",
  PHONE_UI_MODE_NAME: "手机端偏好模式",
  PHONE_UI_MODE_DESC: "手机端设备默认 UI 模式。",
  MODE_FULL: "Desktop-mode",
  MODE_COMPACT: "Compact-mode",
  MODE_TRAY: "Tray-mode",
  MODE_PHONE: "Phone-mode",
  REAPPLY_UI_MODE_BUTTON: "重新应用 UI 模式",
  HOTKEY_OVERRIDE_HEAD: "热键覆盖",
  HOTKEY_OVERRIDE_GROUP_DESC:
    "管理应优先于冲突 Obsidian 热键的 Excalidraw 按键组合。",
  HOTKEY_OVERRIDE_CONTROL_NAME: "管理热键覆盖",
  HOTKEY_OVERRIDE_DESC:
    `一些 Excalidraw 的热键，如 ${labelCTRL()}+Enter 用于编辑文本，或 ${labelCTRL()}+K 用于创建元素链接，` +
    "与 Obsidian 的热键设置冲突。您在下面添加的热键组合将在使用 Excalidraw 时覆盖 Obsidian 的热键设置，" +
    `因此如果您希望在 Excalidraw 中默认“编组”，而不是“查看关系图谱”（核心插件 - 关系图谱），您可以添加 ${labelCTRL()}+G。`,
  THEME_HEAD: "主题和样式",
  THEME_DESC:
    "控制界面样式、绘图和嵌入主题、打开模式以及移动设备安全区域间距。",
  ZOOM_AND_PAN_HEAD: "缩放和平移",
  ZOOM_AND_PAN_DESC:
    "配置鼠标、触控、打开、调整大小和缩放范围行为。",
  DEFAULT_PINCHZOOM_NAME: "允许在触控笔模式下进行双指缩放",
  DEFAULT_PINCHZOOM_DESC:
    "在触控笔模式下使用自由画笔工具时，双指缩放可能造成干扰。<br>" +
    "<b>开启：</b>允许双指缩放。<b>关闭： </b>禁止双指缩放。",

  DEFAULT_WHEELZOOM_NAME: "反转绘图的滚轮缩放设置",
  DEFAULT_WHEELZOOM_DESC:
    "应用于所有绘图，并反转绘图中的<b>输入设备</b>设置（鼠标滚轮用于缩放还是滚动）。绘图中的设置仅适用于当前绘图，也可以保存到模板中。",

  ZOOM_TO_FIT_NAME: "窗格尺寸变化时自动缩放以适应",
  ZOOM_TO_FIT_DESC:
    "调整面板尺寸后，自适应地缩放绘图。" +
    "<br><b>开启：</b>自动缩放。<b>关闭：</b>禁用自动缩放。",
  ZOOM_TO_FIT_ONOPEN_NAME: "打开绘图时自动缩放",
  ZOOM_TO_FIT_ONOPEN_DESC:
    "打开绘图文件时，自适应地缩放绘图。" +
    "<br><b>开启：</b>自动缩放。<b>关闭：</b>禁用自动缩放。",
  ZOOM_TO_FIT_MAX_LEVEL_NAME: "自动缩放的最大放大倍数",
  ZOOM_TO_FIT_MAX_LEVEL_DESC:
    "自动缩放绘图时，允许放大的最高级别。该值不能低于 0.5（50%）且不能超过 10（1000%）。",
  ZOOM_STEP_NAME: "缩放增量",
  ZOOM_STEP_DESC:
    "执行缩放操作时，每次缩放的百分比增量。该值越小，控制精度越高，但完成同样的缩放需要操作更多次。默认：5%。",
  ZOOM_MIN_NAME: "最小缩放",
  ZOOM_MIN_DESC:
    "绘图缩小（显示更多内容）的极限。默认：10%。低于 10% 可能不稳定——谨慎调低，出现问题请重置为 10%。",
  ZOOM_MAX_NAME: "最大缩放",
  ZOOM_MAX_DESC:
    "绘图放大的极限。默认：3000%。通常无需修改，考虑完整性而提供。",
  PEN_HEAD: "手写笔",
  PEN_DESC: "配置自动手写笔模式、触控手势、橡皮擦和自由绘制十字线。",
  PEN_SETTINGS_TITLE: "画笔设置",
  PEN_SETTINGS_HEADING: "画笔设置",
  PEN_SETTINGS_TYPE_NAME: "画笔类型",
  PEN_SETTINGS_TYPE_DESC: "选择画笔类型",
  PEN_SETTINGS_TYPE_DEFAULT: "Excalidraw 默认",
  PEN_SETTINGS_TYPE_HIGHLIGHTER: "荧光笔",
  PEN_SETTINGS_TYPE_FINETIP: "细头笔",
  PEN_SETTINGS_TYPE_FOUNTAIN: "钢笔",
  PEN_SETTINGS_TYPE_MARKER: "带描边的马克笔",
  PEN_SETTINGS_TYPE_THICK_THIN: "思维导图（粗-细）",
  PEN_SETTINGS_TYPE_THIN_THICK_THIN: "思维导图（细-粗-细）",
  PEN_SETTINGS_APPLY: "应用新模板",
  PEN_SETTINGS_SCOPE_FREEDRAW_ONLY: "描边与填充作用于：<b>仅自由绘制</b>",
  PEN_SETTINGS_SCOPE_ALL_SHAPES: "描边与填充作用于：<b>所有图形</b>",
  PEN_SETTINGS_SCOPE_DESC: "<b>「所有图形」</b>：例如你选了一支蓝色、虚线填充的画笔，之后切换到别的工具（直线、圆、箭头等，即非自由绘制工具），这些图形都会沿用同样的蓝色描边和虚线填充。<br><b>「仅自由绘制」</b>：例如你在写黑字，随后选了一支自定义画笔（如黄色荧光笔），用完荧光笔再切换工具时，图形会恢复用之前的设置（如黑色描边）。",
  PEN_SETTINGS_STROKE_CURRENT: "描边颜色：<b>沿用当前</b>",
  PEN_SETTINGS_STROKE_PRESET: "描边颜色：<b>指定颜色</b>",
  PEN_SETTINGS_STROKE_DESC: "使用画布<b>当前</b>的描边颜色，或为该画笔指定<b>固定颜色</b>",
  PEN_SETTINGS_STROKE_SELECT: "选择描边颜色",
  PEN_SETTINGS_USE_CANVAS_CURRENT: "使用画布当前值",
  PEN_SETTINGS_BG_CURRENT: "背景色：<b>沿用当前</b>",
  PEN_SETTINGS_BG_PRESET: "背景色：<b>指定颜色</b>",
  PEN_SETTINGS_BG_DESC: "切换为使用画布<b>当前的背景色</b>，或使用<b>指定颜色</b>",
  PEN_SETTINGS_BG_TRANSPARENT: "背景：<b>透明</b>",
  PEN_SETTINGS_BG_COLOR_PRESET: "颜色：<b>指定颜色</b>",
  PEN_SETTINGS_BG_TRANSPARENT_DESC: "背景有颜色，或为透明",
  PEN_SETTINGS_BG_COLOR: "背景色",
  PEN_SETTINGS_FILL_STYLE: "填充样式",
  PEN_SETTINGS_FILL_UNSET: "不设置",
  PEN_SETTINGS_FILL_DOTS: "点状（⚠ 图形较大时性能极慢！）",
  PEN_SETTINGS_FILL_ZIGZAG: "锯齿",
  PEN_SETTINGS_FILL_ZIGZAG_LINE: "锯齿线",
  PEN_SETTINGS_FILL_DASHED: "虚线",
  PEN_SETTINGS_FILL_HACHURE: "斜线",
  PEN_SETTINGS_FILL_CROSS_HATCH: "交叉线",
  PEN_SETTINGS_FILL_SOLID: "实心",
  PEN_SETTINGS_SLOPPINESS: "线条风格：",
  PEN_SETTINGS_NOT_SET: "未设置",
  PEN_SETTINGS_SLOPPINESS_ARCHITECT: "朴素",
  PEN_SETTINGS_SLOPPINESS_ARTIST: "艺术",
  PEN_SETTINGS_SLOPPINESS_CARTOONIST: "漫画家",
  PEN_SETTINGS_SLOPPINESS_DESC: "图形填充图案的线条风格",
  PEN_SETTINGS_STROKE_WIDTH: "描边宽度",
  PEN_SETTINGS_STROKE_PRESET_UNSET: "---",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_THIN: "特细",
  PEN_SETTINGS_STROKE_PRESET_THIN: "细",
  PEN_SETTINGS_STROKE_PRESET_MEDIUM: "中",
  PEN_SETTINGS_STROKE_PRESET_BOLD: "粗",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_BOLD: "特粗",
  PEN_SETTINGS_HIGHLIGHTER: "作为荧光笔？",
  PEN_SETTINGS_PRESSURE: "支持压感？",
  PEN_SETTINGS_PRESSURE_DESC: "<b>开启</b>：笔迹粗细随压感变化<br><b>关闭</b>：粗细恒定",
  PEN_SETTINGS_OUTLINE_NONE: "无描边",
  PEN_SETTINGS_OUTLINE_WIDTH: "外描边宽度",
  PEN_SETTINGS_OUTLINE_DESC: "若笔迹带描边，则「描边颜色」指笔迹外圈的描边色，「背景色」指笔迹内部的填充色。若笔迹不带描边，则笔的颜色就是描边颜色。「填充样式」作用于笔迹围成的封闭图形内部，而不是线条本身；线条本身只能是实心填充。",
  PEN_SETTINGS_PF_HEADING: "Perfect Freehand 参数",
  PEN_SETTINGS_PF_DOCS: `点击<a href="${URLs.GITHUB_COM_STEVERUIZOK_PERFECT_FREEHAND}" target="_blank">此链接</a>阅读 Perfect Freehand 文档。`,
  PEN_SETTINGS_PF_THINNING: "变细幅度",
  PEN_SETTINGS_PF_THINNING_DESC: "压感对笔迹粗细的影响程度。<br>想要粗细均匀的线条，设为 0；<br>想让用力更重时线条更细（而不是更粗），设为负数。",
  PEN_SETTINGS_PF_SMOOTHING: "平滑度",
  PEN_SETTINGS_PF_SMOOTHING_DESC: "笔迹边缘的柔化程度。",
  PEN_SETTINGS_PF_STREAMLINE: "流线化",
  PEN_SETTINGS_PF_STREAMLINE_DESC: "笔迹的流线化程度（越大越顺滑）。",
  PEN_SETTINGS_EASING: "缓动函数",
  PEN_SETTINGS_EASING_DESC: `控制笔迹两端渐细曲线的缓动函数。<a href="${URLs.EASINGS_NET}" target="_blank">点击此处</a>了解更多。`,
  PEN_SETTINGS_SIMULATE_PRESSURE: "模拟笔压",
  PEN_SETTINGS_SIMULATE_PRESSURE_DESC: "是否根据书写速度模拟笔压。",
  PEN_SETTINGS_SIMULATE_PRESSURE_ALWAYS: "始终",
  PEN_SETTINGS_SIMULATE_PRESSURE_NEVER: "从不",
  PEN_SETTINGS_SIMULATE_PRESSURE_MOUSE: "鼠标模拟，手写笔不模拟",
  PEN_SETTINGS_START_HEADING: "起点",
  PEN_SETTINGS_START_DESC: "线条起点的渐细设置。",
  PEN_SETTINGS_CAP_START: "起点端帽",
  PEN_SETTINGS_CAP_DESC: "是否绘制端帽",
  PEN_SETTINGS_TAPER: "渐细：",
  PEN_SETTINGS_TAPER_DESC: "渐细的长度。滑到最右端（即 'true'）时，渐细会贯穿整条笔迹。",
  PEN_SETTINGS_END_HEADING: "终点",
  PEN_SETTINGS_END_DESC: "线条终点的渐细设置。",
  PEN_SETTINGS_CAP_END: "终点端帽",
  PEN_SETTINGS_SAVE: "保存更改",
  PEN_SETTINGS_CANCEL: "取消",
  GRID_HEAD: "网格",
  GRID_DESC: "配置网格方向、自动或自定义颜色以及不透明度。",
  GRID_DYNAMIC_COLOR_NAME: "动态网格颜色",
  GRID_DYNAMIC_COLOR_DESC:
    "<b>开启：</b>更改网格颜色以匹配画布背景色。<br><b>关闭：</b>将以下颜色用作网格颜色。",
  GRID_COLOR_NAME: "网格颜色",
  GRID_OPACITY_NAME: "网格不透明度",
  GRID_OPACITY_DESC: "设置网格的不透明度。0 全透明 ⟺ 100 不透明。",
  GRID_DIRECTION_NAME: "网格方向",
  GRID_DIRECTION_DESC:
    "第一个开关显示/隐藏水平网格，第二个开关显示/隐藏垂直网格。",
  GRID_HORIZONTAL: "渲染水平网格",
  GRID_VERTICAL: "渲染垂直网格",
  LASER_HEAD: "激光笔工具（更多工具 > 激光笔）",
  LASER_DESC: "配置激光笔颜色及其轨迹淡出的速度和长度。",
  LASER_COLOR: "激光笔颜色",
  LASER_DECAY_TIME_NAME: "激光笔消失时间",
  LASER_DECAY_TIME_DESC: "单位是毫秒，默认 1000（即 1 秒）。",
  LASER_DECAY_LENGTH_NAME: "激光笔轨迹长度",
  LASER_DECAY_LENGTH_DESC: "默认 50。",
  LINKS_HEAD:
    "链接 & 待办任务（Todo）& 嵌入到绘图中的 Markdown 文档（MD-Transclusion）",
  LINKS_HEAD_DESC:
    "在 Excalidraw 设置的“链接、嵌入与待办”一节中，可以配置 Excalidraw 如何处理链接、嵌入（transclusion）和待办事项，包括链接的打开方式、窗格管理、用中括号显示链接、自定义链接前缀、待办事项的处理等。",
  LINKS_DESC:
    `按住 ${labelCTRL()} 并点击包含 <code>[[链接]]</code> 的文本元素可以打开其中的链接。<br>` +
    "如果所选文本元素包含多个 <code>[[有效的内部链接]]</code> ，只会打开第一个链接；<br>" +
    "如果所选文本元素包含有效的 URL 链接（如 <code>http" +
    "s://</code> 或 <code>http://</code>），" +
    "插件会在浏览器中打开链接。<br>" +
    "链接的源文件被重命名时，绘图中相应的 <code>[[内部链接]]</code> 也会同步更新。" +
    "若您不愿绘图中的链接外观因此而变化，可使用 <code>[[内部链接|别名]]</code>。",
  DRAG_MODIFIER_NAME: "链接点击与拖放的修饰键",
  DRAG_MODIFIER_GROUP_DESC:
    "配置链接打开手势，以及点击和拖放操作的平台特定修饰键组合。",
  LINK_OPENING_GESTURES_HEAD: "链接打开手势",
  LINK_OPENING_GESTURES_DESC:
    "配置嵌入绘图和查看模式中的长按延迟与双击打开链接。",
  WEB_BROWSER_DRAG_ACTION_DESC:
    "选择从网页浏览器拖入链接、图片、导入项和嵌入内容时的修饰键组合。",
  LOCAL_FILE_DRAG_ACTION_DESC:
    "选择从操作系统拖入链接、图片、导入项和嵌入内容时的修饰键组合。",
  INTERNAL_DRAG_ACTION_DESC:
    "选择在 Obsidian 内拖动链接、图片、全尺寸图片和嵌入内容时的修饰键组合。",
  PANE_TARGET_DESC: "选择决定点击链接打开位置的修饰键组合。",
  MODIFIER_KEY_USAGE_NAME: "配置修饰键",
  MODIFIER_KEY_COMBINATIONS: "修饰键组合",
  DRAG_MODIFIER_DESC:
    `在您按住点击链接或拖动元素时，可以触发某些行为。您可以为这些行为添加修饰键。` +
    `Excalidraw 不会检查您的设置是否合理，因此请谨慎设置，避免冲突。` +
    `以下选项在苹果和非苹果设备上区别很大，如果您在多个硬件平台上使用 Obsidian，需要分别进行设置。` +
    `选项里的 4 个开关依次代表 ${
      DEVICE.isIOS || DEVICE.isMacOS
        ? "Shift, CMD, OPT, CONTROL."
        : "Shift, Ctrl, Alt, Meta (Win 键)。"
    }`,
  LONG_PRESS_DESKTOP_NAME: "长按打开（电脑端）",
  LONG_PRESS_DESKTOP_DESC:
    "长按打开在 Markdown 文档中嵌入的 Excalidraw 绘图。单位：毫秒。",
  LONG_PRESS_MOBILE_NAME: "长按打开（移动端）",
  LONG_PRESS_MOBILE_DESC:
    "长按打开在 Markdown 文档中嵌入的 Excalidraw 绘图。单位：毫秒。",
  DOUBLE_CLICK_LINK_OPEN_VIEW_MODE: "在查看模式下允许双击打开链接",
  ELEMENT_LINK_SYNC_NAME: "文本元素同步笔记正文中的链接",
  ELEMENT_LINK_SYNC_DESC:
    "若开启，Excalidraw 将匹配 2.19.0 之前的行为：始终将正文第一个链接复制到元素链接字段。导出 SVG/PNG 仅在元素链接字段包含单个链接（不包括正文内的链接）时保留链接。开启：若你依赖正文链接并希望元素链接始终镜像第一个链接。关闭：若你独立管理元素链接，用于标签、行内链接本体等元数据、或多个链接，如 Dataview 风格的笔记 '(reminds me of:: [[link]]) #noteToSelf'。",
  FOCUS_ON_EXISTING_TAB_NAME: "聚焦已有的标签页",
  FOCUS_ON_EXISTING_TAB_DESC:
    "当打开一个链接时，如果该文件已经打开，Excalidraw 将会聚焦到现有的标签页上。" +
    "启用该项时，如果文件已打开，将覆盖“在相邻面板中打开”，但“打开所选绘图的背景笔记”命令面板操作除外。",
  SECOND_ORDER_LINKS_NAME: "显示二级链接",
  SECOND_ORDER_LINKS_DESC:
    "在 Excalidraw 中打开链接时显示链接及二级链接。二级链接是指向被点击链接的反向链接。" +
    "当使用例如图标的嵌入链接时，二级链接可以直达组成它的相关笔记，无需点击两次。" +
    `观看 <a href="${URLs.YOUTUBE_COM_SHORTS_O_1LS9C6WBY}">这个 YouTube Shorts 视频</a> 以了解更多信息。`,
  ADJACENT_PANE_NAME: "复用相邻窗格",
  ADJACENT_PANE_DESC:
    `按住 ${labelCTRL()}+${labelALT()} 并点击绘图里的内部链接时，插件默认会在新窗格中打开该链接。<br>` +
    "若开启该项，Excalidraw 会先在主区域中寻找已有的窗格（依据焦点/导航历史，即激活 Excalidraw 之前所在的那个窗格），" +
    "并在其中打开该链接。如果找不到，" +
    "再新建窗格打开。",
  MAINWORKSPACE_PANE_NAME: "在主区域中打开",
  MAINWORKSPACE_PANE_DESC:
    `按住 ${labelCTRL()}+${labelALT()} 并点击绘图里的内部链接时，插件默认会在当前活动窗口的新窗格中打开该链接。<br>` +
    "若开启该项，Excalidraw 会在主区域中已有的窗格或新窗格中打开该链接。",
  LINK_BRACKETS_NAME: "在链接的两侧显示 <code>[[中括号]]</code>",
  LINK_BRACKETS_DESC: `${
    "文本元素处于 PREVIEW 模式时，在内部链接的两侧显示中括号。<br>" +
    "可为某个绘图单独设置该项，方法是在其 frontmatter 中添加如 <code>"
  }${FRONTMATTER_KEYS["link-brackets"].name}: true/false</code> 的键值对。`,
  LINK_PREFIX_NAME: "内部链接的前缀",
  LINK_PREFIX_DESC: `${
    "文本元素处于 PREVIEW 模式时，如果其中包含链接，则添加此前缀。<br>" +
    "可为某个绘图单独设置该项，方法是在其 frontmatter 中添加如 <code>"
  }${FRONTMATTER_KEYS["link-prefix"].name}: "📍 "</code> 的键值对。`,
  URL_PREFIX_NAME: "外部链接的前缀",
  URL_PREFIX_DESC: `${
    "文本元素处于 PREVIEW 模式时，如果其中包含外部链接，则添加此前缀。<br>" +
    "可为某个绘图单独设置该项，方法是在其 frontmatter 中添加如 <code>"
  }${FRONTMATTER_KEYS["url-prefix"].name}: "🌐 "</code> 的键值对。`,
  PARSE_TODO_NAME: "待办任务（Todo）",
  PARSE_TODO_DESC:
    "将文本元素中的 <code>- [ ]</code> 显示为方框、<code>- [x]</code> 显示为打勾的方框。",
  TODO_NAME: "未完成项目",
  TODO_DESC: "未完成的待办项目的符号",
  DONE_NAME: "已完成项目",
  DONE_DESC: "已完成的待办项目的符号",
  HOVERPREVIEW_NAME: "无需按 Ctrl 即可悬停预览内部链接",
  HOVERPREVIEW_DESC:
    `<b>开启：</b>在 Excalidraw <u>查看模式（View）</u>下，鼠标悬停在 <code>[[内部链接]]</code> 上即可预览；` +
    "而在<u>普通模式（Normal）</u>下，鼠标悬停在内部链接右上角的蓝色标识上即可预览。<br>" +
    `<b>关闭：</b>鼠标悬停在 <code>[[内部链接]]</code> 上，并且按住 ${labelCTRL()} 才能预览。`,
  LINKOPACITY_NAME: "链接标识的不透明度",
  LINKOPACITY_DESC:
    "含有链接的元素，其右上角的链接标识的不透明度。0 全透明 ⟺ 1 不透明。",
  LINK_CTRL_CLICK_NAME: `按住 ${labelCTRL()} 并点击含有 [[链接]] 或 [别名](链接) 的文本来打开链接`,
  LINK_CTRL_CLICK_DESC:
    "如果此功能影响到您使用某些原版 Excalidraw 功能，可将其关闭。" +
    `关闭后，您可以使用 ${labelCTRL()} + ${labelMETA()} 或者元素右上角的链接指示器来打开链接。`,
  TRANSCLUSION_WRAP_NAME: "MD-Transclusion 的折行方式",
  TRANSCLUSION_WRAP_DESC:
    "上述字符数表示嵌入的文本溢出时在何处折行。<br>" +
    "此开关控制具体的折行方式。<b>开启：</b>严格在该字符处折行，禁止溢出；" +
    "<b>关闭：</b>允许在超过该字符后最近的空格处折行。",
  TRANSCLUSION_DEFAULT_WRAP_NAME: "MD-Transclusion 的默认折行位置",
  TRANSCLUSION_DEFAULT_WRAP_DESC:
    "您可以在此设置/覆盖 <code>![[doc#^block]]{number}</code> 中 number 的默认值。<br>" +
    "一般设为 0 即可，表示不设置固定的默认值，" +
    "这样 Excalidraw 会自动处理折行。",
  PAGE_TRANSCLUSION_CHARCOUNT_NAME: "MD-Transclusion 的最大显示字符数",
  PAGE_TRANSCLUSION_CHARCOUNT_DESC:
    "通过 <code>![[internal link]]</code> 或 <code>![](internal link)</code> 格式，将文档以文本形式嵌入到绘图中时，" +
    "该文档在绘图中可显示的最大字符数量。",
  QUOTE_TRANSCLUSION_REMOVE_NAME: "隐藏 MD-Transclusion 行首的引用符号",
  QUOTE_TRANSCLUSION_REMOVE_DESC:
    "不显示 MD-Transclusion 中每一行行首的 > 符号，以提高纯文本 MD-Transclusion 的可读性。<br>" +
    "<b>开启：</b>隐藏 > 符号。<b>关闭：</b>不隐藏 > 符号。<br>注意：由于 Obsidian API 的原因，即使关闭该项，首行行首的 > 符号也会被移除。",
  GET_URL_TITLE_NAME: "使用 oEmbed 获取页面标题",
  GET_URL_TITLE_DESC:
    "拖动链接到 Excalidraw 时，使用 <code>http" +
    "s://noembed" +
    ".com/embed?url=</code> 来获取 HTTPS 页面标题。",
  LINK_BEHAVIOR_HEAD: "链接行为",
  LINK_BEHAVIOR_DESC:
    "配置链接同步、相关链接、悬停预览、点击处理和网页标题查询。",
  LINK_USAGE_NAME: "在 Excalidraw 中使用链接",
  LINK_OPENING_HEAD: "窗格和标签页行为",
  LINK_OPENING_DESC:
    "选择链接是否复用、聚焦或切换窗格、标签页和主工作区。",
  LINK_APPEARANCE_HEAD: "链接外观",
  LINK_APPEARANCE_DESC: "配置链接显示时使用的括号、前缀、图标和不透明度。",
  TODO_HEAD: "待办事项",
  TODO_GROUP_DESC: "配置待办事项解析以及未完成和已完成任务使用的图标。",
  TRANSCLUSION_HEAD: "文本嵌入（MD-Transclusion）",
  TRANSCLUSION_DESC:
    "配置嵌入 Markdown 文本的字符限制、换行和引用符号清理。",
  PDF_TO_IMAGE: "以图像形式嵌入到绘图中的 PDF",
  PDF_TO_IMAGE_SCALE_NAME: "转换缩放倍数",
  PDF_TO_IMAGE_SCALE_DESC:
    "倍数越高，图像越清晰，但内存占用越大、性能越差。" +
    "此外，如果您想要复制这些图像到 Excalidraw.com，可能会超出其 2MB 大小的限制。",
  EMBED_TOEXCALIDRAW_HEAD: "嵌入到绘图中的文件",
  EMBED_TOEXCALIDRAW_DESC:
    "包括：以图像形式嵌入到绘图中的 PDF、以交互或图像形式嵌入到绘图中的 Markdown 文档等。",
  MD_HEAD: "以图像形式嵌入到绘图中的 Markdown 文档（MD-Embed）",
  MD_GROUP_DESC:
    "设置以图像呈现的 Markdown 文件的尺寸、字体、颜色、边框和 CSS。",
  MD_EMBED_CUSTOMDATA_HEAD_NAME:
    "以交互形式嵌入到绘图中的 Markdown 文档（MD-Embeddable）",
  MD_EMBED_CUSTOMDATA_GROUP_DESC:
    "配置未来交互式 Markdown 嵌入的编辑方式和默认外观。",
  MD_EMBED_DEFAULTS_CONTROL_NAME: "交互式 Markdown 默认外观",
  MD_EMBED_CUSTOMDATA_HEAD_DESC: `以下设置只会影响以后的嵌入。已存在的嵌入保持不变。嵌入元素的主题设置位于“界面 & 行为”部分。`,
  MD_EMBED_SINGLECLICK_EDIT_NAME: "单击编辑嵌入的 Markdown",
  MD_EMBED_SINGLECLICK_EDIT_DESC:
    "单击以编辑嵌入的 Markdown 文档。" +
    "当此功能关闭时，Markdown 文档将首先以预览模式打开，再次单击切换到编辑模式。",
  MD_TRANSCLUDE_WIDTH_NAME: "MD-Embed 的默认宽度",
  MD_TRANSCLUDE_WIDTH_DESC:
    "该项会影响到折行，以及图像的宽度。<br>" +
    "可为绘图中的某个 MD-Embed 单独设置，方法是将绘图切换至 Markdown 视图模式，" +
    "并修改相应的 <code>[[filename#heading|WIDTHxMAXHEIGHT]]</code>。",
  MD_TRANSCLUDE_HEIGHT_NAME: "MD-Embed 的默认最大高度",
  MD_TRANSCLUDE_HEIGHT_DESC:
    "MD-Embed 的高度取决于 Markdown 文档内容的多少，但最大不会超过该值。<br>" +
    "可为绘图中的某个 MD-Embed 单独设置，方法是将绘图切换至 Markdown 视图模式，并修改相应的 <code>[[filename#^blockid|WIDTHxMAXHEIGHT]]</code>。",
  MD_DEFAULT_FONT_NAME: "MD-Embed 的默认字体",
  MD_DEFAULT_FONT_DESC:
    "可以设为 Virgil、Cascadia 或其他有效的 .ttf/.woff/.woff2 字体文件，如 <code>我的字体.woff2</code>。<br>" +
    "可为某个 MD-Embed 单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-font: 字体名或文件名</code> 的键值对。",
  MD_DEFAULT_COLOR_NAME: "MD-Embed 的默认文本颜色",
  MD_DEFAULT_COLOR_DESC:
    `可以填写 HTML 颜色名，如 steelblue（参考 <a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">HTML Color Names</a>），或者有效的 16 进制颜色值，如 #e67700，或者任何其他有效的 CSS 颜色。<br>` +
    `可为某个 MD-Embed 单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-font-color: steelblue</code> 的键值对。`,
  MD_DEFAULT_BORDER_COLOR_NAME: "MD-Embed 的默认边框颜色",
  MD_DEFAULT_BORDER_COLOR_DESC:
    `可以填写 HTML 颜色名，如 steelblue（参考 <a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">HTML Color Names</a>），或者有效的 16 进制颜色值，如 #e67700，或者任何其他有效的 CSS 颜色。<br>` +
    `可为某个 MD-Embed 单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-border-color: gray</code> 的键值对。<br>` +
    `如果您不想要边框，请留空。`,
  MD_CSS_NAME: "MD-Embed 的默认 CSS 样式表",
  MD_CSS_DESC:
    "MD-Embed 图像所采用的 CSS 样式表文件名。需包含扩展名，如 md-embed.css。" +
    "允许使用 Markdown 文档（如 md-embed-css.md），但其内容应符合 CSS 语法。<br>" +
    "如果您要查询 CSS 所作用的 HTML 节点，请在 Obsidian 开发者控制台（macOS 为 CMD+OPT+i，Windows 为 Ctrl+Shift+I）中键入命令：" +
    "<code>ExcalidrawAutomate.mostRecentMarkdownSVG</code> —— 这将显示 Excalidraw 最近生成的 SVG。<br>" +
    "此外，在 CSS 中不能任意地设置字体，您一般只能使用系统默认的标准字体（详见 README），" +
    "但可以通过上面的选项来额外添加一个自定义字体。<br>" +
    "可为某个 MD-Embed 单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-css: 仓库中的 CSS 文件或 CSS 片段</code> 的键值对。",
  EMBED_HEAD: "嵌入到 Markdown 文档中的绘图",
  EMBED_DESC: `在“嵌入与导出”设置中，可以配置图像和 Excalidraw 绘图如何嵌入与导出到文档。主要设置包括：Markdown 预览图的图像类型（如 Native SVG 或 PNG）、插入文档的文件类型（原始 Excalidraw、PNG 或 SVG）、Markdown 嵌入的图像缓存；还可以控制图像尺寸、嵌入绘图时用 wiki 链接还是 Markdown 链接，以及图像主题、背景色和 Obsidian 集成相关设置。
    此外，还有自动导出设置：自动生成与 Excalidraw 绘图同名的 SVG 和/或 PNG 文件，并在文件重命名或删除时保持同步。`,
  EMBED_PREVIEW_LINKS_HEAD: "预览、链接与 Canvas",
  EMBED_PREVIEW_LINKS_DESC:
    "选择预览和插入文件的格式、源链接行为、占位图像及沉浸式 Canvas 嵌入。",
  EMBED_CANVAS: "Obsidian 白板支持",
  EMBED_CANVAS_NAME: "沉浸式嵌入",
  EMBED_CANVAS_DESC:
    "当嵌入绘图到 Obsidian 白板中时，隐藏节点的边界和背景。" +
    "注意：如果想要背景完全透明，您依然需要设置导出背景为透明（关闭“导出图片包含背景”）。",
  EMBED_CACHING: "图像缓存和渲染优化",
  EMBED_CACHING_DESC:
    "调整并行渲染和本地图像缓存，清除缓存图像或备份，并可复用已导出的预览。",
  RENDERING_CONCURRENCY_NAME: "图像渲染并发性",
  RENDERING_CONCURRENCY_DESC:
    "用于图像渲染的并行工作线程数。增加该值可以加快渲染速度，但可能会减慢系统其他部分的运行速度。" +
    "默认值为 3。如果您的系统性能强大，可以增加该值。",
  IMAGE_CACHE_RETENTION_DAYS_NAME: "本地图像缓存保留时间",
  IMAGE_CACHE_RETENTION_DAYS_DESC:
    "清理未使用缓存前，Excalidraw 保留渲染资源（如嵌套 Excalidraw 图像和 PDF 页面）本地缓存的天数。" +
    "缓存项被读取时会刷新其保留时间。<br><br>" +
    "这只影响当前设备上 Excalidraw 的本地缓存。它<b>不会</b>改变您的库体积、附件文件或同步数据量。" +
    "实际影响在于 Obsidian 内部的本地磁盘或浏览器存储占用。在手机以及浏览器存储配额较紧、剩余磁盘空间有限的桌面设备上需要留意。<br><br>" +
    "较小的值会更快回收本地缓存空间，但可能导致 PDF 和嵌入绘图更频繁地重新渲染。较大的值会保留更久的缓存，以换取更快的加载速度。",
  EXPORT_SUBHEAD: "导出",
  EXPORT_SUBHEAD_DESC:
    "配置 PDF 渲染、导出的场景数据、图像尺寸、主题与背景、PDF 默认值及自动 PNG/SVG 副本。",
  EMBED_SIZING: "图像尺寸",
  EMBED_SIZING_DESC: "设置嵌入图像的默认尺寸、PNG 缩放比例和导出边距。",
  EMBED_THEME_BACKGROUND: "图像的主题和背景色",
  EMBED_THEME_BACKGROUND_DESC:
    "选择导出图像的背景和主题，以及预览是否跟随 Obsidian 主题。",
  EMBED_IMAGE_CACHE_NAME: "缓存渲染图像和缩略图",
  EMBED_IMAGE_CACHE_DESC:
    "在此设备上缓存 Markdown 嵌入图像和视觉资源中的绘图缩略图。绘图或其依赖的仓库文件发生变化时，缓存会刷新。",
  SCENE_IMAGE_CACHE_NAME: "缓存场景中嵌套的绘图",
  SCENE_IMAGE_CACHE_DESC:
    "Excalidraw 会识别嵌套绘图及其嵌入仓库文件源的变化，并相应更新缓存。" +
    "这将加快渲染过程，特别是在您的场景中有深度嵌套的绘图时。<br>" +
    "如果您怀疑缓存未能正确更新，您可能需要关闭此功能。",
  EMBED_IMAGE_CACHE_CLEAR: "清除缓存",
  REFRESH_SCENE_IMAGES: "刷新当前绘图中的选定图像或所有图像",
  BACKUP_CACHE_CLEAR: "清除备份",
  BACKUP_CACHE_CLEAR_CONFIRMATION:
    "该操作将删除所有绘图文件的备份。备份是绘图文件损坏时的一种补救手段。每次您打开 Obsidian 时，本插件会自动清理无用的备份。您确定要现在删除所有备份吗？",
  EMBED_REUSE_EXPORTED_IMAGE_NAME: "将之前已导出图片作为预览图",
  EMBED_REUSE_EXPORTED_IMAGE_DESC:
    `该项与下方“导出”部分“导出设置”中的 <a href='#${
      TAG_AUTOEXPORT
    }'>自动导出 SVG/PNG 副本</a> 选项配合使用。如果嵌入到 Markdown 文档中的绘图文件存在同名的 SVG/PNG 副本，则将其作为预览图，而不再重新生成。<br>` +
    `该项能够提高 Markdown 文档的打开速度，尤其是当嵌入到 Markdown 文档中的绘图文件中含有大量图片或 MD-Embed 时。` +
    `但是，该项也可能导致预览图无法立即响应绘图文件或者 Obsidian 主题的修改。<br>` +
    `该项仅作用于嵌入到 Markdown 文档中的绘图。` +
    `该项无法提升绘图文件的打开速度。详见 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/1.6.23" target='_blank'>此说明</a>。`,
  EMBED_PREVIEW_IMAGETYPE_NAME: "预览图的格式",
  EMBED_PREVIEW_IMAGETYPE_DESC:
    `<b>Native SVG：</b>高品质、可交互。<br>` +
    `<b>SVG：</b>高品质、不可交互。<br>` +
    `<b>PNG：</b>高性能、<a href="${URLs.WWW_YOUTUBE_COM_WATCH_1}" target='_blank'>不可交互</a>。`,
  PREVIEW_MATCH_OBSIDIAN_NAME: "预览图匹配 Obsidian 主题",
  PREVIEW_MATCH_OBSIDIAN_DESC:
    "开启该项，则当 Obsidian 处于深色主题时，嵌入到 Markdown 文档中的绘图的预览图也会以深色主题渲染；当 Obsidian 处于浅色主题时，预览图也会以浅色主题渲染。<br>" +
    "您可能还需要关闭“导出图片包含背景”，来获得与 Obsidian 更加协调的观感。",
  EMBED_WIDTH_NAME: "预览图的默认宽度",
  EMBED_WIDTH_DESC:
    "嵌入到 Markdown 文档中的绘图的预览图的默认宽度。该项也适用于实时预览编辑、阅读模式，以及鼠标悬停时浮现的预览图。<br>" +
    "可为某个要嵌入到 Markdown 文档中的绘图单独设置，" +
    "方法是修改相应的内部链接格式为如 <code>![[drawing.excalidraw|100]]</code> 或 <code>[[drawing.excalidraw|100x100]]</code>。",
  EMBED_HEIGHT_NAME: "预览图的默认高度",
  EMBED_HEIGHT_DESC:
    "嵌入到 Markdown 文档中的绘图的预览图的默认高度。该项也适用于实时预览编辑和阅读模式，以及悬停预览。" +
    "嵌入图像时，可用 <code>![[drawing.excalidraw|100]]</code> 或 " +
    "<code>[[drawing.excalidraw|100x100]]</code> 这样的格式指定自定义高度。",
  EMBED_TYPE_NAME: "“嵌入绘图到当前 Markdown 文档中”系列命令的源文件类型",
  EMBED_TYPE_DESC:
    `执行“嵌入绘图到当前 Markdown 文档中”系列命令时，要嵌入绘图文件本身，还是嵌入其 SVG 或 PNG 副本。<br>` +
    `如果您想选择 SVG/PNG 副本，需要先开启下方“导出”部分“导出设置”中的 <a href='#${
      TAG_AUTOEXPORT
    }'>自动导出 SVG/PNG 副本</a>。<br>` +
    `对于那些没有现成副本的绘图，该命令将会插入一条损坏的链接，您需要打开绘图文件并手动导出副本才能修复。` +
    `也就是说，该项不会自动帮您生成 SVG/PNG 副本，只会引用已有的 SVG/PNG 副本。`,
  EMBED_MARKDOWN_COMMENT_NAME: "将链接作为注释插入",
  EMBED_MARKDOWN_COMMENT_DESC:
    "在图像下方以 Markdown 链接形式插入原始 Excalidraw 文件的链接，如 <code>%%[[drawing.excalidraw]]%%</code>。<br>" +
    "除了添加 Markdown 注释之外，您还可以选择嵌入的 SVG 或 PNG，并使用命令面板：" +
    "'<code>Excalidraw: 打开 Excalidraw 绘图</code>'来打开该绘图",
  EMBED_WIKILINK_NAME:
    "“嵌入绘图到当前 Markdown 文档中”系列命令产生的内部链接类型",
  EMBED_WIKILINK_DESC:
    "<b>开启：</b>将产生 <code>![[Wiki 链接]]</code>。<b>关闭：</b>将产生 <code>![](Markdown 链接)</code>。",
  EMBED_PLACEHOLDER_NAME: "嵌入占位图像",
  EMBED_PLACEHOLDER_DESC:
    "如果启用，当没有绘图时，将嵌入占位图像。如果禁用，则不嵌入任何图像。",
  EXPORT_PNG_SCALE_NAME: "导出 PNG 图片的比例",
  EXPORT_PNG_SCALE_DESC: "导出 PNG 图片的大小比例",
  EXPORT_BACKGROUND_NAME: "导出图片包含背景",
  EXPORT_BACKGROUND_DESC: "如果关闭，将导出透明背景的图片。",
  EXPORT_PADDING_NAME: "导出图片的空白边距",
  EXPORT_PADDING_DESC:
    "导出 SVG/PNG 图片四周的空白边距。单位：像素。对于 ![[file#^clippedframe=id]]，边距被设置为 0。<br>" +
    "增加该值，可以避免在导出图片时，图片边缘的部分被裁掉。<br>" +
    "可为某个绘图单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-export-padding: 5</code> 的键值对。",
  EXPORT_THEME_NAME: "导出图片匹配主题",
  EXPORT_THEME_DESC:
    "导出与绘图的深色/浅色主题匹配的图片。" +
    "如果关闭，深色主题下的导出图片将和浅色主题一样。",
  EXPORT_EMBED_SCENE_NAME: "在导出图片中嵌入场景",
  EXPORT_EMBED_SCENE_DESC:
    "在导出图片中嵌入 Excalidraw 场景。可以在其 frontmatter 中添加如 <code>excalidraw-export-embed-scene: true/false</code> 的键值对来覆盖该项。" +
    "该项仅在您下次（重新）打开绘图时生效。",
  PDF_EXPORT_SETTINGS: "PDF 导出设置",
  PDF_EXPORT_SETTINGS_DESC:
    "选择默认 PDF 页面大小、方向、分页、边距、纸张颜色和对齐方式。",
  PDF_EXPORT_DEFAULTS_CONTROL_NAME: "默认 PDF 导出布局",
  EXPORT_HEAD: "自动导出设置",
  EXPORT_AUTOEXPORT_DESC:
    "保持导出文件同步，并自动创建 SVG、PNG、浅色和深色版本。",
  SETTINGS_NAVIGATION_OPEN: "打开",
  SETTINGS_BREADCRUMB_ARIA: "设置路径",
  SETTINGS_RELATED_AUTOEXPORT_DESC:
    "启用自动 PNG 或 SVG 副本，使这些格式可在插入文件类型下拉列表中选择。",
  SETTINGS_RELATED_EMBED_TYPE_DESC:
    "选择在文档中嵌入绘图时插入 Excalidraw、PNG 还是 SVG。",
  EXPORT_SYNC_NAME: "保持 SVG/PNG 文件名与绘图文件同步",
  EXPORT_SYNC_DESC:
    "打开后，当绘图文件被重命名时，插件将同步更新同文件夹下的同名 .SVG 和 .PNG 文件。" +
    "当绘图文件被删除时，插件将自动删除同文件夹下的同名 .SVG 和 .PNG 文件。",
  EXPORT_SVG_NAME: "自动导出 SVG 副本",
  EXPORT_SVG_DESC:
    "自动导出和绘图文件同名的 SVG 副本。" +
    "插件会将副本保存到绘图文件所在文件夹中。" +
    "在文档中嵌入 SVG 文件，相比直接嵌入绘图文件，具有更强的跨平台能力。<br>" +
    "此开关开启时，每次您编辑 Excalidraw 绘图，其 SVG 文件副本都会同步更新。<br>" +
    "可为某个绘图单独设置，方法是在其 frontmatter 中添加如 <code>excalidraw-autoexport: none/both/svg/png</code>" +
    "的键值对。",
  EXPORT_PNG_NAME: "自动导出 PNG 副本",
  EXPORT_PNG_DESC: "和“自动导出 SVG 副本”类似，但是导出格式为 *.PNG。",
  EXPORT_BOTH_DARK_AND_LIGHT_NAME: "同时导出深色和浅色主题的图片",
  EXPORT_BOTH_DARK_AND_LIGHT_DESC:
    "若开启，Excalidraw 将导出两个文件：filename.dark.png（或 .svg）和 filename.light.png（或 .svg）。<br>" +
    "该项可作用于“自动导出 SVG 副本”、“自动导出 PNG 副本”，以及其他的手动的导出命令。",
  COMPATIBILITY_HEAD: "兼容性设置",
  COMPATIBILITY_DESC:
    "如果没有特殊原因（例如：您想同时在 VSCode/Logseq 和 Obsidian 中使用 Excalidraw），建议您使用 Markdown 格式的绘图文件，而不是旧的 Excalidraw.com 格式，因为本插件的很多功能在旧格式中无法使用。",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_NAME: "兼容代码格式化（Linting）",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_DESC:
    "Excalidraw 对 <code># Excalidraw Data</code> 下的文件结构非常敏感。文档的自动格式化可能会在 Excalidraw 数据中造成错误。" +
    "虽然我已经努力使数据加载对自动格式化变更具有一定的抗性，但这种解决方案并非万无一失。<br>" +
    "<mark>最好的方法是避免使用不同的插件对 Excalidraw 文件进行自动更改。</mark><br>" +
    "如果出于某些合理的原因，您决定忽略我的建议并配置了 Excalidraw 文件的自动格式化，那么可以启用该项。<br>" +
    "<code>## Text Elements</code> 部分对空行很敏感。一种常见的代码格式化是在章节标题后添加一个空行。但对于 Excalidraw 来说，这将破坏/改变您绘图中的第一个文本元素。" +
    "为了解决这个问题，您可以启用该项。启用后 Excalidraw 将在 <code>## Text Elements</code> 的开头添加一个虚拟元素，供自动格式化工具修改。",
  PRESERVE_TEXT_AFTER_DRAWING_NAME: "兼容 Zotero 和脚注（footnotes）",
  PRESERVE_TEXT_AFTER_DRAWING_DESC:
    "保留 Excalidraw Markdown 中 <code>## Drawing</code> 部分之后的文本内容。保存非常大的绘图时，这可能产生微小的性能影响。",
  SLIDING_PANES_NAME: "支持 Sliding Panes 插件",
  SLIDING_PANES_DESC:
    "该项需要重启 Obsidian 才能生效。<br>" +
    `如果您使用 <a href="${URLs.GITHUB_COM_DEATHAU_SLIDING_PANES_OBSIDIAN}" target='_blank'>Sliding Panes 插件</a>，` +
    "您可以开启该项来使 Excalidraw 绘图兼容此插件。<br>" +
    "注意，开启后会产生一些与 Obsidian 工作空间的兼容性问题。<br>" +
    "另外，Obsidian 现在已经原生支持 Stack Tabs（堆叠标签），基本实现了 Sliding Panes 插件的功能。",
  EXPORT_EXCALIDRAW_NAME: "自动导出 Excalidraw 旧格式副本",
  EXPORT_EXCALIDRAW_DESC:
    "和“自动导出 SVG 副本”类似，但是导出格式为 *.excalidraw。",
  SYNC_EXCALIDRAW_NAME: "新旧格式绘图文件的内容保持同步",
  SYNC_EXCALIDRAW_DESC:
    "如果旧格式（*.excalidraw）绘图文件的修改日期比新格式（*.md）更新，" +
    "则根据旧格式文件的内容来更新新格式文件。",
  COMPATIBILITY_MODE_NAME: "以旧格式创建新绘图",
  COMPATIBILITY_MODE_DESC:
    "⚠️ 慎用！99.9% 的情况下您无需开启该项。" +
    "开启此功能后，您通过功能区按钮、命令面板、" +
    "文件浏览器等创建的绘图都将是旧格式（*.excalidraw）。" +
    "此外，您打开旧格式绘图文件时将不再收到警告消息。",
  LATEX_DEFAULT_NAME: "插入 LaTeX 时的默认公式",
  LATEX_DEFAULT_DESC:
    "允许留空。允许使用类似 <code>\\color{white}</code> 的格式化表达式。",
  LATEX_PREAMBLE_NAME: "LaTeX 前言文件（區分大小寫！）",
  LATEX_PREAMBLE_DESC:
    "前言文件的完整路径，留空则使用默认值。如果文件不存在，该项将被忽略。<br><strong>重要：</strong>更改后需要重新加载 Obsidian 才能生效！",
  NONSTANDARD_HEAD: "非 Excalidraw.com 官方支持的特性",
  NONSTANDARD_DESC: `这些特性不受 Excalidraw.com 官方支持。将这些特性导出到 Excalidraw.com 时，显示效果会有所不同。
    包括：自定义画笔工具的数量、本地字体等。`,
  RENDER_TWEAK_HEAD: "渲染优化",
  MAX_IMAGE_ZOOM_IN_NAME: "最大图片放大倍数",
  MAX_IMAGE_ZOOM_IN_DESC:
    "为节省内存，并且因为 Apple Safari (Obsidian on iOS) 存在硬编码的限制，Excalidraw.com 在放大时会限制图片和大型对象的最大分辨率。您可以设置一个倍数来覆盖这个限制。" +
    "倍数越大，放大后的图片分辨率越高，但内存占用也越大。" +
    "您可以多试几个设置值。当您放大一张较大的 PNG 图片时，如果图片突然从视图中消失，说明已经达到了极限。默认值为 1。该项对 iOS 无效。",
  CUSTOM_PEN_HEAD: "自定义画笔",
  CUSTOM_PEN_NAME: "自定义画笔工具的数量",
  CUSTOM_PEN_DESC:
    "在绘图上的 Obsidian 菜单按钮旁边切换自定义画笔。双击画笔按钮可以修改其样式。",
  EXPERIMENTAL_HEAD: "杂项",
  EXPERIMENTAL_DESC:
    "配置 LaTeX 默认值、文件类型标识、实时预览行为、属性建议以及实验性的 Taskbone OCR 集成。",
  EA_HEAD: "Excalidraw 自动化",
  EA_GROUP_DESC:
    "配置 Excalidraw Automate 脚本、启动和自动启动行为、命令链接，以及已安装脚本提供的设置。",
  EA_DESC:
    `ExcalidrawAutomate 是用于 Excalidraw 自动化脚本的 API，但是目前说明文档还不够完善，` +
    `建议阅读 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_API_EXCALIDRAWAUTOMATE_D_TS}">ExcalidrawAutomate.d.ts</a> 文件源码，` +
    `参考 <a href="${URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN}">ExcalidrawAutomate How-to</a> 网页（不过该网页` +
    `有一段时间未更新了），并开启下方的字段建议。字段建议功能能够在您键入时提示可用的` +
    `函数及相应的参数，而且附带描述，相当于最新的“文档”。`,
  FIELD_SUGGESTER_NAME: "开启字段建议",
  FIELD_SUGGESTER_DESC:
    "开启后，当您在编辑器中输入 <code>excalidraw-</code> 或者 <code>ea.</code> 时，会弹出一个带有函数说明的自动补全提示菜单。<br>" +
    "该功能借鉴了 Breadcrumbs 和 Templater 插件。",
  ALLOW_JS_FILES_NAME: "从 Scripts 文件夹加载 JavaScript 文件",
  ALLOW_JS_FILES_DESC:
    "启用后，Excalidraw Automate 会监视并运行 Scripts 文件夹中的 <code>.js</code> 文件，也允许使用 <code>.js</code> 启动脚本。" +
    "默认情况下，Obsidian Sync 不同步非 Markdown 文件，Obsidian 不会打开 <code>.js</code> 文件进行编辑，文件列表也会隐藏它们。需要时请在 Obsidian 中启用<b>同步所有其他文件类型</b>和<b>显示所有文件类型</b>。如果存在同名的 <code>.md</code> 和 <code>.js</code> 脚本，将使用 Markdown 文件。",
  STORE_SCRIPTS_AS_JS_NAME: "将下载的脚本存储为",
  STORE_SCRIPTS_AS_JS_DESC:
    "选择脚本库新下载和更新在本地使用的文件类型。无论远程源是 <code>.md</code> 还是 <code>.js</code>，都会使用此设置。",
  SCRIPT_FILE_EXTENSION_MARKDOWN: "Markdown (.md)",
  SCRIPT_FILE_EXTENSION_JAVASCRIPT: "JavaScript (.js)",
  MIGRATE_SCRIPT_FILES_NAME: "迁移现有脚本文件",
  MIGRATE_SCRIPTS_TO_JS_BUTTON: "将现有脚本迁移为 .js",
  MIGRATE_SCRIPTS_TO_MD_BUTTON: "将现有脚本迁移为 .md",
  MIGRATE_SCRIPT_FILES_STATUS:
    "有 {eligible} 个脚本文件可迁移为 {extension}。{skipped}",
  MIGRATE_SCRIPT_FILES_CONFIRM:
    "继续前请备份仓库。<br><br><b>{count}</b> 个脚本文件将重命名为 <code>{extension}</code>，固定脚本的路径也会更新。{startup} {skipped}",
  MIGRATE_SCRIPT_FILES_STARTUP_INCLUDED:
    "已配置的启动脚本及其设置也会更新。",
  MIGRATE_SCRIPT_FILES_SKIPPED:
    "有 {count} 对同名 .md/.js 文件不会被迁移。",
  MIGRATE_SCRIPT_FILES_SKIPPED_DETAILS:
    "因目标文件已存在，已跳过 {count} 个脚本文件：\n{files}",
  MIGRATE_SCRIPT_FILES_NONE: "没有找到可迁移的脚本文件。",
  MIGRATE_SCRIPT_FILES_COMPLETE:
    "已将 {count} 个脚本文件迁移为 {extension}。",
  MIGRATE_SCRIPT_FILES_FAILED:
    "无法迁移脚本文件。已尽可能回滚完成的重命名。",
  ENABLE_ONLOAD_SCRIPTS_NAME: "加载期脚本（onload）",
  ENABLE_ONLOAD_SCRIPTS_CONFIRMATION:
    "此文件包含 <code>excalidraw-onload-script</code>。是否启用加载期脚本？",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_ENABLE: "启用脚本",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_DENY: "不允许",
  ENABLE_ONLOAD_SCRIPTS_DESC:
    "启用后，Excalidraw 会在你之后打开的所有绘图中执行文件级别的 <code>excalidraw-onload-script</code>，直到你关闭此设置。" +
    "如果你从未知来源下载 Markdown 文件，这会带来风险：恶意行为者可以利用 <code>excalidraw-onload-script</code> " +
    "在 Obsidian 中运行任意命令，并且有可能将数据传输到互联网。只有在你信任该文件及其来源时才启用此功能。",
  AUTOSTART_SCRIPT_PROMPT:
    "希望在你每次打开 Excalidraw 绘图时自动运行。是否允许？",
  AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT:
    "你以后可以在命令面板（“自动启动脚本”）或设置 → Excalidraw 自动化 → 自动启动脚本中更改此设置。",
  AUTOSTART_SCRIPT_ALLOW: "自动启动",
  AUTOSTART_SCRIPT_DENY: "仅手动启动",
  AUTOSTART_SCRIPT_ASK_LATER: "每次都询问",
  AUTOSTART_SCRIPTS_HEAD: "自动启动脚本",
  AUTOSTART_SCRIPTS_DESC:
    "脚本在请求权限以便每次打开新的 Excalidraw 绘图时自动运行后会出现在这里（手动运行一次脚本即可触发该请求）。你可以随时更改脚本的设置。",
  AUTOSTART_SCRIPTS_EMPTY: "尚无脚本请求自动启动权限。",
  AUTOSTART_SCRIPT_FAILED_WARNING: "该脚本上次自动启动时失败了。",
  ENABLE_COMMAND_LINKS_NAME: "启用命令链接（cmd://）",
  ENABLE_COMMAND_LINKS_CONFIRMATION:
    "此链接会通过 <code>cmd://</code> 触发 Obsidian 命令。是否启用命令链接？",
  ENABLE_COMMAND_LINKS_CONFIRM_ENABLE: "启用命令链接",
  ENABLE_COMMAND_LINKS_CONFIRM_DENY: "不允许",
  ENABLE_COMMAND_LINKS_DESC:
    "启用后，Excalidraw 将允许以 <code>cmd://</code> 开头的链接在你之后打开的绘图中执行 Obsidian 命令面板动作，直到你关闭此设置。" +
    "如果你打开未知来源的绘图，这会带来风险：恶意绘图可以让一次普通点击触发高权限命令。" +
    "只有在你信任该文件及其来源时才启用此功能。",
  STARTUP_SCRIPT_NAME: "启动期脚本（startup）",
  STARTUP_SCRIPT_JS_DISABLED:
    "JavaScript 启动脚本已禁用。请先在 Excalidraw Automate 设置中启用 JavaScript 文件。",
  STARTUP_SCRIPT_DESC:
    "插件启动时将自动执行该脚本，可用于设置 Excalidraw Automate 钩子。没有扩展名的路径使用 Markdown 文件；启用 JavaScript 文件加载后可使用 <code>.js</code> 文件。",
  STARTUP_SCRIPT_BUTTON_CREATE: "创建启动期脚本",
  STARTUP_SCRIPT_BUTTON_OPEN: "打开启动期脚本",
  FILETYPE_NAME: "在文件浏览器中为 excalidraw.md 文件添加类型标识符（如 ✏️）",
  FILETYPE_DESC: "可通过下一选项来自定义类型标识符。",
  FILETAG_NAME: "excalidraw.md 文件的类型标识符",
  FILETAG_DESC: "要显示为类型标识符的 emoji 或文本。",
  INSERT_EMOJI: "插入 emoji",
  LIVEPREVIEW_NAME: "嵌入绘图到文档时，模拟嵌入图片的语法",
  LIVEPREVIEW_DESC:
    "开启该项，则可在 Obsidian 实时预览模式的编辑视图下，用如 <code>![[绘图|宽度|样式]]</code> 的语法来嵌入绘图。<br>" +
    "对于已打开的文档，需要重新打开来使设置生效。" +
    "",
  FADE_OUT_EXCALIDRAW_MARKUP_NAME: "淡化 Excalidraw 标记",
  FADE_OUT_EXCALIDRAW_MARKUP_DESC:
    "在 Markdown 视图模式下，Markdown 注释 %% " +
    "之后的部分会淡化。文本仍然存在，但视觉杂乱感会减少。请注意，您可以将 %% 放在 # Text Elements 行的上一行，" +
    "这样，整个 Excalidraw Markdown 都会淡化，包括 # Text Elements。副作用是您将无法在其他 Markdown 笔记中引用文本块，即 %% 注释部分之后的内容。这应该不是大问题。" +
    "如果您想编辑 Excalidraw Markdown 脚本，只需切换至 Markdown 视图模式并暂时删除 %% 注释。",
  EXCALIDRAW_PROPERTIES_NAME: "将 Excalidraw 属性加载到 Obsidian 的自动提示中",
  EXCALIDRAW_PROPERTIES_DESC:
    "在 Obsidian 的属性建议中显示 Excalidraw 属性。修改此设置后请重启插件。" +
    "在 Obsidian 1.16 或更高版本中，注册在插件卸载时失效。仓库中已保存的属性类型会保留。",
  FONTS_HEAD: "字体",
  FONTS_DESC: "管理仓库字体、Google 字体、收藏和离线 CJK 字体包。",
  CUSTOM_FONT_HEAD: "本地字体",
  ENABLE_FOURTH_FONT_NAME: "启用附加字体 1",
  ENABLE_FOURTH_FONT_DESC:
    "启用该项将在文本元素的属性面板的字体列表中添加一个本地字体。" +
    "请注意，使用这个本地字体可能会破坏平台的独立性。" +
    "使用自定义字体的文件在不同仓库中打开或在以后打开时，根据字体设置，可能会以不同的方式呈现。" +
    "此外，在 Excalidraw.com 或其他 Excalidraw 版本中，附加字体 1 将回退为系统字体。",
  ADDITIONAL_FONTS_NAME: "字体集合",
  ADDITIONAL_FONTS_DESC: "选择要在选择器中显示的已注册字体。隐藏字体后，绘图仍会保留对它的引用。",
  FONT_FILE_MISSING: "缺少字体文件",
  FONT_OPERATION_FAILED: "字体操作失败。",
  FONT_ASSET_FOLDER: "字体资源文件夹",
  FONT_NETWORK: "字体下载",
  FONT_OFFLINE_ONLY: "仅使用已有字体",
  FONT_IMPORT_RESULT: "无法注册或移动 {count} 个文件。可变字体需要固定字形。原有文件已保留。",
  FONT_POLICY_OFFLINE: "使用内置字体和仓库中已有的字体。字体下载已关闭。",
  FONT_POLICY_MANUAL_NAME: "提前下载字体",
  FONT_POLICY_MANUAL: "在字体设置中将 Google 和 CJK 字体下载到仓库。",
  FONT_POLICY_SESSION_NAME: "按需加载",
  FONT_POLICY_SESSION: "在需要时获取 Google 和 CJK 字体。Obsidian 可以复用浏览器缓存，字体文件不会保存到仓库。",
  FONT_POLICY_CACHE_NAME: "按需加载并保存",
  FONT_POLICY_CACHE: "在需要时获取 Google 和 CJK 字体并保存到仓库。",
  FONT_SETUP_TITLE: "设置附加字体",
  FONT_SETUP_INTRO: "通过这次初始设置，可以添加仓库里的字体文件，并保存 Google 字体和中日韩字体以供离线使用。",
  FONT_SETUP_STEPS: "字体设置步骤",
  FONT_SETUP_STEP_TYPES: "字体类别",
  FONT_SETUP_CHOOSE: "选择字体",
  FONT_SETUP_CONTINUE: "继续",
  FONT_SETUP_LATER: "稍后设置",
  FONT_SETUP_BACK: "返回",
  FONT_SETUP_FINISH: "完成设置",
  FONT_SETUP_DOWNLOAD_MODE: "设置完成后的下载方式",
  FONT_SETUP_DOWNLOADS: "完成设置时下载",
  FONT_SETUP_RECOMMENDED_DESC: "推荐。保存全部九款字体以供离线使用。",
  FONT_SETUP_VAULT_DESC: "将仓库中的字体文件添加到字体选择器。",
  FONT_KIND_BUILT_IN: "内置字体",
  FONT_KIND_BUILT_IN_DESC: "随插件提供，Excalidraw.com 也支持。",
  FONT_KIND_CJK: "中日韩字体",
  FONT_KIND_CJK_DESC: "为内置手写字体添加中文、日文和韩文字符。",
  FONT_KIND_COMPATIBLE: "与 Excalidraw.com 兼容的 Google 字体",
  FONT_KIND_COMPATIBLE_DESC: "将字体保存到仓库即可离线使用。",
  FONT_KIND_MORE_GOOGLE: "更多 Google 字体",
  FONT_KIND_MORE_GOOGLE_DESC: "Excalidraw.com 可能使用替代字体显示。",
  FONT_KIND_VAULT: "仓库字体",
  FONT_KIND_VAULT_DESC: "从仓库中的文件添加的字体。",
  FONT_KIND_LEGACY_VAULT_DESC: "仓库中的字体文件，包括旧版的本地字体。",
  FONT_SYSTEM_TITLE: "系统字体（此设备）",
  FONT_SYSTEM_OVERVIEW: "使用已安装的字体，无需将文件复制到仓库。如果其他设备或 SVG 查看器无法访问同一字形，文字和布局可能改变。",
  FONT_SYSTEM_ACCESS_DESC: "允许 Excalidraw 列出已安装的字体，并在需要时读取字体文件。此访问不会上传、复制或同步字体列表或文件。",
  FONT_SYSTEM_SHARING_DESC: "绘图会保存所选字形的名称。其他设备需要能够访问相同的字形和版本，否则可能使用备用字体并改变文字布局。某些已安装的字体（包括部分可变字体和字体集合）可能无法使用。",
  FONT_SYSTEM_SVG_DESC: "除非嵌入符合条件的字体数据，否则 SVG 会使用查看器可用的字体。默认关闭嵌入，开启后共享的文件可能包含字体数据。",
  FONT_SYSTEM_UNSUPPORTED: "Obsidian 无法在此设备上发现系统字体。可以将字体文件添加到仓库后使用。",
  FONT_SYSTEM_ALLOW: "允许访问系统字体",
  FONT_SYSTEM_REFRESH: "刷新系统字体",
  FONT_SYSTEM_SHOW: "在字体选择器中显示系统字体",
  FONT_SYSTEM_SHOW_DESC: "隐藏此来源会保留已保存的字体选择，现有绘图仍可以使用 Excalidraw 已能访问的字体。",
  FONT_SYSTEM_EMBED: "在 SVG 中嵌入符合条件的系统字体",
  FONT_SYSTEM_EMBED_DESC: "请仅在字体许可证允许嵌入和共享时启用。收到 SVG 的人可能可以提取字体数据。嵌入权限未知或受限的字体不会嵌入。",
  FONT_SYSTEM_DISCONNECT: "断开系统字体访问",
  FONT_SYSTEM_DISCONNECT_DESC: "停止 Excalidraw 在此设备上访问系统字体。绘图会保留字体引用，但可能使用备用字体。",
  FONT_SYSTEM_IDLE: "你授权后才可使用系统字体。",
  FONT_SYSTEM_LOADING: "正在检查已安装的字体…",
  FONT_SYSTEM_READY: "此设备上的系统字体可用。",
  FONT_SYSTEM_EMPTY: "Obsidian 未发现可访问的系统字体。",
  FONT_SYSTEM_DENIED: "Obsidian 拒绝访问系统字体。可以在获得访问权限后重试。",
  FONT_SYSTEM_FAILED: "无法加载系统字体。请在此窗口可见时重试。",
  FONT_SYSTEM_LABEL: "系统",
  FONT_SYSTEM_MANAGE: "管理系统字体",
  FONT_SYSTEM_MANAGE_DESC: "选择要在此设备的字体选择器中显示的已安装字体。",
  FONT_SYSTEM_SEARCH: "搜索系统字体",
  FONT_SYSTEM_MANAGE_EMPTY: "请在字体设置中刷新系统字体以查看可用字体。",
  FONT_SYSTEM_ACKNOWLEDGE: "我已阅读并理解这些限制。",
  FONT_SYSTEM_INFO: "关于系统字体",
  FONT_SYSTEM_PICKER_MISSING: "此系统字体在这里不可用。请在「配置字体」中检查访问权限或刷新列表。",
  FONT_SYSTEM_EXPORT_WARNING: "部分系统字体不会嵌入 SVG。在缺少这些字体的设备上，文字外观可能不同。",
  FONT_SHARING: "绘图保存的是字体引用。如果你分享使用了自定义字体的绘图，其他人需要安装相同的字体，才能看到你设计的效果。",
  FONT_SHARING_WEB: "Excalidraw.com 支持显示内置字体和九款兼容的 Google 字体。仓库字体和其他 Google 字体会以备用字体显示。",
  FONT_MANAGE_DOWNLOADS: "设置字体下载偏好",
  FONT_SELECT_ALL: "在选择器中显示筛选出的所有字体",
  FONT_CLEAR_SELECTION: "在选择器中隐藏筛选出的所有字体",
  FONT_VAULT_PENDING: "有更改的字体数：{count}",
  FONT_VAULT_VARIABLE: "可变字体。请选择固定样式文件以在字体选择器中显示。",
  FONT_SETUP_FINISH_SAVE_ONE: "完成设置并保存 1 款字体",
  FONT_SETUP_FINISH_SAVE: "完成设置并保存 {count} 款字体",
  FONT_SETUP_SAVE_CJK: "设置时也会下载中日韩扩展。",
  FONT_SETUP_MOVE_VAULT: "所选文件将移至字体文件夹。",
  FONT_SETUP_KEEP_LOCAL: "本地字体将留在当前文件夹中。",
  FONT_CJK_DOWNLOAD_START: "正在启动中日韩字体下载…",
  FONT_CJK_COPY_START: "正在准备复制中日韩字体…",
  FONT_CJK_DOWNLOADING: "正在下载中日韩字体 · {done}/{total} 个子集",
  FONT_CJK_COPYING: "正在复制中日韩字体 · {done}/{total} 个子集",
  FONT_PICKER_SAVE_OFFLINE: "保存 {font} 以供离线使用",
  FONT_PICKER_ENABLE_DOWNLOADS: "请更改下载偏好以下载字体。",
  FONT_FILTER_VAULT: "筛选字体文件",
  FONT_DOWNLOADING: "正在下载 {font}…",
  FONT_CJK_DOWNLOAD: "下载中日韩字体",
  FONT_COMPATIBLE_STATUS: "已保存 {done}/{total} 款以供离线使用",
  FONT_COMPATIBLE_ALL_STORED: "所有兼容字体均已保存，可离线使用。",
  FONT_MANAGE_OFFLINE: "管理离线字体",
  FONT_OFFLINE_LIST_DESC: "选择要保存到仓库的字体。移除下载后，绘图可能会使用备用字体。",
  FONT_GOOGLE_PREVIEW_DESC: "浏览时会从 Google 加载字体预览。",
  FONT_OFFLINE_CACHE_NOTE: "根据下载设置，绘图使用的字体可能会再次保存。",
  FONT_FILTER_GOOGLE: "搜索 Google Fonts",
  FONT_NO_GOOGLE_RESULTS: "没有匹配的字体。",
  FONT_STORE_OFFLINE: "保存供离线使用",
  FONT_LINKED_VAULT_FILE: "已关联的仓库文件",
  FONT_OFFLINE_PENDING: "待下载 {save} 项 · 待移除 {remove} 项",
  FONT_APPLY_CHANGES: "应用更改",
  FONT_OFFLINE_FAILED: "无法更新 {count} 个字体。请重试。",
  FONT_OPEN_FOLDER: "打开字体文件夹",
  FONT_CUSTOM_BADGE: "自定义",
  FONT_CUSTOM_BADGE_DESC: "Excalidraw.com 可能会使用备用字体显示自定义字体。",
  FONT_MOVE_FOLDER: "移动文件夹",
  FONT_FOLDER_CONFLICT: "请选择没有冲突字体子文件夹的文件夹。",
  FONT_FILTER_CATEGORY: "字体类别",
  FONT_FILTER_ALL_CATEGORIES: "所有类别",
  FONT_FILTER_SERIF: "衬线",
  FONT_FILTER_SANS: "无衬线",
  FONT_FILTER_HANDWRITING: "手写",
  FONT_FILTER_MONOSPACE: "等宽",
  FONT_FILTER_DISPLAY: "展示",
  FONT_FILTER_STORAGE: "离线可用性",
  FONT_FILTER_ALL_STORAGE: "任意离线状态",
  FONT_FILTER_OFFLINE: "可离线使用",
  FONT_FILTER_NOT_OFFLINE: "未离线保存",
  FONT_CJK_STARTUP: "中日韩字体启动选项",
  FONT_DOWNLOAD_CATALOG: "下载目录",
  FONT_UPDATE_CATALOG: "更新目录",
  FONT_MANAGE_VAULT: "管理仓库字体",
  FONT_SCANNING_VAULT: "正在扫描仓库字体…",
  FONT_MOVE_TO_FOLDER: "移动到字体文件夹",
  FONT_VAULT_APPLYING: "正在更新 {path}…",
  FONT_VAULT_REGISTER_FAILED: "无法将此文件添加到字体选择器。请尝试使用受支持的固定样式字体文件。",
  FONT_VAULT_MOVE_CONFLICT: "目标位置已有同名文件。请重命名其中一个文件后重试。",
  FONT_VAULT_MOVE_CHANGED: "文件或目标位置已更改。请重新打开「管理仓库字体」后重试。",
  FONT_VAULT_MOVE_FAILED: "Obsidian 无法移动此文件。请确认字体文件夹可写后重试。",
  FONT_CATALOG_UPDATING: "正在更新目录…",
  FONT_CATALOG_UPDATED: "目录已更新。",
  FONT_CATALOG_CURRENT: "目录已是最新版本。",
  FONT_CATALOG_FAILED: "无法更新目录。请重试。",
  FONT_NO_VAULT_MATCHES: "没有匹配的仓库字体。",
  FONT_VAULT_VISIBILITY: "字体选择器可见性",
  FONT_ALL_VAULT_FONTS: "所有仓库字体",
  FONT_SHOWN_IN_PICKER: "在选择器中显示",
  FONT_HIDDEN_FROM_PICKER: "在选择器中隐藏",
  FONT_FILE_OPTIONS: "文件选项",
  FONT_RETRY_OPERATION: "未能完成，请重试。",
  FONT_GOOGLE_NAME: "Google 字体",
  FONT_OFFER: "在选择器中显示",
  FONT_CJK_PROGRESS: "已有 {done}/{total} 个子集 · {mb} MB",
  FONT_IMPORT_DOWNLOADED: "复制现有 CJK 资源",
  FONT_ALLOW_SVG: "允许嵌入外部 SVG",
  FONT_SVG_EMBED_DESC: "将字体文件嵌入 SVG，以便在其他设备上显示此文本。",
  FONT_SVG_EMBED_RESTRICTED: "此字体的嵌入权限不允许将它嵌入导出的 SVG。",
  FONT_SVG_EMBED_FIXED_STYLE: "请使用固定样式的字体文件嵌入 SVG。",
  FONT_SVG_EMBED_UNREADABLE: "无法读取此文件的嵌入权限。",
  FONT_RELINK: "重新链接",
  FONT_CONFIRM_GOOGLE: "确认 Google Fonts 对应关系",
  FONT_CONFIRM_GOOGLE_DESC: "请仅在核实字体及版本一致后，将此常规字形用于 Google 字体标识符。其他应用可能使用不同的副本。",
  ADDITIONAL_FONT_SLOT: "附加字体 {number}",
  ADDITIONAL_FONT_EMPTY: "未选择字体",
  ADDITIONAL_FONT_MISSING: "字体缺失（{path}）",
  CONFIGURE_FONTS: "配置字体",
  FOURTH_FONT_NAME: "附加字体 1",
  FOURTH_FONT_DESC:
    "从仓库中选择一个 .otf/.ttf/.woff/.woff2 字体文件作为本地字体使用。" +
    "Excalidraw 默认使用 Virgil 字体。" +
    "为了获得最佳性能，建议使用 .woff2 文件，因为当导出 SVG 格式的图片时，Excalidraw 只会编码必要的字形。" +
    `其他字体格式将在导出文件中嵌入整个字体，可能会导致文件大小显著增加。<b>译者注：</b>可在 <a href="${URLs.WANGCHUJIANG_COM_FREE_FONT}" target='_blank'>Free Font</a> 获取免费商用中文手写字体。`,
  OFFLINE_CJK_NAME: "离线 CJK 字体支持",
  OFFLINE_CJK_GROUP_DESC:
    "保留旧 CJK 文件夹，并选择启动时要加载的已安装语言子集。",
  OFFLINE_CJK_DESC: `<strong>该项需要重启 Obsidian 才能生效。</strong><br>
    Excalidraw.com 提供手写风格的 CJK 字体。默认情况下，这些字体不会包含在插件本地，而是从互联网获取。
    如果您希望 Excalidraw 完全本地化，以便在没有互联网连接的情况下使用，可以从 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}" target="_blank">GitHub 下载所需的字体文件</a>。
    下载后，将内容解压到您的仓库中的一个文件夹内。<br>
    预加载字体会影响启动性能。因此，您可以选择加载哪些字体。`,
  CJK_ASSETS_FOLDER_NAME: "CJK 字体文件夹（區分大小寫！）",
  CJK_ASSETS_FOLDER_DESC: `您可以在此设置 CJK 字体文件夹的位置。例如：<code>Excalidraw/CJK Fonts</code>。<br>
    <strong>重要：</strong> 请勿将此文件夹设置为仓库根目录！请勿在此文件夹中放置其他字体。<br>
    <strong>注意：</strong> 如果您使用 Obsidian Sync 并希望在设备之间同步这些字体文件，请确保 Obsidian Sync 设置为同步“所有其他文件类型”。`,
  LOAD_CHINESE_FONTS_NAME: "启动时从文件加载中文字体",
  LOAD_JAPANESE_FONTS_NAME: "启动时从文件加载日文字体",
  LOAD_KOREAN_FONTS_NAME: "启动时从文件加载韩文字体",
  SCRIPT_SETTINGS_HEAD: "已安装脚本的设置",
  SCRIPT_SETTINGS_DESC:
    "有些 Excalidraw 自动化脚本包含设置项，当执行这些脚本时，它们会在该列表下添加设置项。",
  TASKBONE_HEAD: "Taskbone OCR（光学符号识别）",
  TASKBONE_GROUP_DESC:
    "配置可选的 Taskbone 在线 OCR 服务，从绘图和图像中提取可搜索文本。",
  TASKBONE_DESC:
    "这是一个将 OCR 融入 Excalidraw 的实验性功能。请注意，Taskbone 是一项独立的外部服务，而不是由 Excalidraw 或 obsidian-excalidraw-plugin 项目提供的。" +
    "OCR 能够对绘图上用自由画笔工具写下的涂鸦或者嵌入的图像进行文本识别，并将识别出来的文本写入绘图文件的 frontmatter，同时复制到剪贴板。" +
    "之所以要写入 frontmatter 是为了便于您在 Obsidian 中能够搜索到这些文本。" +
    "注意，识别的过程不是在本地进行的，而是通过在线 API，图像会被上传到 taskbone 的服务器（仅用于识别目的）。如果您介意，请不要使用这个功能。",
  TASKBONE_ENABLE_NAME: "启用 Taskbone",
  TASKBONE_ENABLE_DESC:
    `启用意味着您同意 Taskbone <a href="${URLs.WWW_TASKBONE_COM_LEGAL_TERMS}" target='_blank'>条款及细则</a> 以及 ` +
    `<a href="${URLs.WWW_TASKBONE_COM_LEGAL_PRIVACY}" target='_blank'>隐私政策</a>。`,
  TASKBONE_APIKEY_NAME: "Taskbone API Key",
  TASKBONE_APIKEY_DESC:
    `Taskbone 的免费 API key 提供了一定数量的每月识别次数。如果您非常频繁地使用此功能，或者想要支持 ` +
    `Taskbone 的开发者（您懂的，没有人能用爱发电，Taskbone 开发者也需要投入资金来维持这项 OCR 服务），您可以` +
    `到 <a href="${URLs.WWW_TASKBONE_COM}" target='_blank'>taskbone.com</a> 购买一个商用 API key。购买后请将它填写到旁边这个文本框里，替换掉原本自动生成的免费 API key。`,

  //HotkeyEditor
  HOTKEY_PRESS_COMBO_NANE: "按下您的组合键",
  HOTKEY_PRESS_COMBO_DESC: "请按下所需的组合键",
  HOTKEY_BUTTON_ADD_OVERRIDE: "添加新的热键覆盖",
  HOTKEY_BUTTON_REMOVE: "移除",

  //openDrawings.ts
  SELECT_FILE: "选择一个文件后按回车",
  SELECT_COMMAND: "选择一个命令后按回车",
  SELECT_FILE_WITH_OPTION_TO_SCALE: `选择一个文件后按回车，或者 ${labelSHIFT()}+${labelMETA()}+Enter 以 100% 尺寸嵌入。`,
  NO_MATCH: "查询不到匹配的文件",
  NO_MATCHING_COMMAND: "查询不到匹配的命令",
  SELECT_FILE_TO_LINK: "选择要以链接形式插入到当前绘图中的文件",
  SELECT_COMMAND_PLACEHOLDER: "选择要为其插入链接的命令",
  SELECT_DRAWING: "选择要以图像形式嵌入到当前绘图中的图片或绘图文件",
  TYPE_FILENAME: "输入要选择的绘图名称",
  SELECT_FILE_OR_TYPE_NEW:
    "选择已有绘图，或者输入新绘图文件的名称，然后按回车。",
  SELECT_TO_EMBED: "选择要嵌入到当前 Markdown 文档中的绘图",
  SELECT_MD: "选择要以图像形式嵌入到当前绘图中的 Markdown 文档",

  //SelectCard.ts
  TYPE_SECTION: "输入章节标题进行选择",
  SELECT_SECTION_OR_TYPE_NEW:
    "选择现有章节标题或输入新的章节标题，然后按 Enter。",
  INVALID_SECTION_NAME: "无效的章节标题",
  EMPTY_SECTION_MESSAGE: "输入章节标题以创建",

  //EmbeddedFileLoader.ts
  INFINITE_LOOP_WARNING:
    "EXCALIDRAW 警告\n停止加载嵌入的图像，因为此文件中存在死循环：\n",

  //Scripts.ts
  SCRIPT_EXECUTION_ERROR: "脚本运行错误。请在开发者控制台中查看错误信息。",

  //ScriptInstallPrompt.ts
  SCRIPT_INSTALL_PROMPT_FETCH_ERROR:
    "脚本库访问失败。" +
    "请检查网络连接。" +
    "链接已记录在控制台（CTRL+SHIFT+i）",
  SCRIPT_INSTALL_PROMPT_OPEN_ERROR: "无法打开脚本引擎仓库。",

  //ExcalidrawViewUtils.ts
  MARKER_FRAME_RENDERING_DISABLED_NOTICE: "场景中有隐藏的标记画框。",
  //DRAWING_HAS_BACK_OF_THE_CARD: "There are notes on the back of this drawing.",

  //ExcalidrawData.ts
  FONT_LOAD_SLOW:
    "正在加载字体…\n\n这比预期花费的时间更长。如果这种延迟经常发生，您可以将字体下载到您的仓库中。\n\n" +
    "(点击=忽略提示，右键=更多信息)",
  FONT_INFO_TITLE: "从互联网加载 v2.5.3 字体",
  FONT_INFO_DETAILED: `
      <p>
        为了提高 Obsidian 的启动时间并管理大型 <strong>CJK 字体系列</strong>，
        我已将 CJK 字体移出插件的 <code>main.js</code>。默认情况下，CJK 字体将从互联网加载。
        这通常不会造成问题，因为 Obsidian 在首次使用后会缓存这些文件。
      </p>
      <p>
        如果您希望 Obsidian 完全离线或遇到性能问题，可以下载字体资源。
      </p>
      <h3>说明：</h3>
      <ol>
        <li>从 <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}">GitHub</a> 下载字体。</li>
        <li>解压并将文件复制到仓库文件夹中（默认：<code>Excalidraw/${CJK_FONTS}</code>; 文件夹名称區分大小寫！）。</li>
        <li><mark>请勿</mark>将此文件夹设置为仓库根目录或与其他本地字体混合。</li>
      </ol>
      <h3>对于 Obsidian Sync 用户：</h3>
      <p>
        确保 Obsidian Sync 设置为同步“所有其他文件类型”，或者在所有设备上下载并解压文件。
      </p>
      <h3>注意：</h3>
      <p>
        如果您觉得这个过程繁琐，请向 Obsidian.md 提交功能请求，以支持插件文件夹中的资源。
        目前，仅支持（同步）单个 <code>main.js</code>，这导致大型文件和复杂插件（如 Excalidraw）启动时间较慢。
        对此带来的不便，我深表歉意。
      </p>
    `,

  //ObsidianMenu.tsx
  GOTO_FULLSCREEN: "进入全屏模式",
  EXIT_FULLSCREEN: "退出全屏模式",
  TOGGLE_FULLSCREEN: "切换全屏模式",
  TOGGLE_DISABLEBINDING: "开启或关闭绑定",
  TOGGLE_FRAME_RENDERING: "开启或关闭画框渲染",
  TOGGLE_FRAME_CLIPPING: "开启或关闭画框裁切",
  OPEN_LINK_CLICK: "打开所选元素里的链接",
  OPEN_LINK_PROPS: "打开图像链接或 LaTeX 公式编辑器",

  //IFrameActionsMenu.tsx
  NARROW_TO_HEADING: "收窄到标题",
  PIN_VIEW: "锁定视图",
  DO_NOT_PIN_VIEW: "解锁视图",
  NARROW_TO_BLOCK: "收窄到块",
  SHOW_ENTIRE_FILE: "显示全部",
  SELECT_SECTION: "从文档选择章节",
  SELECT_VIEW: "选择一个 Base 视图",
  ZOOM_TO_FIT: "缩放至合适大小",
  RELOAD: "重载原始链接",
  OPEN_IN_BROWSER: "在浏览器中打开",
  PROPERTIES: "属性",
  COPYCODE: "复制源码",

  //EmbeddableSettings.tsx
  ES_TITLE: "Embeddable 元素设置",
  ES_RENAME: "重命名",
  ES_ZOOM: "缩放",
  ES_YOUTUBE_START: "YouTube 起始时间",
  ES_YOUTUBE_START_DESC: "ss, mm:ss, hh:mm:ss",
  ES_YOUTUBE_START_INVALID: "YouTube 起始时间无效。请检查格式并重试",
  ES_FILENAME_VISIBLE: "显示文件名",
  ES_LOCKED_READING_MODE_HEAD: "锁定阅读模式",
  ES_LOCKED_READING_MODE_DESC:
    "开启后，与 MD-Embeddable 交互时不会自动切换到编辑模式。可用于待办列表和习惯追踪。",
  LOCK_READING_MODE: "锁定阅读模式",
  UNLOCK_READING_MODE: "解锁阅读模式",
  ES_BACKGROUND_HEAD: "背景色",
  ES_BACKGROUND_DESC_INFO: "点击此处查看更多颜色信息",
  ES_BACKGROUND_DESC_DETAIL:
    "背景色仅影响预览模式的 MD-Embeddable。在编辑模式，它会根据场景（通过笔记属性设置）或插件设置，遵循 Obsidian 的深色/浅色主题。背景色有两层：元素背景色（下层颜色）和上层颜色。选择“匹配元素”表示两层都遵循元素背景色。选择“匹配绘图”或特定背景色不会改变元素背景色。设置不透明度（如 50%）会将绘图或所选颜色与元素背景色混合。要移除元素背景色，可以在 Excalidraw 的元素属性编辑器中将元素背景色设置为透明，这样只有上层颜色生效。",
  ES_BACKGROUND_MATCH_ELEMENT: "匹配元素背景色",
  ES_BACKGROUND_MATCH_CANVAS: "匹配绘图背景色",
  ES_BACKGROUND_COLOR: "背景色",
  ES_BORDER_HEAD: "边框颜色",
  ES_BORDER_COLOR: "边框颜色",
  ES_BORDER_MATCH_ELEMENT: "匹配元素边框颜色",
  ES_BACKGROUND_OPACITY: "背景不透明度",
  ES_BORDER_OPACITY: "边框不透明度",
  ES_EMBEDDABLE_SETTINGS: "MD-Embeddable 设置",
  ES_USE_OBSIDIAN_DEFAULTS: "使用 Obsidian 默认设置",
  ES_ZOOM_100_RELATIVE_DESC: "该按钮会调整元素缩放，使内容相对当前画布缩放显示为 100%",
  ES_ZOOM_100: "Relative 100%",
  ES_PROPERTIES_VISIBLE_HEAD: "显示笔记属性",
  ES_PROPERTIES_VISIBLE_DESC:
    "在嵌入文件顶部显示笔记属性（YAML frontmatter）。",
  ES_PROPERTIES_VISIBLE_WARNING:
    "Obsidian 全局设置正在隐藏笔记属性，本设置无法让它们显示。请先把 Obsidian 设置改为“显示”或“源码”。",
  SHOW_PROPERTIES: "显示属性",
  HIDE_PROPERTIES: "隐藏属性",

  //Prompts.ts
  PROMPT_FILE_DOES_NOT_EXIST: "文件不存在。要创建吗？",
  PROMPT_ERROR_NO_FILENAME: "错误：文件名不能为空",
  PROMPT_ERROR_DRAWING_CLOSED: "未知错误。绘图文件可能已关闭或丢失",
  PROMPT_TITLE_NEW_FILE: "新建文件",
  PROMPT_TITLE_CONFIRMATION: "确认",
  PROMPT_BUTTON_CREATE_EXCALIDRAW: "创建 Excalidraw 绘图",
  PROMPT_BUTTON_CREATE_EXCALIDRAW_ARIA:
    "创建 Excalidraw 绘图并在新标签页中打开",
  PROMPT_BUTTON_CREATE_MARKDOWN: "创建 Markdown 文档",
  PROMPT_BUTTON_CREATE_MARKDOWN_ARIA: "创建 Markdown 文档并在新标签页中打开",
  PROMPT_BUTTON_EMBED_MARKDOWN: "嵌入",
  PROMPT_BUTTON_EMBED_MARKDOWN_ARIA: "将所选元素替换为 MD-Embeddable",
  PROMPT_BUTTON_NEVERMIND: "算了",
  PROMPT_BUTTON_OK: "OK",
  PROMPT_BUTTON_CANCEL: "取消",
  PROMPT_BUTTON_CLOSE: "关闭",
  PROMPT_BUTTON_INSERT_LINE: "插入一行",
  PROMPT_BUTTON_INSERT_SPACE: "插入空格",
  PROMPT_BUTTON_INSERT_LINK: "插入内部链接",
  PROMPT_BUTTON_UPPERCASE: "大写",
  PROMPT_BUTTON_SPECIAL_CHARS: "特殊字符",
  PROMPT_SELECT_TEMPLATE: "选择一个模板",
  PROMPT_BLANK_DRAWING: "空白绘图",
  LATEX_SUITE_PLUGIN_SUGGESTION:
    "安装 Obsidian 社区插件 'Latex Suite' 即可在输入公式时启用实时预览。",

  //ModifierKeySettings
  WEB_BROWSER_DRAG_ACTION: "从浏览器拖入时",
  LOCAL_FILE_DRAG_ACTION: "从本地文件系统拖入时",
  INTERNAL_DRAG_ACTION: "在 Obsidian 内部拖动时",
  PANE_TARGET: "点击链接时",
  DEFAULT_ACTION_DESC: "没有任何组合适用时的默认行为：",

  //FrameSettings.ts
  FRAME_SETTINGS_TITLE: "画框设置",
  FRAME_SETTINGS_ENABLE: "启用画框",
  FRAME_SETTIGNS_NAME: "显示画框名称",
  FRAME_SETTINGS_OUTLINE: "显示画框边框",
  FRAME_SETTINGS_CLIP: "启用画框裁切",

  //InsertPDFModal.ts
  IPM_PAGES_TO_IMPORT_NAME: "要导入的页面",
  IPM_PAGES_TO_IMPORT_DESC: "例如：1,3-5,7,9-10",
  IPM_SELECT_PAGES_TO_IMPORT: "请选择页面以进行导入",
  IPM_ADD_BORDER_BOX_NAME: "添加带边框的盒子容器",
  IPM_ADD_FRAME_NAME: "添加页面到画框",
  IPM_ADD_FRAME_DESC:
    "为了更方便的操作，我建议将页面锁定在画框内。" +
    "但是，如果您确实将页面锁定在画框内，则唯一的解锁方法是右键点击画框，选择“从画框中移除元素”，然后解锁页面。",
  IPM_GROUP_PAGES_NAME: "编组页面",
  IPM_GROUP_PAGES_DESC:
    "这将把所有页面编为一个组。如果您在导入后锁定页面，建议使用此方法，因为这样可以更方便地解锁整个组，而不是逐个解锁。",
  IPM_SELECT_PDF: "请选择一个 PDF",

  //Utils.ts
  UPDATE_AVAILABLE: `Excalidraw 的新版本已在社区插件中可用。\n\n您正在使用 ${PLUGIN_VERSION}。\n最新版本是`,
  SCRIPT_UPDATES_AVAILABLE: `脚本更新可用 - 请检查脚本商店。\n\n${DEVICE.isDesktop ? `此消息可在控制台日志中查看 (${DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"})\n\n` : ""}只检查 Downloaded 文件夹下的社区脚本更新。脚本文件夹中其他位置的副本会被忽略。`,
  ERROR_PNG_EXPORT: "无法导出 PNG。",
  ERROR_PNG_TOO_LARGE: "此 PNG 太大，无法导出。请降低缩放比例、缩小选区或改用 SVG。",

  //modifierkeyHelper.ts
  // WebBrowserDragAction
  WEB_DRAG_IMPORT_IMAGE: "导入图片到仓库",
  WEB_DRAG_IMAGE_URL: "通过 URL 嵌入图片或 YouTube 缩略图",
  WEB_DRAG_LINK: "链接形式插入",
  WEB_DRAG_EMBEDDABLE: "插入可交互嵌入",

  // LocalFileDragAction
  LOCAL_DRAG_IMPORT: "导入文件到仓库，或在路径来自仓库时复用现有文件",
  LOCAL_DRAG_IMAGE:
    "图像形式嵌入：使用本地 URI，或在路径来自仓库时使用内部链接",
  LOCAL_DRAG_LINK: "链接形式插入：使用本地 URI，或在路径来自仓库时使用内部链接",
  LOCAL_DRAG_EMBEDDABLE:
    "插入可交互嵌入：使用本地 URI，路径来自仓库时使用内部链接",

  // InternalDragAction
  INTERNAL_DRAG_IMAGE: "插入图像",
  INTERNAL_DRAG_IMAGE_FULL: "以 100% 尺寸插入图像",
  INTERNAL_DRAG_LINK: "插入链接",
  INTERNAL_DRAG_EMBEDDABLE: "插入可交互嵌入",

  // LinkClickAction
  LINK_CLICK_ACTIVE: "在当前窗格中打开",
  LINK_CLICK_NEW_PANE: "在新的相邻窗格中打开",
  LINK_CLICK_POPOUT: "在弹出窗口中打开",
  LINK_CLICK_NEW_TAB: "在新标签页中打开",
  LINK_CLICK_MD_PROPS:
    "显示 Markdown 图片属性对话框（仅在以图像形式嵌入 Markdown 文档时适用）",

  //ExportDialog
  // Dialog and tabs
  EXPORTDIALOG_TITLE: "导出",
  EXPORTDIALOG_TAB_IMAGE: "图片",
  EXPORTDIALOG_TAB_PDF: "PDF",
  // Settings persistence
  EXPORTDIALOG_SAVE_SETTINGS: "将图片设置保存到该文件的文档属性中？",
  EXPORTDIALOG_SAVE_SETTINGS_SAVE: "保存为预设",
  EXPORTDIALOG_SAVE_SETTINGS_ONETIME: "仅本次使用",
  // Image settings
  EXPORTDIALOG_IMAGE_SETTINGS: "图片",
  EXPORTDIALOG_IMAGE_DESC:
    "PNG 支持透明。外部文件可以包含 Excalidraw 场景数据。",
  EXPORTDIALOG_PADDING: "边距",
  EXPORTDIALOG_SCALE: "缩放",
  EXPORTDIALOG_CURRENT_PADDING: "当前边距：",
  EXPORTDIALOG_SIZE_DESC: "缩放会影响输出大小",
  EXPORTDIALOG_SCALE_VALUE: "缩放：",
  EXPORTDIALOG_IMAGE_SIZE: "大小：",
  // Theme and background
  EXPORTDIALOG_EXPORT_THEME: "主题",
  EXPORTDIALOG_THEME_LIGHT: "浅色",
  EXPORTDIALOG_THEME_DARK: "深色",
  EXPORTDIALOG_BACKGROUND: "背景",
  EXPORTDIALOG_BACKGROUND_TRANSPARENT: "透明",
  EXPORTDIALOG_BACKGROUND_USE_COLOR: "使用场景颜色",
  EXPORTDIALOG_INCLUDE_INTERNAL_LINKS: "在 SVG/PDF 中保留内部链接？",
  // Selection
  EXPORTDIALOG_SELECTED_ELEMENTS: "导出",
  EXPORTDIALOG_SELECTED_ALL: "整个场景",
  EXPORTDIALOG_SELECTED_SELECTED: "仅选中部分",
  // Export options
  EXPORTDIALOG_EMBED_SCENE: "包含场景数据吗？",
  EXPORTDIALOG_EMBED_YES: "是",
  EXPORTDIALOG_EMBED_NO: "否",
  // PDF settings
  EXPORTDIALOG_PDF_SETTINGS: "PDF",
  EXPORTDIALOG_PAGE_SIZE: "页面大小",
  EXPORTDIALOG_PAGE_ORIENTATION: "方向",
  EXPORTDIALOG_ORIENTATION_PORTRAIT: "纵向",
  EXPORTDIALOG_ORIENTATION_LANDSCAPE: "横向",
  EXPORTDIALOG_PDF_FIT_TO_PAGE: "页面适配",
  EXPORTDIALOG_PDF_FIT_OPTION: "适配页面",
  EXPORTDIALOG_PDF_FIT_2_OPTION: "适配至最多 2 页",
  EXPORTDIALOG_PDF_FIT_4_OPTION: "适配至最多 4 页",
  EXPORTDIALOG_PDF_FIT_6_OPTION: "适配至最多 6 页",
  EXPORTDIALOG_PDF_FIT_8_OPTION: "适配至最多 8 页",
  EXPORTDIALOG_PDF_FIT_12_OPTION: "适配至最多 12 页",
  EXPORTDIALOG_PDF_FIT_16_OPTION: "适配至最多 16 页",
  EXPORTDIALOG_PDF_SCALE_OPTION: "使用图片缩放（可能跨多页）",
  EXPORTDIALOG_PDF_PAPER_COLOR: "纸张颜色",
  EXPORTDIALOG_PDF_PAPER_WHITE: "白色",
  EXPORTDIALOG_PDF_PAPER_SCENE: "使用场景颜色",
  EXPORTDIALOG_PDF_PAPER_CUSTOM: "自定义颜色",
  EXPORTDIALOG_PDF_ALIGNMENT: "页面位置",
  EXPORTDIALOG_PDF_ALIGN_CENTER: "居中",
  EXPORTDIALOG_PDF_ALIGN_CENTER_LEFT: "左侧居中",
  EXPORTDIALOG_PDF_ALIGN_CENTER_RIGHT: "右侧居中",
  EXPORTDIALOG_PDF_ALIGN_TOP_LEFT: "左上角",
  EXPORTDIALOG_PDF_ALIGN_TOP_CENTER: "顶部居中",
  EXPORTDIALOG_PDF_ALIGN_TOP_RIGHT: "右上角",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_LEFT: "左下角",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_CENTER: "底部居中",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_RIGHT: "右下角",
  EXPORTDIALOG_PDF_MARGIN: "边距",
  EXPORTDIALOG_PDF_MARGIN_NONE: "无",
  EXPORTDIALOG_PDF_MARGIN_TINY: "小",
  EXPORTDIALOG_PDF_MARGIN_NORMAL: "正常",
  EXPORTDIALOG_SAVE_PDF_SETTINGS: "保存 PDF 设置",
  EXPORTDIALOG_SAVE_CONFIRMATION: "PDF 配置已保存为插件默认设置",
  // Buttons
  EXPORTDIALOG_PNGTOFILE: "导出 PNG",
  EXPORTDIALOG_PNG_PREPARING: "正在准备导出 PNG…",
  EXPORTDIALOG_PNG_LARGE_CONFIRM:
    "导出 {width} × {height} 的 PNG 吗？这可能需要很长时间，而且某些图片查看器可能无法打开该文件。",
  EXPORTDIALOG_PNG_FULL_SIZE: "按完整尺寸导出",
  EXPORTDIALOG_PNG_ENCODING: "正在编码 PNG…",
  EXPORTDIALOG_SVGTOFILE: "导出 SVG",
  EXPORTDIALOG_PNGTOVAULT: "PNG 保存到仓库",
  EXPORTDIALOG_SVGTOVAULT: "SVG 保存到仓库",
  EXPORTDIALOG_EXCALIDRAW: "Excalidraw",
  EXPORTDIALOG_PNGTOCLIPBOARD: "PNG 复制到剪贴板",
  EXPORTDIALOG_SVGTOCLIPBOARD: "SVG 复制到剪贴板",
  EXPORTDIALOG_PDF: "导出 PDF",

  EXPORTDIALOG_PDF_PROGRESS_NOTICE:
    "正在导出 PDF。如果图像较大，可能需要一些时间。",
  EXPORTDIALOG_PDF_PROGRESS_DONE: "导出完成",
  EXPORTDIALOG_PDF_PROGRESS_ERROR:
    "导出 PDF 时出错，请检查开发者控制台以获取详细信息",

  // Screenshot tab
  EXPORTDIALOG_NOT_AVAILALBE:
    "抱歉，此功能仅在绘图在主 Obsidian 工作区打开时可用。",
  EXPORTDIALOG_TAB_SCREENSHOT: "截图",
  EXPORTDIALOG_SCREENSHOT_DESC:
    "截图将包含可嵌入的内容，如 Markdown 页面、YouTube、网站等。它们仅在桌面端可用，无法自动导出，并且仅支持 PNG 格式。",
  SCREENSHOT_DESKTOP_ONLY: "截图功能仅在桌面端可用",
  SCREENSHOT_ERROR: "截图出错 - 请查看控制台日志",

  //exportUtils.ts
  PDF_EXPORT_DESKTOP_ONLY: "PDF 导出功能仅限桌面端使用",

  //UniversalInsertFileModal.ts
  UIFM_TITLE: "从仓库中嵌入文件",
  UIFM_SECTION_HEAD: "选择章节标题",
  UIFM_FRAME_DESC: "选择完整场景或命名画框以插入为图像。选择默认选项以将绘图插入为可嵌入元素。",
  UIFM_ANCHOR: "锚定为原始大小的 100%",
  UIFM_ANCHOR_DESC:
    "这是一个专业功能，请在了解其作用的情况下再使用。启用后，即使你在 Excalidraw 中调整了导入图像的大小，下次打开绘图时，该图像仍会恢复为原始大小的 100%。当你将一个独立的 Excalidraw 点子嵌入到另一份笔记中，并希望保持文字和图标的相对尺寸时，这会很有用。",
  UIFM_BTN_EMBEDDABLE: "以交互形式",
  UIFM_BTN_PDF: "PDF 页面（以图片形式插入）",
  UIFM_BTN_IMAGE: "以图像形式",

  //ReleaseNotes.ts
  RN_WELCOME: "欢迎使用 Excalidraw",
  FIRST_RUN: `
Obsidian 的 Excalidraw 插件远不只是画图工具。由于它与 Obsidian 深度集成，它为可视化个人知识管理（Visual PKM）带来了全新的工作范式。

<div style="text-align:center;margin-top:10px;">
<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE}" target="_blank"><img src="${URLs.SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EE_PNG}" style="width:50%;"></a>
</div>

为助你轻装上阵，我非常推荐免费的 **[Excalidraw Essentials](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE})** 微课程。它能帮你快速、系统地掌握核心基础。

你也不必独自摸索。欢迎加入 **[Sketch Your Mind 社区](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM})**，结识其他视觉思维者、分享工作流，一起构建更顺滑的 PKM 系统。

如果你想看看它现在能做到什么，下方有一个核心功能展示。想持续了解最新更新并探索 Visual PKM，也欢迎订阅我的 YouTube 频道：[Visual PKM](${URLs.WWW_YOUTUBE_COM_VISUALPKM})。

感谢使用 & Enjoy！

<div class="excalidraw-videoWrapper">
<a href="${URLs.WWW_YOUTUBE_COM_WATCH}" target="_blank"><img src="${URLs.I_YTIMG_COM_VI_P_Q6AVJGOWI_MAXRESDEFAULT_JPG}" style="width:100%;"></a>
</div>
`,

  //CustomEmbeddable.tsx
  NOTICE_PDF_THEME:
    "已覆盖 PDF 主题。\n" +
    "通过文件的 'excalidraw-embeddable-theme' 笔记属性设置（将覆盖插件设置）。\n\n" +
    "值：dark（深色）、light（浅色）、auto（跟随 Excalidraw）、default（跟随 Obsidian 主题）。",

  //EmbeddableActionsMenu.tsx
  BOOKMARK_PAGE: "保存当前进度",
  CAPTURE_PAGE: "以图像形式截取当前页面",

  //VersionMismatch.ts
  //WARNING: Do not change the {VAL_RECORDED} and {VAL_ACTUAL} strings, they are replaced by the actual version values at runtime!
  VERSION_MISMATCH_NOTICE: `Obsidian 显示的版本是 <b>{VAL_RECORDED}</b>，但已安装的 Excalidraw 代码显示的版本是 <b>{VAL_ACTUAL}</b>。`,

  VERSION_MISMATCH_HEADING: "Excalidraw 版本不匹配",
  VERSION_MISMATCH_CAUSE:
    "通常源于同步不完整，大文件未能同步（如使用 Obsidian Sync Standard，main.js > 5MB），只更新了 <code>manifest.json</code>。",
  VERSION_MISMATCH_OPTIONS:
    "选项：<br><b>1.</b> 重新下载插件（推荐）。<br><b>2.</b> 暂时忽略。",
  VERSION_MISMATCH_NOTE:
    "注意：手动更新版本信息可能会影响依赖 manifest.json 的工具（如 Plugin Update Tracker、BRAT），直到你完全重装插件。",
  VERSION_MISMATCH_DISABLE_NAME: "禁用版本不匹配警告",
  VERSION_MISMATCH_DISABLE_DESC:
    "可在以下位置重新启用：设置 → Excalidraw → 基本 → 警告插件更新不完整",
  VERSION_MISMATCH_REDOWNLOAD: "重新下载插件",
  VERSION_MISMATCH_IGNORE: "忽略",

  //InlineLinkSuggester.ts
  INLINE_HINT: "输入 [[ 以搜索并插入链接",

  //SuggestionModal.ts
  SUGGESTION_NOMATCH: "未找到匹配结果",

  // Excalidraw Extras Gateway Components
  EXTRAS_GATEWAY_COMP_MATHJAX: "MathJax (LaTeX)",
  EXTRAS_GATEWAY_COMP_MERMAID: "Mermaid 转 Excalidraw",
  EXTRAS_GATEWAY_COMP_PDF: "PDF 导出",
  EXTRAS_GATEWAY_COMP_FILESYSTEM: "本地文件系统访问",

  // Gateway Modals & Texts
  EXTRAS_GATEWAY_TITLE: "需要 Excalidraw Extras",
  EXTRAS_GATEWAY_DESC:
    "“{component}”功能已移动至配套插件 Excalidraw Extras，以保持插件精简，避免超出 Obsidian Sync 的大小限制，并让您更明确地控制所需的扩展库及高权限功能。",
  EXTRAS_GATEWAY_INSTALL_BTN: "从社区插件安装",
  EXTRAS_GATEWAY_MANUAL_ENABLE_NOTICE:
    "我原本实现了根据需要自动启停 Excalidraw Extras 的工作流，但因被 Obsidian 代码扫描器标记为高风险项而被迫移除，尽管我认为相关代码被误判了。目前您需要手动启用 Excalidraw Extras。如果您希望未来有更便捷的体验，请考虑向 Obsidian 官方建议，为安全的自动化工作流提供支持。",
  EXTRAS_GATEWAY_ENABLE_FEATURE_PERM_BTN: "永久启用 {component}",
  EXTRAS_GATEWAY_TEMP_ENABLE_TITLE: "临时启用",
  EXTRAS_GATEWAY_TEMP_ENABLE_DESC: "临时开启此功能。计时器到期后自动关闭。",
  EXTRAS_GATEWAY_SESSION_ENABLE_DESC: "仅在当前 Obsidian 会话启用此功能。",
  EXTRAS_GATEWAY_ENABLE_CURRENT_SESSION: "仅在本次会话启用",
  EXTRAS_GATEWAY_FEATURE_TIMER_EXPIRED:
    "Excalidraw Extras: {component} 计时器到期，功能已禁用。",
  EXTRAS_GATEWAY_API_MISSING:
    "Excalidraw Extras 已启用，但 API 加载失败。请更新该插件。",
  EXTRAS_GATEWAY_FEATURE_TITLE: "功能已禁用",
  EXTRAS_GATEWAY_FEATURE_DESC:
    "“{component}”功能目前在您的 Excalidraw Extras 设置中处于禁用状态。",
  EXTRAS_GATEWAY_IGNORE_SESSION: "在本次会话忽略",
  EXTRAS_GATEWAY_UPDATE_EXACT:
    "需要更新 Excalidraw Extras。{component} 功能需要版本 = v{reqVersion} (当前为 v{currentVersion})。",
  EXTRAS_GATEWAY_UPDATE_MIN:
    "需要更新 Excalidraw Extras。{component} 功能需要版本 >= v{reqVersion} (当前为 v{currentVersion})。",
  EXTRAS_GATEWAY_COMP_PLUGIN: "Excalidraw Extras 插件",
  EXTRAS_GATEWAY_UPDATE_TITLE: "Excalidraw 需要新版本的 Extras 插件",
  EXTRAS_GATEWAY_UPDATE_BTN: "打开社区插件",

  //ObserverManager.ts
  ERROR_ADDING_OBSERVER_MANAGER: "添加 ObserverManager 时出错",

  //PublishOutOfDateFiles.ts
  POODF_TITLE: "过期的 SVG 文件",
  POODF_CHECK_RECURSIVE: "递归检查",
  POODF_OPEN_SELECTED: "打开所选项",

  //ImageCache.ts
  IMAGE_CACHE_INITIALIZED:
    "Excalidraw 图像缓存已初始化 - 您现在可以重试打开损坏的绘图。",

  //carveout.ts
  NEW_DRAWING_TIMEOUT: "未找到文件。新建 Excalidraw 绘图耗时过长。请重试。",
  SCRIPT_INSTALLED_NOTICE: "已安装",
  SCRIPT_INSTALL_ERROR_NOTICE: "脚本安装失败",
  SCRIPT_STORE_TITLE: "社区脚本",
  SCRIPT_STORE_LOADING: "正在加载社区脚本...",
  SCRIPT_STORE_MASTERY_TITLE: "Excalidraw Mastery",
  SCRIPT_STORE_MASTERY_DESC: "掌握 Excalidraw 与 Visual PKM",
  SCRIPT_STORE_COFFEE_TITLE: "请我喝杯咖啡",
  SCRIPT_STORE_COFFEE_DESC: "支持 Excalidraw 持续开发",
  SCRIPT_STORE_SCRIPTING_BANNER_ALT: "用 Excalidraw 脚本自动化任何事情",
  SCRIPT_STORE_SCRIPTING_BANNER_CAPTION: "创建你自己的 Excalidraw 脚本。点击这里了解更多。",
  SCRIPT_STORE_UPDATES_TITLE: "有可用更新",
  SCRIPT_STORE_UPDATES_DESC: "无需在目录中逐个查找，即可更新已安装的社区脚本。",
  SCRIPT_STORE_UPDATE_ALL: "全部更新",
  SCRIPT_STORE_UPDATING: "正在更新...",
  SCRIPT_STORE_UPDATE_ALL_DONE: "所有社区脚本均已是最新版本。",
  SCRIPT_STORE_UPDATE_ALL_PARTIAL: "部分脚本无法更新。失败数量：",
  SCRIPT_STORE_BROWSE_TITLE: "浏览脚本",
  SCRIPT_STORE_BROWSE_DESC: "可按名称、作者、描述或分类搜索。",
  SCRIPT_STORE_SEARCH_PLACEHOLDER: "搜索社区脚本",
  SCRIPT_STORE_CATEGORY_LABEL: "脚本分类",
  SCRIPT_STORE_ALL_CATEGORIES: "全部分类",
  SCRIPT_STORE_ALL_SCRIPTS: "全部",
  SCRIPT_STORE_INSTALLED_SCRIPTS: "已安装",
  SCRIPT_STORE_RESULTS: "个脚本",
  SCRIPT_STORE_NO_RESULTS: "未找到脚本",
  SCRIPT_STORE_NO_RESULTS_DESC: "请尝试其他搜索词或分类。",
  SCRIPT_STORE_DETAILS: "脚本详情",
  SCRIPT_STORE_FEATURED: "精选",
  SCRIPT_STORE_BY: "作者",
  SCRIPT_STORE_UPDATE_BADGE: "更新",
  SCRIPT_STORE_INSTALLED_BADGE: "已安装",
  SCRIPT_STORE_CHECK_FAILED: "检查失败",
  SCRIPT_STORE_INSTALL: "安装",
  SCRIPT_STORE_UPDATE: "更新",
  SCRIPT_STORE_REINSTALL: "重新安装",
  SCRIPT_STORE_BACK: "返回脚本列表",
  SCRIPT_STORE_VIEW_SOURCE: "查看源代码",
  SCRIPT_STORE_LOCAL_TITLE: "已安装脚本",
  SCRIPT_STORE_MULTIPLE_COPIES:
    "发现多个受管理的副本。更新检查使用下面的第一个副本。你可以分别打开、移动或卸载每个副本。",
  SCRIPT_STORE_PRIMARY_COPY: "用于更新检查",
  SCRIPT_STORE_ADDITIONAL_COPY: "其他副本",
  SCRIPT_STORE_LOCAL_FILE: "本地文件",
  SCRIPT_STORE_OPEN_LOCAL: "打开本地文件",
  SCRIPT_STORE_OPEN_LOCAL_FAILED: "无法打开本地脚本文件。",
  SCRIPT_STORE_JS_OPEN_NOTE:
    "Obsidian 默认不支持编辑 JavaScript 文件。如果没有插件提供 .js 编辑器，打开文件时可能会交给外部应用。",
  SCRIPT_STORE_UNINSTALL: "卸载",
  SCRIPT_STORE_UNINSTALLED: "已卸载",
  SCRIPT_STORE_UNINSTALL_FAILED: "无法卸载",
  SCRIPT_STORE_GROUP_LABEL: "脚本分组",
  SCRIPT_STORE_GROUP_ROOT: "不分组（Downloaded）",
  SCRIPT_STORE_NEW_GROUP_PLACEHOLDER: "新分组名称",
  SCRIPT_STORE_MOVE_TO_GROUP: "移动",
  SCRIPT_STORE_MOVED_TO_GROUP: "脚本已移动",
  SCRIPT_STORE_MOVE_FAILED: "无法移动脚本",
};
