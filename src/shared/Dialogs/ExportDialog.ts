import { ExcalidrawImperativeAPI } from "@zsviczian/excalidraw/types/excalidraw/types";
import { Modal, Notice, Setting, TFile } from "obsidian";
import { getEA } from "src/core";
import { DEVICE } from "src/constants/constants";
import { ExcalidrawAutomate } from "src/shared/ExcalidrawAutomate";
import type ExcalidrawView from "src/view/ExcalidrawView";
import ExcalidrawPlugin from "src/core/main";
import {
  fragWithHTML,
  getExportInternalLinks,
  getExportPadding,
  getExportTheme,
  getPNGScale,
  getWithBackground,
  shouldEmbedScene,
} from "src/utils/utils";
import {
  exportSVGToClipboard,
  exportPNG,
  exportPNGToClipboard,
} from "src/utils/exportUtils";
import {
  PageOrientation,
  PageSize,
  PDFPageAlignment,
  PDFPageMarginString,
} from "src/types/exportUtilTypes";
import { t } from "src/lang/helpers";
import {
  PDFExportSettings,
  PDFExportSettingsComponent,
} from "./PDFExportSettingsComponent";
import { captureScreenshot } from "src/utils/screenshot";
import { exportImageToFile, getIMGFilename } from "src/utils/fileUtils";
import { setStyle } from "src/utils/styleUtils";
import { setElementHidden } from "src/utils/htmlUtils";
import { systemFontName } from "src/core/managers/SystemFonts";
import { errorlog } from "src/utils/coreUtils";

export class ExportDialog extends Modal {
  private ea: ExcalidrawAutomate;
  private api: ExcalidrawImperativeAPI;
  public padding: number;
  public scale: number;
  public theme: string;
  public transparent: boolean;
  public exportInternalLinks: boolean = true;
  public saveSettings: boolean;
  public dirty: boolean = false;
  private selectedOnlySetting: Setting | null = null;
  private hasSelectedElements: boolean = false;
  private boundingBox: {
    topX: number;
    topY: number;
    width: number;
    height: number;
  };
  public embedScene: boolean;
  public exportSelectedOnly: boolean;
  public saveToVault: boolean;
  public pageSize: PageSize = "A4";
  public pageOrientation: PageOrientation = "portrait";
  private activeTab: "image" | "pdf" | "screenshot" = "image";
  private contentContainer: HTMLDivElement | null = null;
  private buttonContainerRow1: HTMLDivElement | null = null;
  private buttonContainerRow2: HTMLDivElement | null = null;
  public fitToPage: number = 1;
  public paperColor: "white" | "scene" | "custom" = "white";
  public customPaperColor: string = "#ffffff";
  public alignment: PDFPageAlignment = "center";
  public margin: PDFPageMarginString = "normal";
  private scaleSetting: Setting | null = null;
  private systemFontWarning?: HTMLElement;
  private exportForm: HTMLDivElement;
  private pngExportController?: AbortController;

  constructor(
    private plugin: ExcalidrawPlugin,
    private view: ExcalidrawView,
    private file: TFile,
  ) {
    super(plugin.app);
    this.ea = getEA(this.view);
    this.api = this.ea.getExcalidrawAPI();
    this.padding = getExportPadding(this.plugin, this.file);
    this.scale = getPNGScale(this.plugin, this.file);
    this.theme = getExportTheme(
      this.plugin,
      this.file,
      this.api.getAppState().theme,
    );
    this.boundingBox = this.ea.getBoundingBox(this.ea.getViewElements());
    this.embedScene = shouldEmbedScene(this.plugin, this.file);
    this.exportSelectedOnly = false;
    this.saveToVault = true;
    this.transparent = !getWithBackground(this.plugin, this.file);
    this.exportInternalLinks = getExportInternalLinks(this.plugin, this.file);

    this.pageSize = plugin.settings.pdfSettings.pageSize;
    this.pageOrientation = plugin.settings.pdfSettings.pageOrientation;
    this.fitToPage = plugin.settings.pdfSettings.fitToPage;
    this.paperColor = plugin.settings.pdfSettings.paperColor;
    this.customPaperColor = plugin.settings.pdfSettings.customPaperColor;
    this.alignment = plugin.settings.pdfSettings.alignment;
    this.margin = plugin.settings.pdfSettings.margin;

    this.saveSettings = false;
    this.createForm();
  }

  destroy() {
    this.pngExportController?.abort();
    this.app = null;
    this.plugin = null;
    this.ea.destroy();
    this.ea = null;
    this.view = null;
    this.file = null;
    this.api = null;
    this.theme = null;
    this.selectedOnlySetting = null;
    this.containerEl.remove();
  }

  get isSelectedOnly(): boolean {
    return this.hasSelectedElements && this.exportSelectedOnly;
  }

  updateBoundingBox() {
    this.updateSystemFontWarning();
    if (this.isSelectedOnly) {
      this.boundingBox = this.ea.getBoundingBox(
        this.view.getViewSelectedElements(),
      );
    } else {
      this.boundingBox = this.ea.getBoundingBox(this.ea.getViewElements());
    }
    if (this.scaleSetting !== null) {
      this.scaleSetting.setDesc(this.size());
    }
  }

  onOpen(): void {
    this.containerEl.classList.add("excalidraw-release");
    this.titleEl.setText(t("EXPORTDIALOG_TITLE"));
    this.hasSelectedElements = this.view.getViewSelectedElements().length > 0;
    this.selectedOnlySetting.setVisibility(this.hasSelectedElements);
    this.updateBoundingBox();
  }

  private updateSystemFontWarning(): void {
    if (!this.systemFontWarning) return;
    const fonts = this.plugin.getFontManager().system;
    const warn = this.view.getScene(this.isSelectedOnly)?.elements.some(element => {
      if (element.type !== "text" || element.isDeleted) return false;
      const name = systemFontName(element.fontFamily);
      return name !== undefined && !fonts.canEmbed(name);
    });
    setElementHidden(this.systemFontWarning, !warn);
  }

  onClose() {
    this.pngExportController?.abort();
    this.dirty = this.saveSettings;
  }

  createForm() {
    this.exportForm = this.contentEl.createDiv();
    if (DEVICE.isDesktop) {
      // Create tab container
      const tabContainer = this.exportForm.createDiv("nav-buttons-container");
      const imageTab = tabContainer.createEl("button", {
        text: t("EXPORTDIALOG_TAB_IMAGE"),
        cls: `nav-button ${this.activeTab === "image" ? "is-active" : ""}`,
      });

      const pdfTab = tabContainer.createEl("button", {
        text: t("EXPORTDIALOG_TAB_PDF"),
        cls: `nav-button ${this.activeTab === "pdf" ? "is-active" : ""}`,
      });

      const screenshotTab = tabContainer.createEl("button", {
        text: t("EXPORTDIALOG_TAB_SCREENSHOT"),
        cls: `nav-button ${this.activeTab === "screenshot" ? "is-active" : ""}`,
      });

      // Tab click handlers
      imageTab.onclick = () => {
        this.activeTab = "image";
        imageTab.addClass("is-active");
        pdfTab.removeClass("is-active");
        screenshotTab.removeClass("is-active");
        this.renderContent();
      };

      pdfTab.onclick = () => {
        this.activeTab = "pdf";
        pdfTab.addClass("is-active");
        imageTab.removeClass("is-active");
        screenshotTab.removeClass("is-active");
        this.renderContent();
      };

      screenshotTab.onclick = () => {
        this.activeTab = "screenshot";
        screenshotTab.addClass("is-active");
        imageTab.removeClass("is-active");
        pdfTab.removeClass("is-active");
        this.renderContent();
      };
    }

    // Create content container
    this.contentContainer = this.exportForm.createDiv();
    this.buttonContainerRow1 = this.exportForm.createDiv({
      cls: "excalidraw-export-buttons-div",
    });
    this.buttonContainerRow2 = this.exportForm.createDiv({
      cls: "excalidraw-export-buttons-div",
    });
    setStyle(this.buttonContainerRow2, { marginTop: "10px" });

    this.renderContent();
  }

  private createSaveSettingsDropdown() {
    new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_SAVE_SETTINGS"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("save", t("EXPORTDIALOG_SAVE_SETTINGS_SAVE"))
          .addOption("one-time", t("EXPORTDIALOG_SAVE_SETTINGS_ONETIME"))
          .setValue(this.saveSettings ? "save" : "one-time")
          .onChange((value) => {
            this.saveSettings = value === "save";
          }),
      );
  }

  private renderContent() {
    this.contentContainer.empty();
    this.buttonContainerRow1.empty();
    this.buttonContainerRow2.empty();

    this.createHeader();
    switch (this.activeTab) {
      case "pdf":
        this.createImageSettings();
        this.createPDFSettings();
        this.createPDFButton();
        break;
      case "screenshot":
        if (this.view.isInMainObsidianWorkspace) {
          this.createImageSettings(true);
          this.createImageButtons(true);
        }
        break;
      case "image":
      default:
        this.createImageSettings(false);
        this.createExportSettings();
        this.createImageButtons();
        break;
    }
  }

  private size(): DocumentFragment {
    const width = Math.round(
      this.scale * this.boundingBox.width + this.padding * 2,
    );
    const height = Math.round(
      this.scale * this.boundingBox.height + this.padding * 2,
    );
    return fragWithHTML(
      `${t("EXPORTDIALOG_SIZE_DESC")}<br>${t("EXPORTDIALOG_SCALE_VALUE")} <b>${this.scale}</b><br>${t("EXPORTDIALOG_IMAGE_SIZE")} <b>${width}x${height}</b>`,
    );
  }

  private createHeader() {
    switch (this.activeTab) {
      case "pdf":
        this.contentContainer.createEl("h1", {
          text: t("EXPORTDIALOG_PDF_SETTINGS"),
        });
        //this.contentContainer.createEl("p",{text: t("EXPORTDIALOG_PDF_DESC")});
        break;
      case "screenshot":
        this.contentContainer.createEl("h1", {
          text: t("EXPORTDIALOG_TAB_SCREENSHOT"),
        });
        if (this.view.isInMainObsidianWorkspace) {
          this.contentContainer.createEl("p", {
            text: t("EXPORTDIALOG_SCREENSHOT_DESC"),
          });
        } else {
          this.contentContainer.createEl("p", {
            text: t("EXPORTDIALOG_NOT_AVAILALBE"),
          });
        }
        break;
      case "image":
      default:
        this.contentContainer.createEl("h1", {
          text: t("EXPORTDIALOG_IMAGE_SETTINGS"),
        });
        this.contentContainer.createEl("p", {
          text: t("EXPORTDIALOG_IMAGE_DESC"),
        });
        break;
    }
  }

  private createImageSettings(isScreenshot: boolean = false) {
    this.createSaveSettingsDropdown();

    const padding = (): DocumentFragment => {
      return fragWithHTML(
        `${t("EXPORTDIALOG_CURRENT_PADDING")} <b>${this.padding}</b>`,
      );
    };

    const paddingSetting = new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_PADDING"))
      .setDesc(padding())
      .addSlider((slider) => {
        slider
          .setLimits(0, 100, 1)
          .setValue(this.padding)
          .onChange((value) => {
            this.padding = value;
            this.scaleSetting.setDesc(this.size());
            paddingSetting.setDesc(padding());
          });
      });

    this.scaleSetting = new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_SCALE"))
      .setDesc(this.size())
      .addSlider((slider) =>
        slider
          .setLimits(0.2, 7, 0.1)
          .setValue(this.scale)
          .onChange((value) => {
            this.scale = value;
            this.scaleSetting.setDesc(this.size());
          }),
      );

    new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_EXPORT_THEME"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("light", t("EXPORTDIALOG_THEME_LIGHT"))
          .addOption("dark", t("EXPORTDIALOG_THEME_DARK"))
          .setValue(this.theme)
          .onChange((value) => {
            this.theme = value;
          }),
      );

    if (!isScreenshot) {
      new Setting(this.contentContainer)
        .setName(t("EXPORTDIALOG_BACKGROUND"))
        .addDropdown((dropdown) =>
          dropdown
            .addOption("transparent", t("EXPORTDIALOG_BACKGROUND_TRANSPARENT"))
            .addOption("with-color", t("EXPORTDIALOG_BACKGROUND_USE_COLOR"))
            .setValue(this.transparent ? "transparent" : "with-color")
            .onChange((value) => {
              this.transparent = value === "transparent";
            }),
        );

      new Setting(this.contentContainer)
        .setName(t("EXPORTDIALOG_INCLUDE_INTERNAL_LINKS"))
        .addToggle((toggle) =>
          toggle.setValue(this.exportInternalLinks).onChange((value) => {
            this.exportInternalLinks = value;
          }),
        );
    }

    this.selectedOnlySetting = new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_SELECTED_ELEMENTS"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("all", t("EXPORTDIALOG_SELECTED_ALL"))
          .addOption("selected", t("EXPORTDIALOG_SELECTED_SELECTED"))
          .setValue(this.exportSelectedOnly ? "selected" : "all")
          .onChange((value) => {
            this.exportSelectedOnly = value === "selected";
            this.updateBoundingBox();
          }),
      );
    this.selectedOnlySetting.setVisibility(this.hasSelectedElements);
  }

  private createExportSettings() {
    new Setting(this.contentContainer)
      .setName(t("EXPORTDIALOG_EMBED_SCENE"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("embed", t("EXPORTDIALOG_EMBED_YES"))
          .addOption("no-embed", t("EXPORTDIALOG_EMBED_NO"))
          .setValue(this.embedScene ? "embed" : "no-embed")
          .onChange((value) => {
            this.embedScene = value === "embed";
          }),
      );
  }

  private createPDFSettings() {
    if (!DEVICE.isDesktop) {
      return;
    }

    this.contentContainer.createEl("h1", {
      text: t("EXPORTDIALOG_PDF_SETTINGS"),
    });

    const pdfSettings: PDFExportSettings = {
      pageSize: this.pageSize,
      pageOrientation: this.pageOrientation,
      fitToPage: this.fitToPage,
      paperColor: this.paperColor,
      customPaperColor: this.customPaperColor,
      alignment: this.alignment,
      margin: this.margin,
    };

    new PDFExportSettingsComponent(this.contentContainer, pdfSettings, () => {
      this.pageSize = pdfSettings.pageSize;
      this.pageOrientation = pdfSettings.pageOrientation;
      this.fitToPage = pdfSettings.fitToPage;
      this.paperColor = pdfSettings.paperColor;
      this.customPaperColor = pdfSettings.customPaperColor;
      this.alignment = pdfSettings.alignment;
      this.margin = pdfSettings.margin;
    }).render();
  }

  private createImageButtons(isScreenshot: boolean = false) {
    if (DEVICE.isDesktop) {
      const bPNG = this.buttonContainerRow1.createEl("button", {
        text: t("EXPORTDIALOG_PNGTOFILE"),
        cls: "excalidraw-export-button",
      });
      bPNG.onclick = () => {
        if (isScreenshot) {
          //allow dialog to close before taking screenshot
          window.setTimeout(() => {
            void (async () => {
              const png = await captureScreenshot(this.view, {
                zoom: this.scale,
                margin: this.padding,
                selectedOnly: this.isSelectedOnly,
                theme: this.theme,
              });
              if (png) {
                exportPNG(png, this.view.file.basename);
              }
            })();
          });
          this.close();
        } else {
          void this.exportPngFile(bPNG);
        }
      };
    }

    const bPNGVault = this.buttonContainerRow1.createEl("button", {
      text: t("EXPORTDIALOG_PNGTOVAULT"),
      cls: "excalidraw-export-button",
    });
    bPNGVault.onclick = () => {
      if (isScreenshot) {
        //allow dialog to close before taking screenshot
        window.setTimeout(() => {
          void (async () => {
            const png = await captureScreenshot(this.view, {
              zoom: this.scale,
              margin: this.padding,
              selectedOnly: this.isSelectedOnly,
              theme: this.theme,
            });
            if (png) {
              void exportImageToFile(
                this.view,
                getIMGFilename(this.view.file.path, "png"),
                png,
                ".png",
              );
            }
          })();
        }, 0);
      } else {
        void this.view.savePNG({
          scene: this.view.getScene(this.isSelectedOnly),
        });
      }
      this.close();
    };

    const bPNGClipboard = this.buttonContainerRow1.createEl("button", {
      text: t("EXPORTDIALOG_PNGTOCLIPBOARD"),
      cls: "excalidraw-export-button",
    });
    bPNGClipboard.onclick = async () => {
      if (isScreenshot) {
        //allow dialog to close before taking screenshot
        window.setTimeout(() => {
          void (async () => {
            const png = await captureScreenshot(this.view, {
              zoom: this.scale,
              margin: this.padding,
              selectedOnly: this.isSelectedOnly,
              theme: this.theme,
            });
            if (png) {
              await exportPNGToClipboard(png);
            }
          })();
        });
      } else {
        await this.view.exportPNGToClipboard(
          this.embedScene,
          this.isSelectedOnly,
        );
      }
      this.close();
    };

    if (isScreenshot) {
      return;
    }

    this.systemFontWarning = this.contentContainer.createDiv({cls: "setting-item-description",
      text: t("FONT_SYSTEM_EXPORT_WARNING"), attr: {role: "status"}});
    this.updateSystemFontWarning();

    if (DEVICE.isDesktop) {
      const bExcalidraw = this.buttonContainerRow2.createEl("button", {
        text: t("EXPORTDIALOG_EXCALIDRAW"),
        cls: "excalidraw-export-button",
      });
      bExcalidraw.onclick = () => {
        void this.view.exportExcalidraw();
        this.close();
      };

      const bSVG = this.buttonContainerRow2.createEl("button", {
        text: t("EXPORTDIALOG_SVGTOFILE"),
        cls: "excalidraw-export-button",
      });
      bSVG.onclick = () => {
        void this.view.exportSVG(this.embedScene, this.isSelectedOnly);
        this.close();
      };
    }

    const bSVGVault = this.buttonContainerRow2.createEl("button", {
      text: t("EXPORTDIALOG_SVGTOVAULT"),
      cls: "excalidraw-export-button",
    });
    bSVGVault.onclick = () => {
      void this.view.saveSVG({
        scene: this.view.getScene(this.isSelectedOnly),
      });
      this.close();
    };

    const bSVGClipboard = this.buttonContainerRow2.createEl("button", {
      text: t("EXPORTDIALOG_SVGTOCLIPBOARD"),
      cls: "excalidraw-export-button",
    });
    bSVGClipboard.onclick = async () => {
      const svg = await this.view.getSVG(this.embedScene, this.isSelectedOnly);
      await exportSVGToClipboard(svg);
      this.close();
    };
  }

  private async exportPngFile(trigger: HTMLButtonElement): Promise<void> {
    if (this.pngExportController) return;

    const controller = new AbortController();
    this.pngExportController = controller;
    const { signal } = controller;
    setElementHidden(this.exportForm, true);

    const panel = this.contentEl.createDiv();
    const status = panel.createEl("p", {
      text: t("EXPORTDIALOG_PNG_PREPARING"),
      attr: { role: "status" },
    });
    const progress = panel.createEl("progress", {
      attr: { max: "1", value: "0", "aria-label": t("EXPORTDIALOG_PNG_ENCODING") },
    });
    setElementHidden(progress, true);
    setStyle(progress, { width: "100%" });
    const buttons = panel.createDiv("modal-button-container");
    const cancel = buttons.createEl("button", { text: t("PROMPT_BUTTON_CANCEL") });
    cancel.onclick = () => controller.abort();
    cancel.focus();

    try {
      await this.view.exportPNG(this.embedScene, this.isSelectedOnly, {
        signal,
        confirm: ({ width, height }) => new Promise((resolve) => {
          if (signal.aborted) {
            resolve(false);
            return;
          }
          status.setText(t("EXPORTDIALOG_PNG_LARGE_CONFIRM")
            .replace("{width}", width.toLocaleString())
            .replace("{height}", height.toLocaleString()));
          const confirm = buttons.createEl("button", {
            text: t("EXPORTDIALOG_PNG_FULL_SIZE"),
            cls: "mod-cta",
          });
          const finish = (approved: boolean) => {
            signal.removeEventListener("abort", onAbort);
            confirm.remove();
            if (approved) {
              status.setText(t("EXPORTDIALOG_PNG_ENCODING"));
              setElementHidden(progress, false);
              cancel.focus();
            }
            resolve(approved);
          };
          const onAbort = () => finish(false);
          signal.addEventListener("abort", onAbort, { once: true });
          confirm.onclick = () => finish(true);
        }),
        onProgress: (fraction) => { progress.value = fraction; },
      });
      if (!signal.aborted) this.close();
    } catch (error) {
      if (!signal.aborted) {
        errorlog({ where: "ExportDialog.exportPngFile", error });
        new Notice(t("ERROR_PNG_EXPORT"));
      }
    } finally {
      this.pngExportController = undefined;
      panel.remove();
      setElementHidden(this.exportForm, false);
      if (trigger.isConnected) trigger.focus();
    }
  }

  private createPDFButton() {
    const bSavePDFSettings = this.buttonContainerRow1.createEl("button", {
      text: t("EXPORTDIALOG_SAVE_PDF_SETTINGS"),
      cls: "excalidraw-export-button",
    });
    bSavePDFSettings.onclick = async () => {
      //in case sync loaded a new version of settings in the mean time
      await this.plugin.loadSettings();
      this.plugin.settings.pdfSettings = {
        pageSize: this.pageSize,
        pageOrientation: this.pageOrientation,
        fitToPage: this.fitToPage,
        paperColor: this.paperColor,
        customPaperColor: this.customPaperColor,
        alignment: this.alignment,
        margin: this.margin,
      };
      await this.plugin.saveSettings();
      new Notice(t("EXPORTDIALOG_SAVE_CONFIRMATION"));
    };

    if (!DEVICE.isDesktop) {
      return;
    }
    const bPDFExport = this.buttonContainerRow1.createEl("button", {
      text: t("EXPORTDIALOG_PDF"),
      cls: "excalidraw-export-button",
    });
    bPDFExport.onclick = () => {
      void this.view.exportPDF(
        this.isSelectedOnly,
        this.pageSize,
        this.pageOrientation,
      );
      this.close();
    };
  }

  public getPaperColor(): string {
    switch (this.paperColor) {
      case "white":
        return this.theme === "light" ? "#ffffff" : "#000000";
      case "scene":
        return this.api.getAppState().viewBackgroundColor;
      case "custom":
        return this.customPaperColor;
      default:
        return "#ffffff";
    }
  }
}
