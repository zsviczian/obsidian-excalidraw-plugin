import { URLs } from "src/constants/safeUrls";

type SuggesterInfo = {
  field: string;
  code: string;
  desc: string;
  after: string;
};

const hyperlink = (url: string, text: string) => {
  return `<a onclick='window.open("${url}")'>${text}</a>`;
};

const EMBEDDABLE_MDCUSTOMPROPS = `type EmbeddableMDCustomProps = {<br>useObsidianDefaults: boolean;<br>backgroundMatchCanvas: boolean;<br>backgroundMatchElement: boolean;<br>backgroundColor: string;<br>backgroundOpacity: number;<br>borderMatchElement: boolean;<br>borderColor: string;<br>borderOpacity: number;<br>filenameVisible: boolean;<br>};<br>`;

export const EXCALIDRAW_AUTOMATE_INFO: SuggesterInfo[] = [
  {
    field: "addLucideIcon",
    after: "",
    code: "addLucideIcon(options: LucideIconOptions): LucideIconResult;",
    desc: "Synchronously appends one installed Lucide icon (database or lucide-database) to this workbench as a fresh outer group. Options: icon, x/y (nominal viewport origin, default 0), size (longest side, default 96), strokeColor/roughness/opacity (EA style defaults), strokeWidth (optional final scene units). Returns canonical icon, groupId, elementIds, warnings and viewport. Throws atomically for invalid/unknown/empty/omitted geometry. Does not insert, save, clear, change style or create image assets; call addElementsToView separately. Later resizing follows normal group behavior.",
  },
  {
    field: "importSVG",
    code: "importSVG(svgString: string): boolean;",
    desc: "Synchronously appends editable SVG geometry and text (including plain Mermaid HTML labels) to this EA workbench. Does not insert, save or clear existing elements. Returns false without appending on malformed, unsafe or excessive input. Fonts, complex text layout and other limited SVG features import with approximation/omission notices: see src/shared/svgToExcalidraw/readme.md. Call addElementsToView() separately to insert.",
    after: "",
  },
  {
    field: "executeCLI",
    code: "executeCLI(request: ExcalidrawCLIRequest): Promise<ExcalidrawCLIResult>;",
    desc: "Runs the versioned native CLI protocol in-process with explicit targets. Does not use this EA's workbench or target view. Check ok, mutation and persistence. Use schema for fields; receipts expire after 15 minutes or plugin reload.",
    after: "",
  },
  {
    field: "help",
    code: "help(target: Function | string)",
    desc: "Utility function that provides help about ExcalidrawAutomate functions and properties. I recommend calling this function from Developer Console to print out help to the console.",
    after: "",
  },
  {
    field: "isExcalidrawMaskFile",
    code: "isExcalidrawMaskFile(file?:TFile): boolean;",
    desc: "Returns true if the file is an Excalidraw Mask file. If file is not provided, the function will use ea.targetView.file",
    after: "",
  },
  {
    field: "plugin",
    code: null,
    desc: "The ExcalidrawPlugin object",
    after: "",
  },
  {
    field: "FloatingModal",
    code: null,
    desc: "A modified version of the Obsidian.Modal class that allows the modal to be dragged around the screen and that does not dim the background.",
    after: "",
  },
  {
    field: "elementsDict",
    code: null,
    desc: "The {} dictionary object, contains the ExcalidrawElements currently edited in Automate indexed by el.id",
    after: '[""]',
  },
  {
    field: "imagesDict",
    code: null,
    desc: "the images files including DataURL, indexed by fileId",
    after: '[""]',
  },
  {
    field: "style.strokeColor",
    code: "[string]",
    desc: `A valid css color. See ${hyperlink(URLs.WWW_W3SCHOOLS_COM_COLORS_DEFAULT_ASP, "W3 School Colors")} for more.`,
    after: "",
  },
  {
    field: "style.backgroundColor",
    code: "[string]",
    desc: `A valid css color. See ${hyperlink(URLs.WWW_W3SCHOOLS_COM_COLORS_DEFAULT_ASP, "W3 School Colors")} for more.`,
    after: "",
  },
  {
    field: "style.angle",
    code: "[number]",
    desc: "Rotation of the object in radian",
    after: "",
  },
  {
    field: "style.fillStyle",
    code: "[string]",
    desc: "'hachure' | 'cross-hatch' | 'solid'",
    after: "",
  },
  {
    field: "style.strokeWidth",
    code: "[number]",
    desc: null,
    after: "",
  },
  {
    field: "style.strokeStyle",
    code: "[string]",
    desc: "'solid' | 'dashed' | 'dotted'",
    after: "",
  },
  {
    field: "style.roughness",
    code: "[number]",
    desc: "0:Architect\n1:Artist\n2:Cartoonist",
    after: "",
  },
  {
    field: "style.opacity",
    code: "[number]",
    desc: "100: Fully opaque\n0: Fully transparent",
    after: "",
  },
  {
    field: "style.roundness",
    code: "[null | { type: RoundnessType; value?: number };]",
    desc: "set to null for 'sharp', else the stroke will be 'round'<br>type: 1==LEGACY,<br>2==PROPORTIONAL RADIUS,<br>3==ADAPTIVE RADIUS, value: adaptive factor defaults to 32",
    after: "",
  },
  {
    field: "style.fontFamily",
    code: "ExcalidrawTextElement[\"fontFamily\"]",
    desc: "Use a built-in font ID or copy a vault font's family from a text element. Legacy ID 4 uses the migrated vault font.",
    after: "",
  },
  {
    field: "style.fontSize",
    code: "[number]",
    desc: null,
    after: "",
  },
  {
    field: "style.textAlign",
    code: "[string]",
    desc: "'left' | 'right' | 'center'",
    after: "",
  },
  {
    field: "style.verticalAlign",
    code: "[string]",
    desc: "For future use, has no effect currently; 'top' | 'bottom' | 'middle'",
    after: "",
  },
  {
    field: "style.startArrowHead",
    code: "[string]",
    desc: "'triangle' | 'dot' | 'arrow' | 'bar' | null",
    after: "",
  },
  {
    field: "style.endArrowHead",
    code: "[string]",
    desc: "'triangle' | 'dot' | 'arrow' | 'bar' | null",
    after: "",
  },
  {
    field: "canvas.theme",
    code: "[string]",
    desc: "'dark' | 'light'",
    after: "",
  },
  {
    field: "canvas.viewBackgroundColor",
    code: "[string]",
    desc: `A valid css color.\nSee ${hyperlink(URLs.WWW_W3SCHOOLS_COM_COLORS_DEFAULT_ASP, "W3 School Colors")} for more.`,
    after: "",
  },
  {
    field: "canvas.gridSize",
    code: "[number]",
    desc: null,
    after: "",
  },
  {
    field: "setStrokeSharpness",
    code: "setStrokeSharpness(sharpness: number): void;",
    desc: "Set ea.style.roundness. 0: is the legacy value, 3: is the current default value, null is sharp",
    after: "",
  },
  {
    field: "addAppendUpdateCustomData",
    code: "addAppendUpdateCustomData(id: string, newData: Partial<Record<string, unknown>>)",
    desc:
      "Add, modify keys in element customData and preserve existing keys.\n" +
      "Creates customData={} if it does not exist.\n" +
      "Takes the element ID for an element in the elementsDict and the new data to add or modify.\n" +
      "To delete keys set key value in newData to undefined. so {keyToBeDeleted:undefined} will be deleted.",
    after: "",
  },
  {
    field: "addToGroup",
    code: "addToGroup(objectIds: []): string;",
    desc: null,
    after: "",
  },
  {
    field: "toClipboard",
    code: "toClipboard(templatePath?: string): void;",
    desc: "Copies current elements using template to clipboard, ready to be pasted into an excalidraw canvas",
    after: "",
  },
  {
    field: "getSceneFromFile",
    code: "async getSceneFromFile(file: TFile): Promise<{elements: ExcalidrawElement[]; appState: AppState;}>;",
    desc: "returns the elements and appState from a file, if the file is not an excalidraw file, it will return null",
    after: "",
  },
  {
    field: "getElements",
    code: "getElements(): ExcalidrawElement[];",
    desc: "Get all elements from ExcalidrawAutomate elementsDict",
    after: "",
  },
  {
    field: "getElement",
    code: "getElement(id: string): ExcalidrawElement;",
    desc: "Get single element from ExcalidrawAutomate elementsDict",
    after: "",
  },
  {
    field: "getBoundTextElement",
    code: "getBoundTextElement(element: ExcalidrawElement, searchInView?: boolean): { eaElement?: Mutable<ExcalidrawTextElement>; sceneElement?: ExcalidrawTextElement; };",
    desc:
      "Returns an object describing the bound text element.\n" +
      "@param element: ExcalidrawElement | ExcalidrawElement[] - The selected container with text (an array of 2 elements) to check.\n" +
      "If a text element is provided:\n" +
      " - returns { eaElement } if the element is in ea.elementsDict\n" +
      " - else (if searchInView is true) returns { sceneElement } if found in the targetView scene\n" +
      "If a container element is provided, searches for the bound text element:\n" +
      " - returns { eaElement } if found in ea.elementsDict\n" +
      " - else (if searchInView is true) returns { sceneElement } if found in the targetView scene\n" +
      "If not found, returns {}.\n" +
      "Does not add the text element to elementsDict.",
    after: "",
  },
  {
    field: "create",
    code: "async create(params?: {filename?: string, foldername?: string, exactPath?: string, validateBeforeCreate?: () => void, templatePath?: string, onNewPane?: boolean, silent?: boolean, frontmatterKeys?: {},}): Promise<string>;",
    desc:
      "Create a drawing and save it to filename.\nIf filename is null: default filename as defined in Excalidraw settings.\nIf folder is null: default folder as defined in Excalidraw settings\nexactPath creates that exact new vault path/format without collision suffixes, template pickers, or opening a view. validateBeforeCreate is a synchronous lifecycle guard. Returns the path to the created file.\n" +
      "frontmatterKeys: {\n" +
      '  "excalidraw-plugin"?: "raw" | "parsed";\n' +
      '  "excalidraw-link-prefix"?: string;\n' +
      '  "excalidraw-link-brackets"?: boolean;\n' +
      '  "excalidraw-url-prefix"?: string;\n' +
      '  "excalidraw-export-transparent"?: boolean;\n' +
      '  "excalidraw-export-dark"?: boolean;\n' +
      '  "excalidraw-export-padding"?: number;\n' +
      '  "excalidraw-export-pngscale"?: number;\n' +
      '  "excalidraw-export-embed-scene"?: boolean;\n' +
      '  "excalidraw-default-mode"?: "view" | "zen";\n' +
      '  "excalidraw-onload-script"?: string;\n' +
      '  "excalidraw-linkbutton-opacity"?: number;\n' +
      '  "excalidraw-autoexport"?: boolean;\n' +
      '  "excalidraw-mask"?: boolean;\n' +
      '  "excalidraw-export-internal-links"?: boolean;\n' +
      '  "cssclasses"?: string;\n}',
    after: "",
  },
  {
    field: "createSVG",
    code: "async createSVG(templatePath?: string, embedFont?: boolean, exportSettings?: ExportSettings, loader?: EmbeddedFilesLoader, theme?: string, padding?: number, convertMarkdownLinksToObsidianURLs: boolean = false, includeInternalLinks: boolean = true,): Promise<SVGSVGElement>;",
    desc: "Use ExcalidrawAutomate.getExportSettings(boolean,boolean) to create an ExportSettings object.\nUse ExcalidrawAutomate.getEmbeddedFilesLoader(boolean?) to create an EmbeddedFilesLoader object.",
    after: "",
  },
  {
    field: "renderMarkdownDrawingEmbed",
    code: "async renderMarkdownDrawingEmbed(link: string, options: DrawingEmbedExportOptions): Promise<DrawingEmbedExportResult | null>;",
    desc: "Renders a saved drawing as it appears in a Markdown embed. Accepts a wiki embed, Markdown image link, or bare target. Supports SVG or PNG, frame and region references, display dimensions, and per-call asset and link handling. Returns the Markdown target when the embed shows the Markdown side.",
    after: "",
  },
  {
    field: "createPDF",
    code: "async createPDF({SVG: SVGSVGElement[], scale?: PDFExportScale, pageProps?: PDFPageProperties, filename: string}): Promise<void>",
    desc:
      "Creates a PDF from the provided SVG elements with specified scaling and page properties.\n" +
      "\n" +
      "@param {Object} params - The parameters for creating the PDF.\n" +
      "@param {SVGSVGElement[]} params.SVG - An array of SVG elements to be included in the PDF. If multiple SVGs are provided, each will be added to a new page.\n" +
      "@param {PDFExportScale} [params.scale={ fitToPage: true, zoom: 1 }] - The scaling options for the SVG elements.\n" +
      "@param {PDFPageProperties} [params.pageProps] - The properties for the PDF pages.\n" +
      "@param {string} params.filename - The name of the PDF file to be created.\n" +
      "@returns {Promise<ArrayBuffer>} - A promise that resolves to an ArrayBuffer containing the PDF data.\n" +
      "\n" +
      "@typedef {Object} PDFExportScale\n" +
      "@property {boolean} fitToPage - Whether to fit the SVG to the page.\n" +
      "@property {number} [zoom=1] - The zoom level for the SVG. Used only if fitToPage is false. If the SVG does not fit the page, it will be tiled over multiple pages.\n" +
      "\n" +
      "@typedef {Object} PDFPageProperties\n" +
      "@property {{width: number, height: number}} [dimensions] - The dimensions of the PDF pages in pixels. Use getPageDimensions to get standard page sizes.\n" +
      "@property {string} [backgroundColor] - The background color of the PDF pages.\n" +
      "@property {PDFMargin} margin - The margins of the PDF pages in pixels.\n" +
      "@property {PDFPageAlignment} alignment - The alignment of the SVG on the PDF pages.",
    after:
      "({\n" +
      "  SVG: [svgElement1, svgElement2],\n" +
      "  scale: { fitToPage: true },\n" +
      "  pageProps: {\n" +
      "    dimensions: { width: 595.28, height: 841.89 },\n" +
      '    backgroundColor: "#ffffff",\n' +
      "    margin: { left: 20, right: 20, top: 20, bottom: 20 },\n" +
      '    alignment: "center"\n' +
      '    filename: "myPDF.pdf"\n' +
      "  }\n" +
      "});",
  },
  {
    field: "createViewSVG",
    code: "async createViewSVG({withBackground?: boolean, theme?: 'light' | 'dark', frameRendering?: FrameRenderingOptions, padding?: number, selectedOnly?: boolean, skipInliningFonts?: boolean, embedScene?: boolean, elementsOverride?: readonly ExcalidrawElement[], exportArea?: ViewExportArea}): Promise<SVGSVGElement>",
    desc:
      "Creates an SVG representation of the current view with specified options.\n" +
      "\n" +
      "@param {Object} options - The options for creating the SVG.\n" +
      "@param {boolean} [options.withBackground=true] - Whether to include the background in the SVG.\n" +
      '@param {"light" | "dark"} [options.theme] - The theme to use for the SVG.\n' +
      "@param {FrameRenderingOptions} [options.frameRendering={enabled: true, name: true, outline: true, clip: true}] - The frame rendering options.\n" +
      "@param {number} [options.padding] - The padding to apply around the SVG.\n" +
      "@param {boolean} [options.selectedOnly=false] - Whether to include only the selected elements in the SVG.\n" +
      "@param {boolean} [options.skipInliningFonts=false] - Whether to skip inlining fonts in the SVG.\n" +
      "@param {boolean} [options.embedScene=false] - Whether to embed the scene in the SVG.\n" +
      "@param {readonly ExcalidrawElement[]} [options.elementsOverride] - Complete replacement for the exported elements. It is not merged with the current scene or treated as a patch by ID. Include every element that should appear in the SVG.\n" +
      "@param {ViewExportArea} [options.exportArea] - Filters elements to an exact scene rectangle and anchors the SVG to that viewport.\n" +
      "@returns {Promise<SVGSVGElement>} A promise that resolves to the SVG element.\n" +
      "\n" +
      "@typedef {Object} FrameRenderingOptions\n" +
      "@property {boolean} enabled - Whether frame rendering is enabled.\n" +
      "@property {boolean} name - Whether to include the name in the frame rendering.\n" +
      "@property {boolean} outline - Whether to include the outline in the frame rendering.\n" +
      "@property {boolean} clip - Whether to clip the frame rendering.\n",
    after:
      "({\n" +
      "  withBackground: true,\n" +
      "  theme: 'light',\n" +
      "  frameRendering: { enabled: true, name: true, outline: true, clip: true },\n" +
      "  padding: 10,\n" +
      "  selectedOnly: false,\n" +
      "  skipInliningFonts: false,\n" +
      "  embedScene: false,\n" +
      "  // elementsOverride: ea.getElements(), // Must contain the complete export set.\n" +
      "  // exportArea: { x: 0, y: 0, width: 1920, height: 1080 },\n" +
      "});",
  },
  {
    field: "createViewPNG",
    code: "async createViewPNG({withBackground?: boolean, theme?: 'light' | 'dark', frameRendering?: FrameRenderingOptions, padding?: number, selectedOnly?: boolean, embedScene?: boolean, elementsOverride?: readonly ExcalidrawElement[], exportArea?: ViewExportArea, scale?: number}): Promise<Blob>",
    desc:
      "Creates a PNG from the currently active Excalidraw view without using or modifying the EA workbench.\n" +
      "elementsOverride is a complete replacement for the view elements. exportArea filters that candidate set and anchors the image to an exact scene rectangle. The optional scale controls raster resolution.",
    after:
      "({\n" +
      "  withBackground: true,\n" +
      "  exportArea: { x: 0, y: 0, width: 1920, height: 1080 },\n" +
      "  scale: 0.5,\n" +
      "});",
  },
  {
    field: "getPagePDFDimensions",
    code: "getPagePDFDimensions(pageSize: PageSize, orientation: PageOrientation): PageDimensions",
    desc:
      "Returns the dimensions of a standard page size in pixels.\n" +
      "\n" +
      '@param {PageSize} pageSize - The standard page size. Possible values are "A0", "A1", "A2", "A3", "A4", "A5", "Letter", "Legal", "Tabloid".\n' +
      '@param {PageOrientation} orientation - The orientation of the page. Possible values are "portrait" and "landscape".\n' +
      "@returns {PageDimensions} - An object containing the width and height of the page in pixels.\n" +
      "\n" +
      "@typedef {Object} PageDimensions\n" +
      "@property {number} width - The width of the page in pixels.\n" +
      "@property {number} height - The height of the page in pixels.\n" +
      "\n" +
      '@typedef {"A0" | "A1" | "A2" | "A3" | "A4" | "A5" | "Letter" | "Legal" | "Tabloid"} PageSize\n' +
      "\n" +
      '@typedef {"portrait" | "landscape"} PageOrientation',
    after: '("A4", "portrait");',
  },
  {
    field: "createPNG",
    code: "async createPNG(templatePath?: string, scale?: number, exportSettings?: ExportSettings, loader?: EmbeddedFilesLoader, theme?: string,padding?: number): Promise<any>;",
    desc: "Create an image based on the objects in ea.getElements(). The elements in ea will be merged with the elements from the provided template file - if any. Use ExcalidrawAutomate.getExportSettings(boolean,boolean) to create an ExportSettings object.\nUse ExcalidrawAutomate.getEmbeddedFilesLoader(boolean?) to create an EmbeddedFilesLoader object.",
    after: "",
  },
  {
    field: "createPNGBase64",
    code: "async craetePNGBase64(templatePath?: string, scale?: number, exportSettings?: ExportSettings, loader?: EmbeddedFilesLoader, theme?: string,padding?: number): Promise<string>;",
    desc: "The same as createPNG but returns a base64 encoded string instead of a file.",
    after: "",
  },
  {
    field: "wrapText",
    code: "wrapText(text: string, lineLen: number): string;",
    desc: null,
    after: "",
  },
  {
    field: "addElementsToFrame",
    code: "addElementsToFrame(frameId: string, elementIDs: string[]):void;",
    desc: null,
    after: "",
  },
  {
    field: "addFrame",
    code: "addFrame(topX: number, topY: number, width: number, height: number, name?: string): string;",
    desc: null,
    after: "",
  },
  {
    field: "addRect",
    code: "addRect(topX: number, topY: number, width: number, height: number, id?:string): string;",
    desc: null,
    after: "",
  },
  {
    field: "addStickyNote",
    code: 'addStickyNote(topX: number, topY: number, text: string, formatting?: {width?: number; height?: number; fontSize?: number; fontFamily?: number; textAlign?: "left" | "center" | "right"; textVerticalAlign?: "top" | "middle" | "bottom";}, id?: string): string;',
    desc: "Adds a sticky note using the current EA colors and styles. The optional label is fitted automatically, and the function returns the note container ID.",
    after: "",
  },
  {
    field: "addDiamond",
    code: "addDiamond(topX: number, topY: number, width: number, height: number, id?:string): string;",
    desc: null,
    after: "",
  },
  {
    field: "addEllipse",
    code: "addEllipse(topX: number, topY: number, width: number, height: number, id?:string): string;",
    desc: null,
    after: "",
  },
  {
    field: "addBlob",
    code: "addBlob(topX: number, topY: number, width: number, height: number, id?: string): string;",
    desc: null,
    after: "",
  },
  {
    field: "refreshTextElementSize",
    code: "refreshTextElementSize(id: string);",
    desc: "Refreshes the size of the text element. Intended to be used when you copyViewElementsToEAforEditing() and then change the text in a text element and want to update the size of the text element to fit the modifid contents.",
    after: "",
  },
  {
    field: "addText",
    code: 'addText(topX: number, topY: number, text: string, formatting?: {autoResize?: boolean; wrapAt?: number; width?: number; height?: number; textAlign?: "left" | "center" | "right"; textVerticalAlign: "top" | "middle" | "bottom"; box?: boolean | "box" | "blob" | "ellipse" | "diamond"; boxPadding?: number; boxStrokeColor?: string;}, id?: string,): string;',
    desc:
      "If box is !null, then text will be boxed\nThe function returns the id of the TextElement. If the text element is boxed i.e. it is a sticky note, then the id of the container object.\n" +
      "Default value for autoResize is true. Setting autoResize to false will wrap the text in the text element without the need for the container. If set to false, you must provide a width value as well.\n" +
      "wrapAt will be ignored if autoResize is set to false (and a width is also provided)",
    after: "",
  },
  {
    field: "addLine",
    code: "addLine(points: [[x: number, y: number]], id?:string): string;",
    desc: null,
    after: "",
  },
  {
    field: "addArrow",
    code: "addArrow(points: [x: number, y: number][], formatting?: { startArrowHead?: string; endArrowHead?: string; startObjectId?: string; endObjectId?: string; startBindMode?: string; endBindMode?: string; startFixedPoint?: [number, number]; endFixedPoint?: [number, number]; elbowed?: boolean}, id?: string): string;",
    desc:
      "Adds an arrow element.\n" +
      'Arrowheads: "arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null.\n' +
      'Set startObjectId/endObjectId to bind the corresponding arrow end to a shape; omit an object ID to leave that end unbound. Bind mode: "orbit" (default) or "inside".\n' +
      "Fixed point: [xRatio,yRatio] in 0..1 (percentage of bound element width/height) to bind to a specific point on the element. In case of orbit mode, the orbit will happen around this immaginary point.\n" +
      "Elbowed: true will create an elbowed arrow.",
    after: "",
  },
  {
    field: "addImage",
    code: "async addImage(opts: {topX: number, topY: number, imageFile: TFile|string, scale?: boolean, anchor?: boolean, colorMap?: ColorMap}): Promise<string>;",
    desc:
      "imageFile may be a TFile or a string containing an http(s)/ftp/file hyperlink, a vault path, or a data URL such as 'data:image/png;base64,...'.\n" +
      "imageFile may also be an obsidian filepath including a reference eg.: 'path/my.pdf#page=3'\n" +
      "Set scale to false if you want to embed the image at 100% of its original size. Default is true which will insert a scaled image.\n" +
      "anchor will only be evaluated if scale is false. anchor true will add |100% to the end of the filename, resulting in an image that will always pop back to 100% when the source file is updated or when the Excalidraw file is reopened.\n" +
      "colorMap is only used for SVG images and nested Excalidraw images. See the Shade Master script and the Deconstruct Selected Elements script for examples using colorMap.\n" +
      "type ColorMap = { [color: string]: string; }",
    after: "",
  },
  {
    field: "addEmbeddable",
    code: "addEmbeddable(topX: number, topY: number, width: number, height: number, url?: string, file?: TFile, embeddableCustomData?: EmbeddableMDCustomProps): string;",
    desc:
      `Adds an embeddable component (technically an iframe or webview depending on content and platform) to the drawing. If url is not null then the embeddable will be loaded from the url. The url maybe a markdown link to an note in the Vault or a weblink. ` +
      `If url is null then the embeddable will be loaded from the file. Both the url and the file may not be null.<br>${
        EMBEDDABLE_MDCUSTOMPROPS
      }`,
    after: "",
  },
  {
    field: "addIFrame",
    code: "addIFrame(topX: number, topY: number, width: number, height: number, url?: string, file?: TFile, html?: string): string;",
    desc:
      "If the url or file attribute is provided then the iframe will insert an embeddable component (technically calling ea.addEmbeddable() in the background with the same parameters). The function is depricated in that case use addEmbeddable instead. \n" +
      "If the html attribute is provided, then the function will create an 'iframe' element with the provided html content.",
    after: "",
  },
  {
    field: "addMermaid",
    code: "async addMermaid(diagram: string, groupElements: boolean = true,): Promise<string[]|string>;",
    desc:
      "Creates a mermaid diagram and returns the ids of the created elements as a string[]. " +
      "The elements will be added to ea. To add them to the canvas you'll need to use addElementsToView. " +
      "Depending on the diagram type the result will be either a single SVG image, or a number of excalidraw elements.<br>" +
      "If there is an error, the function returns a string with the error message. " +
      "In one-shot CLI scripts, unavailable, disabled or incompatible Excalidraw Extras Mermaid throws DEPENDENCY_UNAVAILABLE without opening an activation modal; inspect CLI status.extras before conversion.",
    after: "",
  },
  {
    field: "addLaTex",
    code: "async addLaTex(topX: number, topY: number, tex: string, scaleX: number = 1, scaleY: number = 1, options?: {throwOnError?: boolean}): Promise<string>;",
    desc: "This is an async function; await the result. Adds a LaTeX element to the drawing and returns its ID. Set options.throwOnError to true to catch invalid LaTeX errors in your script.",
    after: "",
  },
  {
    field: "tex2dataURL",
    code: "async tex2dataURL(tex: string, scale: number = 4, options?: {throwOnError?: boolean}): Promise<{mimeType: MimeType;fileId: FileId;dataURL: DataURL;created: number;size: { height: number; width: number };}> ",
    desc: "Returns the base64 dataURL of the LaTeX equation rendered as an SVG. Set options.throwOnError to true to catch invalid LaTeX errors in your script.",
    after: "",
  },
  {
    field: "connectObjects",
    code: "connectObjects(objectA: string, connectionA: ConnectionPoint, objectB: string, connectionB: ConnectionPoint, formatting?: {numberOfPoints?: number; startArrowHead?: string; endArrowHead?: string; padding?: number;},): string;",
    desc: 'type ConnectionPoint = "top" | "bottom" | "left" | "right" | null\nWhen null is passed as ConnectionPoint then Excalidraw will automatically decide\nnumberOfPoints is the number of points on the line. Default is 0 i.e. line will only have a start and end point.\nArrowHead: "arrow"|"bar"|"circle"|"circle_outline"|"triangle"|"triangle_outline"|"diamond"|"diamond_outline"|null',
    after: "",
  },
  {
    field: "addLabelToLine",
    code: "addLabelToLine(lineId: string, label: string): string;",
    desc: "Adds a text label to a line or arrow. Currently only works with a simple straight 2-point (start & end) line",
    after: "",
  },
  {
    field: "convertLineToFreedraw",
    after: "",
    code: "convertLineToFreedraw(id: string, options?: StrokeConversionOptions): StrokeConversionResult;",
    desc: "Converts a line already copied into the EA workbench to free-draw, retaining its ID, frame, groups and unrelated metadata. Rounded curves are sampled within tolerance (default 0.5 scene units); maxPoints defaults to 10000. Options also accept strokeWidth and the fork's full penOptions. Returns id, type, pointCount and warnings. Custom options are ignored by excalidraw.com. Labels/arrowheads and exceeded budgets are refused without mutation. Publish and save explicitly.",
  },
  {
    field: "convertFreedrawToLine",
    after: "",
    code: "convertFreedrawToLine(id: string, options?: StrokeConversionOptions): StrokeConversionResult;",
    desc: "Fits a copied workbench free-draw centerline to an editable polyline, retaining its ID. tolerance bounds simplification error (default 0.5 scene units); maxPoints defaults to 10000. Pressure, taper and custom cap/outline behavior are removed. Nominal width is approximated unless strokeWidth is supplied. Returns JSON-safe id, type, pointCount and warnings. Does not publish/save; invalid input leaves the workbench unchanged.",
  },
  {
    field: "concatenateLines",
    after: "",
    code: "concatenateLines(ids: string[], options?: ConcatenateLinesOptions): ConcatenateLinesResult;",
    desc: "Joins 2–100 compatible open workbench lines by nearby endpoints, allowing reversed/rotated paths and sharp corners. maxGap defaults to 1 scene unit, tolerance to 0.5, maxPoints to 10000. Rounded segments are sampled before joining. The first ID survives and removedIds are staged as deleted. Styles, frame, groups and metadata must match; labels, arrowheads and disconnected/branching sets are refused without partial mutation. Returns id, removedIds, pointCount and warnings. Publish/save explicitly.",
  },
  {
    field: "clear",
    code: "clear(): void;",
    desc: "Clears elementsDict and imagesDict only",
    after: "",
  },
  {
    field: "reset",
    code: "reset(): void;",
    desc: "clear() + reset all style values to default",
    after: "",
  },
  {
    field: "isExcalidrawFile",
    code: "isExcalidrawFile(f: TFile): boolean;",
    desc: "Returns true if MD file is an Excalidraw file",
    after: "",
  },
  {
    field: "targetView",
    code: "targetView: ExcalidrawView | null;",
    desc: "The targeted Obsidian Excalidraw view, or null when EA is unbound",
    after: "",
  },
  {
    field: "setView",
    code: 'setView(view?: ExcalidrawView | "auto" | "first" | "active" | null, show: boolean = false): ExcalidrawView | null;',
    desc:
      "Sets the target view for EA. All the view operations and the access to Excalidraw API will be performed on this view. " +
      "Typically you will use setView() (to pick a sensible default), setView(excalidrawView) (to explicitly target a specific view), or setView(null) (to explicitly clear targetView).\n" +
      '"auto" is equivalent to calling setView() and can read nicer when you want to show the view (e.g. setView("auto", true)).\n' +
      '"active" and "first" are deprecated and are kept for backward compatibility.\n' +
      'If view is undefined (or "auto"), EA will pick a sensible default: first the currently active Excalidraw view (if any), otherwise the last active Excalidraw view (if it is still available), otherwise the "first" Excalidraw view in the workspace.\n' +
      "If view is explicitly null, EA clears targetView. This is useful when a sidepanel becomes unbound because focus moved to a Markdown view or no drawing is eligible.\n" +
      "If show is true, the view will be brought to front and focused.\n" +
      'If "first" is provided, the target will be the first Excalidraw view returned by Obsidian\'s workspace leaf collection (i.e., the first item in getExcalidrawViews()). ' +
      "This ordering is managed by Obsidian and does not necessarily match what a user would consider the “first” view; from a user's perspective it may appear random.\n" +
      'If "active" is provided, the currently active Excalidraw view in the workspace will be used. If that is not available, then the last active Excalidraw view will be used.\n' +
      "The function returns the ExcalidrawView that was set as targetView, or null when cleared or no view was found.",
    after: '("auto",true);',
  },
  {
    field: "getExcalidrawAPI",
    code: "getExcalidrawAPI(): ExcalidrawImperativeAPI;",
    desc: `${hyperlink(URLs.GITHUB_COM_EXCALIDRAW_EXCALIDRAW_TREE_MASTER_SRC_PACKAGES_EXCALIDRAW, "Excalidraw API")}`,
    after: "",
  },
  {
    field: "getViewElements",
    code: "getViewElements(): ExcalidrawElement[];",
    desc: "Get elements in View",
    after: "",
  },
  {
    field: "deleteViewElements",
    code: "deleteViewElements(el: ExcalidrawElement[]): boolean;",
    desc: null,
    after: "",
  },
  {
    field: "addBackOfTheCardNoteToView",
    code: "async addBackOfTheCardNoteToView(sectionTitle: string, activate: boolean = false, sectionBody?: string, embeddableCustomData?: EmbeddableMDCustomProps): Promise<string>",
    desc:
      `Adds a back of the note card to the current active view. If <b>body</b> is provided the note will be created with the body text, otherwise the note will be created with the title only.<br>Returns the id of the created element.<br>` +
      `If <b>activate</b> is true, the embedded note will be activated for editing.<br>` +
      `This is an async function, if you need the element ID of the created element, the function should be awaited.<br>${
        EMBEDDABLE_MDCUSTOMPROPS
      }`,
    after: "",
  },
  {
    field: "getViewSelectedElement",
    code: "getViewSelectedElement(): ExcalidrawElement;",
    desc: "Get the selected element in the view, if more are selected, get the first",
    after: "",
  },
  {
    field: "getViewSelectedElements",
    code: "getViewSelectedElements(includeFrameChildren: boolean = true): ExcalidrawElement[];",
    desc: "If a frame is selected this function will return the frame and all its elements unless includeFrameChildren is set to false",
    after: "",
  },
  {
    field: "getViewFileForImageElement",
    code: "getViewFileForImageElement(el: ExcalidrawElement): TFile | null;",
    desc: "Returns the TFile file handle for the image element",
    after: "",
  },
  {
    field: "getPathForImageFileId",
    code: "getPathForImageFileId(fileId: FileId): string | null;",
    desc: "Returns the vault or external URI path for an image identified by its Excalidraw fileId. Note: this will only return a path for images that have appeared in an open drawing during the current Obsidian session. Excalidraw does not maintain a persistent index of fileIds to paths — it only caches them at runtime to support copy/paste of image references between drawings without duplicating files.",
    after: "",
  },
  {
    field: "updateViewSVGImageColorMap",
    code: "async updateViewSVGImageColorMap(elements: ExcalidrawImageElement | ExcalidrawImageElement[], colors: ColorMap | SVGColorInfo | ColorMap[] | SVGColorInfo[]): Promise<void>;",
    desc:
      "Updates the color map of an SVG image element in the view. If a ColorMap is provided, it will be used directly. If an SVGColorInfo is provided, it will be converted to a ColorMap. The view will be marked as dirty (i.e. will be saved at next scheduled time) and the image will be reset using the color map.\n" +
      'See "Shade Master" scritp in Script Library for an example of using this function.\n\n' +
      "type SVGColorInfo = Map<string, { mappedTo: string; fill: boolean; stroke: boolean; }>\n" +
      "type ColorMap = { [color: string]: string; invertInDarkMode?: boolean; }",
    after: "",
  },
  {
    field: "getColorMapForImageElement",
    code: "getColorMapForImageElement(el: ExcalidrawElement): ColorMap",
    desc:
      "Retrieves the color map for an image element. The color map contains information about the mapping of colors used in the image. If the element already has a color map, it will be returned. The colorMap does not include all colors in the image, only those that have been mapped.\n" +
      'See "Shade Master" scritp in Script Library for an example of using this function.\n\n' +
      "type ColorMap = { [color: string]: string; invertInDarkMode?: boolean; }",
    after: "",
  },
  {
    field: "getSVGColorInfoForImgElement",
    code: "async getColorMapForImgElement(el: ExcalidrawElement): Promise<SVGColorInfo>",
    desc:
      "This function must be awaited. Retrieves the color map for an SVG image element. The color map contains information about the fill and stroke colors used in the SVG. If the element already has a color map, it will be merged with the colors extracted from the SVG.\n" +
      'See "Shade Master" scritp in Script Library for an example of using this function.\n\n' +
      "type SVGColorInfo = Map<string, { mappedTo: string; fill: boolean; stroke: boolean; }>",
    after: "",
  },
  {
    field: "getColosFromExcalidrawFile",
    code: "async getColosFromExcalidrawFile(file:TFile, img: ExcalidrawImageElement): Promise<SVGColorInfo>",
    desc:
      "Must be awaited. Extracts the fill (background) and stroke colors from an excalidraw file and returns them as an SVGColorInfo. The SVGColorInfo is a map where the keys are the colors used in the SVG and the values contain information about whether the color is used for fill, stroke, or both.\n" +
      'See "Shade Master" scritp in Script Library for an example of using this function.\n\n' +
      "type SVGColorInfo = Map<string, { mappedTo: string; fill: boolean; stroke: boolean; }>",
    after: "",
  },
  {
    field: "getColorsFromSVGString",
    code: "getColorsFromSVGString(svgString: string): SVGColorInfo",
    desc:
      "Extracts the fill and stroke colors from an SVG string and returns them as an SVGColorInfo. The SVGColorInfo is a map where the keys are the colors used in the SVG and the values contain information about whether the color is used for fill, stroke, or both.\n" +
      'See "Shade Master" scritp in Script Library for an example of using this function.\n\n' +
      "type SVGColorInfo = Map<string, { mappedTo: string; fill: boolean; stroke: boolean; }>",
    after: "",
  },
  {
    field: "copyViewElementsToEAforEditing",
    code: "copyViewElementsToEAforEditing(elements: ExcalidrawElement[], copyImages: boolean = false): void;",
    desc: "Copies elements from view to elementsDict for editing. If copyImages is true, then relevant entries from scene.files will also be copied. This is required if you want to generate a PNG for a subset of the elements in the drawing (e.g. for AI generation)",
    after: "",
  },
  {
    field: "viewToggleFullScreen",
    code: "viewToggleFullScreen(forceViewMode?: boolean): void;",
    desc: null,
    after: "",
  },
  {
    field: "clearViewDirty",
    code: "clearViewDirty(): void;",
    desc: "Clears the target view's current dirty marker without saving. Intended for generated/transient scene integrations that update a view with save=false. Calls racing view teardown are ignored.",
    after: "",
  },
  {
    field: "registerThisAsViewEA",
    code: "registerThisAsViewEA(): boolean;",
    desc: "Registers this EA instance as the hook server for its target view.",
    after: "",
  },
  {
    field: "deregisterThisAsViewEA",
    code: "deregisterThisAsViewEA(): boolean;",
    desc: "Restores the target view's default plugin-global EA hook server. Safe to call during view teardown.",
    after: "",
  },
  {
    field: "connectObjectWithViewSelectedElement",
    code: "connectObjectWithViewSelectedElement(objectA: string, connectionA: ConnectionPoint, connectionB: ConnectionPoint, formatting?: {numberOfPoints?: number; startArrowHead?: string; endArrowHead?: string; padding?: number;},): boolean;",
    desc: "Connect an object to the selected element in the view\nSee tooltip for connectObjects for details",
    after: "",
  },
  {
    field: "addElementsToView",
    code: "async addElementsToView(repositionToCursor?: boolean, save?: boolean, newElementsOnTop?: boolean,shouldRestoreElements?: boolean,captureUpdate?: CaptureUpdateActionType): Promise<boolean>;",
    desc:
      "Adds elements from elementsDict to the current view\nrepositionToCursor: default is false\n" +
      "save: default is true\n" +
      "newElementsOnTop: default is false, i.e. the new elements get to the bottom of the stack\n" +
      "newElementsOnTop controls whether elements created with ExcalidrawAutomate are added at the bottom of the stack or the top of the stack of elements already in the view\nNote that elements copied to the view with copyViewElementsToEAforEditing retain their position in the stack of elements in the view even if modified using EA\n" +
      "captureUpdate controls undo/redo capture: 'IMMEDIATELY' records immediately (use for local updates), 'NEVER' skips undo tracking (remote/init changes), and 'EVENTUALLY' defers capture as part of multi-step async flows.",
    after: "",
  },
  {
    field: "mostRecentMarkdownSVG",
    code: "mostRecentMarkdownSVG: SVGSVGElement;",
    desc: "Markdown renderer will drop a copy of the most recent SVG here for debugging purposes",
    after: "",
  },
  {
    field: "getEmbeddedFilesLoader",
    code: "getEmbeddedFilesLoader(isDark?: boolean): EmbeddedFilesLoader;",
    desc: "Utility function to generate EmbeddedFilesLoader object",
    after: "",
  },
  {
    field: "getExportSettings",
    code: "getExportSettings(withBackground: boolean, withTheme: boolean,): ExportSettings;",
    desc:
      "Utility function to generate ExportSettings object\n" +
      "export interface ExportSettings {\n" +
      "  withBackground: boolean;\n" +
      "  withTheme: boolean;\n" +
      "  isMask: boolean; //if true elements will be processed as mask, clipping, etc.\n" +
      "  frameRendering?: { //optional, overrides relevant appState settings for rendering the frame\n" +
      "    enabled: boolean;\n" +
      "    name: boolean;\n" +
      "    outline: boolean;\n" +
      "    clip: boolean;\n" +
      "  };\n" +
      "  skipInliningFonts?: boolean;\n" +
      "}",
    after: "",
  },
  {
    field: "getElementsInArea",
    code: "getElementsInArea(elements: readonly ExcalidrawElement[], area: {x: number, y: number, width: number, height: number, id?: string}, options?: {margin?: number, includeMarkerFrames?: boolean, includeBoundElements?: boolean}): ExcalidrawElement[];",
    desc: "Returns elements whose rendered bounds intersect the area, preserving source stacking order. Marker frames remain excluded by default for backward compatibility. Optional binding expansion includes containers, bound elements, and arrow binding targets.",
    after: "",
  },
  {
    field: "getElementsIntersectionArea",
    code: "getElementsIntersectionArea(elements: readonly ExcalidrawElement[], area: {x: number, y: number, width: number, height: number, id?: string}, options?: {margin?: number, includeMarkerFrames?: boolean, includeBoundElements?: boolean}): ExcalidrawElement[];",
    desc: "Preferred explicit name for selecting elements whose rendered bounds intersect an area. It shares the implementation and behavior of the backward-compatible getElementsInArea() API.",
    after: "",
  },
  {
    field: "getBoundingBox",
    code: "getBoundingBox(elements: ExcalidrawElement[]): {topX: number, topY: number, width: number, height: number,};",
    desc: "Gets the bounding box of elements. The bounding box is the box encapsulating all of the elements completely.",
    after: "",
  },
  {
    field: "getMaximumGroups",
    code: "getMaximumGroups(elements: ExcalidrawElement[]): ExcalidrawElement[][];",
    desc: "Elements grouped by the highest level groups",
    after: "",
  },
  {
    field: "getLargestElement",
    code: "getLargestElement(elements: ExcalidrawElement[]): ExcalidrawElement;",
    desc: "Gets the largest element from a group. useful when a text element is grouped with a box, and you want to connect an arrow to the box",
    after: "",
  },
  {
    field: "intersectElementWithLine",
    code: "intersectElementWithLine(element: ExcalidrawBindableElement, a: readonly [number, number], b: readonly [number, number], gap?: number,): Point[];",
    desc: "If gap is given, the element is inflated by this value.\nReturns 2 or 0 intersection points between line going through `a` and `b` and the `element`, in ascending order of distance from `a`.",
    after: "",
  },
  {
    field: "getCommonGroupForElements",
    code: "getCommonGroupForElements(elements: ExcalidrawElement[]): string;",
    desc: "Gets the groupId for the group that contains all the elements, or null if such a group does not exist",
    after: "",
  },
  {
    field: "getElementsInTheSameGroupWithElement",
    code: "getElementsInTheSameGroupWithElement(element: ExcalidrawElement, elements: ExcalidrawElement[], includeFrameElements: boolean = false): ExcalidrawElement[];",
    desc:
      "Gets all the elements from elements[] that share one or more groupIds with element.<br>" +
      "If includeFrameElements is true, then if the frame is part of the group all the elements that are in the frame will also be included in the result set",
    after: "",
  },
  {
    field: "getElementsInFrame",
    code: " getElementsInFrame(frameElement: ExcalidrawElement,elements: ExcalidrawElement[],shouldIncludeFrame: boolean = false,): ExcalidrawElement[];",
    desc: "Gets all the elements from elements[] that are inside the frameElement. If shouldIncludeFrame is true, the frameElement will also be included in the result.",
    after: "",
  },
  {
    field: "activeScript",
    code: "activeScript: string;",
    desc: `Mandatory to set before calling the get and set ScriptSettings functions. Set automatically by the ScriptEngine\nSee for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}`,
    after: "",
  },
  {
    field: "getScriptSettings",
    code: "getScriptSettings(): {};",
    desc: `Returns script settings. Saves settings in plugin settings, under the activeScript key. See for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}`,
    after: "",
  },
  {
    field: "setScriptSettings",
    code: "async setScriptSettings(settings: Record<string, unknown>): Promise<void>;",
    desc: `Sets script settings.\nSee for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}`,
    after: "",
  },
  {
    field: "setScriptSettingValue",
    code: "setScriptSettingValue(key: string, value: ScriptSettingValue): void;",
    desc:
      `Sets a single Script Engine setting value for the active script (in-memory).\n` +
      `Use saveScriptSettings() to persist changes.\n` +
      `Handles initialization when scriptEngineSettings[activeScript] is undefined/null.\n` +
      `See for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}\n\n` +
      `type ScriptSettingValue = { value?: string; hidden?: boolean; description?: string; valueset?: string[]; height?: number; };`,
    after: `("myKey", { value: "" });`,
  },
  {
    field: "getScriptSettingValue",
    code: "getScriptSettingValue(key: string, defaultValue: ScriptSettingValue): ScriptSettingValue;",
    desc:
      `Gets a single Script Engine setting value for the active script.\n` +
      `Returns defaultValue if the key does not exist (or if activeScript is not set).\n` +
      `Handles initialization when scriptEngineSettings[activeScript] is undefined/null.\n` +
      `See for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}\n\n` +
      `type ScriptSettingValue = { value?: string; hidden?: boolean; description?: string; valueset?: string[]; height?: number; };`,
    after: `("myKey", { value: "" });`,
  },
  {
    field: "saveScriptSettings",
    code: "async saveScriptSettings(): Promise<void>;",
    desc:
      `Persists Script Engine settings to disk (plugin settings).\n` +
      `Useful after calling setScriptSettingValue().\n` +
      `See for more details: ${hyperlink(URLs.ZSVICZIAN_GITHUB_IO_OBSIDIAN_EXCALIDRAW_PLUGIN_EXCALIDRAWSCRIPTSENGINE_HTML, "Script Engine Help")}`,
    after: "()",
  },
  {
    field: "openFileInNewOrAdjacentLeaf",
    code: "openFileInNewOrAdjacentLeaf(file: TFile): WorkspaceLeaf;",
    desc: "Open a file in a new workspaceleaf or reuse an existing adjacent leaf depending on Excalidraw Plugin Settings",
    after: "",
  },
  {
    field: "measureText",
    code: "measureText(text: string): { width: number; height: number };",
    desc: "Measures text size based on current style settings",
    after: "",
  },
  {
    field: "getOriginalImageSize",
    code: "async getOriginalImageSize(imageElement: ExcalidrawImageElement, shouldWaitForImage: boolean=false): Promise<{width: number; height: number}>",
    desc:
      "Returns the size of the image element at 100% (i.e. the original size) or undefined if the data URL is not available.\n" +
      "If shouldWaitForImage is true, the function will wait for the view to load the image before returning the size.\n" +
      "This is an async function, you need to await the result.",
    after: "",
  },
  {
    field: "resetImageAspectRatio",
    code: "async resetImageAspectRatio(imgEl: ExcalidrawImageElement): Promise<boolean>",
    desc:
      "Resets the image to its original aspect ratio.\n" +
      "If the image is resized then the function returns true.\n" +
      "If the image element is not in EA (only in the view), then if the image is resized, the element is copied to EA for Editing using copyViewElementsToEAforEditing([imgEl]).\n" +
      "Note you need to run await ea.addElementsToView(false); to add the modified image to the view.",
    after: "",
  },
  {
    field: "verifyMinimumPluginVersion",
    code: "verifyMinimumPluginVersion(requiredVersion: string): boolean;",
    desc: 'Returns true if plugin version is >= than required\nrecommended use:\n<code>if(!ea.verifyMinimumPluginVersion || !ea.verifyMinimumPluginVersion("1.5.20")) {new Notice("message");return;}<code>',
    after: "",
  },
  {
    field: "selectElementsInView",
    code: "selectElementsInView(elements: ExcalidrawElement[] | string[]):void;",
    desc: "You can supply a list of Excalidraw Elements or the string IDs of those elements. The elements provided will be set as selected in the targetView.",
    after: "",
  },
  {
    field: "generateElementId",
    code: "generateElementId(): string;",
    desc: "Returns an 8 character long random id",
    after: "",
  },
  {
    field: "cloneElement",
    code: "cloneElement(element: ExcalidrawElement): ExcalidrawElement;",
    desc: "Returns a clone of the element with a new element id",
    after: "",
  },
  {
    field: "cloneElements",
    code: "cloneElements(elementsOrClipboard: ExcalidrawElement[] | string): ExcalidrawElement[];",
    desc: "Clones an array of Excalidraw elements or a clipboard string, ensuring that relationships (containers, bound elements, groups, bindings) are correctly remapped to the newly generated IDs.",
    after: "",
  },
  {
    field: "moveViewElementToZIndex",
    code: "moveViewElementToZIndex(elementId:number, newZIndex:number): void;",
    desc: "Moves the element to a specific position in the z-index",
    after: "",
  },
  {
    field: "hexStringToRgb",
    code: "hexStringToRgb(color: string):number[];",
    desc: "Converts a HEX color to an RGB number array. #FF0000 to [255,0,0]",
    after: "",
  },
  {
    field: "rgbToHexString",
    code: "rgbToHexString(color: number[]):string;",
    desc: "Converts an RGB number array to a HEX string. [255,0,0] to #FF0000",
    after: "",
  },
  {
    field: "hslToRgb",
    code: "hslToRgb(color: number[]):number[];",
    desc: "Converts an HSL number array to an RGB number array. [0,100,50] to [255,0,0]",
    after: "",
  },
  {
    field: "rgbToHsl",
    code: "rgbToHsl(color:number[]):number[];",
    desc: "Converts an RGB number array to an HSL number array. [255,0,0] to [0,100,50]",
    after: "",
  },
  {
    field: "colorNameToHex",
    code: "colorNameToHex(color:string):string;",
    desc: "Converts a CSS color name to its HEX color equivalent. 'White' to #FFFFFF",
    after: "",
  },
  {
    field: "getCM",
    code: "getCM(color:TInput): ColorMaster;",
    desc:
      `Returns a ${hyperlink(URLs.GITHUB_COM_LBRAGILE_COLORMASTER, "ColorMaster")} object. ` +
      "The function also accepts css color names. Under the hood, before calling ColorMaster it uses " +
      "colorNameToHex to convert the color name to a HEX color.",
    after: "",
  },
  {
    field: "getViewColorPalette",
    code: 'getViewColorPalette(palette: "canvasBackground"|"elementBackground"|"elementStroke"): (string[] | string)[];',
    desc: "Returns the current view's palette for canvas background, element background, or element stroke colors. Falls back to the default palette when no view is loaded or the palette is unavailable.",
    after: '("elementStroke");',
  },
  {
    field: "showColorPicker",
    code: 'async showColorPicker(anchorElement: HTMLElement, palette: "canvasBackground"|"elementBackground"|"elementStroke", includeSceneColors: boolean = true): Promise<string | null>;',
    desc:
      "Opens a palette popover anchored to the provided element and resolves with the selected color; returns null when dismissed.\n\n" +
      "Example Usage:\n" +
      'const selected = await ea.showColorPicker(button.buttonEl, "elementStroke");\n' +
      "if(selected) {" +
      'console.log("User selected color: " + selected);' +
      "} else {" +
      'console.log("User cancelled color selection");' +
      "}",
    after: '(buttonEl, "elementStroke");',
  },
  {
    field: "obsidian",
    code: "obsidian",
    desc: `Access functions and objects available on the ${hyperlink(URLs.GITHUB_COM_OBSIDIANMD_OBSIDIAN_API_BLOB_MASTER_OBSIDIAN_D_TS, "Obsidian Module")}`,
    after: "",
  },
  {
    field: "templateFilePath",
    code: "readonly templateFilePath: string;",
    desc: "Live configured template file or folder path. Use getListOfTemplateFiles() to resolve its drawings.",
    after: "",
  },
  {
    field: "getDrawingFilePath",
    code: 'getDrawingFilePath(filename: string, foldername?: string): string;',
    desc: "Resolve a filename stem in an explicit vault folder using current compatibility/extension settings. Empty folder means vault root. No file is created or collision suffix added. Pass the result to create({ exactPath }).",
    after: "",
  },
  {
    field: "getListOfTemplateFiles",
    code: "getListOfTemplateFiles(): TFile[] | null",
    desc:
      "Returns a list of files in the template folder. " +
      "If the Excalidraw Template is set as a single file, it returns a single element in the list. " +
      "If no template is set, it returns null.",
    after: "",
  },
  {
    field: "getEmbeddedImagesFiletree",
    code: "getEmbeddedImagesFiletree(excalidrawFile?: TFile): TFile[]",
    desc:
      "Retruns the embedded images in the scene recursively. If excalidrawFile is not provided, " +
      "the function will use ea.targetView.file",
    after: "",
  },
  {
    field: "getAPI",
    code: "public getAPI(view?:ExcalidrawView):ExcalidrawAutomate",
    desc: "Returns a new instance of ExcalidrawAutomate.",
    after: "",
  },
  {
    field: "toggleViewMode",
    code: "public async toggleViewMode(view: View): Promise<View | null>",
    desc:
      "Toggles the supplied live Excalidraw-backed view between Excalidraw and Markdown without relying on the active workspace leaf. " +
      "The input may be an ExcalidrawView or a MarkdownView whose file is an Excalidraw drawing. Returns the replacement view after a successful toggle, or null when the supplied view is not eligible.",
    after: "(view);",
  },
  {
    field: "getAttachmentFilepath",
    code: "async getAttachmentFilepath(filename: string): Promise<string>",
    desc:
      "This asynchronous function should be awaited. It retrieves the filepath to a new file, taking into account the attachments preference settings in Obsidian. If the attachment folder doesn't exist, it creates it. The function returns the complete path to the file. If the provided filename already exists, the function will append '_[number]' before the extension to generate a unique filename." +
      "Prompts the user with a dialog to select new file action.<br>" +
      " - create markdown file<br>" +
      " - create excalidraw file<br>" +
      " - cancel action<br>" +
      "The new file will be relative to this.targetView.file.path, unless parentFile is provided. " +
      "If shouldOpenNewFile is true, the new file will be opened in a workspace leaf. " +
      "targetPane controls which leaf will be used for the new file.<br>" +
      "Returns the TFile for the new file or null if the user cancelled the action.<br>" +
      '<code>type PaneTarget = "active-pane"|"new-pane"|"popout-window"|"new-tab"|"md-properties";</code>',
    after: "",
  },
  {
    field: "getActiveEmbeddableViewOrEditor",
    code: "getActiveEmbeddableViewOrEditor (view?:ExcalidrawView): {view:View}|{file:TFile, editor:Editor}|{node: ObsidianCanvasNode}|null;",
    desc:
      "Returns the editor or leaf.view of the currently active embedded obsidian file.<br>" +
      "If view is not provided, ea.targetView is used.<br>" +
      "If the embedded file is an eligible Obsidian canvas node document the function will return<br>" +
      "<code>{file:TFile, editor:Editor}</code> of {node: ObsidianCanvasNode}, otherwise it will return {view:any}. You can check view type with view.getViewType();",
    after: "",
  },
  {
    field: "getViewLastPointerPosition",
    code: "getViewLastPointerPosition(): {x: number, y: number};",
    desc: "@returns the last recorded pointer position on the Excalidraw canvas",
    after: "",
  },
  {
    field: "getViewCenterPosition",
    code: "getViewCenterPosition(): {x: number, y: number};",
    desc: "@returns the center position of the current view in Excalidraw coordinates",
    after: "",
  },
  {
    field: "checkForActiveSidepanelTabForScript",
    code: "checkForActiveSidepanelTabForScript(scriptName?: string): ExcalidrawSidepanelTab | null;",
    desc:
      "Returns the active sidepanel tab for the given script, or null if none exists. " +
      "If scriptName is omitted the function checks ea.activeScript. " +
      "At most one sidepanel tab may be open per script. " +
      "The returned ExcalidrawSidepanelTab may be hosted by a different ExcalidrawAutomate instance — compare sidepanelTab.getHostEA() === ea to determine ownership. " +
      "Useful to detect or reuse an existing tab instead of creating a new one.",
    after: '("MyScript");',
  },
  {
    field: "createSidepanelTab",
    code: "async createSidepanelTab(title: string, persist: boolean = false, reveal: boolean = true,): Promise<ExcalidrawSidepanelTab | null>;",
    desc:
      "Creates this EA instance's sidepanel tab; use the returned ExcalidrawSidepanelTab (setContent/setTitle, onOpen/onClose/onFocus, contentEl) to build the UI and lifecycle hooks.\n" +
      "In case the script wants to replace the sidepanel tab it created earlier, call closeSidepanelTab() first, then createSidepanelTab() again.",
    after: "",
  },
  {
    field: "registerCleanup",
    code: "registerCleanup(cleanup: () => void): () => void;",
    desc:
      "Registers synchronous cleanup owned by this ExcalidrawAutomate instance. " +
      "Use it for external Obsidian or DOM listeners, observers, timers, and subscriptions. " +
      "The callback runs when this EA is destroyed; the returned function unregisters it without running it. " +
      "The exact lifetime depends on the lifecycle that created the EA.",
    after: "(() => releaseExternalResource());",
  },
  {
    field: "registerElementActionProvider",
    code:
      "registerElementActionProvider(getActions: (element: ExcalidrawElement) => readonly {id: string, title: string, icon: string, action: () => void}[]): (() => void) | null;",
    desc:
      "Registers custom action buttons in the selected-element context menu (the small toolbar shown above a single selected element). " +
      "getActions is called with the selected element whenever the selection, element type, fileId, or customData changes; return an empty array to show nothing. " +
      "The menu is temporarily hidden while the selected frame title is being edited. " +
      "Registration is cleared automatically when the view closes, and cleared for this script specifically if the script's file is deleted while the view is still open. " +
      "Calling this again for the same script in the same view (e.g. running the script again while it is already registered) does not create a duplicate - it is a no-op that returns null. " +
      "Returns a cleanup function to unregister manually, or null if there is no active target view or this script is already registered in it.",
    after: '((element) => element.type === "rectangle" ? [{id: "my-action", title: "My Action", icon: "star", action: () => console.log(element.id)}] : []);',
  },
  {
    field: "registerAutostart",
    code: 'registerAutostart(message?: string): Promise<"allow" | "deny" | "pending">;',
    desc:
      "Requests permission for this script to be automatically re-run every time a new Excalidraw view is opened. " +
      "The optional message is shown as a separate second paragraph after the permission question and before the hint explaining where the permission can be changed. Use it to clarify what the script registers or performs during autostart. " +
      "The first time a given script calls this, the user is prompted to Allow, Deny, or decide later; the decision persists and is not asked again unless the user changes it (via the \"Autostart scripts\" command or settings section) or previously picked \"Ask me later\". " +
      "A fresh Allow also immediately re-runs the script in every other currently-open Excalidraw view, so it attaches everywhere right away instead of only the next time each view is opened. " +
      'Returns "allow", "deny", or "pending" (no active script, or the user has not yet decided). Typically called near the top of a script, guarding whatever the script wants to re-register on autostart, e.g. registerElementActionProvider(). Use utils.executionSource === "view-autostart" when only the view-autostart execution should stop after registration.',
    after: '("Autostart registers this script’s drawing tools; it does not run its main action.");',
  },
  {
    field: "getSidepanelLeaf",
    code: "getSidepanelLeaf(): WorkspaceLeaf | null;",
    desc: "Returns the WorkspaceLeaf hosting the Excalidraw sidepanel view, or null if the sidepanel is not present.",
    after: "();",
  },
  {
    field: "skipSidepanelScriptRestore",
    code: "skipSidepanelScriptRestore(scriptName?: string): boolean;",
    desc:
      "Queues a one-time skip marker so sidepanel persisted restoration will not re-run the script. " +
      "Intended for startup race conditions where a script is started from Command Palette/hotkey before the sidepanel has opened. " +
      "If scriptName is omitted the function uses ea.activeScript. " +
      "The marker is queued only when getSidepanelLeaf() is null; returns true when queued, otherwise false.",
    after: "();",
  },
  {
    field: "toggleSidepanelView",
    code: "toggleSidepanelView(): void;",
    desc: "Toggles the Excalidraw sidepanel visibility when the sidepanel is hosted in the left or right workspace split. If the sidepanel is not attached to a left/right sidebar, no action is taken.",
    after: "();",
  },
  {
    field: "persistSidepanelTab",
    code: "persistSidepanelTab(): ExcalidrawSidepanelTab | null;",
    desc: "Pins the active script's sidepanel tab so it persists across Obsidian restarts and returns it.",
    after: "",
  },
  {
    field: "attachInlineLinkSuggester",
    code: "attachInlineLinkSuggester(inputEl: HTMLInputElement, widthWrapper?: HTMLElement): KeyBlocker;",
    desc: "Attaches the shared inline link/tag suggester to an input, including optional ontology completion from a compatible enabled K-Plex. Ontology selection keeps exact field spelling and surrounding parentheses/square brackets, with the caret ready for [[note]] completion. Optionally align width to a wrapper element. Returns a KeyBlocker so host scripts can skip their own keydown handlers while the suggester is active via isBlockingKeys(); call close() on the returned suggester to detach.",
    after: "",
  },
  {
    field: "parseText",
    code: "async parseText(text: string): Promise<string | undefined>;",
    desc: "Parses raw text through targetView.excalidrawData using the same parsing pipeline as ExcalidrawData (including transclusion resolution, link brackets, and link/url prefixes from frontmatter). Works only when ea.targetView is set and loaded.",
    after: "",
  },
  {
    field: "getleaf",
    code: "getLeaf(origo: WorkspaceLeaf, targetPane?: PaneTarget): WorkspaceLeaf;",
    desc:
      "Generates a new Obsidian Leaf following Excalidraw plugin settings such as open in Main Workspace or not, open in adjacent pane if available, etc.<br>" +
      "@param origo: the currently active leaf, the origin of the new leaf<br>" +
      '@param targetPane: <code>type PaneTarget = "active-pane"|"new-pane"|"popout-window"|"new-tab"|"md-properties";',
    after: "",
  },
  {
    field: "newFilePrompt",
    code: "async newFilePrompt(newFileNameOrPath: string, shouldOpenNewFile: boolean, targetPane?: PaneTarget, parentFile?: TFile): Promise<TFile | null>;",
    desc: "The dialog offers editable folder and filename fields and never overwrites an existing file.",
    after: "",
  },
  {
    field: "DEVICE",
    code: "get DEVICE(): DeviceType;",
    desc:
      "Returns the current device type. Possible values are: <br>" +
      "<code>type DeviceType = {<br>" +
      "  isDesktop: boolean,<br>" +
      "  isPhone: boolean,<br>" +
      "  isTablet: boolean,<br>" +
      "  isMobile: boolean,<br>" +
      "  isLinux: boolean,<br>" +
      "  isMacOS: boolean,<br>" +
      "  isWindows: boolean,<br>" +
      "  isIOS: boolean,<br>" +
      "  isAndroid: boolean<br>" +
      "};",
    after: "",
  },
  {
    field: "checkAndCreateFolder",
    code: "async checkAndCreateFolder(folderpath: string): Promise<TFolder>",
    desc: "Checks if the folder exists, if not, creates it.",
    after: "",
  },
  {
    field: "getNewUniqueFilepath",
    code: "getNewUniqueFilepath(filename: string, folderpath: string): string",
    desc: "Checks if the filepath already exists, if so, returns a new filepath with a number appended to the filename else returns the filepath as provided.",
    after: "",
  },
  {
    field: "postAI",
    code: "async postAI(request: AIRequest): Promise<RequestUrlResponse>",
    desc:
      "This asynchronous function should be awaited. It posts the supplied request to the currently configured AI provider and returns a normalized OpenAI-compatible response payload for backwards compatibility.<br>" +
      "<b>AIRequest</b> supports these fields:<br>" +
      "<code>{ provider?, baseURL?, apiKey?, model?, image?, text?, instruction?, systemPrompt?, messages?, temperature?, maxOutgoingTokens?, maxTokens?, imageGenerationProperties? }</code><br>" +
      "<b>provider</b>: optional override for the configured provider. Supported values are openai, anthropic, google, xai, and openai-compatible.<br>" +
      "<b>baseURL</b>: optional request-level provider base URL override. Use this for local models, custom gateways, or temporary endpoint switching.<br>" +
      "<b>apiKey</b>: optional request-level API key override.<br>" +
      "<b>model</b>: optional request-level model override. This applies to text, vision, and image-generation requests.<br>" +
      "<b>image</b>: either a data URL string or <code>{url:string}|{dataURL:string}</code>. Use this with vision requests or image edits.<br>" +
      "<b>text</b>: the main user prompt.<br>" +
      "<b>instruction</b>: optional extra user instruction appended after the main prompt.<br>" +
      "<b>systemPrompt</b>: optional system message.<br>" +
      "<b>messages</b>: optional chat history in the form <code>{role:" +
      '"system"|"user"|"assistant"' +
      ", content:string | [{type:" +
      '"text"' +
      ", text:string} | {type:" +
      '"image"' +
      ", image:string | {url:string}|{dataURL:string}} | {type:" +
      '"file"' +
      ", file:string | {url:string}|{dataURL:string}} | {type:" +
      '"audio"' +
      ", audio:string | {url:string}|{dataURL:string}}]}</code>.<br>" +
      "This enables chat-style interfaces by preserving prior turns in <code>messages</code>, similar to Mermaid chat.<br>" +
      "<b>temperature</b>: optional sampling control, omitted for OpenAI models that reject it when reasoning.<br>" +
      "<b>reasoningEffort</b>: optional OpenAI text-model effort override. Unset inherits the configured model; null uses the API default. Supported values depend on the model; invalid values return an actionable error before a request is sent.<br>" +
      "<b>maxOutgoingTokens</b>: optional approximate budget for outgoing text content. Excalidraw trims older text content first while keeping the latest messages and attached files.<br>" +
      "<b>maxTokens</b>: optional response-size limit.<br>" +
      "<b>imageGenerationProperties</b>: <code>{ size?, quality?, n?, mask? }</code>. If present, Excalidraw uses the image generation/edit pipeline. <code>mask</code> accepts the same format as <code>image</code>.<br>" +
      "<b>File support by provider</b>: Google accepts inline file/audio parts such as PDFs and voice clips. Anthropic currently accepts PDF document parts. OpenAI/OpenAI-compatible/xAI remain limited to text plus images in the current chat-completions pipeline.<br>" +
      "<b>RequestUrlResponse</b> returns:<br>" +
      "<code>{ status:number, headers:Record<string,string>, text:string, json:Record<string,unknown>, arrayBuffer:ArrayBuffer }</code><br>" +
      "For text models, <code>json</code> is normalized to an OpenAI-style chat completion object, so existing scripts can continue reading <code>json.choices[0].message.content</code>. For image models, <code>json</code> preserves the image endpoint response such as <code>json.data[0].url</code>.",
    after: "",
  },
  {
    field: "getAISettings",
    code: "getAISettings(): ExcalidrawAISettings | null",
    desc:
      "Returns the sanitized AI configuration currently available to ExcalidrawAutomate scripts.<br>" +
      "The returned object includes enabled state, provider profiles with <code>provider</code>, <code>baseURL</code>, and <code>hasApiKey</code>, the configured text/image model maps, the default text/image model IDs, and the default outgoing/response token budgets.<br>" +
      "Text model entries include an optional <code>reasoningEffort</code>. <code>hasApiKey</code> reflects the selected settings or device-local secret source; secret values and references are omitted.<br>" +
      "Use this instead of reading <code>ea.plugin.settings</code> directly when building AI-driven scripts.",
    after: "",
  },
  {
    field: "generateAIText",
    code: "async generateAIText(request: AIRequest)",
    desc:
      "High-level wrapper around <code>postAI()</code> for text and multimodal chat requests.<br>" +
      "Returns an object with <code>response</code>, <code>json</code>, <code>content</code>, <code>rateLimit</code>, and <code>rateLimitRemaining</code>.<br>" +
      "Use this when you want the assistant text directly instead of manually reading <code>json.choices[0].message.content</code>.",
    after: "",
  },
  {
    field: "analyzeAIImage",
    code: "async analyzeAIImage(request: AIRequest)",
    desc:
      "High-level wrapper for multimodal image-analysis requests.<br>" +
      "Supply an image in <code>request.image</code> or in message parts and optionally add <code>text</code>, <code>instruction</code>, or <code>messages</code>.<br>" +
      "The configured text model must have multimodal support enabled.",
    after: "",
  },
  {
    field: "generateAIImage",
    code: "async generateAIImage(request: AIRequest)",
    desc:
      "Generates a new image using the configured image model.<br>" +
      "Returns <code>{ response, json, images, firstImage, revisedPrompt }</code> where <code>images</code> contains normalized image results with <code>url</code>, <code>b64_json</code>, <code>dataURL</code>, <code>mimeType</code>, and optional <code>revisedPrompt</code>.",
    after: "",
  },
  {
    field: "transformAIImage",
    code: "async transformAIImage(request: AIRequest)",
    desc:
      "Applies a prompt-based transform to an input image using the configured image model.<br>" +
      "Requires <code>request.image</code>. This is intended for providers/models that support image plus prompt edits without a mask.",
    after: "",
  },
  {
    field: "maskEditAIImage",
    code: "async maskEditAIImage(request: AIRequest)",
    desc:
      "Applies a mask-based edit to an input image using the configured image model.<br>" +
      "Requires both <code>request.image</code> and <code>request.imageGenerationProperties.mask</code>.",
    after: "",
  },
  {
    field: "createAIChatSession",
    code: 'createAIChatSession(initialRequest?: Omit<AIRequest, "messages">)',
    desc:
      "Creates a lightweight AI chat session helper that preserves prior conversation turns between calls.<br>" +
      "The returned object exposes <code>getMessages()</code>, <code>reset()</code>, and <code>send(message, requestOverrides?)</code>.<br>" +
      "Use this when a script needs Mermaid-style iterative prompting without manually maintaining the message array.",
    after: "",
  },
  {
    field: "getAIUsage",
    code: "getAIUsage(): AIUsageData",
    desc:
      "Returns accumulated AI token usage for the current Obsidian session, keyed by model identifier.<br>" +
      "<code>AIUsageData</code> contains <code>textModels</code> (inputTokens, outputTokens per model), " +
      "<code>imageModels</code> (generations per model), and session totals.<br>" +
      "Usage is not persisted and resets when Obsidian is restarted.",
    after: "",
  },
  {
    field: "showAIUsageModal",
    code: "showAIUsageModal(): void",
    desc:
      "Opens a modal dialog showing per-model AI token usage for the current session.<br>" +
      "The dialog includes a 'Copy as Markdown' button so the table can be pasted elsewhere.",
    after: "",
  },
  {
    field: "formatAIUsageLabel",
    code: "formatAIUsageLabel(): string",
    desc:
      "Returns a compact label string summarising total session token usage.<br>" +
      'Format: <code>"AI Usage: 355k/23k"</code> (input tokens / output tokens).<br>' +
      'Appends image generation count when present, e.g. <code>"AI Usage: 355k/23k + 3 imgs"</code>.',
    after: "",
  },
  {
    field: "extractCodeBlocks",
    code: "extractCodeBlocks(markdown: string): { data: string, type: string }[]",
    desc: "Grabs the codeblock content from the supplied markdown string. Returns an array of dictionaries with the codeblock content and type",
    after: "",
  },
  {
    field: "postOpenAI",
    code: "async postOpenAI(request: AIRequest): Promise<RequestUrlResponse>",
    desc: "Backwards-compatible alias for <code>postAI()</code>. Existing scripts can keep calling this function without changes. The request object and response object are the same as documented for <code>postAI()</code>, but the function name is preserved for compatibility with older ExcalidrawAutomate scripts.",
    after: "",
  },
  {
    field: "convertStringToDataURL",
    code: 'async convertStringToDataURL (data:string, type: string = "text/html"):Promise<string>',
    desc: "Converts a string to a DataURL.",
    after: "",
  },
  {
    field: "setViewModeEnabled",
    code: "setViewModeEnabled(enabled: boolean): void;",
    desc: "Sets Excalidraw in the targetView to view-mode",
    after: "",
  },
  {
    field: "registerViewLinkClickHook",
    code: "registerViewLinkClickHook(hook: ViewLinkClickHook): () => void;",
    desc: "Registers a link-click hook only for the target view and returns a disposer. The callback receives the resolved pane action, so integrations do not need to inspect Excalidraw settings or reproduce platform modifier rules. Return false to prevent native navigation.",
    after: "",
  },
  {
    field: "splitFolderAndFilename",
    code: "splitFolderAndFilename(filepath: string): { folderpath: string; filename: string; basename: string; extension: string; }",
    desc: "Splits a file path into its components.",
    after: "",
  },
  {
    field: "viewUpdateScene",
    code: "viewUpdateScene(scene:{elements?:ExcalidrawElement[],appState?: AppState,files?: BinaryFileData,captureUpdate?: 'IMMEDIATELY' | 'NEVER' | 'EVENTUALLY'},restore:boolean=false):void",
    desc:
      "Calls the ExcalidrawAPI updateScene function for the targetView. When restore=true, excalidraw will try to correct errors in the scene such as setting default values to missing element properties. " +
      `Use captureUpdate to control undo/redo behavior: 'IMMEDIATELY' for immediate undoable updates (most local changes), 'NEVER' for updates that should never be undoable, or 'EVENTUALLY' for updates that should be undoable as part of an async multi-step process. See the ExcalidrawAPI documentation for more information.`,
    after: "",
  },
  {
    field: "viewZoomToElements",
    code: "viewZoomToElements(selectElements: boolean,elements: ExcalidrawElement[], margin: number = 0.05):void",
    desc: "Zoom tarteView to fit elements provided as input. elements === [] will zoom to fit the entire scene. SelectElements toggles whether the elements should be in a selected state at the end of the operation.",
    after: "",
  },
  {
    field: "viewZoomToFit",
    code: "viewZoomToFit(): void",
    desc: "Zooms the target view to fit its complete scene using Excalidraw's normal maximum zoom and safety checks.",
    after: "",
  },
  {
    field: "compressToBase64",
    code: "compressToBase64(str: string):string",
    desc: "Compresses String to a Base64 string using LZString",
    after: "",
  },
  {
    field: "decompressFromBase64",
    code: "decompressFromBase64(str: string):string",
    desc: "Decompresses a base 64 compressed string using LZString",
    after: "",
  },
  {
    field: "onSceneChangeHook",
    code: "onSceneChangeHook: { appStateKeys?: (keyof AppState)[]; trackElements?: boolean; triggerWhenInvisible?: boolean; callback: (elements: readonly ExcalidrawElement[], appState: AppState, files: BinaryFiles, view: ExcalidrawView, ea: ExcalidrawAutomate) => void; } | null;",
    desc:
      "If set, this callback is triggered when the scene changes in the target view.\n" +
      "You can use this to react to appState or element changes. Any script can sign up for updates via this hook.\n" +
      "Because this hook fires extremely frequently (dozens of times per second during drawing), you MUST specify the appState keys you want to track (e.g., ['zoom', 'scrollX', 'scrollY']) OR set trackElements to true.\n" +
      "If trackElements is falsy and appStateKeys is empty or undefined, the hook is ignored to prevent severe performance degradation.\n" +
      "For sidepanel tabs, there is an additional filter: if triggerWhenInvisible is false, the callback will only trigger when the sidepanel is visible and the tab is active.",
    after: "",
  },
  {
    field: "onViewUnloadHook",
    code: "onViewUnloadHook: (view: ExcalidrawView) => void;",
    desc: "If set, this callback is triggered when the user closes an Excalidraw view.",
    after: "",
  },
  {
    field: "onViewModeChangeHook",
    code: "onViewModeChangeHook: (isViewModeEnabled: boolean, view: ExcalidrawView, ea: ExcalidrawAutomate) => void;",
    desc: "If set, this callback is triggered when the user changes the view mode.",
    after: "",
  },
  {
    field: "onLinkHoverHook",
    code: "onLinkHoverHook: (element: NonDeletedExcalidrawElement, linkText: string, view: ExcalidrawView, ea: ExcalidrawAutomate) => boolean;",
    desc: "If set, this callback is triggered when the user hovers a link in the scene. Return false to prevent the native Excalidraw onLinkHover management flow.",
    after: "",
  },
  {
    field: "onLinkClickHook",
    code: "onLinkClickHook: (element: ExcalidrawElement, linkText: string, event: MouseEvent, view: ExcalidrawView, ea: ExcalidrawAutomate) => boolean;",
    desc: "If set, this callback is triggered when the user clicks a link in the scene. Return false to prevent the native Excalidraw onLinkClick management flow.",
    after: "",
  },
  {
    field: "onDropHook",
    code: "onDropHook: (data: {ea: ExcalidrawAutomate; event: React.DragEvent<HTMLDivElement>; draggable: ObsidianDraggable; type: 'file' | 'text' | 'unknown'; payload: {files: TFile[]; text: string;}; excalidrawFile: TFile; view: ExcalidrawView; pointerPosition: {x: number; y: number}; }) => boolean;",
    desc: "If set, this callback is triggered when Excalidraw receives an onDrop event. Return false to prevent the native Excalidraw onDrop management flow.",
    after: "",
  },
  {
    field: "onPasteHook",
    code: "onPasteHook: (data: {ea: ExcalidrawAutomate; payload: ClipboardData; event: ClipboardEvent; excalidrawFile: TFile; view: ExcalidrawView; pointerPosition: {x: number; y: number}; }) => boolean;",
    desc: "If set, this callback is triggered when Excalidraw receives an onPaste event. Return false to prevent the native Excalidraw onPaste management flow.",
    after: "",
  },
  {
    field: "onImageFilePathHook",
    code: "onImageFilePathHook: (data: {currentImageName: string; drawingFilePath: string;}) => string | null;",
    desc: "If set, this callback is triggered when an image is being saved in Excalidraw. You can use this to customize the naming and path of pasted images. Return null or undefined to continue with the default behavior. If a filepath is returned, it will be used.",
    after: "",
  },
  {
    field: "onImageExportPathHook",
    code: "onImageExportPathHook: (data: {exportFilepath: string; exportExtension: string; excalidrawFile: TFile; oldExcalidrawPath?: string; action: 'export' | 'move' | 'delete';}) => string | null;",
    desc: "If set, this callback is triggered when an image is exported to .svg, .png, or .excalidraw. Customize the naming and path for the exported image. Return null or undefined to use the default path.",
    after: "",
  },
  {
    field: "onTriggerAutoexportHook",
    code: "onTriggerAutoexportHook: (data: {autoexportConfig: AutoexportConfig; excalidrawFile: TFile;}) => AutoexportConfig | null;",
    desc: "If set, this callback is triggered when an Excalidraw file is being saved. Allows overriding auto-export settings on the fly. Return a modified AutoexportConfig to override, or null to use defaults.",
    after: "",
  },
  {
    field: "onFileOpenHook",
    code: "onFileOpenHook: (data: {ea: ExcalidrawAutomate; excalidrawFile: TFile; view: ExcalidrawView;}) => Promise<void>;",
    desc: "If set, this callback is triggered when an Excalidraw file is opened. It runs before the file-level script defined in the excalidraw-onload-script frontmatter.",
    after: "",
  },
  {
    field: "onFileCreateHook",
    code: "onFileCreateHook: (data: {ea: ExcalidrawAutomate; excalidrawFile: TFile; view: ExcalidrawView;}) => Promise<void>;",
    desc: "If set, this callback is triggered when a new Excalidraw file is created.",
    after: "",
  },
  {
    field: "onCanvasColorChangeHook",
    code: "onCanvasColorChangeHook: (ea: ExcalidrawAutomate, view: ExcalidrawView, color: string) => void;",
    desc: "If set, this callback is triggered whenever the active canvas color changes.",
    after: "",
  },
  {
    field: "onUpdateElementLinkForExportHook",
    code: "onUpdateElementLinkForExportHook: (data: {originalLink: string; obsidianLink: string; linkedFile: TFile | null; hostFile: TFile;}) => string;",
    desc: "If set, this callback is triggered whenever a drawing is exported to SVG. The string returned will replace the internal Obsidian link in the exported SVG.",
    after: "",
  },
  {
    field: "getCM6",
    code: "getCM6(): {EditorView: typeof EditorView; EditorState: typeof EditorState; keymap: typeof keymap; defaultKeymap: typeof defaultKeymap; history: typeof history; historyKeymap: typeof historyKeymap; LRLanguage: typeof LRLanguage;};",
    desc: "Returns CodeMirror 6 constructor classes and utilities for creating advanced embedded editors (EditorView, EditorState, keymap, LRLanguage, etc.).",
    after: "",
  },
  {
    field: "getMathEditorExtensions",
    code: "getMathEditorExtensions(): (LRLanguage | Extension)[];",
    desc: "Returns the pre-configured CodeMirror 6 extensions used by Excalidraw's LaTeX editor. Includes the internal math parser required to trigger 'obsidian-latex-suite'.",
    after: "",
  },
];

export const EXCALIDRAW_SCRIPTENGINE_INFO: SuggesterInfo[] = [
  {
    field: "inputPrompt",
    code: "inputPrompt: (opts: {header: string, placeholder?: string, value?: string, buttons?: {caption:string, tooltip?:string, iconId?: string, action:Function}[], lines?: number, displayEditorButtons?: boolean, customComponents?: (container: HTMLElement) => void, blockPointerInputOutsideModal?: boolean, controlsOnTop?: boolean});",
    desc:
      "Opens a prompt that asks for an input.\nReturns a string with the input.\nYou need to await the result of inputPrompt.\n" +
      "Editor buttons are text editing buttons like delete, enter, allcaps - these are only displayed if lines is greater than 1 \n" +
      "Custom components are components that you can add to the prompt. These will be displayed between the text input area and the buttons.\n" +
      "blockPointerInputOutsideModal will block pointer input outside the modal. This is useful if you want to prevent the user accidently closing the modal or interacting with the excalidraw canvas while the prompt is open.\n" +
      "controlsOnTop when set to true will move all the buttons to the top of the modal, leaving the text area at the bottom. This feature was developed for Scribble Helper script to avoid your palm pressing buttons while scribbling.\n" +
      "buttons.action(input: string) => string\nThe button action function will receive the actual input string. If action returns null, input will be unchanged. If action returns a string, input will receive that value when the promise is resolved. " +
      'iconId is the lucide.dev icon name. If iconId is provided caption will be ignored, simply submit "" as caption in that case. \n' +
      "example:\n<code>let fileType = '';\nconst filename = await utils.inputPrompt (\n  'Filename',\n  '',\n  '',\n,  [\n    {\n      caption: 'Markdown',\n      action: ()=>{fileType='md';return;}\n    },\n    {\n      caption: 'Excalidraw',\n      action: ()=>{fileType='ex';return;}\n    }\n  ]\n);</code>",
    after: `({\n  header: "",\n  placeholder: undefined, //string\n  value: undefined, //string\n  buttons: [{ //optional, may leave undefined\n    caption: "", //string\n    tooltip: undefined, //string\n    action: (input)=>{} //Function\n  }],\n  lines: undefined, //number\n  displayEditorButtons: undefined, //boolean\n  customComponents: undefined, //(container: HTMLElement) => void\n  blockPointerInputOutsideModal: undefined, //boolean\n  controlsOnTop: undefined, //boolean\n  draggable: undefined, //boolean\n});`,
  },
  {
    field: "suggester",
    code: "suggester: (displayItems: string[], items: unknown[], hint?: string, instructions?:Instruction[]);",
    desc: "Opens a suggester. Displays the displayItems and returns the corresponding item from items[]\nYou need to await the result of suggester.\nIf the user cancels (ESC), suggester will return undefined\nHint and instructions are optional\n\n<code>interface Instruction {command: string;purpose: string;}</code>",
    after: "",
  },
  {
    field: "scriptFile",
    code: "scriptFile: TFile",
    desc: "The TFile of the currently running script",
    after: "",
  },
  {
    field: "executionSource",
    code: 'executionSource: "manual" | "plugin-startup" | "view-autostart" | "sidepanel-restore" | "sidepanel-reload" | "drawing-onload"',
    desc:
      "Identifies why the script engine invoked the current script. " +
      'Use "view-autostart" for registration-only setup, while "manual" covers the script button, command palette, and hotkey. ' +
      "This value describes the trigger, not compilation-cache reuse or retained runtime state.",
    after: "",
  },
];

export const FRONTMATTER_KEYS_INFO: SuggesterInfo[] = [
  {
    field: "plugin",
    code: null,
    desc: "Denotes an excalidraw file. If key is not present, the file will not be recognized as an Excalidraw file. Valid values are 'parsed' and 'raw'",
    after: ": parsed",
  },
  {
    field: "link-prefix",
    code: null,
    desc: "Set custom prefix to denote text element containing a valid internal link. Set to empty string if you do not want to show a prefix",
    after: ': "📍"',
  },
  {
    field: "url-prefix",
    code: null,
    desc: "Set custom prefix to denote text element containing a valid external link. Set to empty string if you do not want to show a prefix",
    after: ': "🌐"',
  },
  {
    field: "link-brackets",
    code: null,
    desc: "Set to true, if you want to display [[square brackets]] around the links in Text Elements",
    after: ": true",
  },
  {
    field: "default-mode",
    code: null,
    desc: "Specifies how Excalidraw should open by default. Valid values are: view|zen",
    after: ": view",
  },
  {
    field: "linkbutton-opacity",
    code: null,
    desc:
      "The opacity of the blue link button in the top right of the element overriding the respective setting in plugin settings. " +
      "Valid values are between 0 and 1, where 0 means the button is transparent.",
    after: ": 0.5",
  },
  {
    field: "onload-script",
    code: null,
    desc: "The value of this field will be executed as javascript code using the Script Engine environment. Use this to initiate custom actions or logic when loading your drawing.",
    after:
      ': "new Notice(`Hello World!\\n\\nFile: ${ea.targetView.file.basename}`);"',
  },
  {
    field: "font",
    code: null,
    desc: "This key applies to Markdown Embeds. You can control the appearance of the embedded markdown file on a file by file bases by adding the this frontmatter key to your markdown document. Valid values are: Virgil|Cascadia|font_file_name.extension",
    after: ": Virgil",
  },
  {
    field: "font-color",
    code: null,
    desc: "This key applies to Markdown Embeds. You can control the appearance of the embedded markdown file on a file by file bases by adding the this frontmatter key to your markdown document. Valid values are: css-color-name|#HEXcolor|any-other-html-standard-format",
    after: ": SteelBlue",
  },
  {
    field: "border-color",
    code: null,
    desc: "This key applies to Markdown Embeds. You can control the appearance of the embedded markdown file on a file by file bases by adding the this frontmatter key to your markdown document. Valid values are: css-color-name|#HEXcolor|any-other-html-standard-format",
    after: ": SteelBlue",
  },
  {
    field: "css",
    code: null,
    desc: 'This key applies to Markdown Embeds. You can control the appearance of the embedded markdown file on a file by file bases by adding the this front matter keys to your markdown document. Valid values are: "css-filename|css snippet"',
    after: ': ""',
  },
  {
    field: "export-transparent",
    code: null,
    desc: "If this key is present it will override the default excalidraw embed and export setting. true == Transparent / false == with background",
    after: ": true",
  },
  {
    field: "export-dark",
    code: null,
    desc: "If this key is present it will override the default excalidraw embed and export setting. true == Dark mode / false == light mode",
    after: ": true",
  },
  {
    field: "export-padding",
    code: null,
    desc: "If this key is present it will override the default excalidraw embed and export setting. This only affects both SVG and PNG export. Specify the export padding for the image.",
    after: ": 5",
  },
  {
    field: "export-pngscale",
    code: null,
    desc: "If this key is present it will override the default excalidraw embed and export setting. This only affects export to PNG. Specify the export scale for the image. The typical range is between 0.5 and 5, but you can experiment with other values as well.",
    after: ": 1",
  },
  {
    field: "export-embed-scene",
    code: null,
    desc: "If this key is present it will override the default excalidraw embed and export setting.",
    after: ": false",
  },
  {
    field: "export-internal-links",
    code: null,
    desc: "Default value (if not set) is true, if set to false internal links will not be exported to SVG images and PDFs.",
    after: ": false",
  },
  {
    field: "open-md",
    code: null,
    desc: "If this key is present the file will be opened as a markdown file in the editor",
    after: ": true",
  },
  {
    field: "embed-md",
    code: null,
    desc:
      "If this key is present, when embedding the ![[image]] into a markdown document, it will be embedded as markdown, not as an image.\n" +
      "If however you embed ![[image#^as-image]], i.e. you reference the 'as-image' block, then the image will be embedded as an image.",
    after: ": true",
  },
  {
    field: "autoexport",
    code: null,
    desc: "Override autoexport settings for this file. Valid values are\nnone\nboth\npng\nsvg",
    after: ": png",
  },
  {
    field: "embeddable-theme",
    code: null,
    desc: "Override embeddable's theme plugin-settings for this file. 'auto' will match the Excalidraw theme, 'default' will match the Obsidian theme. Valid values are\ndark\nlight\nauto\ndefault",
    after: ": auto",
  },
  {
    field: "mask",
    code: null,
    desc: "If this key is present the drawing will be handled as a mask to crop an image.",
    after: ": true",
  },
];
