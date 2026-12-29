import {
  getYouTubeThumbnailUrl,
  getYouTubeUrl,
  URLs,
} from "src/constants/safeUrls";

const getYouTubeDiv = (videoId: string) => `
<div class="excalidraw-videoWrapper">
<a href="${getYouTubeUrl(videoId)}" target="_blank"><img src="${getYouTubeThumbnailUrl(videoId)}" style="width:100%;"></a>
</div>
`;

export const RELEASE_NOTES: { [k: string]: string } = {
  Intro: `After each update, you'll see these release notes (you can turn this off in the plugin settings).

I build this plugin as a labor of love. Curious about the philosophy behind it? Check out [📕 Sketch Your Mind](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_SYM}). Want to master Excalidraw? Join [Excalidraw Mastery](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM_EM}). If you find it valuable, say "Thank you", and

<div class="ex-coffee-div"><a href="${URLs.KO_FI_COM_ZSOLT}"><img src="${URLs.CDN_KO_FI_COM_CDN_KOFI3_PNG}" border="0" alt="Buy Me a Coffee at ko-fi.com"  height=45></a></div>
`,
"2.30.2": `
## Obsidian 1.16 mobile fixes
- Fullscreen correctly hides Obsidian’s mobile controls and restores them when you exit fullscreen or switch tabs. [#3131](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3131) [#3133](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3133)

## Amazing new features
- Image reference enhancements: [#3136](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3136)
  - New type: **clippedarea**, including polygon areas.
  - Markdown image preferences lets you choose between **frame** and **clippedframe**, and reference by id or name.
  - "Set link alias" modal renamed to "Copy image reference". The modal now remembers your choices for each kind of selection.
- New **Layer Manager** script by 🙏[@tryingET](${URLs.GITHUB_COM}/tryingET), to reorder, hide, or lock elements. Install it from the **Community Scripts**. [#3122](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3122) 
- Support for extra-large PNG exports. Now you can save large scenes as full-size PNGs. [#3125](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3125)

## Also improved
- Drawing embeds pasted onto another canvas keep their 100% size anchor.
- Embedded notes in drawings load their light and dark styling more reliably. [#3133](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3133)
- Temporarily disable/enable context menu on mobile devices, available via the Obsidian Command Palette, is fixed. [#3132](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3132)
`,
"2.30.1": `
## New and improved
- **System fonts on desktop.** In **Configure fonts**, select **Allow system font access**, then **Manage system fonts** to add installed fonts to the picker. Drawings may use a fallback on devices missing the font, and you can opt in to embedding eligible fonts in SVG exports. [#3111](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3111)
- **Delete visual resources.** Use **Delete** in the Visual Resource Manager to delete vault files or remove stencils from their libraries, individually or in a batch. [#3116](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3116)
- **Insert the whole scene.** Choose **Whole scene** in **Insert Any File** or in the Visual Resource Manager’s frame list to insert the entire drawing even when it has a thumbnail frame. [#3109](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3109)
- **Desktop layouts.** The Library sits below the action buttons in Desktop, Compact, and Tray. Desktop Tray also adds **Quick search** to the font picker.
- **Narrow drawing panes.** Diamond, Line, and Sticky note are the first tools to move into **More tools** as the toolbar runs out of space, including in desktop Tray. [#13013](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/13013)

## Fixed
- Excalidraw fullscreen hides Obsidian’s native mobile controls until you exit. [#3131](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3131)
- Visual Resource Manager includes bottom padding to stay clear of Obsidian’s status bar. [#3117](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3117)
- Small inline drawing embeds keep their place in the surrounding text when the embed toolbar appears on desktop. [#3117](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3117)
- Obsidian’s **Close** command (CMD/CTRL+W) saves edits to a Markdown image before closing its popout. [#3117](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3117)
- Clicking an arrow label selects its arrow even when the label overlaps another shape, and Alt/Option-dragging a selected arrow by its label duplicates it. [#12957](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12957)
- Shape properties show the position and size of the current selection, including when you select individual elements within a group. [#13020](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/13020)
`,
"2.30.0": `
${getYouTubeDiv("ocZ42aXcBMg")}

## New and improved
- **Unlimited custom fonts.** Open **Configure fonts** at the bottom of the font picker in the scene to preview and manage vault fonts, filter and save Google Fonts for offline use, and download the CJK handwriting extension. The **Custom** tag identifies fonts that may fall back to default fonts on Excalidraw.com.
- **Visual Resource Manager.** Browse thumbnails of icons, excalidraw drawings, named frames, stencils, Lucide icons, and raster images (png, jpg, gif, etc.). Organize items with Collections and insert visual assets into Excalidraw, Markdown, or Obsidian Canvas.
- **Insert Any File** now inserts files with a single available format directly, no more unnecessary confirmation clicks. For nested excalidraw drawings, if available,choose a named frame from the insert dialog.
- Edit a selected LaTeX formula with its pencil button. Set its default ink from the stroke color picker. New formulas use the current stroke color.
- Hide the drawing embed toolbar in Markdown Reading view and Live Preview from the plugin embed settings. [#3070](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3070)
- **Quick open Excalidraw drawing.** Search only drawings by name, path, or alias, with recently opened drawings first. Ctrl/Cmd+Enter opens a new tab and Ctrl/Cmd+Alt+Enter opens a popout window. [#1078](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/1078)

## New from Excalidraw.com
- **Pie wedges.** Select an ellipse and choose **Convert to pie slice** from the context menu or command palette, then drag the slice’s straight edges to rotate it or adjust how much of the ellipse it covers. [#12849](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12849)

## New in ExcalidrawAutomate
- Excalidraw Automate scripts can render saved Markdown drawing embeds as SVG or PNG with the same thumbnail, frame, and sizing rules as Obsidian.
  \`\`\`ts
  async renderMarkdownDrawingEmbed(
    linkText: string,
    options: DrawingEmbedExportOptions,
  ): Promise<DrawingEmbedExportResult | null>;
  \`\`\`

## Fixed and regressions
- Touch scroll the Tools panel and markdown documents without accidentally triggering the press-and-hold action, to pin scripts and open drawings.
- Ctrl/Cmd+S while editing text saves the current drawing once. [#3069](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3069)
- Drawings that open in Markdown embed as drawings unless \`excalidraw-embed-md\` is also enabled in document properties. Page Preview honors the hover setting again.
- Markdown images estimate their size more accurately, and fit their rendered content more closely. Existing images can change height when they are rendered again. [#3080](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3080)
- Converting excalidraw.com drawings to Obsidian-Excalidraw markdown preserves text, links, and embedded attachments. [#2724](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2724)
- Pasting an edited LaTeX equation into a drawing that already contains the earlier formula keeps both versions independent. [#2642](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2642)
`,
"2.29.4": `
## New and improved
- Choose whether the Excalidraw sidepanel opens in the sidebar or a separate desktop window under **Excalidraw appearance and behavior → UI Modes**. [#3053](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUE_3053})
- Copy selected canvas elements for an agent to edit, including their bound labels and exact drawing targets. [CLI #3](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI_ISSUE_3}) CLI agents can also insert linked drawing images and create longer filled line contours.
- Scripts can convert between lines and free-draw strokes while preserving curved paths, and join compatible line sections. [CLI #6](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_CLI_ISSUE_6}) Custom free-draw styling can look different on excalidraw.com.
`,
"2.29.3": `
## New and improved
- Choose OpenAI reasoning effort per text model and use updated AI model recommendations on new installs. ExcaliAI uses the selected model's effort. [#3056](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3056).
- Optionally use device-local Obsidian SecretStorage for AI and Taskbone API keys, alongside the existing obfuscated vault settings. [#2969](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2969).
- Create a **New Drawing** from empty tabs. Hide this action and the ribbon icon independently in settings. [#3047](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3047).
- PNG fullscreen previews open faster, then sharpen in the background while preserving zoom and pan.
- Press P again while using the pen to return to the selection tool. [#3044](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3044).
- Configure nested excalidraw images directly in the scene: choose a view, padding and original-size anchoring, then update one image or all copies of the same drawing.
- Choose a named frame or marker frame as the drawing thumbnail, pick frames from embed controls, and use **Navigate to frame** to jump within a drawing. Named frames are listed in the document's \`excalidraw-anchors\` property. [#3042](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3042).
- Adjust outer padding for thumbnails, whole scenes and frames, or expand the captured area of \`area=\` drawing embeds from their Live Preview toolbar. Preview changes with the slider, then close it to save; Escape cancels. Inspired by 🙏[Evgene-Kopylov](${URLs.GITHUB_COM}/Evgene-Kopylov) [#2868](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2868).

## New and improved from Excalidraw.com
- **Keep editing across apps.** Switching to another app and back no longer ends text editing. [#12675](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12675).
- **Flowchart navigation.** Alt/Option+arrow keys choose nearby nodes more predictably, including in uneven layouts. [#12646](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12646).
- **Drawing minimap and zoom menu.** Navigate large drawings with the minimap beside the zoom level on desktop/tablet, or select the zoom level for zoom-to-fit and zoom-to-selection. [#12605](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12605).
- **Text wrapping.** Drag the sides of standalone text while editing to set its wrap width, or toggle auto-resize with Alt/Option+W. [#12634](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12634), [#12672](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12672).
- **Zoom while editing.** Keyboard zoom keeps the text cursor in place on screen. [#12622](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12622).
- **Steadier text.** Center- and right-aligned text no longer jumps while typing at different zoom levels. [#12623](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12623).
- **Wrap and unwrap.** W includes enclosed elements when framing a selection and keeps existing shapes when detaching their text. [#12638](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12638).
- **Smoother large drawings.** Pan large scenes and draw frames around large groups with less lag. [#12489](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12489), [#12692](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12692).
- **Toolbar hints.** Your **Preferences → Toolbar hints** choice is now saved with each drawing. [#12165](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12165).

## Fixed
- Scroll embedded Markdown directly in reading mode, including when **Lock to reading mode** is enabled. [#3055](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3055).
- Drawing embed controls appear in Live Preview tables and remain reachable in phone Reading view. [#3049](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3049).
- Drawing embeds render reliably in long notes in Reading view and with relative links in Live Preview. [#3039](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3039), [#3040](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3040).
- Insert files with malformed aliases, and embed Markdown headings containing links or formatting. [#2257](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2257), [#2303](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2303).
- Ctrl/Cmd+Shift+S no longer opens the unintended standalone Save As dialog in a focused drawing. Use the export menu to save a legacy Excalidraw file externally. [#2714](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2714).
- SVG exports to the vault and clipboard now honor the option to remove internal links.
`,
"2.29.2": `
## New and improved
- Resize exclidraw embeds in Live Preview, edit their embed syntax, or open a fullscreen preview and the editable drawing.
- Mermaid now converts Gantt, quadrant and timeline charts to editable elements and uses elbow connectors for flowcharts. Update **Excalidraw Extras** to use the new converter.
- With K-Plex 0.4.2 or newer enabled, complete k-plex ontology fields in element links and text element using your configured triggers (e.g.: ":::"), then continue with \`[[note]]\` completion inside parentheses or square brackets for inline ontology.
- **Mindmap Builder.** Enter a LaTeX formula as a node to render it as an image node; editing the node restores its Markdown equation source.
- Paste code blocks as interactive embeddables or editable Markdown images, and optionally remember your choice. Code images adapt to their content up to 800 px wide and wrap long lines without scrollbars.

## Fixed
- Exporting Markdown notes with embedded Excalidraw frames to PDF no longer hangs while preparing the document.
- Empty settings records now trigger recovery instead of silently resetting preferences and script settings.
- Extracting a local Markdown image to a note now defaults to the drawing's folder. You can still choose another destination. [#3009](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3009)
- The exit-Zen button no longer overlaps the zoom indicator, including in narrow panes. [#3000](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3000)
- Ctrl/Cmd+S while editing text now submits the text and force-saves the current drawing instead of opening standalone export. [#2941](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2941)
- Newly pasted code-block cards now fit their rendered content while preserving their width and later manual resizing. [#2894](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2894)
`,
"2.29.1": `
## New and improved
- **Choose new-file destinations.** The new-file dialog includes editable folder and filename fields. Companion plugins can also build template selectors through ExcalidrawAutomate.
- **Editable Lucide icons.** Obsidian uses [Lucide](${URLs.LUCIDE_DEV}) icons, now available as editable Excalidraw strokes. Search and insert them from the command palette "Insert Lucide Icon" or image menu. Also available to CLI agents and scripts through \`ea.addLucideIcon()\`. [#3019](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/3019)
- **Mermaid diagrams.** Migrated to Obsidian's new [Pele](${URLs.GITHUB_COM_OBSIDIANMD_PELE}) library. Thank you, [kepano](${URLs.GITHUB_COM_OBSIDIANMD_PELE_COMMITS_AUTHOR_KEPANO})! The new SVG importer brings diagram types not yet supported by Mermaid-to-Excalidraw into your scene as editable Excalidraw strokes. Update **Excalidraw Extras** to use the updated converter.
- **SVG imports.** Import editable shapes and text from the image menu, or convert an SVG image already in your drawing. [#3018](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3018)
- **CLI image previews.** Agents can inspect images and request smaller previews without changing the originals. [#3004](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/3004)
- **Mindmap Builder.** Copy your K-Plex canvas as Mindmap Builder Markdown, ready to paste into Excalidraw. Mindmap Builder also accepts Mermaid mindmap syntax from the clipboard. [#2996](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2996) Its floating input hides in view mode and returns when editing resumes.

## Fixed
- Adding links to text or shape labels no longer breaks undo history.
- Resized and cropped Markdown images retain their dimensions and crops when edited. [#2947](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2947)
- Fullscreen works in nested workspace splits and restores the surrounding panes on exit. [#2743](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2743)
- Image drops honor modifier-key actions, and YouTube thumbnails retain their video links. [#2967](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2967)
- Settings no longer create unnecessary backup or Git updates when nothing has changed.
`,
"2.29.0": `
${getYouTubeDiv("H64AW1l-ae4")}

## New
- **Excalidraw CLI for AI agents.** Local AI agents can create, edit, inspect, and export drawings, and run trusted scripts. Requires Obsidian 1.12.2+ with CLI enabled. Select **Excalidraw: Show CLI and agent instructions** to get started. [#2988](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2988)
- **Better image attachments.** Pasted and dropped images now follow Obsidian attachment rules, including compatible attachment-management plugins. [#2964](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2964)

## New from Excalidraw.com
- **Wrap or unwrap with W.** Put text inside a shape, detach labels, or wrap selected elements in a frame. Press W again to reverse the action. [#12264](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12264)
- **Select overlapping elements.** Alt-click to cycle through stacked objects. [#12237](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12237)
- **Smarter duplication.** Duplicated numbered labels and list items automatically advance their numbering. You can also Alt-drag to duplicate text while editing it. [#12189](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12189) [#12219](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12219)
- **Better cropping and resizing.** Shift maintains image crop proportions, Alt crops from the center, and double-clicking a crop handle restores an edge. Corner resizing for text is more intuitive. [#12260](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12260) [#12262](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12262)
- **Improved frames.** Edge-aligned elements are included correctly, clipping is more consistent, and cutting a frame includes its contents (deleting a frame still leaves them behind). [#12270](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12270)
- Google Drive videos start playing when you activate their embeds. [#12246](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12246)

## Fixed
- **Text undo/redo.** Editing after undo or redo no longer restores outdated text, and closing an unchanged editor preserves redo history. [#2976](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2976)
- **Markdown embeds.** Fixed blank or interrupted drawing embeds, nested and self-referencing drawing images, and back-of-the-note embeds showing the full drawing instead of the linked section. [#2953](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2953) [#2979](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2979) [#2931](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2931)
- **Grouped links.** Ctrl/Cmd-click selects the intended group member first; a second click follows that element's link. [#2989](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2989)
- **LaTeX in popouts.** Fixed cursor placement and keyboard selection when editing formulas in a separate window. [#2970](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2970)
- Middle-mouse panning over a text editor no longer ends text editing or multiplies the movement. [#12244](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12244)

## Excalidraw Automate
- Scripts can use the new CLI through ea.executeCLI() and create drawings at an exact path with ea.create().
`,
"2.28.1": `
Re-released due to a minor deployment hiccup, hopefully fixed now.
`,
"2.28.0": `
**Note to ExcaliBrain users:** Update ExcaliBrain. Excalidraw 2.28.0 breaks compatibility with ExcaliBrain v0.2.18.

## New
- A brand new and improved Community Script Store. [#2944](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2944)
- When you copy the Markdown Image SVGs for Image CSS AI prompting, the SVG now replace embedded base64 images and fonts with short placeholders, making them smaller and easier to share with agents.

## New from Excalidraw.com
- Create sticky notes with the new **Sticky note** tool or the **N** shortcut. [#12064](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12064)
- Right click panning. [#12110](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12110)
- Customize font toppicks by drag and drop. To set them as default save your toppick choices as a template. [#12160](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/12160)

## Fixed / Refactored
- Lasso tool was not available in the More Tools menu in Tray Mode [#2937](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2937)
- \`.excalidraw\` drawings with embedded binary images now render those images when opened into an already-used Excalidraw tab. [#2929](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2929)
- Descriptions in settings no longer disappear when you revisit a settings page from search results. [#2935](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2935)
- Improved saving and backupts. [#2933](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2933)
- Fixed a bug where, with *"Render Excalidraw as Image in Obsidian PDF Export"* enabled, exporting a Hybrid Note (an Excalidraw drawing with your own Markdown content alongside it) to PDF could render blank sections wherever a regular image (or other non-Excalidraw) embed appeared on the Markdown side. [#2292](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2292), 🙏[bluechallenge](${URLs.GITHUB_COM}/bluechallenge) [#2936](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_PULL}/2936)
- Selection rectangles in popout windows are no longer positioned incorrectly when displays use different DPI settings. [#2940](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2940)

## New/Fixed in Excalidraw Automate

- Updated the [ea-script-template](${URLs.GITHUB_COM}/zsviczian/ea-script-template). Read [EA Script prompting with AI is magical](${URLs.COMMUNITY_SKETCH_YOUR_MIND_COM}/t/10977)
- Enhancements to support K-Plex and ExcaliBrain integration.
  \`\`\`ts
  public async toggleViewMode(view: View): Promise<View | null>;
  registerViewLinkClickHook(hook: ViewLinkClickHook): () => void;
  viewZoomToFit(): void;
  clearViewDirty(): void;
  registerThisAsViewEA(): boolean;
  deregisterThisAsViewEA(): boolean;
  \`\`\`
- Excalidraw view state accepts one-shot \`mode: "view" | "edit"\` and \`zoomToFit: true\` options. This lets host integrations open a drawing in its intended mode without polling the React canvas.
- Link-open callbacks now receive a usable native event even when an upstream synthesized event omitted it.
- Scripts can create native sticky notes, including automatically fitted labels:
  \`\`\`ts
  addStickyNote(topX: number, topY: number, text: string, formatting?: {width?: number; height?: number; fontSize?: number; fontFamily?: number; textAlign?: "left" | "center" | "right"; textVerticalAlign?: "top" | "middle" | "bottom";}, id?: string): string;
  \`\`\`
- Unbound arrows created with Excalidraw Automate's \`addArrow()\` no longer contain incomplete binding data that could cause an error when selected.

`,
"2.27.3": `
## Fixed and updated
- Fixed slow vault startup when the Excalidraw Sidepanel was left open when closing Obsidian.
- Markdown Images
  - Local Markdown images copied between drawings now always retain their back-of-note text, render correctly after reopening, and no longer trigger repeated deletion confirmations.
  - You can now set the default behavior for back-of-the-note text when deleting a local Markdown image. You can change or reset this choice in plugin settings.
  - Converting local Markdown images to embeddables and back:
    - Works more reliably during rapid edits. The Markdown image sidepanel also correctly follows the converted element.
    - Image appearance settings are now preserved when converting an image to an embeddable and back.
  - Unchanged Markdown images now retain their already-rendered image during scene reloads, avoiding flicker and unnecessary rendering.
  - External Markdown image sources are now checked when a drawing regains focus and when validating cached nested drawings.
- New command panel action: *"Refresh selected image or all images in the current drawing"*. This invalidates the image cache and regenerates the selected image or all images in the current drawing.
- Bucket fill color palette now matches the custom palette for the element background, if available.
- Excalidraw stroke and element background color top-picks drag and drop did not work in Obsidian popout windows.

## New
- Slideshow script now includes an improved slide sorter, support for setting slide titles, and other UX improvements.
- The Deconstruct selected elements script now checks for invalid characters in file names and allows deconstructed items to be saved directly in the vault root folder.

## New in Excalidraw Automate
- Excalidraw Automate scripts can now opt into strict LaTeX validation with \`{ throwOnError: true }\` in \`addLaTex()\` and \`tex2dataURL()\`. This allows scripts to catch and display MathJax errors. Requires Excalidraw Extras 0.1.0. [#2](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_EXTRAS_ISSUES}/2)
`,
"2.27.2": `
## Fixed
- Canvas properties (tray and desktop UI modes) and the element properties (tray-mode only) were moved to the top left corner of the Obsidian workspace when changing tabs.
- Back of the note cards did not display if the filename included "?" character on MacOS.

`,
  "2.27.1": `
## Fixed
- Small technical hiccup during the deployment of 2.27.0

## New from Excalidraw.com
- This unfortunate hiccup has made it possible to squeeze in one more new feature: Movable arrow labels in Excalidraw!
`,
  "2.27.0": `
${getYouTubeDiv("am2HOlbYsxI")}

## New
- On Obsidian 1.13 and newer, Excalidraw now uses Obsidian's searchable, multi-page settings organized into clearer sections with breadcrumbs and clickable links between related options.
  - If you prefer the previous experience you can turn off **Use searchable settings** at the top of Excalidraw settings and restart Obsidian. Older Obsidian versions continue using the legacy single-page layout automatically.
  - Settings exposed by installed Excalidraw Automate scripts have moved to **Excalidraw Automate → Settings for installed scripts**.
- Excalidraw Automate can optionally load and monitor JavaScript (\`.js\`) files in the Scripts folder, use an explicit \`.js\` ExcalidrawStartup script, and store Script Library downloads as either Markdown or JavaScript. Existing scripts can be moved between the two formats while updating startup and pinned-script paths. [#2901](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2901)
- Markdown notes created from unresolved links in a drawing now follow Obsidian's **Default location for new notes** setting. [#2916](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2916)

## New from Excalidraw.com
- Improved bucket tool and eyedropper support. [#11849](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/11849)
- Lasso selection now respects box selection mode: contain or overlap. [#11862](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/11862)
- Customize color-picker top picks by dragging colors onto the strip; right-click the strip to reset it. [#11872](${URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_PULL}/11872)

## Fixed
- Downloading very large SVG or PNG exports now avoids base64 conversion, substantially reducing peak memory use and preventing Electron renderer crashes on image-heavy drawings.
- Moving a dirty drawing out of a popout window now safely transfers and persists its latest edits from the replacement main-window view.
- Converting a legacy ".excalidraw" drawing now persists its embedded images as vault attachments during conversion, before the source file can be removed. [#2898](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2898)
- Entering text editing no longer scans and sorts the entire vault for link suggestions; file-link candidates are loaded only after typing \`[[\`. [#2907](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2907)
- Settings changes are saved promptly without collapsing sections or interrupting fast typing. Writes are serialized, and Excalidraw keeps a device-local recovery copy so an empty or corrupted synchronized **data.json** cannot silently erase a large settings configuration.
- Text-to-diagram chat history is visible again, so saved chats can be restored or deleted.
- Stencil-library JSON is now tab-indented for cleaner Git diffs. [#2883](${URLs.GITHUB_COM_ZSVICZIAN_OBSIDIAN_EXCALIDRAW_PLUGIN_ISSUES}/2883)

## Maintenance
- This is one of the Plugin's largest internal maintenance releases ever. The settings system, persistence pipeline, plugin lifecycle, runtime packaging, and several major managers were reorganized into clearer, independently maintained components. On the surface the plugin works as before, but the foundation is substantially safer for future features and fixes.
- The embedded Excalidraw runtime now uses a modern ESM-source build and React 19 instead of the retired UMD pipeline.
- Drawings with many cached embedded files load more efficiently by avoiding redundant cache rewrites, SVG reconstruction, image measurement, hashing, and normalization. Cached and direct images can appear before slower generated drawings, while drawing backups remain protected.
- Removed unused code and the obsolete Draw.io/Diagram integration, and retired the non-functional Create DrawIO file script.

## New in Excalidraw Automate
- Added area-bounded view exports for image-heavy scenes. \`createViewSVG()\` and the new \`createViewPNG()\` accept \`exportArea: {x, y, width, height}\`, filter out off-area elements and unused image payloads, retain required bound elements, and crop to the requested viewport. Both methods also support a complete \`elementsOverride\` export set.
- Added \`getElementsIntersectionArea()\` for explicitly selecting elements whose rendered bounds intersect an area. The existing \`getElementsInArea()\` method remains available as a backward-compatible alias.
- \`setView(null)\` now explicitly clears \`ea.targetView\`. Use \`setView()\` or \`setView("auto")\` when you want EA to select a sensible default drawing.
- Scripts can register custom buttons in the selected-element context menu:
\`\`\`ts
registerElementActionProvider(getActions: (element: ExcalidrawElement) => readonly {id: string, title: string, icon: string, action: () => void}[]): (() => void) | null;
\`\`\`
- Scripts can request permission to run automatically whenever an Excalidraw view opens. Manage permissions with the **Autostart scripts** command or under Excalidraw Automate settings:
\`\`\`ts
registerAutostart(message?: string): Promise<"allow" | "deny" | "pending">;
\`\`\`
- Pass an optional message to explain what the script does during autostart. It appears between the permission question and the settings hint.
- Scripts can release listeners, timers, observers, and other external resources with EA-owned cleanup:
\`\`\`ts
registerCleanup(cleanup: () => void): () => void;
\`\`\`
- Scripts can distinguish \`manual\`, \`plugin-startup\`, \`view-autostart\`, \`sidepanel-restore\`, \`sidepanel-reload\`, and \`drawing-onload\` execution through \`utils.executionSource\`. Compilation caching is transparent and does not retain script runtime state.
`,
};
