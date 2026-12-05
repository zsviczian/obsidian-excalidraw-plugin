import {
  ExcalidrawElement,
  ExcalidrawImageElement,
} from "@zsviczian/excalidraw/types/element/src/types";
import { Mutable } from "@zsviczian/excalidraw/types/common/src/utility-types";
import { ButtonComponent, TFile, ToggleComponent } from "obsidian";
import ExcalidrawView from "../../view/ExcalidrawView";
import ExcalidrawPlugin from "../../core/main";
import { getPDFDoc } from "src/utils/fileUtils";
import { Modal, Setting, TextComponent } from "obsidian";
import { FileSuggestionModal } from "../Suggesters/FileSuggestionModal";
import { getEA } from "src/core";
import { t } from "src/lang/helpers";
import { NamedExcalidrawFrameElement } from "src/types/excalidrawElementTypes";
import type { PdfJsDocumentProxy } from "src/types/pdfJsTypes";
import { log } from "src/utils/debugHelper";
import { setSanitizedHtml } from "src/utils/htmlUtils";
import { hideElement, setStyle, showElement } from "src/utils/styleUtils";

export class InsertPDFModal extends Modal {
  private borderBox: boolean = true;
  private frame: boolean = false;
  private gapSize: number = 20;
  private groupPages: boolean = false;
  private direction: "down" | "right" = "right";
  private numColumns: number = 1;
  private numRows: number = 1;
  private lockAfterImport: boolean = true;
  private pagesToImport: number[] = [];
  private pageDimensionsByPage: Map<number, { width: number; height: number }> =
    new Map();
  private importScale = 0.3;
  private imageSizeMessage: HTMLElement;
  private pdfDoc: PdfJsDocumentProxy | null = null;
  private pdfFile: TFile;
  private fileSuggester: FileSuggestionModal;
  private dirty: boolean = false;

  constructor(
    private plugin: ExcalidrawPlugin,
    private view: ExcalidrawView,
  ) {
    super(plugin.app);
  }

  open(file?: TFile) {
    if (file && file.extension.toLowerCase() === "pdf") {
      this.pdfFile = file;
    }
    super.open();
  }

  onOpen(): void {
    this.containerEl.classList.add("excalidraw-release");
    this.titleEl.setText(`Import PDF`);
    void this.createForm();
  }

  onClose() {
    if (this.dirty) {
      this.plugin.settings.pdfImportScale = this.importScale;
      this.plugin.settings.pdfBorderBox = this.borderBox;
      this.plugin.settings.pdfFrame = this.frame;
      this.plugin.settings.pdfGapSize = this.gapSize;
      this.plugin.settings.pdfGroupPages = this.groupPages;
      this.plugin.settings.pdfNumColumns = this.numColumns;
      this.plugin.settings.pdfNumRows = this.numRows;
      this.plugin.settings.pdfDirection = this.direction;
      this.plugin.settings.pdfLockAfterImport = this.lockAfterImport;
      void this.plugin.saveSettings();
    }
    if (this.pdfDoc) {
      this.pdfDoc.destroy();
      this.pdfDoc = null;
    }
    this.pageDimensionsByPage.clear();
    this.fileSuggester?.close();
    this.fileSuggester = null;
    this.plugin = null;
    this.view = null;
    this.app = null;
    this.imageSizeMessage.remove();
    this.setImageSizeMessage = null;
  }

  private async loadPageDimensions(pages?: number[]) {
    if (!this.pdfDoc) {
      return;
    }
    const scale = this.plugin.settings.pdfScale;
    const pagesToLoad = pages && pages.length > 0 ? [...new Set(pages)] : [1];
    for (const pageNum of pagesToLoad) {
      if (this.pageDimensionsByPage.has(pageNum)) {
        continue;
      }
      try {
        const page = await this.pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        this.pageDimensionsByPage.set(pageNum, {
          width: viewport.width,
          height: viewport.height,
        });
      } catch (e) {
        log(e);
      }
    }
    this.setImageSizeMessage();
  }

  private getMaxSelectedPageDimensions() {
    let width = 0;
    let height = 0;
    const pages =
      this.pagesToImport.length > 0
        ? this.pagesToImport
        : Array.from(this.pageDimensionsByPage.keys());
    pages.forEach((p) => {
      const dims = this.pageDimensionsByPage.get(p);
      if (!dims) {
        return;
      }
      width = Math.max(width, dims.width);
      height = Math.max(height, dims.height);
    });
    if (width === 0 || height === 0) {
      const first = this.pageDimensionsByPage.values().next().value;
      if (first) {
        width = first.width;
        height = first.height;
      }
    }
    return { width, height };
  }

  /**
   * Creates a list of numbers from page ranges representing the pages to import.
   * sets the pagesToImport property.
   * @param pageRanges A string representing the pages to import. e.g.: 1,3-5,7,9-10
   * @returns A list of numbers representing the pages to import.
   */
  private createPageListFromString(pageRanges: string): number[] {
    const cleanNonDigits = (str: string) => str.replace(/\D/g, "");
    this.pagesToImport = [];
    const pageRangesArray: string[] = pageRanges.split(",");
    pageRangesArray.forEach((pageRange) => {
      const pageRangeArray = pageRange.split("-");
      if (pageRangeArray.length === 1) {
        const page = parseInt(cleanNonDigits(pageRangeArray[0]));
        if (!isNaN(page)) {
          this.pagesToImport.push(page);
        }
      } else if (pageRangeArray.length === 2) {
        const start = parseInt(cleanNonDigits(pageRangeArray[0]));
        const end = parseInt(cleanNonDigits(pageRangeArray[1]));
        if (isNaN(start) || isNaN(end)) {
          return;
        }
        for (let i = start; i <= end; i++) {
          this.pagesToImport.push(i);
        }
      }
    });
    return this.pagesToImport;
  }

  private setImageSizeMessage = () => {
    if (!this.imageSizeMessage) {
      return;
    }
    const dims = this.getMaxSelectedPageDimensions();
    this.imageSizeMessage.innerText = `${Math.round(dims.width * this.importScale)} x ${Math.round(dims.height * this.importScale)}`;
  };

  async createForm() {
    await this.plugin.loadSettings();
    this.borderBox = this.plugin.settings.pdfBorderBox;
    this.frame = this.plugin.settings.pdfFrame;
    this.gapSize = this.plugin.settings.pdfGapSize;
    this.groupPages = this.plugin.settings.pdfGroupPages;
    this.numColumns = this.plugin.settings.pdfNumColumns;
    this.numRows = this.plugin.settings.pdfNumRows;
    this.direction = this.plugin.settings.pdfDirection;
    this.lockAfterImport = this.plugin.settings.pdfLockAfterImport;
    this.importScale = this.plugin.settings.pdfImportScale;

    const ce = this.contentEl;

    let numPages: number = 0;
    let importButton: ButtonComponent;

    const importButtonMessages = () => {
      if (!this.pdfDoc) {
        importMessage.innerText = t("IPM_SELECT_PDF");
        hideElement(importButton.buttonEl);
        return;
      }
      if (this.pagesToImport.length === 0) {
        hideElement(importButton.buttonEl);
        importMessage.innerText = t("IPM_SELECT_PAGES_TO_IMPORT");
        return;
      }
      if (Math.max(...this.pagesToImport) <= this.pdfDoc.numPages) {
        showElement(importButton.buttonEl);
        importMessage.innerText = "";
      } else {
        hideElement(importButton.buttonEl);
        importMessage.innerText = `The selected document has ${this.pdfDoc.numPages} pages. Please select pages between 1 and ${this.pdfDoc.numPages}`;
      }
    };

    const numPagesMessages = () => {
      if (numPages === 0) {
        numPagesMessage.innerText = t("IPM_SELECT_PDF");
        return;
      }
      setSanitizedHtml(
        numPagesMessage,
        `There are <b>${numPages}</b> pages in the selected document.`,
      );
    };

    let pageRangesTextComponent: TextComponent;

    const rangeOnChange = async (value: string) => {
      const pages = this.createPageListFromString(value);
      if (this.pdfDoc && pages.length > 0) {
        await this.loadPageDimensions(pages);
      } else {
        this.pageDimensionsByPage.clear();
        this.setImageSizeMessage();
      }
      if (pages.length > 15) {
        setSanitizedHtml(
          importPagesMessage,
          `You are importing <b>${pages.length}</b> pages. ⚠️ This may take a while. ⚠️`,
        );
      } else {
        setSanitizedHtml(
          importPagesMessage,
          `You are importing <b>${pages.length}</b> pages.`,
        );
      }
      importButtonMessages();
    };

    const setFile = async (file: TFile) => {
      if (this.pdfDoc) {
        this.pdfDoc.destroy();
      }
      this.pdfDoc = null;
      this.pageDimensionsByPage.clear();
      numPages = 0;
      this.setImageSizeMessage();

      if (file) {
        const pdfDoc = await getPDFDoc(file);
        if (!this.view) {
          void pdfDoc?.destroy();
          return;
        }
        this.pdfDoc = pdfDoc;
        this.pdfFile = file;
        if (this.pdfDoc) {
          numPages = this.pdfDoc.numPages;
          pageRangesTextComponent.setValue(`1-${numPages}`);
          await rangeOnChange(`1-${numPages}`);
          importButtonMessages();
          numPagesMessages();
        } else {
          importButton.setDisabled(true);
        }
      } else {
        importButtonMessages();
        numPagesMessages();
      }
    };

    const preselected = this.pdfFile;
    let fileInput: HTMLInputElement;
    if (preselected) {
      ce.createEl("p", { text: preselected.name, attr: { title: preselected.path } });
    } else {
      const search = new TextComponent(ce);
      setStyle(search.inputEl, { width: "100%" });
      fileInput = search.inputEl;
      this.fileSuggester = new FileSuggestionModal(
        this.app,
        search,
        this.app.vault.getFiles().filter(file => file.extension.toLowerCase() === "pdf"),
        this.plugin,
      );
      search.onChange(async () => await setFile(this.fileSuggester.getSelectedItem()));
    }

    const numPagesMessage = ce.createEl("p", { text: "" });
    numPagesMessages();
    new Setting(ce)
      .setName(t("IPM_PAGES_TO_IMPORT_NAME"))
      .setDesc(t("IPM_PAGES_TO_IMPORT_DESC"))
      .addText((text) => {
        pageRangesTextComponent = text;
        text.setValue("").onChange(async (value) => {
          await rangeOnChange(value);
        });
        setStyle(text.inputEl, {
          width: "100%",
        });
      });
    const importPagesMessage = ce.createEl("p", { text: "" });

    let bbToggle: ToggleComponent;
    let fToggle: ToggleComponent;
    let laiToggle: ToggleComponent;

    this.frame = this.borderBox ? false : this.frame;

    new Setting(ce)
      .setName(t("IPM_ADD_BORDER_BOX_NAME"))
      .addToggle((toggle) => {
        bbToggle = toggle;
        toggle.setValue(this.borderBox).onChange((value) => {
          this.borderBox = value;
          if (value) {
            this.frame = false;
            fToggle.setValue(false);
          }
          this.dirty = true;
        });
      });

    new Setting(ce)
      .setName(t("IPM_ADD_FRAME_NAME"))
      .setDesc(t("IPM_ADD_FRAME_DESC"))
      .addToggle((toggle) => {
        fToggle = toggle;
        toggle.setValue(this.frame).onChange((value) => {
          this.frame = value;
          if (value) {
            this.borderBox = false;
            bbToggle.setValue(false);
            if (!this.lockAfterImport) {
              this.lockAfterImport = true;
              laiToggle.setValue(true);
            }
          }
          this.dirty = true;
        });
      });

    new Setting(ce)
      .setName(t("IPM_GROUP_PAGES_NAME"))
      .setDesc(t("IPM_GROUP_PAGES_DESC"))
      .addToggle((toggle) =>
        toggle.setValue(this.groupPages).onChange((value) => {
          this.groupPages = value;
          this.dirty = true;
        }),
      );

    new Setting(ce)
      .setName("Lock pages on canvas after import")
      .addToggle((toggle) => {
        laiToggle = toggle;
        toggle.setValue(this.lockAfterImport).onChange((value) => {
          this.lockAfterImport = value;
          this.dirty = true;
        });
      });

    const colRowVisibility = () => {
      switch (this.direction) {
        case "down":
          hideElement(numColumnsSetting.settingEl);
          showElement(numRowsSetting.settingEl);
          break;
        case "right":
          showElement(numColumnsSetting.settingEl);
          hideElement(numRowsSetting.settingEl);
          break;
      }
    };

    new Setting(ce).setName("Import direction").addDropdown((dropdown) =>
      dropdown
        .addOptions({
          down: "Top > Down",
          right: "Left > Right",
        })
        .setValue(this.direction)
        .onChange((value) => {
          this.direction = value as "down" | "right";
          colRowVisibility();
          this.dirty = true;
        }),
    );

    let columnsText: HTMLDivElement;
    const numColumnsSetting = new Setting(ce);
    numColumnsSetting
      .setName("Number of columns")
      .addSlider((slider) =>
        slider
          .setLimits(1, 100, 1)
          .setValue(this.numColumns)
          .onChange((value) => {
            this.numColumns = value;
            columnsText.innerText = ` ${value.toString()}`;
            this.dirty = true;
          }),
      )
      .settingEl.createDiv("", (el) => {
        columnsText = el;
        el.addClass("excalidraw-insertpdf-infolabel");
        el.innerText = ` ${this.numColumns.toString()}`;
      });

    let rowsText: HTMLDivElement;
    const numRowsSetting = new Setting(ce);
    numRowsSetting
      .setName("Number of rows")
      .addSlider((slider) =>
        slider
          .setLimits(1, 100, 1)
          .setValue(this.numRows)
          .onChange((value) => {
            this.numRows = value;
            rowsText.innerText = ` ${value.toString()}`;
            this.dirty = true;
          }),
      )
      .settingEl.createDiv("", (el) => {
        rowsText = el;
        el.addClass("excalidraw-insertpdf-infolabel");
        el.innerText = ` ${this.numRows.toString()}`;
      });
    colRowVisibility();

    let gapSizeText: HTMLDivElement;
    new Setting(ce)
      .setName("Size of gap between pages")
      .addSlider((slider) =>
        slider
          .setLimits(10, 200, 10)
          .setValue(this.gapSize)
          .onChange((value) => {
            this.gapSize = value;
            gapSizeText.innerText = ` ${value.toString()}`;
            this.dirty = true;
          }),
      )
      .settingEl.createDiv("", (el) => {
        gapSizeText = el;
        el.addClass("excalidraw-insertpdf-infolabel");
        el.innerText = ` ${this.gapSize.toString()}`;
      });

    const initialDims = this.getMaxSelectedPageDimensions();
    const importSizeSetting = new Setting(ce)
      .setName("Imported page size")
      .setDesc(
        `${Math.round(initialDims.width * this.importScale)} x ${Math.round(initialDims.height * this.importScale)}`,
      )
      .addSlider((slider) =>
        slider
          .setLimits(0.1, 1.5, 0.1)
          .setValue(this.importScale)
          .onChange((value) => {
            this.importScale = value;
            this.dirty = true;
            this.setImageSizeMessage();
          }),
      );

    this.imageSizeMessage = importSizeSetting.descEl;
    this.setImageSizeMessage();

    const actionButton = new Setting(ce)
      .setDesc("Select a document first")
      .addButton((button) => {
        button
          .setButtonText("Import PDF")
          .setCta()
          .onClick(async () => {
            const ea = getEA(this.view);
            let column = 0;
            let row = 0;
            await this.loadPageDimensions(this.pagesToImport);
            const maxPageDimensions = this.getMaxSelectedPageDimensions();
            const cellWidth = Math.round(
              maxPageDimensions.width * this.importScale,
            );
            const cellHeight = Math.round(
              maxPageDimensions.height * this.importScale,
            );
            if (cellWidth === 0 || cellHeight === 0) {
              importMessage.innerText = t("IPM_SELECT_PAGES_TO_IMPORT");
              return;
            }
            for (let i = 0; i < this.pagesToImport.length; i++) {
              const page = this.pagesToImport[i];
              importMessage.innerText = `Importing page ${page} (${i + 1} of ${this.pagesToImport.length})`;
              const dims =
                this.pageDimensionsByPage.get(page) ?? maxPageDimensions;
              const imgWidth = Math.round(dims.width * this.importScale);
              const imgHeight = Math.round(dims.height * this.importScale);
              const topX = Math.round(
                cellWidth * column + this.gapSize * column,
              );
              const topY = Math.round(cellHeight * row + this.gapSize * row);

              ea.setStyle({
                strokeColor: this.borderBox ? "#000000" : "transparent",
              });
              const boxID = ea.addRect(topX, topY, imgWidth, imgHeight);
              const boxEl = ea.getElement(boxID) as Mutable<ExcalidrawElement>;
              if (this.lockAfterImport) {
                boxEl.locked = true;
              }

              const imageID = await ea.addImage(
                topX,
                topY,
                `${this.pdfFile.path}#page=${page}`,
                false,
                false,
              );
              const imgEl = ea.getElement(
                imageID,
              ) as Mutable<ExcalidrawImageElement>;
              imgEl.width = imgWidth;
              imgEl.height = imgHeight;
              if (this.lockAfterImport) {
                imgEl.locked = true;
              }

              ea.addToGroup([boxID, imageID]);

              if (this.frame) {
                const frameID = ea.addFrame(
                  topX,
                  topY,
                  imgWidth,
                  imgHeight,
                  `${page}`,
                );
                const frameEl = ea.getElement(
                  frameID,
                ) as Mutable<NamedExcalidrawFrameElement>;
                frameEl.frameRole = "marker";
                frameEl.link = `${this.pdfFile.path}#page=${page}`;
                ea.addToGroup([frameID, boxID, imageID]);
                //ea.addElementsToFrame(frameID, [boxID,imageID]);
              }

              switch (this.direction) {
                case "right":
                  column = (column + 1) % this.numColumns;
                  if (column === 0) {
                    row++;
                  }
                  break;
                case "down":
                  row = (row + 1) % this.numRows;
                  if (row === 0) {
                    column++;
                  }
                  break;
              }
            }
            if (this.groupPages) {
              const ids = ea
                .getElements()
                .filter((el) => !this.frame || el.type === "frame")
                .map((el) => el.id);
              ea.addToGroup(ids);
            }
            await ea.addElementsToView(true, true, false);
            const api = ea.getExcalidrawAPI();
            const ids = ea.getElements().map((el) => el.id);
            const viewElements = ea
              .getViewElements()
              .filter((el) => ids.includes(el.id));
            api.selectElements(viewElements);
            api.zoomToFit(viewElements);
            ea.destroy();
            this.close();
          });
        importButton = button;
        hideElement(importButton.buttonEl);
      });
    const importMessage = actionButton.descEl;
    importMessage.addClass("mod-warning");
    if (preselected) {
      pageRangesTextComponent.inputEl.focus();
      await setFile(preselected);
    } else {
      fileInput.focus();
    }
    if (!this.view) return;

    importButtonMessages();
  }
}
