import { DEVICE, FRONTMATTER_KEYS, CJK_FONTS } from "src/constants/constants";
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

declare const PLUGIN_VERSION: string;

// English
export default {
  // Visual Resources and Thinking Frameworks
  VR_INSERT_SELECTED: "Insert selected into drawing",
  VR_HAS_NAMED_FRAMES: "Has named frames",
  VR_HAS_NAMED_FRAMES_DESC: "Finds drawings with named frames saved in Excalidraw 2.29.4 or newer.",
  VR_FILTER_DONE: "Done",
  VR_FRAME_SEARCH_RULES: "Frame search rules",
  VR_COPY_PROMPT_DESC: "Copy instructions for writing discovery rules with an AI assistant.",
  VR_PROMPT_COPIED: "Prompt copied.",
  VR_RULES_DESC: "Use case-insensitive regular expressions. Put the search keyword in a capture group, such as (.+).",
  VR_RULE_POSITION: "Rule {CURRENT} / {TOTAL}",
  VR_TEST_PATH: "Find a sample file by name or path",
  VR_EXCLUSIONS_DESC: "Comma or newline separated vault paths.",
  VR_RULE_ADVANCED: "Advanced conditions",
  VR_NO_LIMIT: "No limit",
  VR_TRANSPARENT: "Transparent",
  VR_BROWSE_FRAMES: "Browse named frames",
  VR_ICON_GROUPS: "Vault icon groups",
  VR_DRAWING_GROUPS: "Drawing groups",
  VR_FRAME_GROUPS: "Frame groups within drawings",
  VR_INSERT_TARGET: "Insert into {TITLE}",
  VR_INSERT_NOTE: "Insert into note",
  VR_INSERT_CANVAS: "Add to Canvas",
  VR_SVG_OPTIONS: "SVG stroke options",
  VR_SVG_PROPERTY: "Source link property",
  VR_KPLEX_DIRECTION: "Direction from drawing to SVG",
  VR_KPLEX_FIELD: "K-Plex relationship field",
  VR_KPLEX_CHOOSE: "Choose a relationship field",
  VR_REL_PARENT: "Parent",
  VR_REL_CHILD: "Child",
  VR_REL_LEFT: "Left friend",
  VR_REL_RIGHT: "Right friend",
  VR_TITLE: "Visual Resource Manager",
  VR_SEARCH: "Search visual resources",
  VR_FILTER: "Filter resources",
  VR_COLLECTIONS: "Collections",
  VR_POPOUT: "Move between sidebar and window",
  VR_HELP: "Visual Resource Manager help",
  VR_HELP_TEXT: "Search by title, file path, or frame name. Use the arrow keys to navigate and Enter to insert. On desktop, double-click a file to open it or drag it to a drawing to insert at the drop position. Use the collection and resource menus to organize favorites and playlists.",
  VR_SETTINGS: "Visual Resource Manager settings",
  VR_LAYOUT: "Toggle grid or list",
  VR_SELECT_ALL_FILTERS: "Select all",
  VR_SELECT_NO_FILTERS: "Select none",
  VR_EXIT_SELECTION: "Exit selection mode",
  VR_SELECTION_COUNT: "{COUNT} selected",
  VR_RESIZE_FRAMES: "Resize the gallery and frames",
  VR_SELECT: "Select multiple resources",
  VR_SELECTED_ACTIONS: "Actions for selected resources",
  VR_BACK: "Back to resources",
  VR_ALL: "All resources",
  VR_FAVORITES: "Favorites",
  VR_NEW_COLLECTION: "New collection",
  VR_RENAME: "Rename",
  VR_DELETE_COLLECTION: "Delete collection",
  VR_ADD_FILE: "Add a vault file",
  VR_ICON: "Vault icons",
  VR_LUCIDE: "Lucide icons",
  VR_ICON_LIBRARY: "Icon Library",
  VR_IMAGE: "Images",
  VR_DRAWING: "Drawings",
  VR_FRAME: "Named frames",
  VR_MARKER_FRAME: "Marker frames",
  VR_NOTE: "Notes",
  VR_STENCIL: "Stencils",
  VR_FRAMEWORKS: "Thinking Frameworks",
  VR_ACTIONS: "Resource actions",
  VR_RESOURCE_INFO: "Resource information",
  VR_INSERT: "Insert into drawing",
  VR_INSERT_SVG: "Insert linked SVG",
  VR_INSERT_STROKES: "Insert as editable strokes",
  VR_SVG_RETAIN_LINK: "Link to the source SVG in drawing properties",
  VR_OPEN_SOURCE: "Open in new tab",
  VR_REVEAL: "Reveal in file navigation",
  VR_REVEAL_SYSTEM: "Reveal in system file explorer",
  VR_REVEAL_LIBRARY: "Reveal backing library in file navigation",
  VR_REVEAL_LIBRARY_SYSTEM: "Reveal backing library in system file explorer",
  VR_DEFAULT_LIBRARY: "Default library",
  VR_MANAGE_LIBRARIES: "Manage stencil libraries",
  VR_MOVE_LIBRARY: "Move to library",
  VR_CREATE_LIBRARY: "Create library",
  VR_DELETE_LIBRARY: "Delete library",
  VR_MOVE_AND_DELETE: "Move items and delete library",
  VR_LEGACY_LIBRARY: "Enable vault-backed stencil storage in settings to manage multiple libraries.",
  VR_LIBRARY_STORAGE: "Open stencil storage settings",
  VR_DISCOVERY: "Discovery rules",
  VR_RULE: "New rule",
  VR_ADD_RULE: "Add rule",
  VR_COPY_PROMPT: "Copy LLM prompt",
  VR_PROMPT: "Help me create Visual Resources discovery rules using sample vault paths. Select Icons, Drawings, or Frames. Within each named rule, every filled criterion must match. A file or frame can match any rule. Use a case-insensitive JavaScript filename or frame title regex with a capture group for the search keyword, for example ^icon - (.+)$. Optional fields are folder path regex, comma-separated extensions, maximum size in KB, a frontmatter property such as tags and its value, and a regular or marker frame type. Explain how each sample path or title matches.",
  VR_TEST: "Test filters",
  VR_EXCLUSIONS: "Excluded folders",
  VR_ICON_WIDTH: "Default icon width",
  VR_THUMB_SIZE: "Thumbnail size",
  VR_LIGHT_BG: "Light mode thumbnail background",
  VR_DARK_BG: "Dark mode thumbnail background",
  VR_SAVE: "Save",
  VR_DELETE: "Delete",
  VR_DELETE_RESOURCES_CONFIRM: "Delete the resources listed below?",
  VR_NAME: "Name",
  VR_PATTERN: "Filename or title regex",
  VR_FOLDER_PATTERN: "Folder path regex",
  VR_EXTENSIONS: "File extensions",
  VR_MAX_KB: "Maximum size (KB)",
  VR_PROPERTY: "Document property or tag field",
  VR_PROPERTY_VALUE: "Property value",
  VR_FRAME_TYPE: "Frame type",
  VR_RULE_ERROR: "Check rule names and regular expressions.",
  VR_LOADING: "Loading resources…",
  VR_NO_DRAWING: "Select an editable drawing, note, or Canvas to insert resources.",
  VR_EMPTY: "No matching resources",
  VR_ACTION_FAILED: "Visual resource action failed.",
  VR_INSERT_FAILED: "Could not insert the visual resource.",
  VR_NEW_WITH_FRAMEWORK: "Create drawing with a Thinking Framework",
  VR_FRAMEWORK_FOLDER: "Thinking Frameworks folder",
  VR_FRAMEWORK_FOLDER_DESC: "Leave empty to use Frameworks in your Excalidraw folder.",
  VR_PROMPT_ON_BLANK: "Offer Thinking Frameworks when creating a drawing",
  VR_DONT_SHOW: "Don't offer Thinking Frameworks on new drawings",
  VR_EMPTY_CANVAS: "Empty canvas",
  VR_UNNAMED_FRAMEWORK: "Unnamed framework",
  VR_FRAMEWORK_LIBRARY: "Thinking Framework Library",
  VR_BROWSE_FRAMEWORK_LIBRARIES: "Browse Thinking Framework Libraries",
  VR_FRAMEWORK_FIRST_RUN: "Download editable frameworks to get started.",
  VR_FRAMEWORK_LIBRARY_PATH: "Selected libraries are saved in {FOLDER}.",
  VR_FRAMEWORK_LIBRARY_LOADING: "Loading framework libraries…",
  VR_FRAMEWORK_LIBRARY_LOAD_FAILED: "Could not load the framework catalog.",
  VR_FRAMEWORK_LIBRARY_EMPTY: "No framework libraries are available.",
  VR_FRAMEWORK_RETRY: "Try again",
  VR_FRAMEWORK_DOWNLOAD_AVAILABLE: "Available to download",
  VR_FRAMEWORK_UPDATE_AVAILABLE: "Update available",
  VR_FRAMEWORK_UPDATES_AVAILABLE: "Thinking Framework Library (updates available)",
  VR_FRAMEWORK_LOCAL_COPY: "Local copy",
  VR_FRAMEWORK_APPLY_SELECTED: "Download or update selected",
  VR_FRAMEWORK_INSTALLING: "Downloading selected libraries…",
  VR_FRAMEWORK_INSTALL_FAILED: "Could not download {FILES}.",
  VR_REPLACE_FRAMEWORK: "Replace modified framework library?",
  VR_REPLACE_FRAMEWORK_ACTION: "Replace library",

  // RankMessage.ts
  RANK_MESSAGE_TITLE: "Congratulations, glorious knight!",
  RANK_MESSAGE_BODY: "You have {{filecount}} Excalidraw drawings in your Vault earning you a new rank: **{{rank}}**! You've ascended to **{{title}}**!\n\nI've spent the past 5+ years building this plugin. If you appreciate my work, consider supporting me on [Ko-Fi]({{koFiUrl}}) or join the next [Visual Thinking Workshop]({{workshopUrl}}) cohort.",
  RANK_MESSAGE_BRONZE: "Bronze",
  RANK_MESSAGE_BRONZE_TITLE: "Apprentice of Sketchnoting",
  RANK_MESSAGE_SILVER: "Silver",
  RANK_MESSAGE_SILVER_TITLE: "Champion of Spatial Thinking",
  RANK_MESSAGE_GOLD: "Gold",
  RANK_MESSAGE_GOLD_TITLE: "Hero of Visual Notetaking",
  RANK_MESSAGE_PLATINUM: "Platinum",
  RANK_MESSAGE_PLATINUM_TITLE: "Legend of Visual Thinking",

  SHOW_RIBBON_ICON_NAME: "Show Excalidraw icon in the left ribbon",
  SHOW_NEW_DRAWING_EMPTY_TAB_NAME: "Show New Drawing in empty tabs",
  SHOW_NEW_DRAWING_EMPTY_TAB_DESC: "Add a drawing action beside New note, using your drawing folder, file format and template settings.",
  NEW_DRAWING_EMPTY_TAB: "New Drawing",

  PREVIEW_VIEW_HELP: "Create views by adding frames or marker frames to the source drawing and naming them. Replace the default “Frame” name.",
  PREVIEW_OUTER_PADDING: "Outer padding",
  EMBED_AREA_SETTINGS: "Area settings",
  PREVIEW_AREA_EXPANSION: "Area expansion",
  PREVIEW_PADDING_HELP: "Add padding.",
  PREVIEW_AREA_HELP: "Include more of the surroundings",
  CLIPPED_AREA: "Clipped Area",
  CLIPPED_AREA_SHOW_SHAPE: "Show reference shape",
  CLIPPED_AREA_PADDING_HELP: "Expand the clipping contour to reveal more of the drawing",
  COPY_IMAGE_REFERENCE: "Copy image reference",
  COPY_REFERENCE_KIND: "Reference type",
  COPY_REFERENCE_ELEMENT: "Element",
  COPY_REFERENCE_AREA: "Area",
  COPY_REFERENCE_GROUP: "Group",
  COPY_REFERENCE_FRAME: "Frame",
  COPY_REFERENCE_CLIPPED_FRAME: "Clipped Frame",
  COPY_REFERENCE_ALIAS: "Alias",
  COPY_REFERENCE_CODE: "Markdown preview",
  COPY_REFERENCE_IMAGE: "Image preview",
  COPY_REFERENCE_LOADING: "Rendering preview…",
  COPY_REFERENCE_UNAVAILABLE: "No drawing preview is available for this reference",
  COPY_REFERENCE_LINK_ACTION: "Copy link",
  COPY_REFERENCE_EMBED_ACTION: "Copy embed",
  INSERT_LINK_TO_ELEMENT_AREA_CLIPPED: "Copy a Clipped Area link for the selected shape",
  PREVIEW_CONFIGURE: "Configure drawing preview",
  PREVIEW_CONFIGURE_HELP: "Choose the view, padding, and original-size behavior. If this drawing appears more than once, you'll choose which images to update.",
  PREVIEW_VIEW: "View",
  PREVIEW_ANCHOR: "Anchor at original size (100%)",
  PREVIEW_ANCHOR_HELP: "Follows source dimensions and disables manual resizing.",
  PREVIEW_SHARED_TITLE: "Change this image or all copies?",
  PREVIEW_SHARED_HELP: "\"{drawing}\" appears in {count} images in this scene. Apply your changes to all of them?",
  PREVIEW_ALL: "All {count} images",
  PREVIEW_ONLY: "Only this image",
  PREVIEW_APPLY: "Apply",
  PREVIEW_CURRENT: "Current reference",
  FRAME_NAVIGATE: "Navigate to frame",
  FRAME_PICK: "Choose frame",
  EMBED_CLIP_TO_FRAME: "Clip to frame",
  EMBED_REFERENCE_FRAME_BY_NAME: "Reference by name",
  FRAME_DEFAULT: "Default thumbnail",
  FRAME_WHOLE: "Whole scene",
  FRAME_UNNAMED: "Unnamed frame",
  FRAME_UNNAMED_MARKER: "Unnamed marker frame",
  FRAME_SET_THUMBNAIL: "Set as drawing thumbnail",
  FRAME_CLEAR_THUMBNAIL: "Clear drawing thumbnail",
  FRAME_THUMBNAIL_HELP: "Use this frame for drawing previews. Its name is saved in the excalidraw-thumbnail document property.",
  FRAME_NEEDS_NAME: "Give this frame a unique name first.",
  FRAME_RENAME_POLICY: "When the thumbnail frame is renamed",
  FRAME_RENAME_DESC: "Choose whether to update the excalidraw-thumbnail document property when its frame is renamed.",
  FRAME_RENAME_UNSET: "Ask on first rename",
  FRAME_RENAME_ALWAYS: "Always update the thumbnail property",
  FRAME_RENAME_ASK: "Ask each time",
  FRAME_RENAME_NEVER: "Do nothing",
  FRAME_RENAME_CONFIRM: "Update the drawing thumbnail property to the frame's new name?",
  // Drawing embed controls (#3036)
  EMBED_OPEN_MODIFIER: "{keys}+click: {action}",
  EMBED_ACTIONS: "Drawing embed actions",
  EMBED_TOOLBAR_NAME: "Show drawing embed toolbar",
  EMBED_TOOLBAR_DESC: "Show drawing embed actions in Reading view and Live Preview for Markdown notes.",
  EMBED_ADJUST_PADDING: "Adjust padding",
  EMBED_RESET_PADDING: "Use default padding",
  EMBED_OPEN_DRAWING: "Open drawing",
  EMBED_EDIT_SOURCE: "Edit embed syntax",
  EMBED_RESET_SIZE: "Reset embed size",
  EMBED_RESIZE: "Resize drawing embed. Use arrow keys to resize, Home to reset, or Escape to cancel.",
  EMBED_SOURCE_CHANGED: "This embed changed. Wait for its preview to refresh and try again.",
  EMBED_PREVIEW_TITLE: "Drawing preview",
  EMBED_PREVIEW_ZOOM_OUT: "Zoom out",
  EMBED_PREVIEW_ZOOM_IN: "Zoom in",
  EMBED_PREVIEW_FIT: "Fit preview",
  EMBED_PREVIEW_CLOSE: "Close preview",
  EMBED_PREVIEW_PAN: "Drawing preview. Drag to pan. Use + or - to zoom, 0 to fit, or Escape to close.",
  EMBED_PREVIEW_LOADING: "Loading preview…",
  EMBED_PREVIEW_FAILED: "Could not load this drawing preview.",

  // Native CLI and agent discovery
  CLI_HELP: "Show CLI and agent instructions",
  CLI_COPY_SKILL: "Copy agent instructions",
  CLI_AGENT_INSTRUCTIONS: `Read: ${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI}\n\n<<user instructions>>`,
  CLI_DESCRIPTION: "Native Excalidraw CLI",
  CLI_COPY_SELECTION: "Copy selected elements for agent",
  CLI_COPY_SELECTION_ERROR: "Could not copy the selected elements. Select fewer elements and try again.",

  INITIALIZATION_MESSAGE:
    "Excalidraw is waiting for Obsidian to initialize all of your plugins...",
  // Sugester
  SELECT_FILE_TO_INSERT: "Select a file to insert",
  // main.ts
  ERROR_INITIALIZING_EA: "Error initializing Excalidraw Automate",
  SETTINGS_DATA_INVALID:
    "Excalidraw is waiting for a valid replacement data.json. Setting changes will not be saved until that file is restored, or you restart Obsidian and choose Reset to defaults.",
  SETTINGS_DATA_REPAIRED_FROM_MEMORY:
    "An empty or unreadable Excalidraw settings file was received and rejected. The active settings were written back to repair data.json.",
  SETTINGS_DATA_RECOVERED:
    "Excalidraw data.json was empty or unreadable. The last known good settings were restored automatically.",
  SETTINGS_RECOVERY_MISSING_TITLE: "Excalidraw settings file is missing",
  SETTINGS_RECOVERY_MISSING_DESC:
    "A last known good settings backup exists on this device. Restore that backup, or reset Excalidraw to factory defaults. Closing this message restores the backup.",
  SETTINGS_RECOVERY_CORRUPT_TITLE: "Excalidraw settings file is corrupted",
  SETTINGS_RECOVERY_CORRUPT_DESC:
    "The settings file is empty or unreadable, and no recovery backup is available on this device. Reset Excalidraw to factory defaults, or leave the file unchanged while you restore a valid data.json from another source. Closing this message waits for a replacement file.",
  SETTINGS_RECOVERY_RESTORE_BACKUP: "Restore backup",
  SETTINGS_RECOVERY_RESET_DEFAULTS: "Reset to defaults",
  SETTINGS_RECOVERY_WAIT_FOR_FILE: "Wait for restored file",
  CONVERT_URL_TO_FILE: "Save image from URL to local file",
  UNZIP_CURRENT_FILE: "Decompress current Excalidraw file",
  PUBLISH_SVG_CHECK:
    "Obsidian Publish: Find SVG and PNG exports that are out of date",
  EMBEDDABLE_PROPERTIES: "Embeddable Properties",
  EMBEDDABLE_RELATIVE_ZOOM:
    "Scale selected embeddable elements to 100% relative to the current canvas zoom",
  OPEN_IMAGE_SOURCE: "Open Excalidraw drawing",
  OPEN_AS_EXCALIDRAW: "Open as Excalidraw Drawing",
  TOGGLE_MODE: "Toggle between Excalidraw and Markdown mode",
  DUPLICATE_IMAGE: "Duplicate selected image with a different image ID",
  CONVERT_NOTE_TO_EXCALIDRAW: "Convert markdown note to Excalidraw Drawing",
  CONVERT_EXCALIDRAW: "Convert *.excalidraw to *.md files",
  CREATE_NEW: "New drawing",
  CONVERT_FILE_KEEP_EXT: "*.excalidraw => *.excalidraw.md",
  CONVERT_FILE_REPLACE_EXT: "*.excalidraw => *.md (Logseq compatibility)",
  DOWNLOAD_LIBRARY: "Export stencil library as an *.excalidrawlib file",
  LIBRARY_MIGRATION_TITLE: "Move your Excalidraw library into the vault",
  LIBRARY_MIGRATION_DESC:
    "Excalidraw can store your library in a dedicated vault file instead of data.json. This keeps plugin settings smaller and makes saving more stable. Your existing items will be merged into the selected local library file; downloaded *.excalidrawlib files placed in the same folder will also be loaded. Choose Later to hide this message until tomorrow.",
  LIBRARY_MIGRATION_SYNC_WARNING:
    'To sync library files with Obsidian Sync, enable "Sync all other types" in Obsidian Sync settings.',
  LIBRARY_MIGRATION_KEEP_DATA_JSON: "Keep using data.json",
  LIBRARY_MIGRATION_LATER: "Later",
  LIBRARY_MIGRATION_MIGRATE: "Move library",
  LIBRARY_MIGRATION_SUCCESS: "Excalidraw library moved into the vault.",
  LIBRARY_MIGRATION_FAILED:
    "The library could not be moved. Your original data.json library was kept unchanged.",
  LIBRARY_FILE_READ_ERROR: "Could not read Excalidraw library file: {PATH}",
  LIBRARY_STORAGE_NAME: "Library storage",
  LIBRARY_STORAGE_DESC:
    "Vault files provide more stable saving because the stencil library is kept out of data.json.",
  LIBRARY_STORAGE_VAULT: "Vault folder (recommended)",
  LIBRARY_STORAGE_DATA_JSON: "Plugin data.json (legacy)",
  LIBRARY_FOLDER_NAME: "Library folder",
  LIBRARY_FOLDER_DESC:
    'Folder for local-library.excalidrawlib and downloaded library files. Library files use the .excalidrawlib extension. To see them in Obsidian\'s file explorer, enable "Show all file types" in Obsidian settings.',
  LIBRARY_FILE_NAME: "Local library file name",
  LIBRARY_FILE_DESC:
    "Name of the editable local library file. The .excalidrawlib extension is added automatically.",
  LIBRARY_MIGRATE_NOW: "Move library now",
  LIBRARY_MIGRATE_NOW_DESC:
    "Move the existing data.json library into the configured vault file.",
  LIBRARY_PATH_MISSING: "This path does not currently exist in the vault.",
  CREATE_FOLDER: "Create folder",
  CREATE_FOLDER_CONFIRM: "Do you want to create the folder <b>{PATH}</b>?",
  CREATE_FOLDER_NEVER_MIND: "Never mind",
  CREATE_FOLDER_YES: "Yes",
  CREATE_FOLDER_SUCCESS: "Created folder: {PATH}",
  CREATE_FOLDER_FAILED: "Could not create folder: {PATH}",
  CREATE_FOLDER_PATH_IS_FILE:
    "The folder cannot be created because a file already exists at: {PATH}",
  OPEN_SIDEPANEL: "Open Excalidraw Sidepanel",
  OPEN_EXISTING_NEW_PANE: "Open existing drawing - IN A NEW PANE",
  OPEN_EXISTING_ACTIVE_PANE:
    "Open existing drawing - IN THE CURRENT ACTIVE PANE",
  TRANSCLUDE: "Embed a drawing",
  TRANSCLUDE_MOST_RECENT: "Embed the most recently edited drawing",
  TOGGLE_LEFTHANDED_MODE: "Toggle left-handed mode",
  TOGGLE_SPLASHSCREEN: "Show splash screen in new drawings",
  FLIP_IMAGE:
    "Open the back-of-the-note for the selected image in a popout window (flip the card)",
  NEW_IN_NEW_PANE: "Create new drawing - IN AN ADJACENT WINDOW",
  NEW_IN_NEW_TAB: "Create new drawing - IN A NEW TAB",
  NEW_IN_ACTIVE_PANE: "Create new drawing - IN THE CURRENT ACTIVE WINDOW",
  NEW_IN_POPOUT_WINDOW: "Create new drawing - IN A POPOUT WINDOW",
  NEW_IN_NEW_PANE_EMBED:
    "Create new drawing - IN AN ADJACENT WINDOW - and embed into active document",
  NEW_IN_NEW_TAB_EMBED:
    "Create new drawing - IN A NEW TAB - and embed into active document",
  NEW_IN_ACTIVE_PANE_EMBED:
    "Create new drawing - IN THE CURRENT ACTIVE WINDOW - and embed into active document",
  NEW_IN_POPOUT_WINDOW_EMBED:
    "Create new drawing - IN A POPOUT WINDOW - and embed into active document",
  TOGGLE_LOCK: "Toggle Text Element between edit RAW and PREVIEW",
  DELETE_FILE: "Delete selected image or Markdown file from Obsidian Vault",
  DELETE_IMAGE_NOTICE: "Please select an image or embedded markdown document",
  MARKER_FRAME_SHOW: "Marker Frames Visible",
  MARKER_FRAME_TITLE_SHOW: "Marker Frame Titles Visible",
  COPY_ELEMENT_LINK: "Copy [[link]] for selected element(s)",
  FRAME_WITH_NAME: "Copy frame link by name",
  COPY_DRAWING_LINK: "Copy ![[embed link]] for this drawing",
  INSERT_LINK_TO_ELEMENT: `Copy [[link]] for selected element to clipboard. ${labelCTRL()}+CLICK to copy 'group=' link. ${labelSHIFT()}+CLICK to copy an 'area=' link.`,
  INSERT_LINK_TO_ELEMENT_GROUP:
    "Copy 'group=' ![[link]] for selected element to clipboard.",
  INSERT_LINK_TO_ELEMENT_AREA:
    "Copy 'area=' ![[link]] for selected element to clipboard.",
  INSERT_LINK_TO_ELEMENT_FRAME:
    "Copy 'frame=' ![[link]] for selected element to clipboard.",
  INSERT_LINK_TO_ELEMENT_FRAME_CLIPPED:
    "Copy 'clippedframe=' ![[link]] for selected element to clipboard.",
  INSERT_LINK_TO_ELEMENT_NORMAL:
    "Copy [[link]] for selected element to clipboard.",
  INSERT_LINK_TO_ELEMENT_ERROR: "Select a single element in the scene",
  INSERT_LINK_TO_ELEMENT_READY: "Link is READY and available on the clipboard",
  INSERT_LINK: "Insert link to file",
  INSERT_COMMAND: "Insert Obsidian Command as a link",
  INSERT_IMAGE: "Insert image or Excalidraw drawing from your vault",
  SVG_IMPORT_ERROR: "Could not convert SVG",
  SVG_IMPORT_WARNING: "SVG imported with limitations:",
  SVG_IMPORT_COMPOSITING: "Overlapping object/group opacity is approximated.",
  SVG_IMPORT_STROKE: "Some stroke caps, joins, scaling or dash patterns are approximated.",
  SVG_IMPORT_UNSUPPORTED: "Unsupported features (such as images, gradients or clipping) were omitted.",
  SVG_IMPORT_CSS: "Advanced CSS or external stylesheets are not supported.",
  SVG_IMPORT_PAINT: "Unsupported SVG colors were approximated using the SVG's current color or black.",
  SVG_IMPORT_TEXT: "Text was imported using available fonts. Complex formatting and positioning may differ.",
  SVG_IMPORT_VIEWPORT: "Viewport clipping is not reproduced.",
  IMPORT_SVG:
    "Import an SVG file as editable elements (limited SVG support)",
  IMPORT_SVG_CONTEXTMENU: "Convert SVG to editable elements - with limitations",
  IMPORT_SVG_AS_ELEMENTS: "Import SVG as Excalidraw",
  SVG_CONVERT_ELEMENTS: "Convert to elements",
  SVG_KEEP_IMAGE: "Keep SVG image",
  MERMAID_SVG_CONVERSION_PROMPT: "This diagram is an SVG image. Convert it to editable shapes and text? Fonts, formatting and some effects may differ.",
  SVG_CONVERSION_CROP: "Reset the image crop before converting it to elements.",
  INSERT_MD: "Insert markdown file from vault",
  INSERT_MARKDOWN_IMAGE: "Insert editable Markdown image",
  EDIT_MARKDOWN_IMAGE: "Edit Markdown image",
  MARKDOWN_IMAGE_SELECT_ERROR: "Select a Markdown image and try again",
  MARKDOWN_IMAGE_TITLE: "Markdown image",
  MARKDOWN_IMAGE_INSERT_ERROR: "Could not insert Markdown image",
  MARKDOWN_IMAGE_APPEARANCE: "Appearance",
  MARKDOWN_IMAGE_WIDTH: "Width",
  MARKDOWN_IMAGE_WIDTH_DESC: "Markdown flow width in canvas units",
  MARKDOWN_IMAGE_BOTTOM_PADDING: "Bottom padding",
  MARKDOWN_IMAGE_BOTTOM_PADDING_DESC:
    "Extra space below the rendered Markdown, in pixels",
  MARKDOWN_IMAGE_FONT: "Font",
  MARKDOWN_IMAGE_FONT_COLOR: "Font color",
  MARKDOWN_IMAGE_BORDER: "Border",
  MARKDOWN_IMAGE_BORDER_COLOR: "Border color",
  MARKDOWN_IMAGE_CSS: "CSS",
  MARKDOWN_IMAGE_CSS_DESC:
    "CSS for this Markdown image only. Copy the SVG below and ask your preferred LLM for the CSS you need.",
  MARKDOWN_IMAGE_CSS_IMPORTANT_HINT:
    "If a rule has no effect, add !important to the declaration.",
  MARKDOWN_IMAGE_CSS_EDITOR_ARIA: "CSS editor for this Markdown image",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_EDITOR_ARIA:
    "CSS editor for transcluded Markdown",
  MARKDOWN_IMAGE_INSERT_CSS_BOILERPLATE:
    "Insert a commented CSS boilerplate",
  MARKDOWN_IMAGE_COPY_SVG: "Copy the current Markdown image SVG",
  MARKDOWN_IMAGE_SVG_COPIED: "Markdown image SVG copied",
  MARKDOWN_IMAGE_SVG_COPY_ERROR: "Could not copy the Markdown image SVG",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE:
    "Use a different style for transclusions",
  MARKDOWN_IMAGE_TRANSCLUSION_DIFFERENT_STYLE_DESC:
    "Show separate appearance settings for transcluded Markdown.",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE: "Transclusion appearance",
  MARKDOWN_IMAGE_TRANSCLUSION_APPEARANCE_DESC:
    "When enabled, these settings apply to ![[transcluded text]] within this Markdown image.",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS: "Transclusion CSS",
  MARKDOWN_IMAGE_TRANSCLUSION_CSS_DESC:
    "CSS rules applied only to transcluded Markdown.",
  MARKDOWN_IMAGE_SET_DEFAULT: "Set as default",
  MARKDOWN_IMAGE_SAVE_DEFAULT_ARIA:
    "Save current appearance settings as the default",
  MARKDOWN_IMAGE_DEFAULT_SAVED: "Markdown image defaults saved",
  MARKDOWN_IMAGE_RENDER_NOW: "Render now",
  MARKDOWN_IMAGE_UPDATING: "Updating image…",
  MARKDOWN_IMAGE_EXTERNAL_SOURCE: "External Markdown source",
  MARKDOWN_IMAGE_OPEN_EXTERNAL_SOURCE_NEW_TAB:
    "Open external Markdown source in a new tab",
  MARKDOWN_IMAGE_MAKE_LOCAL: "Make local copy",
  MARKDOWN_IMAGE_EXTERNAL_TARGET: "External note, heading, or block",
  MARKDOWN_IMAGE_EXTERNAL_DESC:
    "Enter an Obsidian link to use an external source",
  MARKDOWN_IMAGE_USE_SOURCE: "Use source",
  MARKDOWN_IMAGE_EXTRACT_LOCAL: "Extract local Markdown to a note",
  MARKDOWN_IMAGE_EXTRACT: "Extract to note",
  MARKDOWN_IMAGE_DUPLICATE_ERROR: "Could not duplicate the Markdown image",
  MARKDOWN_IMAGE_SELECT_SOURCE: "Select a Markdown note, heading, or block",
  MARKDOWN_IMAGE_CHANGE_SOURCE_ERROR:
    "Could not change the Markdown image source",
  MARKDOWN_IMAGE_LOCAL_COPY_ERROR: "Could not create a local Markdown copy",
  MARKDOWN_IMAGE_EXTRACT_TITLE: "Extract Markdown image to note",
  PROMPT_ERROR_INVALID_FILE_PATH: "Enter a valid file name and vault folder.",
  FILE_AND_FOLDER_SELECTOR_FOLDER: "Folder",
  FILE_AND_FOLDER_SELECTOR_FILENAME: "File name",
  FILE_AND_FOLDER_SELECTOR_EXPORT_TITLE: "Export to Vault",
  FILE_AND_FOLDER_SELECTOR_EXPORT: "Export",
  MARKDOWN_IMAGE_DEFAULT_NOTE: "Markdown image.md",
  MARKDOWN_IMAGE_CREATE_NOTE_ERROR: "Could not create Markdown note",
  MARKDOWN_IMAGE_UNKNOWN_ERROR: "Unknown error",
  MARKDOWN_IMAGE_SOURCE_UNAVAILABLE: "Markdown image source is unavailable.",
  MARKDOWN_IMAGE_RESERVED_MARKER:
    "The Markdown body contains a reserved Markdown-image marker line.",
  MARKDOWN_IMAGE_EMPTY_PLACEHOLDER:
    "Start typing in the Markdown image editor…",
  MARKDOWN_IMAGE_NO_SELECTION: "Select a Markdown image to edit it.",
  MARKDOWN_IMAGE_ATTACHED_TO: "Attached to {file}",
  MARKDOWN_IMAGE_FOCUS_OWNER: "Focus owning Excalidraw document: {file}",
  MARKDOWN_IMAGE_OWNER_UNAVAILABLE:
    "The owning Excalidraw document is no longer available.",
  MARKDOWN_IMAGE_RESIZE_EDITOR: "Resize Markdown editor",
  CONVERT_EMBEDDABLE_TO_MARKDOWN_IMAGE: "Convert to Markdown image",
  CONVERT_MARKDOWN_IMAGE_TO_EMBEDDABLE: "Convert to embeddable",
  MARKDOWN_IMAGE_CONVERSION_ERROR: "Could not convert the Markdown content.",
  MARKDOWN_IMAGE_H1_WARNING:
    "A local Markdown image can contain only one level 1 heading when converted to an embeddable. It must be the first content and its name must be unique in the drawing.",
  MARKDOWN_IMAGE_SECTION_NAME: "Name the back-of-note section",
  MARKDOWN_IMAGE_SECTION_NAME_PLACEHOLDER: "Enter a unique section name",
  MARKDOWN_IMAGE_DELETE_TEXT_PROMPT:
    "Delete the Markdown text stored for this image? The image will be removed from the scene either way.",
  MARKDOWN_IMAGE_KEEP_TEXT: "Keep Markdown text",
  MARKDOWN_IMAGE_DELETE_TEXT: "Delete Markdown text",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE:
    "Use this choice for future deletions",
  MARKDOWN_IMAGE_REMEMBER_DELETE_CHOICE_DESC:
    'Reset “Local Markdown image deletion” to “Ask every time” in the Excalidraw plugin settings.',
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_NAME: "Local Markdown image deletion",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DESC:
    "Choose whether deleting a local Markdown image also deletes its back-of-note Markdown text.",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_ASK: "Ask every time",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_KEEP: "Keep text without asking",
  MARKDOWN_IMAGE_DELETE_BEHAVIOR_DELETE: "Delete text without asking",
  INSERT_PDF: "Insert PDF file from vault",
  INSERT_LAST_ACTIVE_PDF_PAGE_AS_IMAGE: "Insert last active PDF page as image",
  UNIVERSAL_ADD_FILE: "Insert ANY file",
  // Compatibility keys consumed by upstream Excalidraw via ExcalidrawPlugin.getLabel().
  // Keep this group in sync across maintained locales.
  ABOUT_LIBRARIES: "How to load libraries",
  // Lucide icon picker
  INSERT_LUCIDE_ICON: "Insert Lucide icon",
  LUCIDE_SEARCH: "Search icons",
  LUCIDE_SIZE: "Icon size",
  LUCIDE_SMALL: "Small (48)",
  LUCIDE_MEDIUM: "Medium (96)",
  LUCIDE_LARGE: "Large (192)",
  LUCIDE_PREVIOUS: "Previous",
  LUCIDE_NEXT: "Next",
  LUCIDE_EMPTY: "No matching icons.",
  LUCIDE_NO_DRAWING: "Select an editable Excalidraw drawing to insert an icon.",
  LUCIDE_APPROXIMATION: "The icon uses an approximate native stroke or opacity representation.",
  LUCIDE_INSERT_FAILED: "Could not complete icon insertion. Inspect the drawing and save any unsaved changes before retrying.",
  INSERT_CARD: "Add back-of-note card",
  COMP_IMG: "Image & Files",
  COMP_IMG_FROM_SYSTEM: "Import from system",
  COMP_IMG_ANY_FILE: "ANY file from Vault",
  COMP_IMG_LaTeX: "LaTeX formula",
  COMP_FRAME: "Frame Actions",
  COMP_FRAME_HINT:
    "Toggle Marker Frame. Guide-only frames to define slides/print areas/image references. " +
    "Hidden in image exports; doesn't contain elements. Hide/show frames via canvas context menu.",
  CONVERT_CARD_TO_FILE: "Move back-of-note card to File",
  ERROR_TRY_AGAIN: "Please try again.",
  PASTE_CODEBLOCK: "Paste code block",
  PASTE_CODEBLOCK_AS: "Paste code block as",
  PASTE_CODEBLOCK_AS_DESC: "Choose how to insert code from the clipboard or the Paste code block menu action.",
  PASTE_CODEBLOCK_ASK: "Always ask",
  PASTE_CODEBLOCK_EMBEDDABLE: "Interactive embeddable",
  PASTE_CODEBLOCK_CHOOSE: "Insert this code block as an interactive embeddable or a Markdown image?",
  PASTE_CODEBLOCK_REMEMBER: "Remember my choice",
  PASTE_CODEBLOCK_REMEMBER_DESC: "You can change this later in Excalidraw settings under Embed files into Excalidraw.",
  PASTE_CODEBLOCK_LANGUAGE: "Code block language",
  PASTE_CODEBLOCK_LANGUAGE_PLACEHOLDER: "javascript, html, python, etc.",
  PASTE_CODEBLOCK_TITLE: "Code Block Title",
  PASTE_CODEBLOCK_TITLE_PLACEHOLDER: "Enter title or leave empty for automatic title",
  PASTE_CODEBLOCK_DEFAULT_TITLE: "Code Block",
  INVERT_IMAGES_IN_DARK_MODE: "Invert image(s) in dark mode",
  INSERT_LATEX: `Insert LaTeX formula (e.g. \\binom{n}{k} = \\frac{n!}{k!(n-k)!}).`,
  ENTER_LATEX: "Enter a valid LaTeX expression",
  EDIT_LATEX: "Edit LaTeX formula",
  READ_RELEASE_NOTES: "Read latest release notes",
  ABOUT_EXCALIDRAW: "About Excalidraw",
  RUN_OCR:
    "OCR full drawing: Grab text from freedraw + images to clipboard and doc.props",
  TASKBONE_NOT_ENABLED:
    "Taskbone OCR is not enabled. Please go to plugins settings to enable it.",
  OCR_ABORT_NO_ELEMENTS:
    "Aborting OCR because there are no image or freedraw elements on the canvas.",
  OCR_ALREADY_PROCESSED:
    "The drawing has already been processed, you will find the result in the frontmatter in Markdown view mode. If you ran the command from the Obsidian panel in Excalidraw then you can ctrl(cmd)+click the command to force the rescanning.",
  RERUN_OCR:
    "OCR full drawing re-run: Grab text from freedraw + images to clipboard and doc.props",
  RUN_OCR_ELEMENTS:
    "OCR selected elements: Grab text from freedraw + images to clipboard",
  UI_MODE: "Toggle UI-mode",
  SEARCH: "Search for text in drawing",
  CROP_PAGE: "Crop and mask selected page",
  CROP_IMAGE: "Crop and mask image",
  ANNOTATE_IMAGE: "Annotate image in Excalidraw",
  ANNOTATE_IMAGE_ERROR:
    "File not found. New Excalidraw drawing is taking too long to create. Please try again.",
  INSERT_ACTIVE_PDF_PAGE_AS_IMAGE: "Insert active PDF page as image",
  RESET_IMG_TO_100: "Set selected image element size to 100% of original",
  RESET_IMG_ASPECT_RATIO: "Reset selected image element aspect ratio",
  TEMPORARY_DISABLE_AUTOSAVE:
    "Disable autosave until next time Obsidian starts (only set this if you know what you are doing)",
  TEMPORARY_ENABLE_AUTOSAVE: "Enable autosave",
  TEMPORARY_TOGGLE_VIEW_MODE_FOR_ALL_DRAWINGS:
    "Toggle view mode for all Excalidraw drawings until Obsidian restarts",
  FONTS_LOADED: "Excalidraw: CJK Fonts loaded",
  FONTS_LOAD_ERROR:
    "Excalidraw: Could not find CJK Fonts in the assets folder\n",
  TOGGLE_ENABLE_CONTEXT_MENU:
    "Toggle enable context menu (helpful on Mobile devices)",

  //Prompt.ts
  SELECT_LINK_TO_OPEN: "Select a link to open",

  //ExcalidrawView.ts
  ERROR_CANT_READ_FILEPATH:
    "Error, can't read file path. Importing file instead",
  NO_SEARCH_RESULT: "Didn't find a matching element in the drawing",
  FORCE_SAVE_ABORTED: "Force Save aborted because saving is in progress",
  DRAWING_RELOAD_FAILED:
    "Excalidraw rejected invalid incoming Drawing data. The drawing currently open on the canvas was preserved. Save or export it before closing this view, and review the synchronized file or its version history.",
  LINKLIST_SECOND_ORDER_LINK: "Second Order Link",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT_TITLE:
    "Customize the Embedded File link",
  MARKDOWN_EMBED_CUSTOMIZE_LINK_PROMPT:
    "Do not add [[square brackets]] around the filename!<br>" +
    "For markdown-page images follow this format when editing your link: <mark>filename#^blockref|WIDTHxMAXHEIGHT</mark><br>" +
    "You can anchor Excalidraw images to 100% of their size by adding <code>|100%</code> to the end of the link.<br>" +
    "You can change the PDF page by changing <code>#page=1</code> to <code>#page=2</code> etc.<br>" +
    "PDF rect crop values are: <code>left, bottom, right, top</code>. Eg.: <code>#rect=0,0,500,500</code><br>",
  FRAME_CLIPPING_ENABLED: "Frame Rendering: Enabled",
  FRAME_CLIPPING_DISABLED: "Frame Rendering: Disabled",
  FRAME_CLIP_NOTICE_ENABLED: "Frame clipping: enabled",
  FRAME_CLIP_NOTICE_DISABLED: "Frame clipping: disabled",
  ARROW_BINDING_INVERSE_MODE:
    "Inverted Mode: Default arrow binding is now disabled. Use CTRL/CMD to temporarily enable binding when needed.",
  ARROW_BINDING_NORMAL_MODE:
    "Normal Mode: Arrow binding is now enabled. Use CTRL/CMD to temporarily disable binding when needed.",
  WARNING_SERIOUS_ERROR:
    "WARNING: Excalidraw ran into an unknown problem!\n\n" +
    "There is a risk that your most recent changes cannot be saved.\n\n" +
    "To be on the safe side...\n" +
    "1) Please select your drawing using CTRL/CMD+A and make a copy with CTRL/CMD+C.\n" +
    "2) Then create an empty drawing in a new pane by CTRL/CMD+clicking the Excalidraw ribbon button,\n" +
    "3) and paste your work to the new document with CTRL/CMD+V.",
  ARIA_LABEL_TRAY_MODE:
    "You can choose from 3 different desktop and tablet UI modes: Full, Compact, and Tray. On Phones only the Phone mode is available.",
  TRAY_TRAY_MODE: "Toggle UI-mode",
  TRAY_SCRIPT_LIBRARY: "Script Library",
  TRAY_SCRIPT_LIBRARY_ARIA: "Explore the Excalidraw Script Library",
  TRAY_EXPORT: "Export Image...",
  TRAY_EXPORT_ARIA: "Export image as PNG, SVG, or Excalidraw file",
  TRAY_SAVE: "Save",
  TRAY_SWITCH_TO_MD: "Open as Markdown",
  TRAY_SWITCH_TO_MD_ARIA: "Switch to markdown view",
  MASK_FILE_NOTICE:
    "This is a mask file. It is used to crop images and mask out parts of the image. Press and hold notice to open the help video.",
  INSTALL_SCRIPT_BUTTON: "Install or update Excalidraw Scripts",
  OPEN_AS_MD: "Open as Markdown",
  EXPORT_IMAGE: `Export Image`,
  SHOW_TAB_TITLEBAR_BUTTONS: "Show tab titlebar buttons",
  OPEN_LINK: "Open selected text as link\n(SHIFT+CLICK to open in a new pane)",
  EXCALIDRAW_SIDEPANEL: "Excalidraw Sidepanel",
  SIDEPANEL_POPOUT_NAME: "Open Excalidraw sidepanel in a popout window",
  SIDEPANEL_POPOUT_DESC: "On desktop, enabling this opens the Excalidraw sidepanel in a separate window the next time you show it. Disabling it docks the panel without expanding the sidebar. Later manual moves are preserved.",
  LINK_BUTTON_CLICK_NO_TEXT:
    "Select an element that contains an internal or external link.\n",
  LINEAR_ELEMENT_LINK_CLICK_ERROR:
    `Arrow- and Line-Element links cannot be navigated by ${labelCTRL()} + CLICKing on the element because that also activates the line editor.\n` +
    `Use the right-click context menu to open the link, or click the link indicator in the top right corner of the element.\n`,
  FILENAME_INVALID_CHARS:
    'File name cannot contain any of the following characters: * " \\ < > : | ? #',
  FORCE_SAVE: "Save (will also update transclusions)",
  RAW: "Change to PREVIEW mode (only affects text-elements with links or transclusions)",
  PARSED:
    "Change to RAW mode (only affects text-elements with links or transclusions)",
  NOFILE: "Excalidraw (no file)",
  COMPATIBILITY_MODE:
    "*.excalidraw file opened in compatibility mode. Convert to new format for full plugin functionality.",
  CONVERT_FILE: "Convert to new format",
  DRAWING_LOAD_ERROR_TITLE: "Cannot load drawing: {filename}",
  DRAWING_LOAD_ERROR_MESSAGE: "This file could not be loaded as an Excalidraw drawing.",
  DRAWING_LOAD_ERROR_NO_BACKUP: "No local backup is available on this device.",
  DRAWING_LOAD_ERROR_CACHE_WAIT: "The local backup cache is still loading. Select OK to check again, or Cancel to continue.",
  DRAWING_LOAD_ERROR_BACKUP_AVAILABLE: "A local backup is available. Would you like to load it?",
  DRAWING_LOAD_ERROR_MORE_INFO: "More information",
  DRAWING_LOAD_ERROR_DISMISS: "Dismiss",
  DRAWING_LOAD_ERROR_REPORTED_ERROR: "Reported error",
  DRAWING_LOAD_ERROR_DETAILS: "A note with the excalidraw-plugin frontmatter property is treated as an Excalidraw drawing. If its drawing-data section is missing or malformed, the drawing cannot be loaded. An ordinary Markdown note may have this property by mistake.\n\nA sync conflict or interrupted reconciliation between devices is one possible cause of malformed drawing JSON. The error alone does not establish the cause.\n\nA local backup may contain a readable earlier version of the drawing. Backups are stored separately on each device, so the device where you last edited may have a newer copy. Loading a backup replaces the drawing file. This information view does not change the file.",
  BACKUP_AVAILABLE:
    "We encountered an error while loading your drawing. This might have occurred if Obsidian unexpectedly closed during a save operation. For example, if you accidentally closed Obsidian on your mobile device while saving.<br><br><b>GOOD NEWS:</b> Fortunately, a local backup is available. However, please note that if you last modified this drawing on a different device (e.g., tablet) and you are now on your desktop, that other device likely has a more recent backup.<br><br>I recommend trying to open the drawing on your other device first and restore the backup from its local storage.<br><br>Would you like to load the backup?",
  BACKUP_SAVE_AS_FILE:
    "This drawing is empty. A non-empty backup is available. Would you like to restore it as a new file and open it in a new tab?",
  BACKUP_SAVE: "Restore",
  BACKUP_DELETE: "Delete Backup",
  BACKUP_CANCEL: "Cancel",
  CACHE_NOT_READY:
    "I apologize for the inconvenience, but an error occurred while loading your file.<br><br><mark>Having a little patience can save you a lot of time...</mark><br><br>The plugin has a backup cache, but it appears that you have just started Obsidian. Initializing the Backup Cache may take some time, usually up to a minute or more depending on your device's performance. You will receive a notification in the top right corner when the cache initialization is complete.<br><br>Please press OK to attempt loading the file again and check if the cache has finished initializing. If you see a completely empty file behind this message, I recommend waiting until the backup cache is ready before proceeding. Alternatively, you can choose Cancel to manually correct your file.<br>",
  OBSIDIAN_TOOLS_PANEL: "Obsidian Tools Panel",
  ERROR_SAVING_IMAGE:
    "Unknown error occurred while fetching the image. It could be that for some reason the image is not available or rejected the fetch request from Obsidian",
  WARNING_PASTING_ELEMENT_AS_TEXT:
    "PASTING EXCALIDRAW ELEMENTS AS A TEXT ELEMENT IS NOT ALLOWED",
  USE_INSERT_FILE_MODAL: "Use 'Insert Any File' to embed a markdown note",
  RECURSIVE_INSERT_ERROR:
    "You may not recursively insert part of an image into the same image as it would create an infinite loop",
  CONVERT_TO_MARKDOWN: "Convert to file...",
  SELECT_TEXTELEMENT_ONLY: "Select text element only (not container)",
  REMOVE_LINK: "Remove text element link",
  WELCOME_RANK_NEXT: "more drawings until the next rank!",
  WELCOME_RANK_LEGENDARY: "You're at the top. Keep on being legendary!",
  WELCOME_COMMAND_PALETTE: 'Type "Excalidraw" in the Command Palette',
  WELCOME_OBSIDIAN_MENU: "Explore the Obsidian Menu in the top right",
  WELCOME_SCRIPT_LIBRARY: "Visit the Script Library",
  WELCOME_HELP_MENU: "Find help in the hamburger-menu",
  WELCOME_YOUTUBE_ARIA: "Visual PKM YouTube Channel",
  WELCOME_YOUTUBE_LINK: "Check out the Visual PKM YouTube channel.",
  WELCOME_SYM_ARIA: "Learn Excalidraw, Master PKM, Join the Community",
  WELCOME_SYM_LINK: "Learn Excalidraw, Master PKM, Join the Community",
  WELCOME_TWITTER_ARIA: "Follow me on Twitter",
  WELCOME_TWITTER_LINK: "Follow me on Twitter",
  WELCOME_DONATE_ARIA: "Donate to support Excalidraw-Obsidian",
  WELCOME_DONATE_LINK: 'Say "Thank You" & support the plugin.',
  SAVE_IS_TAKING_LONG:
    "Saving your previous file is taking a long time. Please wait...",
  SAVE_IS_TAKING_VERY_LONG:
    "For better performance, consider splitting large drawings into several smaller files.",

  //ContentSearcher.ts
  SEARCH_COPIED_TO_CLIPBOARD: "Markdown ready on clipboard",
  SEARCH_COPY_TO_CLIPBOARD_ARIA:
    "Copy the entire dialog to the clipboard as Markdown. Ideal for use with tools like ChatGPT to search and understand.",
  SEARCH_SHOWHIDE_ARIA: "Show/Hide search bar",
  SEARCH_NEXT: "Next",
  SEARCH_PREVIOUS: "Previous",
  SETTINGS_TOOLBAR_COPY: "Copy settings",
  SETTINGS_TOOLBAR_NOTEBOOKLM: "NotebookLM",
  SETTINGS_TOOLBAR_BUGS: "Bugs",
  SETTINGS_TOOLBAR_WIKI: "Wiki",
  SETTINGS_TOOLBAR_YOUTUBE: "YouTube",
  SETTINGS_TOOLBAR_LEARN: "Learn",
  SETTINGS_TOOLBAR_FOLLOW: "Twitter",
  SETTINGS_TOOLBAR_READ: "Read Book",
  SETTINGS_TOOLBAR_KOFI: "Ko-fi",
  USE_DECLARATIVE_SETTINGS_NAME: "Use searchable settings",
  USE_DECLARATIVE_SETTINGS_DESC:
    "Use Obsidian's searchable, multi-page settings interface. Turn this off to use Excalidraw's legacy single-page settings. Requires restarting Obsidian.",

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
  DYNAMICSTYLE_OPTION_NONE: "Dynamic Styling OFF",
  DYNAMICSTYLE_OPTION_COLORFUL: "Match color",
  DYNAMICSTYLE_OPTION_GRAY: "Gray, match tone",
  DEFAULT_OPEN_MODE_OPTION_NORMAL: "Always in normal-mode",
  DEFAULT_OPEN_MODE_OPTION_ZEN: "Always in zen-mode",
  DEFAULT_OPEN_MODE_OPTION_VIEW: "Always in view-mode",
  DEFAULT_OPEN_MODE_OPTION_VIEW_MOBILE:
    "Usually normal, but view-mode on Phone",
  DEFAULT_PEN_MODE_OPTION_NEVER: "Never",
  DEFAULT_PEN_MODE_OPTION_MOBILE: "On Obsidian Mobile",
  DEFAULT_PEN_MODE_OPTION_ALWAYS: "Always",
  EMBED_PREVIEW_IMAGETYPE_OPTION_PNG: "PNG Image",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVG: "Native SVG",
  EMBED_PREVIEW_IMAGETYPE_OPTION_SVGIMG: "SVG Image",
  DEFAULT_COLOR_MD_DESC: "CSS Color-name|RGB-HEX",
  MD_CSS_PLACEHOLDER: "Filename of CSS file in Vault",
  CJK_ASSETS_FOLDER_PLACEHOLDER: "e.g.: Excalidraw/FontAssets",
  DISABLE_CONTEXT_MENU_NAME: "Disable Excalidraw context menu",
  DISABLE_CONTEXT_MENU_DESC:
    "Disables the Excalidraw context menu. This can be useful on Mobile devices where the context menu pops up in unwanted moments.",
  NOTEBOOKLM_LINK_ARIA:
    "Ask NotebookLM for help about the plugin. This model is pre-loaded with all my video transcripts, release notes and other helpful content. Chat with NotebookLM to explore my 250+ videos and the Excalidraw documentation.",
  EXCALIDRAW_MASTERY: "Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_ARIA: "Open Excalidraw Mastery",
  EXCALIDRAW_MASTERY_PROMO_HTML: `<p><b>Feeling lost in the toggles and menus?</b></p><p>Excalidraw is a Visual PKM powerhouse built for heavy-duty workflows like <b>Visual-First Daily Notes</b>, deep <b>PDF research</b>, <b>automation</b>, <b>AI integration</b>, and <b>Visual Zettelkasten</b>. But all this power comes with complexity.</p><p>Skip the trial and error. <a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EM}" target="_blank">👉 Join Excalidraw Mastery</a> to learn these exact setups step-by-step. Overcome tool friction and master your knowledge alongside a supportive community of visual thinkers!</p>`,
  EXCALIDRAW_MASTERY_PROMO_SHOW: "Show",
  EXCALIDRAW_MASTERY_PROMO_HIDE: "Hide",
  LINKS_BUGS_ARIA:
    "Report bugs and raise feature requsts on the plugin's GitHub page",
  LINKS_BUGS: "Report Bugs",
  LINKS_YT_ARIA:
    "Check out my YouTube channel to learn about Visual Thinking and Excalidraw",
  LINKS_YT: "Learn on YouTube",
  LINKS_JOIN_SYM_ARIA:
    "Learn Excalidraw, Master Visual Thinking, Join the Community",
  LINKS_JOIN_SYM: "Learn Excalidraw",
  LINKS_TWITTER: "Follow me",
  LINKS_BOOK_ARIA: "Read Sketch Your Mind, my book on Visual Thinking",
  LINKS_BOOK: "Read the Book",
  LINKS_WIKI: "Plugin Wiki",
  LINKS_WIKI_ARIA: "Explore the Excalidraw Plugin Wiki",

  RELEASE_NOTES_NAME: "Display Release Notes after update",
  RELEASE_NOTES_DESC:
    "<b><u>Toggle ON:</u></b> Display release notes each time you update Excalidraw to a newer version.<br>" +
    `<b><u>Toggle OFF:</u></b> Silent mode. You can still read release notes on <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES}">GitHub</a>.`,
  WARN_ON_MANIFEST_MISMATCH_NAME: "Warn about incomplete plugin updates",
  WARN_ON_MANIFEST_MISMATCH_DESC:
    "Checks that the installed Excalidraw executable matches the version shown in Obsidian's plugin list. If they don't match (often after partial sync), you'll see a warning and can update. Disable to stop checking.",
  NEWVERSION_NOTIFICATION_NAME: "Plugin update notification",
  NEWVERSION_NOTIFICATION_DESC:
    "<b><u>Toggle ON:</u></b> Show a notification when a new version of the plugin is available.<br>" +
    "<b><u>Toggle OFF:</u></b> Silent mode. You need to check for plugin updates in Community Plugins.",

  BASIC_HEAD: "Basic",
  BASIC_UPDATES_STARTUP_HEAD: "Updates and startup",
  BASIC_UPDATES_STARTUP_DESC:
    "Release notes, update checks and notifications, and the startup splash screen.",
  BASIC_FILES_FOLDERS_HEAD: "Files and folders",
  BASIC_FILES_FOLDERS_DESC:
    "Default folders and paths for drawings, crops, annotations, templates, and Excalidraw Automate scripts.",
  BASIC_STENCIL_LIBRARY_HEAD: "Stencil Library",
  BASIC_STENCIL_LIBRARY_DESC:
    "Choose where stencil library data is stored and configure its vault folder and local library file.",
  BASIC_DESC: `In the "Basic" settings, you can configure options such as displaying release notes after updates, receiving plugin update notifications, setting the default location for new drawings, specifying the Excalidraw folder for embedding drawings into active documents, defining an Excalidraw template file, and designating an Excalidraw Automate script folder for managing automation scripts.`,
  FOLDER_NAME: "Excalidraw folder (CAsE sEnsITive!)",
  FOLDER_DESC:
    "Default location for new drawings. If empty, drawings will be created in the Vault root.",
  CROP_SUFFIX_NAME: "Crop file suffix",
  CROP_SUFFIX_DESC:
    "The last part of the filename for new drawings created when cropping an image. " +
    "Leave empty if you don't need a suffix.",
  CROP_PREFIX_NAME: "Crop file prefix",
  CROP_PREFIX_DESC:
    "The first part of the filename for new drawings created when cropping an image. " +
    "Leave empty if you don't need a prefix.",
  ANNOTATE_SUFFIX_NAME: "Annotation file suffix",
  ANNOTATE_SUFFIX_DESC:
    "The last part of the filename for new drawings created when annotating an image. " +
    "Leave empty if you don't need a suffix.",
  ANNOTATE_PREFIX_NAME: "Annotation file prefix",
  ANNOTATE_PREFIX_DESC:
    "The first part of the filename for new drawings created when annotating an image. " +
    "Leave empty if you don't need a prefix.",
  ANNOTATE_PRESERVE_SIZE_NAME: "Preserve image size when annotating",
  ANNOTATE_PRESERVE_SIZE_DESC:
    "When annotating an image in markdown the replacement image link will include the width of the original image.",
  CROP_FOLDER_NAME: "Crop file folder (CaSE senSItive!)",
  CROP_FOLDER_DESC:
    "Default location for new drawings created when cropping an image. If empty, drawings will be created following the Vault attachments settings.",
  ANNOTATE_FOLDER_NAME: "Image annotation file folder (CaSe SeNSitIVe!)",
  ANNOTATE_FOLDER_DESC:
    "Default location for new drawings created when annotating an image. If empty, drawings will be created following the Vault attachments settings.",
  FOLDER_EMBED_NAME:
    "Use Excalidraw folder when embedding a drawing into the active document",
  FOLDER_EMBED_DESC:
    "Define which folder to place the newly inserted drawing into " +
    "when using the command palette action: 'Create a new drawing and embed into active document'.<br>" +
    "<b><u>Toggle ON:</u></b> Use Excalidraw folder<br><b><u>Toggle OFF:</u></b> Use the attachments folder defined in Obsidian settings.",
  TEMPLATE_NAME: "Excalidraw template file or folder (caSe SenSiTive!)",
  TEMPLATE_DESC:
    "Full filepath or folderpath to the Excalidraw template.<br>" +
    "<b>Template File:</b>E.g.: If your template is in the default Excalidraw folder and its name is " +
    "Template.md, the setting would be: Excalidraw/Template.md (or just Excalidraw/Template - you may omit the .md file extension). " +
    "If you are using Excalidraw in compatibility mode, then your template must be a legacy Excalidraw file as well " +
    "such as Excalidraw/Template.excalidraw. <br><b>Template Folder:</b> You can also set a folder as your template. " +
    "In this case you will be prompted which template to use when creating a new drawing.<br>" +
    "<b>Pro Tip:</b> If you are using the Obsidian Templater plugin, you can add Templater code to your different Excalidraw " +
    "templates to automate configuration of your drawings.",
  SCRIPT_FOLDER_NAME: "Excalidraw Automate script folder (CASE SeNSitiVE!)",
  SCRIPT_FOLDER_DESC:
    "The files you place in this folder will be treated as Excalidraw Automate scripts. " +
    "You can access your scripts from Excalidraw via the Obsidian Command Palette. Assign " +
    "hotkeys to your favorite scripts just like to any other Obsidian command. " +
    "The folder may not be the root folder of your Vault. ",
  AI_HEAD: "AI Settings - Experimental",
  AI_DESC:
    `In the "AI" settings, you can configure options for using OpenAI's GPT API. ` +
    `While the OpenAI API is in beta, its use is strictly limited — as such we require you use your own API key. ` +
    `You can create an OpenAI account, add a small credit (5 USD minimum), and generate your own API key. ` +
    `Once API key is set, you can use the AI tools in Excalidraw. ` +
    `These settings are used by ExcalidrawAutomate, Mermaid chat, diagram-to-code, and related AI features. Configure one or more provider profiles, then assign your text, vision, and image models to those providers. Older OpenAI-specific AI settings are migrated here automatically on first run.`,
  AI_ENABLED_NAME: "Enable AI features",
  AI_ENABLED_DESC:
    "You need to reopen Excalidraw for the changes to take effect.",
  AI_VERBOSE_LOGGING_NAME: "Enable verbose AI logging",
  AI_VERBOSE_LOGGING_DESC:
    "Write detailed AI request and response diagnostics to the developer console. Leave this off unless you are troubleshooting.",
  AI_PROVIDER_NAME: "Define available providers",
  AI_PROVIDER_DESC:
    "Define the provider profiles available to the model lists below. Text, Vision, and Image each select their provider separately.",
  AI_PROVIDER_PROFILE_ROW_DESC: "Type: {{providerType}}<br>API: {{apiKey}}",
  AI_PROVIDER_OPTION_OPENAI: "OpenAI",
  AI_PROVIDER_OPTION_ANTHROPIC: "Anthropic / Claude",
  AI_PROVIDER_OPTION_GOOGLE: "Google / Gemini",
  AI_PROVIDER_OPTION_XAI: "xAI / Grok",
  AI_PROVIDER_OPTION_OPENAI_COMPATIBLE: "OpenAI-compatible / local",
  AI_PROVIDER_API_KEY_SET: "Configured",
  AI_PROVIDER_API_KEY_NOT_SET: "Not set",
  AI_PROVIDER_EDIT: "Edit provider",
  AI_PROVIDER_ADD: "Add provider",
  AI_PROVIDER_REMOVE: "Remove provider",
  AI_PROVIDER_RESTORE_DEFAULTS: "Restore provider defaults",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_NAME: "Text and multimodal model",
  AI_PROVIDER_DEFAULT_TEXT_MODEL_DESC:
    "Model used for text chat and image-aware requests such as Mermaid chat, diagram-to-code, and wireframe analysis.<br>Provider: {{provider}} ({{providerType}})<br>API key: {{apiKey}}<br>Model name: {{model}}<br>Endpoint: {{endpoint}}<br>Multimodal support: {{multimodalSupport}}",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_NAME: "Image model",
  AI_PROVIDER_DEFAULT_IMAGE_MODEL_DESC:
    "Model used for image generation, prompt-based transforms, and mask edits. Use the Edit, Add, and Remove buttons to modify the list.<br>Provider: {{provider}} ({{providerType}})<br>API key: {{apiKey}}<br>Model name: {{model}}<br>Supported resolutions: {{sizes}}<br>Prompt transforms: {{supportsPromptImageTransforms}}<br>Mask edits: {{supportsMaskImageEdits}}",
  AI_MODEL_CONFIG_DERIVED_ENDPOINT: "Derived from the selected provider",
  AI_MODEL_EDIT: "Edit model",
  AI_MODEL_ADD: "Add model",
  AI_MODEL_REMOVE: "Remove model",
  AI_MODEL_RESTORE_DEFAULTS: "Restore model defaults",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_NAME: "Supported resolutions",
  AI_IMAGE_MODEL_CAPABILITIES_SIZES_PLACEHOLDER:
    "1024x1024, 1536x1024, 1024x1536",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_NAME: "Prompt image transforms",
  AI_IMAGE_MODEL_CAPABILITIES_TRANSFORMS_DESC:
    "Enable this when the model accepts an input image plus a text prompt for non-masked edits.",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_NAME: "Mask image edits",
  AI_IMAGE_MODEL_CAPABILITIES_MASK_EDITS_DESC:
    "Enable this when the model supports replacing selected regions of an input image with a mask.",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_YES: "Yes",
  AI_IMAGE_MODEL_CAPABILITIES_EDITS_NO: "No",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_ADD_TITLE: "Add image model entry",
  AI_IMAGE_MODEL_CAPABILITY_MODAL_EDIT_TITLE: "Edit image model entry",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_NAME: "Model ID",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_DESC:
    "Use the exact model name exposed by your provider.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_PLACEHOLDER: "e.g.: gpt-image-2",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZES_DESC:
    "Add one supported resolution per row.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_LABEL: "Resolution",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_ADD_SIZE: "Add resolution",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_REMOVE_SIZE: "Remove",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_MODEL_REQUIRED: "Model ID is required.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_SIZE_REQUIRED:
    "Add at least one supported resolution.",
  AI_IMAGE_MODEL_CAPABILITIES_MODAL_DUPLICATE_MODEL:
    "A model entry with this ID already exists.",
  AI_PROVIDER_PROFILE_MODAL_ADD_TITLE: "Add provider profile",
  AI_PROVIDER_PROFILE_MODAL_EDIT_TITLE: "Edit provider profile",
  AI_PROVIDER_PROFILE_MODAL_NAME_NAME: "Profile name",
  AI_PROVIDER_PROFILE_MODAL_NAME_DESC:
    "This label appears in the model dropdowns.",
  AI_PROVIDER_PROFILE_MODAL_NAME_PLACEHOLDER: "e.g.: OpenAI",
  AI_PROVIDER_PROFILE_MODAL_TYPE_NAME: "Provider type",
  AI_PROVIDER_PROFILE_MODAL_TYPE_DESC:
    "Select the API family used by this provider profile.",
  // AI credentials and text-model reasoning
  AI_REASONING_NAME: "Reasoning effort",
  AI_REASONING_DESC: "Use the API default or a supported effort for this OpenAI model. Unknown models support Default only.",
  AI_REASONING_DEFAULT: "Default (API setting)",
  AI_REASONING_INVALID: "This reasoning effort is unsupported for the selected model. Choose Default or a supported level.",
  API_KEY_SOURCE_NAME: "API key storage",
  API_KEY_SOURCE_DESC: "Settings keys are obfuscated, not stored as plain text. Obfuscation is reversible, not encryption. Selecting SecretStorage removes the saved key from Excalidraw settings.",
  API_KEY_SOURCE_SETTINGS: "Obfuscated settings (synced with vault)",
  API_KEY_SOURCE_SECRET: "Obsidian SecretStorage (this device)",
  API_KEY_SECRET_NAME: "Secret",
  API_KEY_SECRET_DESC: "Choose a secret managed in Obsidian settings. Only its name is saved with the vault; configure the secret on each device. Requires Obsidian 1.11.4 or later.",
  API_KEY_SECRET_SELECT: "Select a secret",
  API_KEY_MISSING: "No API key is available. Enter a key in Excalidraw settings or select a secret configured on this device.",
  AI_REASONING_NONE: "None",
  AI_REASONING_MINIMAL: "Minimal",
  AI_REASONING_LOW: "Low",
  AI_REASONING_MEDIUM: "Medium",
  AI_REASONING_HIGH: "High",
  AI_REASONING_XHIGH: "Extra high",
  AI_REASONING_MAX: "Maximum",

  AI_PROVIDER_PROFILE_MODAL_API_KEY_NAME: "API key",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_DESC:
    "Settings keys are obfuscated, not stored as plain text. Obfuscation is reversible, not encryption. Selecting SecretStorage removes the saved key from Excalidraw settings.",
  AI_PROVIDER_PROFILE_MODAL_API_KEY_PLACEHOLDER: "Provider API key",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_NAME: "Base URL",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_DESC:
    "Base URL used to derive the provider endpoints.",
  AI_PROVIDER_PROFILE_MODAL_BASE_URL_PLACEHOLDER:
    "e.g.: http" + "s://api.openai" + ".com/v1",
  AI_PROVIDER_PROFILE_MODAL_OPENAI_COMPATIBLE_HINT:
    "For local OpenAI-compatible LLMs, enter a dummy API key if no real key is required so Excalidraw recognizes the profile as configured.",
  AI_PROVIDER_PROFILE_MODAL_NAME_REQUIRED: "Provider profile name is required.",
  AI_PROVIDER_PROFILE_MODAL_DUPLICATE_NAME:
    "A provider profile with this name already exists.",
  AI_MODEL_CONFIG_MODAL_NAME_NAME: "Entry name",
  AI_MODEL_CONFIG_MODAL_NAME_DESC: "This label appears in the dropdown.",
  AI_MODEL_CONFIG_MODAL_NAME_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_PROVIDER_NAME: "Provider",
  AI_MODEL_CONFIG_MODAL_PROVIDER_DESC:
    "Choose which provider profile this model should use.",
  AI_MODEL_CONFIG_MODAL_MODEL_NAME: "Model name",
  AI_MODEL_CONFIG_MODAL_MODEL_DESC: "Exact model name sent to the API.",
  AI_MODEL_CONFIG_MODAL_MODEL_PLACEHOLDER: "e.g.: gpt-6-luna",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_NAME: "Endpoint override",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_DESC:
    "Optional full endpoint override for this model. Leave blank to derive it from the provider profile.",
  AI_MODEL_CONFIG_MODAL_ENDPOINT_PLACEHOLDER: "Optional full endpoint",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_NAME: "Multimodal support",
  AI_MODEL_CONFIG_MODAL_MULTIMODAL_DESC:
    "Allow this text model to accept image inputs for analysis and diagram-to-code style tasks.",
  AI_MODEL_CONFIG_MODAL_NAME_REQUIRED: "Entry name is required.",
  AI_MODEL_CONFIG_MODAL_PROVIDER_REQUIRED: "Select a provider profile.",
  AI_MODEL_CONFIG_MODAL_MODEL_REQUIRED: "Model name is required.",
  AI_MODEL_CONFIG_MODAL_DUPLICATE_NAME:
    "A model entry with this name already exists.",
  AI_TEXT_MODEL_MODAL_ADD_TITLE: "Add text model",
  AI_TEXT_MODEL_MODAL_EDIT_TITLE: "Edit text model",
  AI_VISION_MODEL_MODAL_ADD_TITLE: "Add vision model",
  AI_VISION_MODEL_MODAL_EDIT_TITLE: "Edit vision model",
  AI_IMAGE_MODEL_MODAL_ADD_TITLE: "Add image model",
  AI_IMAGE_MODEL_MODAL_EDIT_TITLE: "Edit image model",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_NAME:
    "AI default outgoing token budget",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_DESC:
    "Default value for AIRequest.maxOutgoingTokens. Excalidraw uses this as an approximate budget for outgoing text content and trims long prompts or older chat history first. This can also affect text sent with image requests.",
  AI_PROVIDER_DEFAULT_MAX_OUTGOING_TOKENS_PLACEHOLDER: "e.g.: 8000",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_NAME:
    "AI default response token limit",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_DESC:
    "Default value for AIRequest.maxTokens. This limits text or multimodal responses returned by the model. It does not affect direct image generation or image edit endpoints.",
  AI_PROVIDER_DEFAULT_MAX_RESPONSE_TOKENS_PLACEHOLDER: "e.g.: 4096",
  // AI Usage Metering - AIUsageModal
  AI_USAGE_MODAL_TITLE: "AI Usage (this session)",
  AI_USAGE_MODAL_TEXT_MODELS_HEADING: "Text / multimodal models",
  AI_USAGE_MODAL_IMAGE_MODELS_HEADING: "Image generation models",
  AI_USAGE_MODAL_TABLE_COL_MODEL: "Model",
  AI_USAGE_MODAL_TABLE_COL_INPUT: "Input tokens",
  AI_USAGE_MODAL_TABLE_COL_OUTPUT: "Output tokens",
  AI_USAGE_MODAL_TABLE_COL_IMAGE_MODEL: "Model",
  AI_USAGE_MODAL_TABLE_COL_GENERATIONS: "Images generated",
  AI_USAGE_MODAL_TABLE_TOTAL: "Total",
  AI_USAGE_MODAL_NO_USAGE: "No AI requests have been made this session.",
  AI_USAGE_MODAL_SESSION_NOTE:
    "Usage is accumulated for the current Obsidian session only and is not persisted between restarts.",
  AI_USAGE_MODAL_COPY_MARKDOWN: "Copy as Markdown",
  AI_USAGE_MODAL_COPY_SUCCESS: "Usage table copied to clipboard.",
  AI_USAGE_MODAL_COPY_FAILURE: "Failed to copy to clipboard.",
  AI_USAGE_MODAL_TABLE_MARKDOWN_TITLE: "## AI Usage (this session)",
  // AI Usage button - Settings
  AI_USAGE_SETTINGS_BUTTON_NAME: "Session token usage",
  AI_USAGE_SETTINGS_BUTTON_DESC:
    "View AI token consumption for the current Obsidian session broken down by model. Usage resets on restart.",
  SAVING_HEAD: "Saving",
  SAVING_STORAGE_AUTOSAVE_HEAD: "Storage and autosave",
  SAVING_STORAGE_AUTOSAVE_DESC:
    "Control drawing JSON compression and choose desktop and mobile autosave intervals.",
  SAVING_DESC:
    "In the 'Saving' section of Excalidraw Settings, you can configure how your drawings are saved. This includes options for compressing Excalidraw JSON in Markdown, setting autosave intervals for both desktop and mobile, defining filename formats, and choosing whether to use the .excalidraw.md or .md file extension. ",
  COMPRESS_NAME: "Compress Excalidraw JSON in Markdown",
  COMPRESS_DESC:
    "By enabling this feature Excalidraw will store the drawing JSON in a Base64 compressed " +
    `format using the <a href="${URLs.PIEROXY_NET_BLOG_PAGES_LZ_STRING_INDEX_HTML}">LZ-String</a> algorithm. ` +
    "This will reduce the chance of Excalidraw JSON cluttering your search results in Obsidian. " +
    "As a side effect, this will also reduce the filesize of Excalidraw drawings. " +
    "When you switch an Excalidraw drawing to Markdown view, using the options menu in Excalidraw, the file will " +
    "be saved without compression, so that you can read and edit the JSON string. The drawing will be compressed again " +
    "once you switch back to Excalidraw view. " +
    "The setting only has effect 'point forward', meaning, existing drawings will not be affected by the setting " +
    "until you open them and save them.<br><b><u>Toggle ON:</u></b> Compress drawing JSON<br><b><u>Toggle OFF:</u></b> Leave drawing JSON uncompressed",
  DECOMPRESS_FOR_MD_NAME: "Decompress Excalidraw JSON in Markdown View",
  DECOMPRESS_FOR_MD_DESC:
    "By enabling this feature Excalidraw will automatically decompress the drawing JSON when you switch to Markdown view. " +
    "This will allow you to easily read and edit the JSON string. The drawing will be compressed again " +
    "once you switch back to Excalidraw view and save the drawing (CTRL+S).<br>" +
    "I recommend switching this feature off as it will result in smaller file sizes and avoiding unnecessary results in Obsidian search. " +
    "You can always use the 'Excalidraw: Decompress current Excalidraw file' command from the command palette " +
    "to manually decompress the drawing JSON when you need to read or edit it.",
  AUTOSAVE_INTERVAL_DESKTOP_NAME: "Interval for autosave on Desktop",
  AUTOSAVE_INTERVAL_DESKTOP_DESC:
    "The time interval between saves. Autosave will skip if there are no changes in the drawing. " +
    "Excalidraw will also save the file when closing a workspace tab or navigating within Obsidian, but away from the active Excalidraw tab (i.e. clicking on the Obsidian ribbon or checking backlinks, etc.). " +
    "Excalidraw will not be able to save your work when terminating Obsidian directly either by killing the Obsidian process, or clicking to close Obsidian altogether.",
  AUTOSAVE_INTERVAL_MOBILE_NAME: "Interval for autosave on Mobile",
  AUTOSAVE_INTERVAL_MOBILE_DESC:
    "I recommend a more frequent interval for Mobiles. " +
    "Excalidraw will also save the file when closing a workspace tab or navigating within Obsidian, but away from the active Excalidraw tab (i.e. tapping on the Obsidian ribbon or checking backlinks, etc.). " +
    "Excalidraw will not be able to save your work when terminating Obsidian directly (i.e. swiping it away). Also note, that when you switch apps on a Mobile device, sometimes Android and iOS closes " +
    "Obsidian in the background to save system resources. In such a case Excalidraw will not be able to save the latest changes.",
  FILENAME_HEAD: "Filename",
  FILENAME_GROUP_DESC:
    "Configure how new, embedded, cropped, and annotated drawing filenames are generated.",
  FILENAME_DESC:
    `<p>Click this link for the <a href="${URLs.MOMENTJS_COM_DOCS}">` +
    "date and time format reference</a>.</p>",
  FILENAME_SAMPLE: "Filename for a new drawing is: ",
  FILENAME_EMBED_SAMPLE: "Filename for a new embedded drawing is: ",
  FILENAME_PREFIX_NAME: "Filename prefix",
  FILENAME_PREFIX_DESC: "The first part of the filename",
  FILENAME_PREFIX_EMBED_NAME:
    "Filename prefix when embedding a new drawing into a markdown note",
  FILENAME_PREFIX_EMBED_DESC:
    "Should the filename of the newly inserted drawing start with the name of the active markdown note " +
    "when using the command palette action: <code>Create a new drawing and embed into active document</code>?<br>" +
    "<b><u>Toggle ON:</u></b> Yes, the filename of a new drawing should start with filename of the active document<br><b><u>Toggle OFF:</u></b> No, filename of a new drawing should not include the filename of the active document",
  FILENAME_POSTFIX_NAME:
    "Custom text after markdown Note's name when embedding",
  FILENAME_POSTFIX_DESC:
    "Affects filename only when embedding into a markdown document. This text will be inserted after the note's name, but before the date.",
  FILENAME_DATE_NAME: "Filename Date",
  FILENAME_DATE_DESC:
    "The last part of the filename. Leave empty if you do not want a date.",
  FILENAME_EXCALIDRAW_EXTENSION_NAME: ".excalidraw.md or .md",
  FILENAME_EXCALIDRAW_EXTENSION_DESC:
    "This setting does not apply if you use Excalidraw in compatibility mode, " +
    "i.e. you are not using Excalidraw markdown files.<br><b><u>Toggle ON:</u></b> filename ends with .excalidraw.md<br><b><u>Toggle OFF:</u></b> filename ends with .md",
  DISPLAY_HEAD: "Excalidraw appearance and behavior",
  DISPLAY_DESC:
    "In the 'appearance and behavior' section of Excalidraw Settings, you can fine-tune how Excalidraw appears and behaves. This includes options for dynamic styling, left-handed mode, matching Excalidraw and Obsidian themes, default modes, and more.",
  DISPLAY_EDITOR_PREVIEWS_HEAD: "Editing and previews",
  DISPLAY_EDITOR_PREVIEWS_DESC:
    "Configure canvas editing gestures and how Excalidraw files appear in reading mode and hover previews.",
  OVERRIDE_OBSIDIAN_FONT_SIZE_NAME: "Limit Obsidian Font Size to Editor Text",
  OVERRIDE_OBSIDIAN_FONT_SIZE_DESC:
    "Obsidian's custom font size setting affects the entire interface, including Excalidraw and themes that depend on the default font size. " +
    "Enabling this option restricts font size changes to editor text, which will improve the look of Excalidraw. " +
    "If parts of the UI look incorrect after enabling, try turning this setting off.",
  DYNAMICSTYLE_NAME: "Dynamic styling",
  DYNAMICSTYLE_DESC: "Change Excalidraw UI colors to match the canvas color",
  LEFTHANDED_MODE_NAME: "Left-handed mode",
  LEFTHANDED_MODE_DESC:
    "Currently only has effect in tray-mode. If turned on, the tray will be on the right side." +
    "<br><b><u>Toggle ON:</u></b> Left-handed mode.<br><b><u>Toggle OFF:</u></b> Right-handed mode.",
  IFRAME_MATCH_THEME_NAME: "Markdown embeds to match Excalidraw theme",
  IFRAME_MATCH_THEME_DESC:
    "<b><u>Toggle ON:</u></b> Set this to true if for example you are using Obsidian in dark-mode but use excalidraw with a light background. " +
    "With this setting the embedded Obsidian markdown document will match the Excalidraw theme (i.e. light colors if Excalidraw is in light mode).<br>" +
    "<b><u>Toggle OFF:</u></b> Set this to false if you want the embedded Obsidian markdown document to match the Obsidian theme (i.e. dark colors if Obsidian is in dark mode).",
  MATCH_THEME_NAME: "New drawing to match Obsidian theme",
  MATCH_THEME_DESC:
    "If theme is dark, new drawing will be created in dark mode. This does not apply when you use a template for new drawings. " +
    "Also this will not affect when you open an existing drawing. Those will follow the theme of the template/drawing respectively." +
    "<br><b><u>Toggle ON:</u></b> Follow Obsidian Theme<br><b><u>Toggle OFF:</u></b> Follow theme defined in your template",
  MATCH_THEME_ALWAYS_NAME: "Existing drawings to match Obsidian theme",
  MATCH_THEME_ALWAYS_DESC:
    "If theme is dark, drawings will be opened in dark mode. If your theme is light, they will be opened in light mode. " +
    "<br><b><u>Toggle ON:</u></b> Match Obsidian theme<br><b><u>Toggle OFF:</u></b> Open with the same theme as last saved",
  MATCH_THEME_TRIGGER_NAME: "Excalidraw to follow when Obsidian Theme changes",
  MATCH_THEME_TRIGGER_DESC:
    "If this option is enabled open Excalidraw pane will switch to light/dark mode when Obsidian theme changes. " +
    "<br><b><u>Toggle ON:</u></b> Follow theme changes<br><b><u>Toggle OFF:</u></b> Drawings are not affected by Obsidian theme changes",
  DEFAULT_OPEN_MODE_NAME: "Default mode when opening Excalidraw",
  DEFAULT_OPEN_MODE_DESC:
    "Specifies the mode how Excalidraw opens: Normal, Zen, or View mode. You may also set this behavior on a file level by " +
    "adding the excalidraw-default-mode frontmatter key with a value of: normal, view, or zen to your document.",
  PHONE_FOOTER_SAFE_AREA_PADDING_NAME:
    "Extra bottom padding for phone controls",
  PHONE_FOOTER_SAFE_AREA_PADDING_DESC:
    "Adds extra bottom padding to the Excalidraw footer controls so zoom and undo buttons stay above the system navigation bar on phones. This setting only applies on phones.",
  TABLET_FOOTER_SAFE_AREA_PADDING_NAME:
    "Extra bottom padding for tablet controls",
  TABLET_FOOTER_SAFE_AREA_PADDING_DESC:
    "Adds extra bottom padding to the Excalidraw footer controls so zoom and undo buttons stay above the system navigation bar on tablets. This setting only applies on tablets.",
  DEFAULT_PEN_MODE_NAME: "Pen mode",
  DEFAULT_PEN_MODE_DESC:
    "Should pen mode be automatically enabled when opening Excalidraw?",
  ENABLE_DOUBLE_CLICK_TEXT_EDITING_NAME: "Enable double-click text create",
  DISABLE_DOUBLE_TAP_ERASER_NAME: "Enable double-tap eraser in pen mode",
  DISABLE_SINGLE_FINGER_PANNING_NAME:
    "Enable single-finger panning in pen mode",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_NAME: "Show (+) crosshair in pen mode",
  SHOW_PEN_MODE_FREEDRAW_CROSSHAIR_DESC:
    "Show crosshair in pen mode when using the freedraw tool. <b><u>Toggle ON:</u></b> SHOW <b><u>Toggle OFF:</u></b> HIDE<br>" +
    "The effect depends on the device. Crosshair is typically visible on drawing tablets, MS Surface, but not on iOS.",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_NAME:
    "Render Excalidraw file as an image in hover preview...",
  SHOW_DRAWING_OR_MD_IN_HOVER_PREVIEW_DESC:
    "...even if the file has the <b>excalidraw-open-md: true</b> frontmatter key.<br>" +
    "When this setting is off and the file is set to open in md by default, the hover preview will show the " +
    "markdown side of the document.<br>" +
    "Note: <b>excalidraw-open-md</b> is different from <b>excalidraw-embed-md</b>. If <b>excalidraw-embed-md</b> is set to true, the hover preview will always show the markdown side, regardless of this setting. To force image rendering when embedding, use <code>![[drawing#^as-image]]</code> in your markdown file.",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_NAME:
    "Render as image when in markdown reading mode of an Excalidraw file",
  SHOW_DRAWING_OR_MD_IN_READING_MODE_DESC:
    `When you are in markdown reading mode (aka. reading the back side of the drawing) should the Excalidraw drawing be rendered as an image? ` +
    `This setting will not affect the display of the drawing when you are in Excalidraw mode or when you embed the drawing into a markdown document or when rendering hover preview.<br><ul>` +
    `<li>See other related setting for <a href='#${
      TAG_PDFEXPORT
    }'>PDF Export</a> under 'Embedding and Exporting' further below.</li></ul><br>` +
    `You must close the active excalidraw/markdown file and reopen it for this change to take effect.`,
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_NAME:
    "Render Excalidraw as Image in Obsidian PDF Export",
  SHOW_DRAWING_OR_MD_IN_EXPORTPDF_DESC:
    `This setting controls how Excalidraw files are exported to PDF using Obsidian's built-in <b>Export to PDF</b> feature.<br>` +
    `<ul><li><b>Enabled:</b> The PDF will include the Excalidraw drawing as an image.</li>` +
    `<li><b>Disabled:</b> The PDF will include the markdown content as text.</li></ul>` +
    `Note: This setting does not affect the PDF export feature within Excalidraw itself.<br>` +
    `See the other related setting for <a href='#${
      TAG_MDREADINGMODE
    }'>Markdown Reading Mode</a> under 'Appearance and Behavior' further above.<br>` +
    `⚠️ You must close and reopen the Excalidraw/markdown file for changes to take effect. ⚠️`,
  MODES_HEAD: "UI Modes",
  MODES_DESC:
    "Choose device-specific Excalidraw interface layouts, title-bar controls, and left- or right-handed tray placement.",
  DESKTOP_UI_MODE_NAME: "Preferred Desktop Mode",
  DESKTOP_UI_MODE_DESC: "Select the default UI mode for desktop devices.",
  TABLET_UI_MODE_NAME: "Preferred Tablet Mode",
  TABLET_UI_MODE_DESC: "Select the default UI mode for tablet devices.",
  PHONE_UI_MODE_NAME: "Preferred Phone Mode",
  PHONE_UI_MODE_DESC: "Select the default UI mode for phone devices.",
  MODE_FULL: "Desktop-mode",
  MODE_COMPACT: "Compact-mode",
  MODE_TRAY: "Tray-mode",
  MODE_PHONE: "Phone-mode",
  REAPPLY_UI_MODE_BUTTON: "Reapply UI mode now",
  HOTKEY_OVERRIDE_HEAD: "Hotkey overrides",
  HOTKEY_OVERRIDE_GROUP_DESC:
    "Manage Excalidraw key combinations that should take priority over conflicting Obsidian hotkeys.",
  HOTKEY_OVERRIDE_CONTROL_NAME: "Manage hotkey overrides",
  HOTKEY_OVERRIDE_DESC:
    `Some of the Excalidraw hotkeys such as <code>${labelCTRL()}+Enter</code> to edit text or <code>${labelCTRL()}+K</code> to create an element link ` +
    "conflict with Obsidian hotkey settings. The hotkey combinations you add below will override Obsidian's hotkey settings while using Excalidraw, thus " +
    `you can add <code>${labelCTRL()}+G</code> if you want to default to Group Object in Excalidraw instead of opening Graph View.`,
  THEME_HEAD: "Theme and styling",
  THEME_DESC:
    "Control interface styling, drawing and embed themes, opening mode, and mobile safe-area spacing.",
  ZOOM_AND_PAN_HEAD: "Zoom and Pan",
  ZOOM_AND_PAN_DESC:
    "Configure mouse, touch, opening, resizing, and zoom-range behavior.",
  DEFAULT_PINCHZOOM_NAME: "Allow pinch zoom in pen mode",
  DEFAULT_PINCHZOOM_DESC:
    "Pinch zoom in pen mode when using the freedraw tool is disabled by default to prevent unwanted accidental zooming with your palm.<br>" +
    "<b><u>Toggle ON:</u></b> Enable pinch zoom in pen mode<br><b><u>Toggle OFF:</u></b>Disable pinch zoom in pen mode",

  DEFAULT_WHEELZOOM_NAME: "Invert the drawing's wheel zoom preference",
  DEFAULT_WHEELZOOM_DESC:
    "Applies to all drawings and inverts the drawing's <b>Input device</b> preference (whether the mouse wheel zooms or scrolls). The drawing preference applies only to the current drawing and can be saved in a template.",

  ZOOM_TO_FIT_NAME: "Zoom to fit on view resize",
  ZOOM_TO_FIT_DESC:
    "Zoom to fit drawing when the pane is resized" +
    "<br><b><u>Toggle ON:</u></b> Zoom to fit<br><b><u>Toggle OFF:</u></b> Auto zoom disabled",
  ZOOM_TO_FIT_ONOPEN_NAME: "Zoom to fit on file open",
  ZOOM_TO_FIT_ONOPEN_DESC:
    "Zoom to fit drawing when the drawing is first opened" +
    "<br><b><u>Toggle ON:</u></b> Zoom to fit<br><b><u>Toggle OFF:</u></b> Auto zoom disabled",
  ZOOM_TO_FIT_MAX_LEVEL_NAME: "Zoom to fit max ZOOM level",
  ZOOM_TO_FIT_MAX_LEVEL_DESC:
    "Set the maximum level to which zoom to fit will enlarge the drawing. Minimum is 0.5 (50%) and maximum is 10 (1000%).",
  ZOOM_STEP_NAME: "Zoom increment",
  ZOOM_STEP_DESC:
    "Zoom increment (in percentage points) for actions like mouse wheel zoom. Smaller values give finer control but may require excessive scrolling. Default: 5%.",
  ZOOM_MIN_NAME: "Minimum zoom",
  ZOOM_MIN_DESC:
    "How far you can zoom out (fit more of the drawing on screen). Default: 10%. Values below 10% were historically unstable—lower with caution and reset to 10% if issues occur.",
  ZOOM_MAX_NAME: "Maximum zoom",
  ZOOM_MAX_DESC:
    "Upper zoom limit. Default: 3000%. Usually no need to change; included for completeness.",
  PEN_HEAD: "Pen",
  PEN_DESC:
    "Configure automatic pen mode, touch gestures, the eraser, and the freedraw crosshair.",
  GRID_HEAD: "Grid",
  GRID_DESC:
    "Configure grid direction, automatic or custom color, and opacity.",
  GRID_DYNAMIC_COLOR_NAME: "Dynamic grid color",
  GRID_DYNAMIC_COLOR_DESC:
    "<b><u>Toggle ON:</u></b>Change grid color to match the canvas color<br><b><u>Toggle OFF:</u></b>Use the color below as the grid color",
  GRID_COLOR_NAME: "Grid color",
  GRID_OPACITY_NAME: "Grid opacity",
  GRID_OPACITY_DESC:
    "Sets the opacity of the grid. 0 is transparent, 100 is opaque.",
  GRID_DIRECTION_NAME: "Grid direction",
  GRID_DIRECTION_DESC:
    "The first toggle shows/hides the horizontal grid, the second toggle shows/hides the vertical grid.",
  GRID_HORIZONTAL: "Render horizontal grid",
  GRID_VERTICAL: "Render vertical grid",
  LASER_HEAD: "Laser pointer",
  LASER_DESC:
    "Configure the laser pointer color and how quickly and how far its trail fades.",
  LASER_COLOR: "Laser pointer color",
  LASER_DECAY_TIME_NAME: "Laser pointer decay time",
  LASER_DECAY_TIME_DESC:
    "Laser pointer decay time in milliseconds. Default is 1000 (i.e. 1 second).",
  LASER_DECAY_LENGTH_NAME: "Laser pointer decay length.",
  LASER_DECAY_LENGTH_DESC:
    "Laser pointer decay length in line points. Default is 50.",
  LINKS_HEAD: "Links, transclusion and TODOs",
  LINKS_HEAD_DESC:
    "In the 'Links, transclusion and TODOs' section of Excalidraw Settings, you can configure how Excalidraw handles links, transclusions, and TODO items. This includes options for opening links, managing panes, displaying links with brackets, customizing link prefixes, handling TODO items, and more. ",
  LINKS_DESC:
    `${labelCTRL()}+CLICK on <code>[[Text Elements]]</code> to open them as links. ` +
    "If the selected text has more than one <code>[[valid Obsidian links]]</code>, only the first will be opened. " +
    "If the text starts as a valid web link (i.e. <code>http" +
    "s://</code> or <code>http://</code>), then " +
    "the plugin will open it in a browser. " +
    "When Obsidian files change, the matching <code>[[link]]</code> in your drawings will also change. " +
    "If you don't want text accidentally changing in your drawings use <code>[[links|with aliases]]</code>.",
  DRAG_MODIFIER_NAME: "Link Click and Drag&Drop Modifier Keys",
  DRAG_MODIFIER_GROUP_DESC:
    "Configure link-opening gestures and platform-specific modifier combinations for clicks and drag-and-drop actions.",
  LINK_OPENING_GESTURES_HEAD: "Link-opening gestures",
  LINK_OPENING_GESTURES_DESC:
    "Configure long-press delays and double-click link opening for embedded drawings and view mode.",
  WEB_BROWSER_DRAG_ACTION_DESC:
    "Choose modifier combinations for links, images, imports, and embeddables dragged from a web browser.",
  LOCAL_FILE_DRAG_ACTION_DESC:
    "Choose modifier combinations for links, images, imports, and embeddables dragged from the operating system.",
  INTERNAL_DRAG_ACTION_DESC:
    "Choose modifier combinations for links, images, full-size images, and embeddables dragged inside Obsidian.",
  PANE_TARGET_DESC:
    "Choose modifier combinations that determine where clicked links open.",
  MODIFIER_KEY_USAGE_NAME: "Configuring modifier keys",
  MODIFIER_KEY_COMBINATIONS: "Modifier combinations",
  DRAG_MODIFIER_DESC:
    `Modifier key behavior when clicking links and dragging and dropping elements. ` +
    `Excalidraw will not validate your configuration... pay attention to avoid conflicting settings. ` +
    `These settings are different for Apple and non-Apple. If you use Obsidian on multiple platforms, you'll need to make the settings separately. ` +
    `The toggles follow the order of ${
      DEVICE.isIOS || DEVICE.isMacOS
        ? "SHIFT, CMD, OPT, CONTROL."
        : "SHIFT, CTRL, ALT, META (Windows key)."
    }`,
  LONG_PRESS_DESKTOP_NAME: "Long press to open desktop",
  LONG_PRESS_DESKTOP_DESC:
    "Long press delay in milliseconds to open an Excalidraw Drawing embedded in a Markdown file. ",
  LONG_PRESS_MOBILE_NAME: "Long press to open mobile",
  LONG_PRESS_MOBILE_DESC:
    "Long press delay in milliseconds to open an Excalidraw Drawing embedded in a Markdown file. ",
  DOUBLE_CLICK_LINK_OPEN_VIEW_MODE:
    "Allow double-click to open links in view mode",
  ELEMENT_LINK_SYNC_NAME: "Sync text-element link with text",
  ELEMENT_LINK_SYNC_DESC:
    "When enabled, Excalidraw matches pre-2.19.0 behavior: the first link in the text body is always copied to the element link field. SVG/PNG exports only keep links when the element link field holds a single link (not links inside the text body). Turn this ON if you rely on text-body links and want the element link to always mirror the first one. Turn it OFF if you manage the element link separately: for metadata like tags, inline link ontologies, or multiple links, e.g., dataview-style notes like '(reminds me of:: [[link]]) #noteToSelf'.",
  FOCUS_ON_EXISTING_TAB_NAME: "Focus on Existing Tab",
  FOCUS_ON_EXISTING_TAB_DESC:
    "When opening a link, Excalidraw will focus on the existing tab if the file is already open. " +
    "Enabling this setting overrides 'Reuse Adjacent Pane' when the file is already open except for the 'Open the back-of-the-note of the selected excalidraw image' command palette action.",
  SECOND_ORDER_LINKS_NAME: "Show second-order links",
  SECOND_ORDER_LINKS_DESC:
    "Show links when clicking on a link in Excalidraw. Second-order link are backlinks pointing to the link being clicked. " +
    "When using image icons to connect similar notes, second order links allow you to get to related notes in one click instead of two. " +
    `See <a href="${URLs.YOUTUBE_COM_SHORTS_O_1LS9C6WBY}">YT Short</a> to understand.`,
  ADJACENT_PANE_NAME: "Reuse adjacent pane",
  ADJACENT_PANE_DESC:
    `When ${labelCTRL()}+${labelALT()} clicking a link in Excalidraw, by default the plugin will open the link in a new pane. ` +
    "Turning this setting on, Excalidraw will first look for an existing pane, and try to open the link there. " +
    "Excalidraw will look for the other workspace pane based on your focus/navigation history, i.e. the workpane that was active before you " +
    "activated Excalidraw.",
  MAINWORKSPACE_PANE_NAME: "Open in main workspace",
  MAINWORKSPACE_PANE_DESC:
    `When ${labelCTRL()}+${labelALT()} clicking a link in Excalidraw, by default the plugin will open the link in a new pane in the current active window. ` +
    "Turning this setting on, Excalidraw will open the link in an existing or new pane in the main workspace. ",
  LINK_BRACKETS_NAME: "Show <code>[[brackets]]</code> around links",
  LINK_BRACKETS_DESC: `${
    "In PREVIEW mode, when parsing Text Elements, place brackets around links. " +
    "You can override this setting for a specific drawing by adding <code>"
  }${FRONTMATTER_KEYS["link-brackets"].name}: true/false</code> to the file's frontmatter.`,
  LINK_PREFIX_NAME: "Link prefix",
  LINK_PREFIX_DESC: `${
    "In PREVIEW mode, if the Text Element contains a link, precede the text with these characters. " +
    "You can override this setting for a specific drawing by adding <code>"
  }${FRONTMATTER_KEYS["link-prefix"].name}: "📍 "</code> to the file's frontmatter.`,
  URL_PREFIX_NAME: "URL prefix",
  URL_PREFIX_DESC: `${
    "In PREVIEW mode, if the Text Element contains a URL link, precede the text with these characters. " +
    "You can override this setting for a specific drawing by adding <code>"
  }${FRONTMATTER_KEYS["url-prefix"].name}: "🌐 "</code> to the file's frontmatter.`,
  PARSE_TODO_NAME: "Parse todo",
  PARSE_TODO_DESC:
    "Convert '- [ ] ' and '- [x] ' to checkbox and tick in the box.",
  TODO_NAME: "Open TODO icon",
  TODO_DESC: "Icon to use for open TODO items",
  DONE_NAME: "Completed TODO icon",
  DONE_DESC: "Icon to use for completed TODO items",
  HOVERPREVIEW_NAME: `Hover preview without pressing the ${labelCTRL()} key`,
  HOVERPREVIEW_DESC:
    `<b><u>Toggle ON:</u></b> In Exalidraw <u>view mode</u> the hover preview for [[wiki links]] will be shown immediately, without the need to hold the ${labelCTRL()} key. ` +
    "In Excalidraw <u>normal mode</u>, the preview will be shown immediately only when hovering the blue link icon in the top right of the element.<br> " +
    `<b><u>Toggle OFF:</u></b> Hover preview is shown only when you hold the ${labelCTRL()} key while hovering the link.`,
  LINKOPACITY_NAME: "Opacity of link icon",
  LINKOPACITY_DESC:
    "Opacity of the link indicator icon in the top right corner of an element. 1 is opaque, 0 is transparent.",
  LINK_CTRL_CLICK_NAME: `${labelCTRL()}+CLICK on text with [[links]] or [](links) to open them`,
  LINK_CTRL_CLICK_DESC:
    "You can turn this feature off if it interferes with default Excalidraw features you want to use. If " +
    `this is turned off, you can either use ${labelCTRL()} + ${labelMETA()} or the link indicator in the top right of the element to open links.`,
  TRANSCLUSION_WRAP_NAME: "Overflow wrap behavior of transcluded text",
  TRANSCLUSION_WRAP_DESC:
    "Number specifies the character count where the text should be wrapped. " +
    "Set the text wrapping behavior of transcluded text. Turn this ON to force-wrap " +
    "text (i.e. no overflow), or OFF to soft-wrap text (at the nearest whitespace).",
  TRANSCLUSION_DEFAULT_WRAP_NAME: "Transclusion word wrap default",
  TRANSCLUSION_DEFAULT_WRAP_DESC:
    "You can manually set/override word wrapping length using the `![[page#^block]]{NUMBER}` format. " +
    "Normally you will not want to set a default, because if you transclude text inside a sticky note, then Excalidraw will automatically take care of word wrapping. " +
    "Set this value to `0` if you do not want to set a default. ",
  PAGE_TRANSCLUSION_CHARCOUNT_NAME: "Page transclusion max char count",
  PAGE_TRANSCLUSION_CHARCOUNT_DESC:
    "The maximum number of characters to display from the page when transcluding an entire page with the " +
    "![[markdown page]] format.",
  QUOTE_TRANSCLUSION_REMOVE_NAME:
    "Quote translusion: remove leading '> ' from each line",
  QUOTE_TRANSCLUSION_REMOVE_DESC:
    "Remove the leading '> ' from each line of the transclusion. This will improve readability of quotes in text only transclusions<br>" +
    "<b><u>Toggle ON:</u></b> Remove leading '> '<br><b><u>Toggle OFF:</u></b> Do not remove leading '> ' (note it will still be removed from the first row due to Obsidian API functionality)",
  GET_URL_TITLE_NAME: "Use oEmbed to resolve page title",
  GET_URL_TITLE_DESC:
    "Use the <code>http" +
    "s://noembed" +
    ".com/embed?url=</code> to get title of page when dropping an HTTPS link into Excalidraw",
  LINK_BEHAVIOR_HEAD: "Link behavior",
  LINK_BEHAVIOR_DESC:
    "Configure link synchronization, related links, hover previews, click handling, and web-page title lookup.",
  LINK_USAGE_NAME: "Using links in Excalidraw",
  LINK_OPENING_HEAD: "Pane and tab behavior",
  LINK_OPENING_DESC:
    "Choose whether opened links reuse, focus, or move between panes, tabs, and the main workspace.",
  LINK_APPEARANCE_HEAD: "Link appearance",
  LINK_APPEARANCE_DESC:
    "Configure brackets, prefixes, icons, and opacity used when links are displayed.",
  TODO_HEAD: "TODOs",
  TODO_GROUP_DESC:
    "Configure TODO parsing and the icons used for open and completed tasks.",
  TRANSCLUSION_HEAD: "Text transclusions",
  TRANSCLUSION_DESC:
    "Configure character limits, wrapping, and quote cleanup for transcluded Markdown text.",
  PDF_TO_IMAGE: "PDF to Image",
  PDF_TO_IMAGE_SCALE_NAME: "PDF to Image conversion scale",
  PDF_TO_IMAGE_SCALE_DESC:
    "Sets the resolution of the image that is generated from the PDF page. Higher resolution will result in bigger images in memory and consequently a higher load on your system (slower performance), but sharper image. " +
    "Additionally, if you want to copy PDF pages (as images) to Excalidraw.com, the bigger image size may result in exceeding the 2MB limit on Excalidraw.com.",
  EMBED_TOEXCALIDRAW_HEAD: "Embed files into Excalidraw",
  EMBED_TOEXCALIDRAW_DESC:
    "In the Embed Files section of Excalidraw Settings, you can configure how various files are embedded into Excalidraw. This includes options for embedding interactive markdown files, PDFs, and markdown files as images.",
  MD_HEAD: "Embed markdown into Excalidraw as image",
  MD_GROUP_DESC:
    "Set dimensions, font, colors, borders, and CSS for Markdown files rendered as images.",
  MD_EMBED_CUSTOMDATA_HEAD_NAME: "Interactive Markdown Files",
  MD_EMBED_CUSTOMDATA_GROUP_DESC:
    "Configure editing and default appearance for future interactive Markdown embeds.",
  MD_EMBED_DEFAULTS_CONTROL_NAME: "Interactive Markdown appearance defaults",
  MD_EMBED_CUSTOMDATA_HEAD_DESC: `The below settings will only effect future embeds. Current embeds remain unchanged. The theme setting of embedded frames is under the "Excalidraw appearance and behavior" section.`,
  MD_EMBED_SINGLECLICK_EDIT_NAME: "Single click to edit embedded markdown",
  MD_EMBED_SINGLECLICK_EDIT_DESC:
    "Single click on an embedded markdown file to edit it. " +
    "When turned off, the markdown file will first open in preview mode, then switch to edit mode when you click on it again.",
  MD_TRANSCLUDE_WIDTH_NAME: "Default width of a transcluded markdown document",
  MD_TRANSCLUDE_WIDTH_DESC:
    "The width of the markdown page. This affects the word wrapping when transcluding longer paragraphs, and the width of " +
    "the image element. You can override the default width of " +
    "an embedded file using the <code>[[filename#heading|WIDTHxMAXHEIGHT]]</code> syntax in markdown view mode under embedded files.",
  MD_TRANSCLUDE_HEIGHT_NAME:
    "Default maximum height of a transcluded markdown document",
  MD_TRANSCLUDE_HEIGHT_DESC:
    "The embedded image will be as high as the markdown text requires, but not higher than this value. " +
    "You can override this value by editing the embedded image link in markdown view mode with the following syntax <code>[[filename#^blockref|WIDTHxMAXHEIGHT]]</code>.",
  MD_DEFAULT_FONT_NAME:
    "The default font typeface to use for embedded markdown files.",
  MD_DEFAULT_FONT_DESC:
    'Set this value to "Virgil" or "Cascadia" or the filename of a valid <code>.ttf</code>, <code>.woff</code>, or <code>.woff2</code> font e.g. <code>MyFont.woff2</code> ' +
    "You can override this setting by adding the following frontmatter-key to the embedded markdown file: <code>excalidraw-font: font_or_filename</code>",
  MD_DEFAULT_COLOR_NAME:
    "The default font color to use for embedded markdown files.",
  MD_DEFAULT_COLOR_DESC:
    `Set this to any valid css color name e.g. "steelblue" (<a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">color names</a>), or a valid hexadecimal color e.g. "#e67700", ` +
    `or any other valid css color string. You can override this setting by adding the following frontmatter-key to the embedded markdown file: <code>excalidraw-font-color: steelblue</code>`,
  MD_DEFAULT_BORDER_COLOR_NAME:
    "The default border color to use for embedded markdown files.",
  MD_DEFAULT_BORDER_COLOR_DESC:
    `Set this to any valid css color name e.g. "steelblue" (<a href="${URLs.WWW_W3SCHOOLS_COM_COLORS_COLORS_NAMES_ASP}">color names</a>), or a valid hexadecimal color e.g. "#e67700", ` +
    `or any other valid css color string. You can override this setting by adding the following frontmatter-key to the embedded markdown file: <code>excalidraw-border-color: gray</code>. ` +
    "Leave empty if you don't want a border. ",
  MD_CSS_NAME: "CSS file",
  MD_CSS_DESC:
    "The filename of the CSS to apply to markdown embeds. Provide the filename with extension (e.g. 'md-embed.css'). The css file may also be a plain " +
    "markdown file (e.g. 'md-embed-css.md'), just make sure the content is written using valid css syntax. " +
    `If you need to look at the HTML code you are applying the CSS to, then open Obsidian Developer Console (${DEVICE.isIOS || DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"}) and type in the following command: ` +
    '"ExcalidrawAutomate.mostRecentMarkdownSVG". This will display the most recent SVG generated by Excalidraw. ' +
    "Setting the font-family in the css is has limitations. By default only your operating system's standard fonts are available (see README for details). " +
    "You can add one custom font beyond that using the setting above. " +
    'You can override this css setting by adding the following frontmatter-key to the embedded markdown file: "excalidraw-css: css_file_in_vault|css-snippet".',
  EMBED_HEAD: "Embedding Excalidraw into your Notes and Exporting",
  EMBED_DESC: `In the "Embed & Export" settings, you can configure how images and Excalidraw drawings are embedded and exported within your documents. Key settings include choosing the image type for markdown preview (such as Native SVG or PNG), specifying the type of file to insert into the document (original Excalidraw, PNG, or SVG), and managing image caching for embedding in markdown. You can also control image sizing, whether to embed drawings using wiki links or markdown links, and adjust settings related to image themes, background colors, and Obsidian integration. 
    Additionally, there are settings for auto-export, which automatically generates SVG and/or PNG files to match the title of your Excalidraw drawings, keeping them in sync with file renames and deletions.`,
  EMBED_PREVIEW_LINKS_HEAD: "Previews, links, and Canvas",
  EMBED_PREVIEW_LINKS_DESC:
    "Choose preview and inserted-file formats, source-link behavior, placeholders, and immersive Canvas embeds.",
  EMBED_CANVAS: "Obsidian Canvas support",
  EMBED_CANVAS_NAME: "Immersive embedding",
  EMBED_CANVAS_DESC:
    "Hide canvas node border and background when embedding an Excalidraw drawing to Canvas. " +
    "Note that for a full transparent background for your image, you will still need to configure Excalidraw to export images with transparent background.",
  EMBED_CACHING: "Image caching and rendering optimization",
  EMBED_CACHING_DESC:
    "Tune rendering concurrency and local image caches, purge cached images or backups, and optionally reuse exported previews.",
  RENDERING_CONCURRENCY_NAME: "Image rendering concurrency",
  RENDERING_CONCURRENCY_DESC:
    "Number of parallel workers to use for image rendering. Increasing this number will speed up the rendering process, but may slow down the rest of the system. " +
    "The default value is 3. You can increase this number if you have a powerful system.",
  IMAGE_CACHE_RETENTION_DAYS_NAME: "Local image cache retention",
  IMAGE_CACHE_RETENTION_DAYS_DESC:
    "How many days Excalidraw should keep locally cached rendered assets such as nested Excalidraw images and PDF pages before unused cache entries are purged. " +
    "Cached items remain available while they are being used, and their timer is refreshed when they are read from cache.<br><br>" +
    "This only affects Excalidraw's local cache on the current device. It does <b>not</b> change your vault size, your attachments, or your sync payload. " +
    "The practical impact is local disk or browser-storage usage inside Obsidian. This can matter on phones and on desktops with tighter browser storage quotas or limited free disk space.<br><br>" +
    "Lower values reclaim local cache space sooner but may force more rerendering of PDFs and embedded drawings. Higher values keep repeat loads faster at the cost of more local cache storage.",
  EXPORT_SUBHEAD: "Export Settings",
  EXPORT_SUBHEAD_DESC:
    "Configure PDF rendering and exported scene data, image dimensions, theme and background, PDF defaults, and automatic PNG/SVG copies.",
  EMBED_SIZING: "Image sizing",
  EMBED_SIZING_DESC:
    "Set default embedded-image dimensions, PNG scale, and export padding.",
  EMBED_THEME_BACKGROUND: "Image theme and background color",
  EMBED_THEME_BACKGROUND_DESC:
    "Choose exported-image background and theme behavior and whether previews follow Obsidian's theme.",
  EMBED_IMAGE_CACHE_NAME: "Cache rendered images and thumbnails",
  EMBED_IMAGE_CACHE_DESC:
    "Store rendered Markdown embeds and Visual Resource Manager drawing thumbnails on this device. Cached drawings are refreshed when the drawing or one of its nested vault-file dependencies changes.",
  SCENE_IMAGE_CACHE_NAME: "Cache nested Excalidraws in Scene",
  SCENE_IMAGE_CACHE_DESC:
    "Cache nested Excalidraws in the Scene for faster scene rendering. This will speed up the rendering process, especially if you have deeply nested Excalidraws in your scene. " +
    "Excalidraw will identify changes to nested drawings and their embedded vault-file sources and update the cache accordingly. " +
    "You may want to turn this off, in case you are suspecting that the cache is not updating properly.",
  EMBED_IMAGE_CACHE_CLEAR: "Purge Cache",
  REFRESH_SCENE_IMAGES:
    "Refresh selected image or all images in the current drawing",
  BACKUP_CACHE_CLEAR: "Purge Backups",
  BACKUP_CACHE_CLEAR_CONFIRMATION:
    "This action will delete all Excalidraw drawing backups. Backups are used as a safety measure in case your drawing file gets damaged. Each time you open Obsidian the plugin automatically deletes backups for files that no longer exist in your Vault. Are you sure you want to clear all backups?",
  EMBED_REUSE_EXPORTED_IMAGE_NAME:
    "If found, use the already exported image for preview",
  EMBED_REUSE_EXPORTED_IMAGE_DESC:
    `This setting works in conjunction with the <a href='#${
      TAG_AUTOEXPORT
    }'>Auto-export SVG/PNG</a> setting. If an exported image that matches the file name of the drawing ` +
    `is available, use that image instead of generating a preview image on the fly. This will result in faster previews especially when you have many embedded objects in the drawing, however, ` +
    `it may happen that your latest changes are not displayed and that the image will not automatically match your Obsidian theme in case you have changed the ` +
    `Obsidian theme since the export was created. This setting only applies to embedding images into markdown documents. ` +
    `For a number of reasons, the same approach cannot be used to expedite the loading of drawings with many embedded objects. See demonstration <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RELEASES_TAG}/1.6.23" target='_blank'>here</a>.`,
  EMBED_PREVIEW_IMAGETYPE_NAME: "Image type in markdown preview",
  EMBED_PREVIEW_IMAGETYPE_DESC:
    "<b><u>Native SVG</u></b>: High Image Quality. Embedded Websites, YouTube videos, Obsidian Links, and external images embedded via a URL will all work. Embedded Obsidian pages will not<br>" +
    "<b><u>SVG Image</u></b>: High Image Quality. Embedded elements and images embedded via URL only have placeholders, links don't work<br>" +
    `<b><u>PNG Image</u></b>: Lower Image Quality, but in some cases better performance with large drawings. Embedded elements and images embedded via URL only have placeholders, links don't work. Also some of the <a href="${URLs.WWW_YOUTUBE_COM_WATCH_1}" target='_blank'>image block referencing features</a> do not work with PNG embeds.`,
  PREVIEW_MATCH_OBSIDIAN_NAME: "Excalidraw preview to match Obsidian theme",
  PREVIEW_MATCH_OBSIDIAN_DESC:
    "Image preview in documents should match the Obsidian theme. If enabled, when Obsidian is in dark mode, Excalidraw images will render in dark mode. " +
    "When Obsidian is in light mode, Excalidraw will render light mode as well. You may want to switch 'Export image with background' off for a more Obsidian-integrated look and feel.",
  EMBED_WIDTH_NAME: "Default width of embedded (transcluded) image",
  EMBED_WIDTH_DESC:
    "The default width of an embedded drawing. This applies to live preview edit and reading mode, as well as to hover previews. You can specify a custom " +
    "width when embedding an image using the <code>![[drawing.excalidraw|100]]</code> or " +
    "<code>[[drawing.excalidraw|100x100]]</code> format.",
  EMBED_HEIGHT_NAME: "Default height of embedded (transcluded) image",
  EMBED_HEIGHT_DESC:
    "The default height of an embedded drawing. This applies to live preview edit and reading mode, as well as to hover previews. You can specify a custom " +
    "height when embedding an image using the <code>![[drawing.excalidraw|100]]</code> or " +
    "<code>[[drawing.excalidraw|100x100]]</code> format.",
  EMBED_TYPE_NAME: "Type of file to insert into the document",
  EMBED_TYPE_DESC:
    `When you embed an image into a document using the command palette this setting will specify if Excalidraw should embed the original Excalidraw file ` +
    `or a PNG or an SVG copy. You need to enable <a href='#${
      TAG_AUTOEXPORT
    }'>auto-export PNG / SVG</a> (see below under Export Settings) for those image types to be available in the dropdown. For drawings that do not have a ` +
    `a corresponding PNG or SVG readily available the command palette action will insert a broken link. You need to open the original drawing and initiate export manually. ` +
    `This option will not autogenerate PNG/SVG files, but will simply reference the already existing files.`,
  EMBED_MARKDOWN_COMMENT_NAME: "Embed link to drawing as comment",
  EMBED_MARKDOWN_COMMENT_DESC:
    "Embed the link to the original Excalidraw file as a markdown link under the image, e.g.:<code>%%[[drawing.excalidraw]]%%</code>.<br>" +
    "Instead of adding a markdown comment you may also select the embedded SVG or PNG line and use the command palette action: " +
    "'<code>Excalidraw: Open Excalidraw drawing</code>' to open the drawing.",
  EMBED_WIKILINK_NAME: "Embed Drawing using Wiki link",
  EMBED_WIKILINK_DESC:
    "<b><u>Toggle ON:</u></b> Excalidraw will embed a [[wiki link]].<br><b><u>Toggle OFF:</u></b> Excalidraw will embed a [markdown](link).",
  EMBED_PLACEHOLDER_NAME: "Embed placeholder image",
  EMBED_PLACEHOLDER_DESC:
    "If enabled, embeds a placeholder image when no drawing is present. If disabled, no image is embedded.",
  EXPORT_PNG_SCALE_NAME: "PNG export image scale",
  EXPORT_PNG_SCALE_DESC: "The size-scale of the exported PNG image",
  EXPORT_BACKGROUND_NAME: "Export image with background",
  EXPORT_BACKGROUND_DESC:
    "If turned off, the exported image will be transparent.",
  EXPORT_PADDING_NAME: "Image Padding",
  EXPORT_PADDING_DESC:
    "The padding (in pixels) around the exported SVG or PNG image. Padding is set to 0 for clippedFrame references." +
    "If you have curved lines close to the edge of the image they might get cropped during image export. You can increase this value to avoid cropping. " +
    "You can also override this setting at a file level by adding the <code>excalidraw-export-padding: 5<code> frontmatter key.",
  EXPORT_THEME_NAME: "Export image with theme",
  EXPORT_THEME_DESC:
    "Export the image matching the dark/light theme of your drawing. If turned off, " +
    "drawings created in dark mode will appear as they would in light mode.",
  EXPORT_EMBED_SCENE_NAME: "Embed scene in exported image",
  EXPORT_EMBED_SCENE_DESC:
    "Embed Excalidraw scene in exported image. Can be overridden at a file level by adding the <code>excalidraw-export-embed-scene: true/false</code> frontmatter key. " +
    "The setting only takes effect the next time you (re)open drawings.",
  PDF_EXPORT_SETTINGS: "PDF Export Settings",
  PDF_EXPORT_SETTINGS_DESC:
    "Choose default PDF page size, orientation, tiling, margins, paper color, and alignment.",
  PDF_EXPORT_DEFAULTS_CONTROL_NAME: "Default PDF export layout",
  EXPORT_HEAD: "Auto-export Settings",
  EXPORT_AUTOEXPORT_DESC:
    "Keep exported files synchronized and automatically create SVG, PNG, light, and dark variants.",
  SETTINGS_NAVIGATION_OPEN: "Open",
  SETTINGS_BREADCRUMB_ARIA: "Settings path",
  SETTINGS_RELATED_AUTOEXPORT_DESC:
    "Enable automatic PNG or SVG copies to make those formats available in the inserted-file dropdown.",
  SETTINGS_RELATED_EMBED_TYPE_DESC:
    "Choose whether Excalidraw, PNG, or SVG is inserted when you embed a drawing in a document.",
  EXPORT_SYNC_NAME:
    "Keep the .SVG and/or .PNG filenames in sync with the drawing file",
  EXPORT_SYNC_DESC:
    "When turned on, the plugin will automatically update the filename of the .SVG and/or .PNG files when the drawing in the same folder (and same name) is renamed. " +
    "The plugin will also automatically delete the .SVG and/or .PNG files when the drawing in the same folder (and same name) is deleted. ",
  EXPORT_SVG_NAME: "Auto-export SVG",
  EXPORT_SVG_DESC:
    "Automatically create an SVG export of your drawing matching the title of your file. " +
    "The plugin will save the *.SVG file in the same folder as the drawing. " +
    "Embed the .svg file into your documents instead of Excalidraw making you embeds platform independent. " +
    "While the auto-export switch is on, this file will get updated every time you edit the Excalidraw drawing with the matching name. " +
    "You can override this setting on a file level by adding the <code>excalidraw-autoexport</code> frontmatter key. Valid values for this key are " +
    "<code>none</code>,<code>both</code>,<code>svg</code>, and <code>png</code>.",
  EXPORT_PNG_NAME: "Auto-export PNG",
  EXPORT_PNG_DESC: "Same as the auto-export SVG, but for *.PNG",
  EXPORT_BOTH_DARK_AND_LIGHT_NAME: "Export both dark- and light-themed image",
  EXPORT_BOTH_DARK_AND_LIGHT_DESC:
    "When enabled, Excalidraw will export two files instead of one: filename.dark.png, filename.light.png and/or filename.dark.svg and filename.light.svg<br>" +
    "Double files will be exported both if auto-export SVG or PNG (or both) are enabled, as well as when clicking export on a single image.",
  COMPATIBILITY_HEAD: "Compatibility features",
  COMPATIBILITY_DESC:
    "You should only enable these features if you have a strong reason for wanting to work with excalidraw.com files instead of markdown files. Many of the plugin features are not supported on legacy files. Typical usecase would be if you use set your vault up on top of a Visual Studio Code project folder and you have .excalidraw drawings you want to access from Visual Studio Code as well. Another usecase might be using Excalidraw in Logseq and Obsidian in parallel.",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_NAME: "Linter compatibility",
  DUMMY_TEXT_ELEMENT_LINT_SUPPORT_DESC:
    "Excalidraw is sensitive to the file structure below <code># Excalidraw Data</code>. Automatic linting of documents can create errors in Excalidraw Data. " +
    "While I've made some effort to make the data loading resilient to " +
    "lint changes, this solution is not foolproof.<br><mark>The best is to avoid linting or otherwise automatically changing Excalidraw documents using different plugins.</mark><br>" +
    "Use this setting if for good reasons you have decided to ignore my recommendation and configured linting of Excalidraw files.<br> " +
    "The <code>## Text Elements</code> section is sensitive to empty lines. A common linting approach is to add an empty line after section headings. In case of Excalidraw this will break/change the first text element in your drawing. " +
    "To overcome this, you can enable this setting. When enabled, Excalidraw will add a dummy element to the beginning of <code>## Text Elements</code> that the linter can safely modify.",
  PRESERVE_TEXT_AFTER_DRAWING_NAME: "Zotero and Footnotes compatibility",
  PRESERVE_TEXT_AFTER_DRAWING_DESC:
    "Preserve text after the ## Drawing section of the markdown file. This may have a very slight performance impact when saving very large drawings.",
  SLIDING_PANES_NAME: "Sliding panes plugin support",
  SLIDING_PANES_DESC:
    "Need to restart Obsidian for this change to take effect.<br>" +
    `If you use the <a href="${URLs.GITHUB_COM_DEATHAU_SLIDING_PANES_OBSIDIAN}" target='_blank'>Sliding Panes plugin</a> ` +
    "you can enable this setting to make Excalidraw drawings work with the Sliding Panes plugin.<br>" +
    "Note, that Excalidraw Sliding Panes support causes compatibility issues with Obsidian Workspaces.<br>" +
    "Note also, that the 'Stack Tabs' feature is now available in Obsidian, providing native support for most of the Sliding Panes functionality.",
  EXPORT_EXCALIDRAW_NAME: "Auto-export Excalidraw",
  EXPORT_EXCALIDRAW_DESC: "Same as the auto-export SVG, but for *.Excalidraw",
  SYNC_EXCALIDRAW_NAME:
    "Sync *.excalidraw with *.md version of the same drawing",
  SYNC_EXCALIDRAW_DESC:
    "If the modified date of the *.excalidraw file is more recent than the modified date of the *.md file " +
    "then update the drawing in the .md file based on the .excalidraw file",
  COMPATIBILITY_MODE_NAME: "New drawings as legacy files",
  COMPATIBILITY_MODE_DESC:
    "⚠️ Enable this only if you know what you are doing. In 99.9% of the cases you DO NOT want this on. " +
    "By enabling this feature drawings you create with the ribbon icon, the command palette actions, " +
    "and the file explorer are going to be all legacy *.excalidraw files. This setting will also turn off the reminder message " +
    "when you open a legacy file for editing.",
  LATEX_DEFAULT_NAME: "Default LaTeX formula for new equations",
  LATEX_DEFAULT_DESC:
    "Leave empty if you don't want a default formula. You can add default formatting here such as <code>\\color{white}</code>.",
  LATEX_PREAMBLE_NAME: "LaTeX preamble file (CasE SEnSiTivE!)",
  LATEX_PREAMBLE_DESC:
    "Full filepath to the preamble file, leave empty for default. If the file doesn't exist this option will be ignored.<br><strong>Important:</strong> Requires obsidian reload after change to take effect!",
  NONSTANDARD_HEAD: "Non-Excalidraw.com supported features",
  NONSTANDARD_DESC: `These settings in the "Non-Excalidraw.com Supported Features" section provide customization options beyond the default Excalidraw.com features. These features are not available on excalidraw.com. When exporting the drawing to Excalidraw.com these features will appear different.
    You can configure the number of custom pens displayed next to the Obsidian Menu on the canvas, allowing you to choose from a range of options. Additionally, you can enable a local font option, which adds a local font to the list of fonts on the element properties panel for text elements. `,
  RENDER_TWEAK_HEAD: "Rendering tweaks",
  MAX_IMAGE_ZOOM_IN_NAME: "Maximum image zoom in resolution",
  MAX_IMAGE_ZOOM_IN_DESC:
    "To save on memory and because Apple Safari (Obsidian on iOS) has some hard-coded limitations, Excalidraw.com limits the max resolution of images and large objects when zooming in. You can override this limitation using a multiplicator. " +
    "This means you are multiplying the limit set by default in Excalidraw, the larger the multiplier the better the image zoom in resolution will be, and the more memory it will consume. " +
    "I recommend playing with multiple values for this setting. You know you've hit the wall, when zooming in to a larger PNG image suddenly the image disappears from view. The default value is 1. The setting has no effect on iOS.",
  CUSTOM_PEN_HEAD: "Custom pens",
  CUSTOM_PEN_NAME: "Number of custom pens",
  CUSTOM_PEN_DESC:
    "You will see these pens next to the Obsidian Menu on the canvas. You can customize the pens on the canvas by long-pressing the pen button.",
  EXPERIMENTAL_HEAD: "Miscellaneous features",
  EXPERIMENTAL_DESC:
    "Configure LaTeX defaults, file type indicators, live preview behavior, property suggestions, and the experimental Taskbone OCR integration.",
  EA_HEAD: "Excalidraw Automate",
  EA_GROUP_DESC:
    "Configure Excalidraw Automate scripting, startup and autostart behavior, command links, and settings exposed by installed scripts.",
  EA_DESC:
    "ExcalidrawAutomate is a scripting and automation API for Excalidraw. Unfortunately, the documentation of the API is sparse. " +
    `I recommend reading the <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_BLOB_MASTER_DOCS_API_EXCALIDRAWAUTOMATE_D_TS}">ExcalidrawAutomate.d.ts</a> file, ` +
    `visiting the <a href="${URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN}">ExcalidrawAutomate How-to</a> page - though the information ` +
    `here has not been updated for a long while -, and finally to enable the field suggester below. The field suggester will show you the available ` +
    `functions, their parameters and short description as you type. The field suggester is the most up-to-date documentation of the API.`,
  FIELD_SUGGESTER_NAME: "Enable Field Suggester",
  FIELD_SUGGESTER_DESC:
    "Field Suggester borrowed from Breadcrumbs and Templater plugins. The Field Suggester will show an autocomplete menu " +
    "when you type <code>excalidraw-</code> or <code>ea.</code> with function description as hints on the individual items in the list.",
  ALLOW_JS_FILES_NAME: "Load JavaScript files from the Scripts folder",
  ALLOW_JS_FILES_DESC:
    "When enabled, Excalidraw Automate monitors and runs <code>.js</code> files in the Scripts folder and accepts a <code>.js</code> startup script. " +
    "By default, Obsidian Sync does not sync non-Markdown files, Obsidian does not open <code>.js</code> files for editing, and File Explorer hides them. Enable <b>Sync all other types</b> and <b>Show all file types</b> in Obsidian when needed. If matching <code>.md</code> and <code>.js</code> scripts exist, the Markdown file is used.",
  STORE_SCRIPTS_AS_JS_NAME: "Store downloaded scripts as",
  STORE_SCRIPTS_AS_JS_DESC:
    "Choose the local file type used for new Script Library downloads and updates. This is independent of whether the remote source is <code>.md</code> or <code>.js</code>.",
  SCRIPT_FILE_EXTENSION_MARKDOWN: "Markdown (.md)",
  SCRIPT_FILE_EXTENSION_JAVASCRIPT: "JavaScript (.js)",
  MIGRATE_SCRIPT_FILES_NAME: "Move existing script files",
  MIGRATE_SCRIPTS_TO_JS_BUTTON: "Move existing scripts to .js",
  MIGRATE_SCRIPTS_TO_MD_BUTTON: "Move existing scripts to .md",
  MIGRATE_SCRIPT_FILES_STATUS:
    "{eligible} script file(s) can be moved to {extension}. {skipped}",
  MIGRATE_SCRIPT_FILES_CONFIRM:
    "Back up your vault before continuing.<br><br><b>{count}</b> script file(s) will be renamed to <code>{extension}</code>. Pinned script paths will be updated. {startup} {skipped}",
  MIGRATE_SCRIPT_FILES_STARTUP_INCLUDED:
    "The configured startup script and its setting will also be updated.",
  MIGRATE_SCRIPT_FILES_SKIPPED:
    "{count} same-named .md/.js pair(s) will not be moved.",
  MIGRATE_SCRIPT_FILES_SKIPPED_DETAILS:
    "Skipped {count} script file(s) because the destination already exists:\n{files}",
  MIGRATE_SCRIPT_FILES_NONE: "No eligible script files were found to move.",
  MIGRATE_SCRIPT_FILES_COMPLETE:
    "Moved {count} script file(s) to {extension}.",
  MIGRATE_SCRIPT_FILES_FAILED:
    "Could not move the script files. Completed renames were rolled back where possible.",
  ENABLE_ONLOAD_SCRIPTS_NAME: "Enable onload scripts",
  ENABLE_ONLOAD_SCRIPTS_CONFIRMATION:
    "This file includes an <code>excalidraw-onload-script</code>. Do you want to enable onload scripts?",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_ENABLE: "Enable scripts",
  ENABLE_ONLOAD_SCRIPTS_CONFIRM_DENY: "Do not allow",
  ENABLE_ONLOAD_SCRIPTS_DESC:
    "If enabled, Excalidraw will execute file-level <code>excalidraw-onload-script</code> code in all drawings you open from now on, until you disable this setting. " +
    "This creates a risk if you download markdown files from unknown sources: a malicious actor can use <code>excalidraw-onload-script</code> " +
    "to run any command in Obsidian and potentially transfer data to the internet. Only enable this if you trust the file and its source.",
  AUTOSTART_SCRIPT_PROMPT:
    "wants to run automatically every time you open an Excalidraw drawing. Do you want to allow this?",
  AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT:
    'You can change this later from the Command Palette ("Autostart scripts") or in Settings → Excalidraw Automate → Autostart scripts.',
  AUTOSTART_SCRIPT_ALLOW: "Autostart",
  AUTOSTART_SCRIPT_DENY: "Manual start only",
  AUTOSTART_SCRIPT_ASK_LATER: "Ask every time",
  AUTOSTART_SCRIPTS_HEAD: "Autostart scripts",
  AUTOSTART_SCRIPTS_DESC:
    "Scripts appear here once they ask for permission to run automatically every time a new Excalidraw view opens (running the script once, manually, is what triggers the request). Change a script's setting at any time.",
  AUTOSTART_SCRIPTS_EMPTY: "No scripts have requested autostart permission yet.",
  AUTOSTART_SCRIPT_FAILED_WARNING:
    "This script failed the last time it tried to autostart.",
  ENABLE_COMMAND_LINKS_NAME: "Enable command links (cmd://)",
  ENABLE_COMMAND_LINKS_CONFIRMATION:
    "This link triggers an Obsidian command via <code>cmd://</code>. Do you want to enable command links?",
  ENABLE_COMMAND_LINKS_CONFIRM_ENABLE: "Enable command links",
  ENABLE_COMMAND_LINKS_CONFIRM_DENY: "Do not allow",
  ENABLE_COMMAND_LINKS_DESC:
    "If enabled, Excalidraw will allow links starting with <code>cmd://</code> to execute Obsidian command palette actions in drawings you open from now on, until you disable this setting. " +
    "This creates a risk if you open drawings from unknown sources: a malicious drawing can make a normal click trigger privileged commands. " +
    "Only enable this if you trust the file and its source.",
  STARTUP_SCRIPT_NAME: "Startup script",
  STARTUP_SCRIPT_JS_DISABLED:
    "JavaScript startup scripts are disabled. Enable JavaScript files in Excalidraw Automate settings first.",
  STARTUP_SCRIPT_DESC:
    "If set, Excalidraw will execute the script at plugin startup. This is useful for configuring Excalidraw Automate hooks. Extensionless paths use a Markdown file; <code>.js</code> files are accepted when JavaScript-file loading is enabled.",
  STARTUP_SCRIPT_BUTTON_CREATE: "Create startup script",
  STARTUP_SCRIPT_BUTTON_OPEN: "Open startup script",
  FILETYPE_NAME: "Display type (✏️) for excalidraw.md files in File Explorer",
  FILETYPE_DESC:
    "Excalidraw files will receive an indicator using the emoji or text defined in the next setting.",
  FILETAG_NAME: "Set the type indicator for excalidraw.md files",
  FILETAG_DESC: "The text or emoji to display as type indicator.",
  INSERT_EMOJI: "Insert an emoji",
  LIVEPREVIEW_NAME: "Immersive image embedding in live preview editing mode",
  LIVEPREVIEW_DESC:
    "Turn this on to support image embedding styles such as ![[drawing|width|style]] in live preview editing mode. " +
    "The setting will not affect the currently open documents. You need close the open documents and re-open them for the change " +
    "to take effect.",
  FADE_OUT_EXCALIDRAW_MARKUP_NAME: "Fade out Excalidraw markup",
  FADE_OUT_EXCALIDRAW_MARKUP_DESC:
    "In Markdown view mode, the section after the markdown comment %% " +
    "fades out. The text is still there, but the visual clutter is reduced. Note, you can place the %% in the line right above # Text Elements, " +
    "in this case the entire drawing markdown will fade out including # Text Elements. The side effect is you won't be able to block reference text in other markdown notes, that is after the %% comment section. This is seldom an issue. " +
    "Should you want to edit the Excalidraw markdown script, simply switch to markdown view mode and temporarily remove the %% comment.",
  EXCALIDRAW_PROPERTIES_NAME:
    "Load Excalidraw Properties into Obsidian Suggester",
  EXCALIDRAW_PROPERTIES_DESC:
    "Show Excalidraw properties in Obsidian’s property suggester. Restart the plugin after changing this setting. " +
    "On Obsidian 1.16 or later, registrations last until the plugin unloads. Property types already saved in the vault are kept.",
  FONTS_HEAD: "Fonts",
  FONTS_DESC:
    "Manage vault fonts, Google Fonts, favorites, and offline CJK packs.",
  CUSTOM_FONT_HEAD: "Local font",
  ENABLE_FOURTH_FONT_NAME: "Enable additional font 1",
  ENABLE_FOURTH_FONT_DESC:
    "Enabling this option will add a local font to the font list in the properties panel for text elements. " +
    "Be aware that using this local font may compromise platform independence. " +
    "Files using the custom font might render differently when opened in a different vault or at a later time, depending on the font settings. " +
    "Additionally, the 4th font will default to the system font on excalidraw.com or other Excalidraw versions.",
  ADDITIONAL_FONTS_NAME: "Font collection",
  ADDITIONAL_FONTS_DESC: "Choose which registered fonts appear in the picker. Drawings keep their font references when you hide a font.",
  FONT_FILE_MISSING: "Missing font file",
  FONT_OPERATION_FAILED: "Font operation failed.",
  FONT_ASSET_FOLDER: "Font assets folder",
  FONT_NETWORK: "Font downloads",
  FONT_OFFLINE_ONLY: "Use available fonts only",
  FONT_IMPORT_RESULT: "{count} files could not be registered or moved. Variable fonts need a fixed face. Existing files were kept.",
  FONT_POLICY_OFFLINE: "Use built-in fonts and fonts already in your vault. Font downloads are off.",
  FONT_POLICY_MANUAL_NAME: "Download fonts in Advance",
  FONT_POLICY_MANUAL: "Use the Fonts settings to download Google and CJK fonts to your vault.",
  FONT_POLICY_SESSION_NAME: "Load as needed",
  FONT_POLICY_SESSION: "Fetch Google and CJK fonts when needed. Obsidian can reuse its browser cache. No font files are saved in your vault.",
  FONT_POLICY_CACHE_NAME: "Load and save as needed",
  FONT_POLICY_CACHE: "Fetch Google and CJK fonts when needed and save them in your vault.",
  FONT_SETUP_TITLE: "Set up additional fonts",
  FONT_SETUP_INTRO: "This one-time setup lets you add font files from your vault and save Google and CJK fonts for offline use.",
  FONT_SETUP_STEPS: "Font setup steps",
  FONT_SETUP_STEP_TYPES: "Font types",
  FONT_SETUP_CHOOSE: "Choose your fonts",
  FONT_SETUP_CONTINUE: "Continue",
  FONT_SETUP_LATER: "Set up later",
  FONT_SETUP_BACK: "Back",
  FONT_SETUP_FINISH: "Finish setup",
  FONT_SETUP_DOWNLOAD_MODE: "Download mode after setup",
  FONT_SETUP_DOWNLOADS: "Download when you finish setup",
  FONT_SETUP_RECOMMENDED_DESC: "Recommended. Save all nine for offline use.",
  FONT_SETUP_VAULT_DESC: "Add font files from your vault to the font picker.",
  FONT_KIND_BUILT_IN: "Built-in fonts",
  FONT_KIND_BUILT_IN_DESC: "Included and shared with Excalidraw.com.",
  FONT_KIND_CJK: "CJK fonts",
  FONT_KIND_CJK_DESC: "Chinese, Japanese, and Korean characters for the built-in handwriting font.",
  FONT_KIND_COMPATIBLE: "Excalidraw.com-compatible Google Fonts",
  FONT_KIND_COMPATIBLE_DESC: "Save them in your vault for offline use.",
  FONT_KIND_MORE_GOOGLE: "More Google Fonts",
  FONT_KIND_MORE_GOOGLE_DESC: "Excalidraw.com may show these in a fallback font.",
  FONT_KIND_VAULT: "Vault fonts",
  FONT_KIND_VAULT_DESC: "Fonts you add from files in your vault.",
  FONT_KIND_LEGACY_VAULT_DESC: "Font files in your vault, including your legacy local font.",
  FONT_SYSTEM_TITLE: "System fonts (this device)",
  FONT_SYSTEM_OVERVIEW: "Use installed fonts without copying them into your vault. If another device or SVG viewer cannot access the same face, text and layout may change.",
  FONT_SYSTEM_ACCESS_DESC: "Allow Excalidraw to list installed fonts and read a font file when needed. This access does not upload, copy, or sync your font list or files.",
  FONT_SYSTEM_SHARING_DESC: "Drawings save the selected face name. Other devices need access to the same face and version, or text may use a fallback and change layout. Some installed fonts, including some variable fonts and collections, may be unavailable.",
  FONT_SYSTEM_SVG_DESC: "SVGs use fonts available to the viewer unless eligible font data is embedded. Embedding is off by default and can include font data in files you share.",
  FONT_SYSTEM_UNSUPPORTED: "Obsidian cannot discover system fonts on this device. Add a font file to your vault to use it here.",
  FONT_SYSTEM_ALLOW: "Allow system font access",
  FONT_SYSTEM_REFRESH: "Refresh system fonts",
  FONT_SYSTEM_SHOW: "Include system fonts in the picker",
  FONT_SYSTEM_SHOW_DESC: "Hiding the source keeps saved font choices and lets existing drawings use fonts Excalidraw can already access.",
  FONT_SYSTEM_EMBED: "Embed eligible system fonts in SVGs",
  FONT_SYSTEM_EMBED_DESC: "Enable this only if the fonts’ licenses allow embedding and sharing. Anyone with the SVG may be able to extract the font data. Fonts with unknown or restrictive embedding permissions are excluded.",
  FONT_SYSTEM_DISCONNECT: "Disconnect system fonts",
  FONT_SYSTEM_DISCONNECT_DESC: "Stops Excalidraw’s access on this device. Saved font references remain in drawings and may use a fallback.",
  FONT_SYSTEM_IDLE: "System fonts are available only after you grant access.",
  FONT_SYSTEM_LOADING: "Checking installed fonts…",
  FONT_SYSTEM_READY: "System fonts are available on this device.",
  FONT_SYSTEM_EMPTY: "Obsidian found no accessible system fonts.",
  FONT_SYSTEM_DENIED: "Obsidian denied access to system fonts. You can try again when access is available.",
  FONT_SYSTEM_FAILED: "Couldn’t load system fonts. Try again with this window visible.",
  FONT_SYSTEM_LABEL: "System",
  FONT_SYSTEM_MANAGE: "Manage system fonts",
  FONT_SYSTEM_MANAGE_DESC: "Choose which installed faces appear in the font picker on this device.",
  FONT_SYSTEM_SEARCH: "Search system fonts",
  FONT_SYSTEM_MANAGE_EMPTY: "Refresh system fonts in Fonts settings to see what’s available.",
  FONT_SYSTEM_ACKNOWLEDGE: "I have read and understand these limitations.",
  FONT_SYSTEM_INFO: "About system fonts",
  FONT_SYSTEM_PICKER_MISSING: "This system font is unavailable here. Check font access or refresh the list in Configure fonts.",
  FONT_SYSTEM_EXPORT_WARNING: "Some system fonts will not be embedded in the SVG. Text may look different where those fonts are unavailable.",
  FONT_SHARING: "Drawings save font references. If you share a drawing that uses custom fonts, anyone opening it needs to install those same fonts to see it as intended.",
  FONT_SHARING_WEB: "Excalidraw.com displays built-in fonts and the nine supported Google Fonts. Vault fonts and other Google Fonts use a fallback font.",
  FONT_MANAGE_DOWNLOADS: "Set font download preference",
  FONT_SELECT_ALL: "Show all filtered fonts",
  FONT_CLEAR_SELECTION: "Hide all filtered fonts",
  FONT_VAULT_PENDING: "Fonts with changes: {count}",
  FONT_VAULT_VARIABLE: "Variable font. Choose a fixed-style file to show it in the picker.",
  FONT_SETUP_FINISH_SAVE_ONE: "Finish setup and save 1 font",
  FONT_SETUP_FINISH_SAVE: "Finish setup and save {count} fonts",
  FONT_SETUP_SAVE_CJK: "Setup will also download the CJK extension.",
  FONT_SETUP_MOVE_VAULT: "Selected files will move to the Fonts folder.",
  FONT_SETUP_KEEP_LOCAL: "Your local font will stay in its current folder.",
  FONT_CJK_DOWNLOAD_START: "Starting CJK download…",
  FONT_CJK_COPY_START: "Preparing to copy CJK fonts…",
  FONT_CJK_DOWNLOADING: "Downloading CJK fonts · {done} of {total} subsets",
  FONT_CJK_COPYING: "Copying CJK fonts · {done} of {total} subsets",
  FONT_PICKER_SAVE_OFFLINE: "Save {font} for offline use",
  FONT_PICKER_ENABLE_DOWNLOADS: "To download fonts, change your download preference.",
  FONT_FILTER_VAULT: "Filter font files",
  FONT_DOWNLOADING: "Downloading {font}…",
  FONT_CJK_DOWNLOAD: "Download CJK fonts",
  FONT_COMPATIBLE_STATUS: "{done} of {total} saved for offline use",
  FONT_COMPATIBLE_ALL_STORED: "All compatible fonts are saved for offline use.",
  FONT_MANAGE_OFFLINE: "Manage offline fonts",
  FONT_OFFLINE_LIST_DESC: "Choose which fonts to store in your vault. Drawings may use a fallback if you remove a download.",
  FONT_GOOGLE_PREVIEW_DESC: "Font previews load from Google as you browse.",
  FONT_OFFLINE_CACHE_NOTE: "Fonts used in drawings may be saved again by your download setting.",
  FONT_FILTER_GOOGLE: "Search Google Fonts",
  FONT_NO_GOOGLE_RESULTS: "No matching fonts.",
  FONT_STORE_OFFLINE: "Store offline",
  FONT_LINKED_VAULT_FILE: "Linked vault files",
  FONT_OFFLINE_PENDING: "{save} to download · {remove} to remove",
  FONT_APPLY_CHANGES: "Apply changes",
  FONT_OFFLINE_FAILED: "Couldn’t update {count} fonts. Try again.",
  FONT_OPEN_FOLDER: "Open fonts folder",
  FONT_CUSTOM_BADGE: "Custom",
  FONT_CUSTOM_BADGE_DESC: "Custom fonts may display in a fallback font on Excalidraw.com.",
  FONT_MOVE_FOLDER: "Move folder",
  FONT_FOLDER_CONFLICT: "Choose a folder without conflicting font subfolders.",
  FONT_FILTER_CATEGORY: "Font category",
  FONT_FILTER_ALL_CATEGORIES: "All categories",
  FONT_FILTER_SERIF: "Serif",
  FONT_FILTER_SANS: "Sans serif",
  FONT_FILTER_HANDWRITING: "Handwriting",
  FONT_FILTER_MONOSPACE: "Monospace",
  FONT_FILTER_DISPLAY: "Display",
  FONT_FILTER_STORAGE: "Offline availability",
  FONT_FILTER_ALL_STORAGE: "Any offline status",
  FONT_FILTER_OFFLINE: "Available offline",
  FONT_FILTER_NOT_OFFLINE: "Not saved offline",
  FONT_CJK_STARTUP: "CJK startup options",
  FONT_DOWNLOAD_CATALOG: "Download catalogue",
  FONT_UPDATE_CATALOG: "Update catalogue",
  FONT_MANAGE_VAULT: "Manage vault fonts",
  FONT_SCANNING_VAULT: "Scanning vault fonts…",
  FONT_MOVE_TO_FOLDER: "Move to fonts folder",
  FONT_VAULT_APPLYING: "Updating {path}…",
  FONT_VAULT_REGISTER_FAILED: "Couldn’t add this file to the picker. Try a supported font file with a fixed style.",
  FONT_VAULT_MOVE_CONFLICT: "A file with this name already exists at the destination. Rename one of the files and try again.",
  FONT_VAULT_MOVE_CHANGED: "The file or destination changed. Reopen Manage vault fonts and try again.",
  FONT_VAULT_MOVE_FAILED: "Obsidian couldn’t move this file. Check that the Fonts folder is writable and try again.",
  FONT_CATALOG_UPDATING: "Updating catalogue…",
  FONT_CATALOG_UPDATED: "Catalogue updated.",
  FONT_CATALOG_CURRENT: "Catalogue is already up to date.",
  FONT_CATALOG_FAILED: "Couldn’t download the catalogue. Try again.",
  FONT_NO_VAULT_MATCHES: "No matching vault fonts.",
  FONT_VAULT_VISIBILITY: "Picker visibility",
  FONT_ALL_VAULT_FONTS: "All vault fonts",
  FONT_SHOWN_IN_PICKER: "Shown in picker",
  FONT_HIDDEN_FROM_PICKER: "Hidden from picker",
  FONT_FILE_OPTIONS: "File options",
  FONT_RETRY_OPERATION: "Couldn’t finish. Try again.",
  FONT_GOOGLE_NAME: "Google Fonts",
  FONT_OFFER: "Show in picker",
  FONT_CJK_PROGRESS: "{done} of {total} subsets available · {mb} MB",
  FONT_IMPORT_DOWNLOADED: "Copy existing CJK assets",
  FONT_ALLOW_SVG: "Allow embedding in external SVGs",
  FONT_SVG_EMBED_DESC: "Include the font file so the SVG can display this text on other devices.",
  FONT_SVG_EMBED_RESTRICTED: "This font’s embedding permissions block inclusion in exported SVGs.",
  FONT_SVG_EMBED_FIXED_STYLE: "Use a fixed-style font file for SVG embedding.",
  FONT_SVG_EMBED_UNREADABLE: "Couldn’t read this file’s embedding permissions.",
  FONT_RELINK: "Relink",
  FONT_CONFIRM_GOOGLE: "Confirm Google Fonts match",
  FONT_CONFIRM_GOOGLE_DESC: "Use this regular face for the canonical Google Fonts identity only if you have verified that the typeface and version match. Drawings in other applications may resolve a different copy.",
  ADDITIONAL_FONT_SLOT: "Additional font {number}",
  ADDITIONAL_FONT_EMPTY: "No font selected",
  ADDITIONAL_FONT_MISSING: "Missing font ({path})",
  CONFIGURE_FONTS: "Configure fonts",
  FOURTH_FONT_NAME: "Additional font 1",
  FOURTH_FONT_DESC:
    "Select a .otf, .ttf, .woff, or .woff2 font file from your vault to use as the local font. " +
    "If no file is selected, Excalidraw will default to the Virgil font. " +
    "For optimal performance, it is recommended to use a .woff2 file, as Excalidraw will encode only the necessary glyphs when exporting images to SVG. " +
    "Other font formats will embed the entire font in the exported file, potentially resulting in significantly larger file sizes.",
  OFFLINE_CJK_NAME: "Offline CJK font support",
  OFFLINE_CJK_GROUP_DESC:
    "Keep the previous CJK folder available and choose which installed language subsets to load at startup.",
  OFFLINE_CJK_DESC: `<strong>Changes you make here will only take effect after restarting Obsidian.</strong><br>
     Excalidraw.com offers handwritten CJK fonts. By default these fonts are not included in the plugin locally, but are served from the Internet. 
     If you prefer to keep Excalidraw fully local, allowing it to work without Internet access you can download the necessary <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}" target="_blank">font files from GitHub</a>.
     After downloading, unzip the contents into a folder within your Vault.<br>
     Pre-loading fonts will impact startup performance. For this reason you can select which fonts to load.`,
  CJK_ASSETS_FOLDER_NAME: "CJK Font Folder (cAsE sENsiTIvE!)",
  CJK_ASSETS_FOLDER_DESC: `You can set the location of the CJK fonts folder here. For example, you may choose to place it under <code>Excalidraw/CJK Fonts</code>.<br><br>
    <strong>Important:</strong> Do not set this folder to the Vault root! Do not put other fonts in this folder.<br><br>
    <strong>Note:</strong> If you're using Obsidian Sync and want to synchronize these font files across your devices, ensure that Obsidian Sync is set to synchronize "All other file types".`,
  LOAD_CHINESE_FONTS_NAME: "Load Chinese fonts from file at startup",
  LOAD_JAPANESE_FONTS_NAME: "Load Japanese fonts from file at startup",
  LOAD_KOREAN_FONTS_NAME: "Load Korean fonts from file at startup",
  SCRIPT_SETTINGS_HEAD: "Settings for installed Scripts",
  SCRIPT_SETTINGS_DESC:
    "Some of the Excalidraw Automate Scripts include settings. Settings are organized by script. Settings will only become visible in this list after you have executed the newly downloaded script once.",
  TASKBONE_HEAD: "Taskbone Optical Character Recognition",
  TASKBONE_GROUP_DESC:
    "Configure the optional Taskbone online OCR service for extracting searchable text from drawings and images.",
  TASKBONE_DESC:
    "This is an experimental integration of optical character recognition into Excalidraw. Please note, that taskbone is an independent external service not provided by Excalidraw, nor the Excalidraw-Obsidian plugin project. " +
    "The OCR service will grab legible text from freedraw lines and embedded pictures on your canvas and place the recognized text in the frontmatter of your drawing as well as onto clipboard. " +
    "Having the text in the frontmatter will enable you to search in Obsidian for the text contents of these. " +
    "Note, that the process of extracting the text from the image is not done locally, but via an online API. The taskbone service stores the image on its servers only as long as necessary for the text extraction. However, if this is a dealbreaker, then please don't use this feature.",
  TASKBONE_ENABLE_NAME: "Enable Taskbone",
  TASKBONE_ENABLE_DESC:
    `By enabling this service your agree to the Taskbone <a href="${URLs.WWW_TASKBONE_COM_LEGAL_TERMS}" target='_blank'>Terms and Conditions</a> and the ` +
    `<a href="${URLs.WWW_TASKBONE_COM_LEGAL_PRIVACY}" target='_blank'>Privacy Policy</a>.`,
  TASKBONE_APIKEY_NAME: "Taskbone API Key",
  TASKBONE_APIKEY_DESC:
    `Taskbone offers a free service with a reasonable number of scans per month. If you want to use this feature more frequently, or you want to support ` +
    `the developer of Taskbone (as you can imagine, there is no such thing as 'free', providing this awesome OCR service costs some money to the developer of Taskbone), you can ` +
    `purchase a paid API key from <a href="${URLs.WWW_TASKBONE_COM}" target='_blank'>taskbone.com</a>. In case you have purchased a key, simply overwrite this auto generated free-tier API-key with your paid key.`,

  //HotkeyEditor
  HOTKEY_PRESS_COMBO_NANE: "Press your hotkey combination",
  HOTKEY_PRESS_COMBO_DESC: "Please press the desired key combination",
  HOTKEY_BUTTON_ADD_OVERRIDE: "Add New Override",
  HOTKEY_BUTTON_REMOVE: "Remove",

  //openDrawings.ts
  SELECT_FILE: "Select a file then press enter.",
  SELECT_COMMAND: "Select a command then press enter.",
  SELECT_FILE_WITH_OPTION_TO_SCALE: `Select a file then press ENTER, or ${labelSHIFT()}+${labelMETA()}+ENTER to insert at 100% scale.`,
  NO_MATCH: "No file matches your query.",
  NO_MATCHING_COMMAND: "No command matches your query.",
  SELECT_FILE_TO_LINK: "Select the file you want to insert the link for.",
  SELECT_COMMAND_PLACEHOLDER:
    "Select the command you want to insert the link for.",
  SELECT_DRAWING: "Select the image or drawing you want to insert",
  TYPE_FILENAME: "Type name of drawing to select.",
  SELECT_FILE_OR_TYPE_NEW:
    "Select existing drawing or type name of a new drawing then press Enter.",
  SELECT_TO_EMBED: "Select the drawing to insert into active document.",
  SELECT_MD: "Select the markdown document you want to insert",

  //SelectCard.ts
  TYPE_SECTION: "Type section name to select.",
  SELECT_SECTION_OR_TYPE_NEW:
    "Select existing section or type name of a new section then press Enter.",
  INVALID_SECTION_NAME: "Invalid section name.",
  EMPTY_SECTION_MESSAGE:
    "Type the Section Name and hit enter to create a new Section",

  //EmbeddedFileLoader.ts
  INFINITE_LOOP_WARNING:
    "EXCALIDRAW WARNING\nAborted loading embedded images due to infinite loop in file:\n",

  //Scripts.ts
  SCRIPT_EXECUTION_ERROR:
    "Script execution error. Please find error message on the developer console.",

  //ScriptInstallPrompt.ts
  SCRIPT_INSTALLED_NOTICE: "Installed",
  SCRIPT_INSTALL_ERROR_NOTICE: "Error installing script",
  SCRIPT_STORE_TITLE: "Community scripts",
  SCRIPT_STORE_LOADING: "Loading community scripts...",
  SCRIPT_STORE_MASTERY_TITLE: "Excalidraw Mastery",
  SCRIPT_STORE_MASTERY_DESC: "Master Excalidraw and Visual PKM",
  SCRIPT_STORE_COFFEE_TITLE: "Buy me a coffee",
  SCRIPT_STORE_COFFEE_DESC: "Support continued Excalidraw development",
  SCRIPT_STORE_SCRIPTING_BANNER_ALT: "Automate anything with Excalidraw scripts",
  SCRIPT_STORE_SCRIPTING_BANNER_CAPTION:
    "Create your own Excalidraw scripts. Click here to learn more.",
  SCRIPT_STORE_UPDATES_TITLE: "Updates available",
  SCRIPT_STORE_UPDATES_DESC:
    "Update installed community scripts without hunting through the catalog.",
  SCRIPT_STORE_UPDATE_ALL: "Update all",
  SCRIPT_STORE_UPDATING: "Updating...",
  SCRIPT_STORE_UPDATE_ALL_DONE: "All community scripts are up to date.",
  SCRIPT_STORE_UPDATE_ALL_PARTIAL:
    "Some scripts could not be updated. Failed:",
  SCRIPT_STORE_BROWSE_TITLE: "Browse scripts",
  SCRIPT_STORE_BROWSE_DESC: "Search by name, author, description, or category.",
  SCRIPT_STORE_SEARCH_PLACEHOLDER: "Search community scripts",
  SCRIPT_STORE_CATEGORY_LABEL: "Script category",
  SCRIPT_STORE_ALL_CATEGORIES: "All categories",
  SCRIPT_STORE_ALL_SCRIPTS: "All",
  SCRIPT_STORE_INSTALLED_SCRIPTS: "Installed",
  SCRIPT_STORE_RESULTS: "scripts",
  SCRIPT_STORE_NO_RESULTS: "No scripts found",
  SCRIPT_STORE_NO_RESULTS_DESC: "Try a different search or category.",
  SCRIPT_STORE_DETAILS: "Script details",
  SCRIPT_STORE_FEATURED: "Featured",
  SCRIPT_STORE_BY: "By",
  SCRIPT_STORE_UPDATE_BADGE: "Update",
  SCRIPT_STORE_INSTALLED_BADGE: "Installed",
  SCRIPT_STORE_CHECK_FAILED: "Check failed",
  SCRIPT_STORE_INSTALL: "Install",
  SCRIPT_STORE_UPDATE: "Update",
  SCRIPT_STORE_REINSTALL: "Reinstall",
  SCRIPT_STORE_BACK: "Back to scripts",
  SCRIPT_STORE_VIEW_SOURCE: "View source",
  SCRIPT_STORE_LOCAL_TITLE: "Installed script",
  SCRIPT_STORE_MULTIPLE_COPIES:
    "Multiple managed copies found. Update checks use the first copy below. You can open, move, or uninstall each copy separately.",
  SCRIPT_STORE_PRIMARY_COPY: "Used for update checks",
  SCRIPT_STORE_ADDITIONAL_COPY: "Additional copy",
  SCRIPT_STORE_LOCAL_FILE: "Local file",
  SCRIPT_STORE_OPEN_LOCAL: "Open local file",
  SCRIPT_STORE_OPEN_LOCAL_FAILED: "Could not open the local script file.",
  SCRIPT_STORE_JS_OPEN_NOTE:
    "JavaScript files are not editable in Obsidian by default. If no plugin provides a .js editor, opening this file may hand it off to an external app.",
  SCRIPT_STORE_UNINSTALL: "Uninstall",
  SCRIPT_STORE_UNINSTALLED: "Uninstalled",
  SCRIPT_STORE_UNINSTALL_FAILED: "Could not uninstall",
  SCRIPT_STORE_GROUP_LABEL: "Script group",
  SCRIPT_STORE_GROUP_ROOT: "No group (Downloaded)",
  SCRIPT_STORE_NEW_GROUP_PLACEHOLDER: "New group name",
  SCRIPT_STORE_MOVE_TO_GROUP: "Move",
  SCRIPT_STORE_MOVED_TO_GROUP: "Moved script",
  SCRIPT_STORE_MOVE_FAILED: "Could not move script",
  SCRIPT_INSTALL_PROMPT_FETCH_ERROR:
    "Error opening the Excalidraw Script Store page. " +
    "Please double check that you can access the website. " +
    "I've logged the link in developer console (press CTRL+SHIFT+i)",
  SCRIPT_INSTALL_PROMPT_OPEN_ERROR: "Could not open Script Engine repository",

  //ExcalidrawViewUtils.ts
  MARKER_FRAME_RENDERING_DISABLED_NOTICE:
    "There are hidden marker-frames in the scene.",
  //DRAWING_HAS_BACK_OF_THE_CARD: "There are notes on the back of this drawing.",

  //ExcalidrawData.ts
  FONT_LOAD_SLOW:
    "Loading Fonts...\n\n This is taking longer than expected. If this delay occurs regularly then you may download the fonts locally to your Vault. \n\n" +
    "(click=dismiss, right-click=Info)",
  FONT_INFO_TITLE: "Starting v2.5.3 fonts load from the Internet",
  FONT_INFO_DETAILED: `
      <p>
        To improve Obsidian's startup time and manage the large <strong>CJK font family</strong>, 
        I've moved the CJK fonts out of the plugin's <code>main.js</code>. CJK fonts will be loaded from the internet by default.
        This typically shouldn't cause issues as Obsidian caches these files after first use.
      </p>
      <p>
        If you prefer to keep Obsidian 100% local or experience performance issues, you can download the font assets.
      </p>
      <h3>Instructions:</h3>
      <ol>
        <li>Download the fonts from <a href="${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_RAW_REFS_HEADS_MASTER_ASSETS_EXCALIDRAW_FONTS_ZIP}">GitHub</a>.</li>
        <li>Unzip and copy files into a Vault folder (default: <code>Excalidraw/${CJK_FONTS}</code>; folder names are cAse-senSITive).</li>
        <li><mark>DO NOT</mark> set this folder to the Vault root or mix with other local fonts.</li>
      </ol>
      <h3>For Obsidian Sync Users:</h3>
      <p>
        Ensure Obsidian Sync is set to synchronize "All other file types" or download and unzip the file on all devices.
      </p>
      <h3>Note:</h3>
      <p>
        If you find this process cumbersome, please submit a feature request to Obsidian.md for supporting assets in the plugin folder. 
        Currently, only a single <code>main.js</code> is supported, which leads to large files and slow startup times for complex plugins like Excalidraw. 
        I apologize for the inconvenience.
      </p>
    `,

  //ObsidianMenu.tsx
  GOTO_FULLSCREEN: "Goto fullscreen mode",
  EXIT_FULLSCREEN: "Exit fullscreen mode",
  TOGGLE_FULLSCREEN: "Toggle fullscreen mode",
  TOGGLE_DISABLEBINDING: "Toggle to invert default binding behavior",
  TOGGLE_FRAME_RENDERING: "Toggle frame rendering",
  TOGGLE_FRAME_CLIPPING: "Toggle frame clipping",
  OPEN_LINK_CLICK: "Open Link",
  OPEN_LINK_PROPS: "Open the image-link or LaTeX-formula editor",

  //IFrameActionsMenu.tsx
  NARROW_TO_HEADING: "Narrow to heading...",
  PIN_VIEW: "Pin view",
  DO_NOT_PIN_VIEW: "Do not pin view",
  NARROW_TO_BLOCK: "Narrow to block...",
  SHOW_ENTIRE_FILE: "Show entire file",
  SELECT_SECTION: "Select section from document",
  SELECT_VIEW: "Select view from base",
  ZOOM_TO_FIT: "Zoom to fit",
  RELOAD: "Reload original link",
  OPEN_IN_BROWSER: "Open current link in browser",
  PROPERTIES: "Properties",
  COPYCODE: "Copy source to clipboard",

  //EmbeddableSettings.tsx
  ES_TITLE: "Embeddable Element Settings",
  ES_RENAME: "Rename File",
  ES_ZOOM: "Embedded Content Scaling",
  ES_YOUTUBE_START: "YouTube Start Time",
  ES_YOUTUBE_START_DESC: "ss, mm:ss, hh:mm:ss",
  ES_YOUTUBE_START_INVALID:
    "The YouTube Start Time is invalid. Please check the format and try again",
  ES_FILENAME_VISIBLE: "Filename Visible",
  ES_LOCKED_READING_MODE_HEAD: "Locked Reading Mode",
  ES_LOCKED_READING_MODE_DESC:
    "When enabled, interacting with the markdown embeddable will not switch it to edit mode. This is useful for checklists and habit trackers.",
  LOCK_READING_MODE: "Lock Reading Mode",
  UNLOCK_READING_MODE: "Unlock Reading Mode",
  ES_BACKGROUND_HEAD: "Embedded note background color",
  ES_BACKGROUND_DESC_INFO: "Click here for more info on colors",
  ES_BACKGROUND_DESC_DETAIL:
    "Background color affects only the preview mode of the markdown embeddable. When editing, it follows the Obsidian light/dark theme as set for the scene (via document property) or in plugin settings. The background color has two layers: the element background color (lower layer) and a color on top (upper layer). Selecting 'Match Element Background' means both layers follow the element color. Selecting 'Match Canvas' or a specific background color keeps the element background layer. Setting opacity (e.g., 50%) mixes the canvas or selected color with the element background color. To remove the element background layer, set the element color to transparent in Excalidraw's element properties editor. This makes only the upper layer effective.",
  ES_BACKGROUND_MATCH_ELEMENT: "Match Element Background Color",
  ES_BACKGROUND_MATCH_CANVAS: "Match Canvas Background Color",
  ES_BACKGROUND_COLOR: "Background Color",
  ES_BORDER_HEAD: "Embedded note border color",
  ES_BORDER_COLOR: "Border Color",
  ES_BORDER_MATCH_ELEMENT: "Match Element Border Color",
  ES_BACKGROUND_OPACITY: "Background Opacity",
  ES_BORDER_OPACITY: "Border Opacity",
  ES_EMBEDDABLE_SETTINGS: "Embeddable Markdown Settings",
  ES_USE_OBSIDIAN_DEFAULTS: "Use Obsidian Defaults",
  ES_ZOOM_100_RELATIVE_DESC:
    "The button will adjust the element scale so it will show the content at 100% relative to the current zoom level of your canvas",
  ES_ZOOM_100: "Relative 100%",
  ES_PROPERTIES_VISIBLE_HEAD: "Properties visible",
  ES_PROPERTIES_VISIBLE_DESC:
    "Show document properties (YAML frontmatter) at the top of the embedded file.",
  ES_PROPERTIES_VISIBLE_WARNING:
    "Global Obsidian settings are hiding document properties. This setting cannot reveal them. Please change your Obsidian settings to 'Visible' or 'Source' first.",
  SHOW_PROPERTIES: "Show properties",
  HIDE_PROPERTIES: "Hide properties",

  //Prompts.ts
  PROMPT_FILE_DOES_NOT_EXIST: "File does not exist. Do you want to create it?",
  PROMPT_ERROR_NO_FILENAME: "Error: Filename for new file may not be empty",
  PROMPT_ERROR_DRAWING_CLOSED:
    "Unknown error. It seems as if your drawing was closed or the drawing file is missing",
  PROMPT_TITLE_NEW_FILE: "New File",
  PROMPT_TITLE_CONFIRMATION: "Confirmation",
  PROMPT_BUTTON_CREATE_EXCALIDRAW: "Create EX",
  PROMPT_BUTTON_CREATE_EXCALIDRAW_ARIA:
    "Create Excalidraw drawing and open in new tab",
  PROMPT_BUTTON_CREATE_MARKDOWN: "Create MD",
  PROMPT_BUTTON_CREATE_MARKDOWN_ARIA:
    "Create markdown document and open in new tab",
  PROMPT_BUTTON_EMBED_MARKDOWN: "Embed MD",
  PROMPT_BUTTON_EMBED_MARKDOWN_ARIA:
    "Replace selected element with embedded markdown document",
  PROMPT_BUTTON_NEVERMIND: "Nevermind",
  PROMPT_BUTTON_OK: "OK",
  PROMPT_BUTTON_CANCEL: "Cancel",
  PROMPT_BUTTON_CLOSE: "Close",
  PROMPT_BUTTON_INSERT_LINE: "Insert new line",
  PROMPT_BUTTON_INSERT_SPACE: "Insert space",
  PROMPT_BUTTON_INSERT_LINK: "Insert markdown link to file",
  PROMPT_BUTTON_UPPERCASE: "Uppercase",
  PROMPT_BUTTON_SPECIAL_CHARS: "Special Characters",
  PROMPT_SELECT_TEMPLATE: "Select a template",
  PROMPT_BLANK_DRAWING: "Blank drawing",
  LATEX_SUITE_PLUGIN_SUGGESTION:
    "Install the 'Latex Suite' plugin from Obsidian Community Plugins to enable live preview as you type your equation.",

  //ModifierKeySettings
  WEB_BROWSER_DRAG_ACTION: "Web Browser Drag Action",
  LOCAL_FILE_DRAG_ACTION: "OS Local File Drag Action",
  INTERNAL_DRAG_ACTION: "Obsidian Internal Drag Action",
  PANE_TARGET: "Link click behavior",
  DEFAULT_ACTION_DESC:
    "In case none of the combinations apply the default action for this group is: ",

  //FrameSettings.ts
  FRAME_SETTINGS_TITLE: "Frame Settings",
  FRAME_SETTINGS_ENABLE: "Enable Frames",
  FRAME_SETTIGNS_NAME: "Display Frame Name",
  FRAME_SETTINGS_OUTLINE: "Display Frame Outline",
  FRAME_SETTINGS_CLIP: "Enable Frame Clipping",

  //InsertPDFModal.ts
  IPM_PAGES_TO_IMPORT_NAME: "Pages to import",
  IPM_PAGES_TO_IMPORT_DESC: "E.g.: 1,3-5,7,9-10",
  IPM_SELECT_PAGES_TO_IMPORT: "Please select pages to import",
  IPM_ADD_BORDER_BOX_NAME: "Add border box",
  IPM_ADD_FRAME_NAME: "Add page to frame",
  IPM_ADD_FRAME_DESC:
    "For easier handling I recommend to lock the page inside the frame. " +
    "If, however, you do lock the page inside the frame then the only way to unlock it is to right-click the frame, select remove elements from frame, then unlock the page.",
  IPM_GROUP_PAGES_NAME: "Group pages",
  IPM_GROUP_PAGES_DESC:
    "This will group all pages into a single group. This is recommended if you are locking the pages after import, because the group will be easier to unlock later rather than unlocking one by one.",
  IPM_SELECT_PDF: "Please select a PDF file",

  //Utils.ts
  UPDATE_AVAILABLE: `A newer version of Excalidraw is available in Community Plugins.\n\nYou are using ${PLUGIN_VERSION}.\nThe latest is`,
  SCRIPT_UPDATES_AVAILABLE: `Script updates available - check the script store.\n\n${DEVICE.isDesktop ? `This message is available in console.log (${DEVICE.isMacOS ? "CMD+OPT+i" : "CTRL+SHIFT+i"})\n\n` : ""}Only community scripts stored under the Downloaded folder are checked for updates. Copies elsewhere in your script folder are ignored.`,
  ERROR_PNG_EXPORT: "Could not export PNG.",
  ERROR_PNG_TOO_LARGE:
    "This PNG is too large to export. Try a lower scale, a smaller selection, or SVG.",

  //modifierkeyHelper.ts
  // WebBrowserDragAction
  WEB_DRAG_IMPORT_IMAGE: "Import Image to Vault",
  WEB_DRAG_IMAGE_URL: "Insert Image or YouTube Thumbnail with URL",
  WEB_DRAG_LINK: "Insert Link",
  WEB_DRAG_EMBEDDABLE: "Insert Interactive-Frame",

  // LocalFileDragAction
  LOCAL_DRAG_IMPORT:
    "Import external file or reuse existing file if path is from the Vault",
  LOCAL_DRAG_IMAGE:
    "Insert Image: with local URI or internal-link if from Vault",
  LOCAL_DRAG_LINK: "Insert Link: local URI or internal-link if from Vault",
  LOCAL_DRAG_EMBEDDABLE:
    "Insert Interactive-Frame: local URI or internal-link if from Vault",

  // InternalDragAction
  INTERNAL_DRAG_IMAGE: "Insert Image",
  INTERNAL_DRAG_IMAGE_FULL: "Insert Image @100%",
  INTERNAL_DRAG_LINK: "Insert Link",
  INTERNAL_DRAG_EMBEDDABLE: "Insert Interactive-Frame",

  // LinkClickAction
  LINK_CLICK_ACTIVE: "Open in current active window",
  LINK_CLICK_NEW_PANE: "Open in a new adjacent window",
  LINK_CLICK_POPOUT: "Open in a popout window",
  LINK_CLICK_NEW_TAB: "Open in a new tab",
  LINK_CLICK_MD_PROPS:
    "Show the Markdown image-properties dialog (only relevant if you have embedded a markdown document as an image)",

  //ExportDialog
  // Dialog and tabs
  EXPORTDIALOG_TITLE: "Export Drawing",
  EXPORTDIALOG_TAB_IMAGE: "Image",
  EXPORTDIALOG_TAB_PDF: "PDF",
  // Settings persistence
  EXPORTDIALOG_SAVE_SETTINGS: "Save image settings to file doc.properties?",
  EXPORTDIALOG_SAVE_SETTINGS_SAVE: "Save as preset",
  EXPORTDIALOG_SAVE_SETTINGS_ONETIME: "One-time use",
  // Image settings
  EXPORTDIALOG_IMAGE_SETTINGS: "Image",
  EXPORTDIALOG_IMAGE_DESC:
    "PNG supports transparency. External files can include Excalidraw scene data.",
  EXPORTDIALOG_PADDING: "Padding",
  EXPORTDIALOG_SCALE: "Scale",
  EXPORTDIALOG_CURRENT_PADDING: "Current padding:",
  EXPORTDIALOG_SIZE_DESC: "Scale affects output size",
  EXPORTDIALOG_SCALE_VALUE: "Scale:",
  EXPORTDIALOG_IMAGE_SIZE: "Size:",
  // Theme and background
  EXPORTDIALOG_EXPORT_THEME: "Theme",
  EXPORTDIALOG_THEME_LIGHT: "Light",
  EXPORTDIALOG_THEME_DARK: "Dark",
  EXPORTDIALOG_BACKGROUND: "Background",
  EXPORTDIALOG_BACKGROUND_TRANSPARENT: "Transparent",
  EXPORTDIALOG_BACKGROUND_USE_COLOR: "Use scene color",
  EXPORTDIALOG_INCLUDE_INTERNAL_LINKS: "Export internal links to SVG/PDF?",
  // Selection
  EXPORTDIALOG_SELECTED_ELEMENTS: "Export",
  EXPORTDIALOG_SELECTED_ALL: "Entire scene",
  EXPORTDIALOG_SELECTED_SELECTED: "Selection only",
  // Export options
  EXPORTDIALOG_EMBED_SCENE: "Include scene data?",
  EXPORTDIALOG_EMBED_YES: "Yes",
  EXPORTDIALOG_EMBED_NO: "No",
  // PDF settings
  EXPORTDIALOG_PDF_SETTINGS: "PDF",
  EXPORTDIALOG_PAGE_SIZE: "Size",
  EXPORTDIALOG_PAGE_ORIENTATION: "Orientation",
  EXPORTDIALOG_ORIENTATION_PORTRAIT: "Portrait",
  EXPORTDIALOG_ORIENTATION_LANDSCAPE: "Landscape",
  EXPORTDIALOG_PDF_FIT_TO_PAGE: "Page Fitting",
  EXPORTDIALOG_PDF_FIT_OPTION: "Fit to page",
  EXPORTDIALOG_PDF_FIT_2_OPTION: "Fit to max 2-pages",
  EXPORTDIALOG_PDF_FIT_4_OPTION: "Fit to max 4-pages",
  EXPORTDIALOG_PDF_FIT_6_OPTION: "Fit to max 6-pages",
  EXPORTDIALOG_PDF_FIT_8_OPTION: "Fit to max 8-pages",
  EXPORTDIALOG_PDF_FIT_12_OPTION: "Fit to max 12-pages",
  EXPORTDIALOG_PDF_FIT_16_OPTION: "Fit to max 16-pages",
  EXPORTDIALOG_PDF_SCALE_OPTION: "Use image scale (may span multiple pages)",
  EXPORTDIALOG_PDF_PAPER_COLOR: "Paper Color",
  EXPORTDIALOG_PDF_PAPER_WHITE: "White",
  EXPORTDIALOG_PDF_PAPER_SCENE: "Use scene color",
  EXPORTDIALOG_PDF_PAPER_CUSTOM: "Custom color",
  EXPORTDIALOG_PDF_ALIGNMENT: "Position on Page",
  EXPORTDIALOG_PDF_ALIGN_CENTER: "Center",
  EXPORTDIALOG_PDF_ALIGN_CENTER_LEFT: "Center Left",
  EXPORTDIALOG_PDF_ALIGN_CENTER_RIGHT: "Center Right",
  EXPORTDIALOG_PDF_ALIGN_TOP_LEFT: "Top Left",
  EXPORTDIALOG_PDF_ALIGN_TOP_CENTER: "Top Center",
  EXPORTDIALOG_PDF_ALIGN_TOP_RIGHT: "Top Right",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_LEFT: "Bottom Left",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_CENTER: "Bottom Center",
  EXPORTDIALOG_PDF_ALIGN_BOTTOM_RIGHT: "Bottom Right",
  EXPORTDIALOG_PDF_MARGIN: "Margin",
  EXPORTDIALOG_PDF_MARGIN_NONE: "None",
  EXPORTDIALOG_PDF_MARGIN_TINY: "Small",
  EXPORTDIALOG_PDF_MARGIN_NORMAL: "Normal",
  EXPORTDIALOG_SAVE_PDF_SETTINGS: "Save PDF settings",
  EXPORTDIALOG_SAVE_CONFIRMATION:
    "PDF config saved to plugin settings as default",
  // Buttons
  EXPORTDIALOG_PNGTOFILE: "Export PNG",
  EXPORTDIALOG_PNG_PREPARING: "Preparing PNG export…",
  EXPORTDIALOG_PNG_LARGE_CONFIRM:
    "Export a {width} × {height} PNG? This may take a long time, and some image viewers may be unable to open the result.",
  EXPORTDIALOG_PNG_FULL_SIZE: "Export at full size",
  EXPORTDIALOG_PNG_ENCODING: "Encoding PNG…",
  EXPORTDIALOG_SVGTOFILE: "Export SVG",
  EXPORTDIALOG_PNGTOVAULT: "PNG to Vault",
  EXPORTDIALOG_SVGTOVAULT: "SVG to Vault",
  EXPORTDIALOG_EXCALIDRAW: "Excalidraw",
  EXPORTDIALOG_PNGTOCLIPBOARD: "PNG to Clipboard",
  EXPORTDIALOG_SVGTOCLIPBOARD: "SVG to Clipboard",
  EXPORTDIALOG_PDF: "Export PDF",

  EXPORTDIALOG_PDF_PROGRESS_NOTICE:
    "Exporting PDF. If this image is large, it may take a while.",
  EXPORTDIALOG_PDF_PROGRESS_DONE: "Export complete",
  EXPORTDIALOG_PDF_PROGRESS_ERROR:
    "Error exporting PDF, check developer console for details",

  // Screenshot tab
  EXPORTDIALOG_NOT_AVAILALBE:
    "Sorry, this feature is only available when the drawing is open in the main Obsidian workspace.",
  EXPORTDIALOG_TAB_SCREENSHOT: "Screenshot",
  EXPORTDIALOG_SCREENSHOT_DESC:
    "Screenshots will include embeddables such as markdown pages, YouTube, websites, etc. They are only available on desktop, cannot be automatically exported, and only support PNG format.",
  SCREENSHOT_DESKTOP_ONLY: "Screenshot feature is only available on desktop",
  SCREENSHOT_ERROR: "Error capturing screenshot - see console log",

  //exportUtils.ts
  PDF_EXPORT_DESKTOP_ONLY: "PDF export is only available on desktop",

  //UniversalInsertFileModal.ts
  UIFM_TITLE: "Insert File From Vault",
  UIFM_SECTION_HEAD: "Select section heading",
  UIFM_FRAME_DESC: "Choose the whole scene or a named frame to insert as an image. Select the default to insert the drawing as an embeddable.",
  UIFM_ANCHOR: "Anchor to 100% of original size",
  UIFM_ANCHOR_DESC:
    "This is a pro feature, use it only if you understand how it works. If enabled even if you change the size of the imported image in Excalidraw, the next time you open the drawing this image will pop back to 100% size. This is useful when embedding an atomic Excalidraw idea into another note and preserving relative sizing of text and icons.",
  UIFM_BTN_EMBEDDABLE: "as Embeddable",
  UIFM_BTN_PDF: "PDF as Image",
  UIFM_BTN_IMAGE: "as Image",

  //ReleaseNotes.ts
  RN_WELCOME: "Welcome to Excalidraw",
  FIRST_RUN: `
The Excalidraw Obsidian plugin is much more than "just" a drawing tool. Because it integrates deeply with Obsidian, it opens up a whole new paradigm for Visual Personal Knowledge Management.

<div style="text-align:center;margin-top:10px;">
<a href="${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE}" target="_blank"><img src="${URLs.SKETCH_YOUR_MIND_COM_IMAGES_LOGO_EE_PNG}" style="width:50%;"></a>
</div>

To help you get started without the overwhelm, I highly recommend taking the free **[Excalidraw Essentials](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EE})** mini-course. It cuts through the noise and teaches you the fundamentals in a fast, structured way.

You also don't have to figure it all out alone! Come join the **[Sketch Your Mind Community](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM})** to connect with fellow visual thinkers, share your workflows, and build a frictionless PKM system together.

If you'd like to see what's possible right now, here is a showcase of the key features. To keep abreast of the latest updates and to explore visual PKM, please subscribe to my YouTube channel: [Visual PKM](${URLs.WWW_YOUTUBE_COM_VISUALPKM}).

Thank you & Enjoy!

<div class="excalidraw-videoWrapper">
<a href="${URLs.WWW_YOUTUBE_COM_WATCH}" target="_blank"><img src="${URLs.I_YTIMG_COM_VI_P_Q6AVJGOWI_MAXRESDEFAULT_JPG}" style="width:100%;"></a>
</div>
`,

  //CustomEmbeddable.tsx
  NOTICE_PDF_THEME:
    "PDF theme overridden.\n" +
    "Control via this file's 'excalidraw-embeddable-theme' document property (overrides plugin).\n\n" +
    "Values: dark, light, auto=Excalidraw, default=Obsidian.",

  //EmbeddableActionsMenu.tsx
  BOOKMARK_PAGE: "Save current position in document",
  CAPTURE_PAGE: "Capture current page as image",

  //VersionMismatch.ts
  //WARNING: Do not change the {VAL_RECORDED} and {VAL_ACTUAL} strings, they are replaced by the actual version values at runtime!
  VERSION_MISMATCH_NOTICE: `The version recorded by Obsidian is <b>{VAL_RECORDED}</b>, but the installed Excalidraw code is <b>{VAL_ACTUAL}</b>.`,

  VERSION_MISMATCH_HEADING: "Excalidraw version mismatch",
  VERSION_MISMATCH_CAUSE:
    "This usually happens after a partial sync (e.g. Obsidian Sync Standard) where large files (main.js > 5MB) did not sync, so only <code>manifest.json</code> updated.",
  VERSION_MISMATCH_OPTIONS:
    "Options:<br><b>1.</b> Re-download the plugin (recommended).<br><b>2.</b> Ignore for now.",
  VERSION_MISMATCH_NOTE:
    "Note: Updating version info manually may affect tools that read manifest.json directly (e.g. Plugin Update Tracker, BRAT) until a full reinstall.",
  VERSION_MISMATCH_DISABLE_NAME: "Disable future mismatch warnings",
  VERSION_MISMATCH_DISABLE_DESC:
    "You can re-enable this under: Settings → Excalidraw → Basic → Warn about incomplete plugin updates.",
  VERSION_MISMATCH_REDOWNLOAD: "Re-download plugin",
  VERSION_MISMATCH_IGNORE: "Ignore",

  //InlineLinkSuggester.ts
  INLINE_HINT: "Type [[ to search and insert a link",

  //SuggestionModal.ts
  SUGGESTION_NOMATCH: "No matches found",

  // Excalidraw Extras Gateway Components
  EXTRAS_GATEWAY_COMP_MATHJAX: "MathJax (LaTeX)",
  EXTRAS_GATEWAY_COMP_MERMAID: "Mermaid to Excalidraw",
  EXTRAS_GATEWAY_COMP_PDF: "PDF Export",
  EXTRAS_GATEWAY_COMP_FILESYSTEM: "Local File System Access",

  // Gateway Modals & Texts
  EXTRAS_GATEWAY_TITLE: "Excalidraw Extras Required",
  EXTRAS_GATEWAY_DESC:
    "The '{component}' feature has been moved to the Excalidraw Extras companion plugin to keep Excalidraw lightweight, stay within Obsidian Sync Basic size restrictions, and give you explicit control over the additional libraries and elevated-permission functionality it requires.",
  EXTRAS_GATEWAY_INSTALL_BTN: "Install from Community Plugins",
  EXTRAS_GATEWAY_MANUAL_ENABLE_NOTICE:
    "I had implemented a smoother workflow that allowed Excalidraw Extras to be enabled and disabled automatically when needed. Unfortunately, I was forced to remove that feature after it was flagged by the Obsidian code scanner as a high-risk issue, accompanied by an automated explanation that I believe does not accurately reflect what the code does. Please enable Excalidraw Extras manually in Community Plugins. If you'd like to see a more convenient experience in the future, please consider contacting Obsidian and asking for plugin-developer-friendly support for safe automation workflows, including companion plugin management.",
  EXTRAS_GATEWAY_ENABLE_FEATURE_PERM_BTN: "Enable {component} Permanently",
  EXTRAS_GATEWAY_TEMP_ENABLE_TITLE: "Enable Temporarily",
  EXTRAS_GATEWAY_TEMP_ENABLE_DESC:
    "Turn on the feature temporarily. It will automatically turn off when the timer expires.",
  EXTRAS_GATEWAY_SESSION_ENABLE_DESC:
    "Enable this feature for the current Obsidian session only.",
  EXTRAS_GATEWAY_ENABLE_CURRENT_SESSION: "Enable for this session",
  EXTRAS_GATEWAY_FEATURE_TIMER_EXPIRED:
    "Excalidraw Extras: {component} timer expired. Feature disabled.",
  EXTRAS_GATEWAY_API_MISSING:
    "Excalidraw Extras is enabled, but the API failed to load. Please update the plugin.",
  EXTRAS_GATEWAY_FEATURE_TITLE: "Feature Disabled",
  EXTRAS_GATEWAY_FEATURE_DESC:
    "The '{component}' feature is currently disabled in your Excalidraw Extras settings.",
  EXTRAS_GATEWAY_IGNORE_SESSION: "Ignore for this session",
  EXTRAS_GATEWAY_UPDATE_EXACT:
    "Excalidraw Extras Update Required. {component} requires EXACTLY v{reqVersion} (Found v{currentVersion})",
  EXTRAS_GATEWAY_UPDATE_MIN:
    "Excalidraw Extras Update Required. {component} requires >= v{reqVersion} (Found v{currentVersion})",
  EXTRAS_GATEWAY_COMP_PLUGIN: "Excalidraw Extras Plugin",
  EXTRAS_GATEWAY_UPDATE_TITLE:
    "Excalidraw requires a new version of the Extras plugin",
  EXTRAS_GATEWAY_UPDATE_BTN: "Open Community Plugins",
  // PenSettingsModal.ts
  PEN_SETTINGS_TITLE: "Pen Settings",
  PEN_SETTINGS_HEADING: "Pen settings",
  PEN_SETTINGS_TYPE_NAME: "Pen type",
  PEN_SETTINGS_TYPE_DESC: "Select type of pen",
  PEN_SETTINGS_TYPE_DEFAULT: "Excalidraw Default",
  PEN_SETTINGS_TYPE_HIGHLIGHTER: "Highlighter",
  PEN_SETTINGS_TYPE_FINETIP: "Fine tip pen",
  PEN_SETTINGS_TYPE_FOUNTAIN: "Fountain pen",
  PEN_SETTINGS_TYPE_MARKER: "Marker with Outline",
  PEN_SETTINGS_TYPE_THICK_THIN: "Mindmap Thick-Thin",
  PEN_SETTINGS_TYPE_THIN_THICK_THIN: "Mindmap Thin-Thick-Thin",
  PEN_SETTINGS_APPLY: "Apply New Template",
  PEN_SETTINGS_SCOPE_FREEDRAW_ONLY:
    "Stroke & fill applies to: <b>Freedraw only</b>",
  PEN_SETTINGS_SCOPE_ALL_SHAPES: "Stroke & fill applies to: <b>All shapes</b>",
  PEN_SETTINGS_SCOPE_DESC: `<b>"All shapes"</b> means that if for example, you select a blue pen with dashed fill and then switch to a different tool (e.g. to a line, a circle, an arrow - i.e. not the freedraw tool), those will all have the same blue line and dashed fill.<br><b>"Only applies to the freedraw line"</b> means that if for example you are writing black text, and you select a custom pen (e.g. a yellow highlighter), then after using the highlighter you switch to another tool, the previous settings (e.g. black stroke color) will apply to the new shape.`,
  PEN_SETTINGS_STROKE_CURRENT: "Stroke color: <b>Current</b>",
  PEN_SETTINGS_STROKE_PRESET: "Stroke color: <b>Preset color</b>",
  PEN_SETTINGS_STROKE_DESC:
    "Use <b>current</b> stroke color of the canvas, or set a specific <b>preset color</b> for the pen",
  PEN_SETTINGS_STROKE_SELECT: "Select stroke color",
  PEN_SETTINGS_USE_CANVAS_CURRENT: "Use Canvas Current",
  PEN_SETTINGS_BG_CURRENT: "Background color: <b>Current</b>",
  PEN_SETTINGS_BG_PRESET: "Background color: <b>Preset color</b>",
  PEN_SETTINGS_BG_DESC:
    "Toggle to use the <b>current background color</b> of the canvas; or a <b>preset color</b>",
  PEN_SETTINGS_BG_TRANSPARENT: "Background: <b>Transparent</b>",
  PEN_SETTINGS_BG_COLOR_PRESET: "Color: <b>Preset color</b>",
  PEN_SETTINGS_BG_TRANSPARENT_DESC: "Background has color or is transparent",
  PEN_SETTINGS_BG_COLOR: "Background color",
  PEN_SETTINGS_FILL_STYLE: "Fill Style",
  PEN_SETTINGS_FILL_UNSET: "Unset",
  PEN_SETTINGS_FILL_DOTS: "Dots (⚠ VERY SLOW performance on large objects!)",
  PEN_SETTINGS_FILL_ZIGZAG: "Zigzag",
  PEN_SETTINGS_FILL_ZIGZAG_LINE: "Zigzag-line",
  PEN_SETTINGS_FILL_DASHED: "Dashed",
  PEN_SETTINGS_FILL_HACHURE: "Hachure",
  PEN_SETTINGS_FILL_CROSS_HATCH: "Cross-hatch",
  PEN_SETTINGS_FILL_SOLID: "Solid",
  PEN_SETTINGS_SLOPPINESS: "Sloppiness:",
  PEN_SETTINGS_NOT_SET: "Not Set",
  PEN_SETTINGS_SLOPPINESS_ARCHITECT: "Architect",
  PEN_SETTINGS_SLOPPINESS_ARTIST: "Artist",
  PEN_SETTINGS_SLOPPINESS_CARTOONIST: "Cartoonist",
  PEN_SETTINGS_SLOPPINESS_DESC: "Line sloppiness of the shape fill pattern",
  PEN_SETTINGS_STROKE_WIDTH: "Stroke Width",
  PEN_SETTINGS_STROKE_PRESET_UNSET: "---",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_THIN: "Extra thin",
  PEN_SETTINGS_STROKE_PRESET_THIN: "Thin",
  PEN_SETTINGS_STROKE_PRESET_MEDIUM: "Medium",
  PEN_SETTINGS_STROKE_PRESET_BOLD: "Bold",
  PEN_SETTINGS_STROKE_PRESET_EXTRA_BOLD: "Extra bold",
  PEN_SETTINGS_HIGHLIGHTER: "Highlighter pen?",
  PEN_SETTINGS_PRESSURE: "Pressure sensitive pen?",
  PEN_SETTINGS_PRESSURE_DESC:
    "<b>toggle on</b>: pressure sensitive<br><b>toggle off</b>: constant pressure",
  PEN_SETTINGS_OUTLINE_NONE: "No outline",
  PEN_SETTINGS_OUTLINE_WIDTH: "Outline width",
  PEN_SETTINGS_OUTLINE_DESC:
    "If the stroke has an outline, this will mean the stroke color is the outline color, and the background color is the pen stroke's fill color. If the pen does not have an outline then the pen color is the stroke color. The Fill Style setting applies to the fill style of the enclosed shape, not of the line itself. The line can only have solid fill.",
  PEN_SETTINGS_PF_HEADING: "Perfect Freehand settings",
  PEN_SETTINGS_PF_DOCS: `Read the Perfect Freehand documentation following <a href="${URLs.GITHUB_COM_STEVERUIZOK_PERFECT_FREEHAND}" target="_blank">this link</a>.`,
  PEN_SETTINGS_PF_THINNING: "Thinning",
  PEN_SETTINGS_PF_THINNING_DESC: `The effect of pressure on the stroke's size.<br>To create a stroke with a steady line, set the thinning option to 0.<br>To create a stroke that gets thinner with pressure instead of thicker, use a negative number for the thinning option.`,
  PEN_SETTINGS_PF_SMOOTHING: "Smoothing",
  PEN_SETTINGS_PF_SMOOTHING_DESC: "How much to soften the stroke's edges.",
  PEN_SETTINGS_PF_STREAMLINE: "Streamline",
  PEN_SETTINGS_PF_STREAMLINE_DESC: "How much to streamline the stroke.",
  PEN_SETTINGS_EASING: "Easing function",
  PEN_SETTINGS_EASING_DESC: `An easing function for the tapering effect. For more info <a href="${URLs.EASINGS_NET}" target="_blank">click here</a>`,
  PEN_SETTINGS_SIMULATE_PRESSURE: "Simulate Pressure",
  PEN_SETTINGS_SIMULATE_PRESSURE_DESC:
    "Whether to simulate pressure based on velocity.",
  PEN_SETTINGS_SIMULATE_PRESSURE_ALWAYS: "Always",
  PEN_SETTINGS_SIMULATE_PRESSURE_NEVER: "Never",
  PEN_SETTINGS_SIMULATE_PRESSURE_MOUSE: "Yes for mouse, No for pen",
  PEN_SETTINGS_START_HEADING: "Start",
  PEN_SETTINGS_START_DESC: "Tapering options for the start of the line.",
  PEN_SETTINGS_CAP_START: "Cap Start",
  PEN_SETTINGS_CAP_DESC: "Whether to draw a cap",
  PEN_SETTINGS_TAPER: "Taper:",
  PEN_SETTINGS_TAPER_DESC:
    "The distance to taper. If set to true, the taper will be the total length of the stroke.",
  PEN_SETTINGS_END_HEADING: "End",
  PEN_SETTINGS_END_DESC: "Tapering options for the end of the line.",
  PEN_SETTINGS_CAP_END: "Cap End",
  PEN_SETTINGS_SAVE: "Save Changes",
  PEN_SETTINGS_CANCEL: "Cancel",

  //ObserverManager.ts
  ERROR_ADDING_OBSERVER_MANAGER: "Error adding ObserverManager",

  //PublishOutOfDateFiles.ts
  POODF_TITLE: "Out of date SVG files",
  POODF_CHECK_RECURSIVE: "Check recursive",
  POODF_OPEN_SELECTED: "Open selected",

  //ImageCache.ts
  IMAGE_CACHE_INITIALIZED:
    "Excalidraw image cache is initialized - you may now retry opening your damaged drawing.",

  //carveout.ts
  NEW_DRAWING_TIMEOUT:
    "File not found. New Excalidraw drawing is taking too long to create. Please try again.",
};
