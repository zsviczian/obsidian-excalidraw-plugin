import type { Packages } from "src/types/types";
import { Notice, normalizePath, type TAbstractFile, TFile } from "obsidian";
import {
  CJK_STYLE_ID,
  DEVICE,
} from "src/constants/constants";
import { t } from "src/lang/helpers";
import { getCJKFontFaceData } from "src/utils/CJKLoader";
import { getVaultFontDataURL } from "src/utils/embeddedAssetUtils";
import { getFontMetrics } from "src/utils/fontMetrics";
import { isVaultFontFile } from "src/utils/fontUtils";
import type { FontProvider, FontProviders } from "@zsviczian/excalidraw/types/excalidraw/types";
import type ExcalidrawPlugin from "src/core/main";

declare const mainDocument: Document;

type RuntimePackageProvider = () => Packages;

// This provider key is persisted in drawings, libraries, and clipboard data.
const VAULT_FONT_PROVIDER = "com.sketch-your-mind.excalidraw.vault";
const DEFAULT_LOCAL_FONT_METRICS = {
  unitsPerEm: 1000,
  ascender: 750,
  descender: -250,
  lineHeight: 1.2,
};

interface RuntimeFontFaceDefinition {
  family: string;
  source: string | ArrayBuffer;
  descriptors?: FontFaceDescriptors;
}

/**
 * Owns CJK and custom-font discovery, document registration, and
 * readiness state while preserving the plugin's existing public font facade.
 */
export class FontManager {
  private isLocalCJKFontAvailabe: boolean = undefined;
  // Intentionally true to preserve the existing startup race behavior.
  private fontsReady = true;
  private unregisterFontResolvers?: () => void;
  private unregisterLocalFontMigration?: () => void;
  private readonly fontAvailabilityListeners = new Set<() => void>();
  private readonly registeredFontFaces = new WeakMap<
    Document,
    Map<string, FontFace[]>
  >();

  public constructor(
    private readonly plugin: ExcalidrawPlugin,
    private readonly getRuntimePackage: RuntimePackageProvider,
  ) {
    const vault = plugin.app.vault;
    const notifyFontChanged = (file: TAbstractFile, oldPath?: string) => {
      if (file instanceof TFile) {
        if (isVaultFontFile(file) || (oldPath && this.isTrackedFontPath(oldPath))) {
          this.notifyFontAvailability();
        }
      } else if (this.isTrackedFontPath(oldPath ?? file.path)) {
        this.notifyFontAvailability();
      }
    };
    plugin.registerEvent(vault.on("create", notifyFontChanged));
    plugin.registerEvent(vault.on("delete", notifyFontChanged));
    plugin.registerEvent(vault.on("rename", notifyFontChanged));
  }

  /** Whether font initialization permits the plugin readiness wait to finish. */
  public get isReady(): boolean {
    return this.fontsReady;
  }

  private getVaultFont(path: string): TFile | null {
    const file = this.plugin.app.vault.getFileByPath(path);
    return file?.path === path && isVaultFontFile(file)
      ? file
      : null;
  }

  private isTrackedFontPath(path: string): boolean {
    return [...(this.plugin.settings?.additionalFonts ?? []), this.plugin.settings?.legacyVaultFontPath]
      .some((fontPath) => fontPath === path || fontPath?.startsWith(`${path}/`));
  }

  public subscribeToFontAvailability(listener: () => void): () => void {
    this.fontAvailabilityListeners.add(listener);
    return () => this.fontAvailabilityListeners.delete(listener);
  }

  public notifyFontAvailability(): void {
    this.fontAvailabilityListeners.forEach((listener) => listener());
  }

  public updateLocalFontMigration(): void {
    const { registerObsidianLocalFontMigration } = this.getRuntimePackage().excalidrawLib;
    const path = this.plugin.settings.legacyVaultFontPath;
    this.unregisterLocalFontMigration?.();
    this.unregisterLocalFontMigration = registerObsidianLocalFontMigration(
      path ? `${VAULT_FONT_PROVIDER}:${path}` : 1,
    );
  }

  private readonly resolveVaultFont: FontProvider["resolve"] = async (path) => {
    // Drawings refer to the font file itself, so clearing or reordering slots
    // still lets existing text resolve the same file.
    const file = this.getVaultFont(path);
    const { FontUnavailableError } = this.getRuntimePackage().excalidrawLib;
    if (!file) {
      throw new FontUnavailableError();
    }
    const { dataURL, arrayBuffer } = await getVaultFontDataURL(this.plugin.app, file).catch((error: unknown) => {
      if (this.getVaultFont(path) !== file) {
        throw new FontUnavailableError();
      }
      throw error;
    });
    if (!this.unregisterFontResolvers || this.getVaultFont(path) !== file) {
      throw new FontUnavailableError();
    }
    const metrics = arrayBuffer && !file.extension.toLowerCase().startsWith("woff")
      ? getFontMetrics(arrayBuffer)
      : undefined;
    return {
      label: file.basename,
      metadata: { metrics: metrics || DEFAULT_LOCAL_FONT_METRICS },
      fontFaces: [{ uri: dataURL }],
    };
  };

  public getFontProviders(): FontProviders {
    const availableFonts = [...new Set(this.plugin.settings.additionalFonts)]
      .filter(Boolean)
      .flatMap((path) => {
        const file = this.getVaultFont(path);
        return file ? [{ id: file.path, label: file.basename }] : [];
      });
    return {
      [VAULT_FONT_PROVIDER]: { availableFonts, resolve: this.resolveVaultFont },
    };
  }

  /** Returns the enabled CJK ranges when local CJK font assets are available. */
  public getCJKFontSettings(): { c: boolean; j: boolean; k: boolean } {
    const assetsFoler = this.plugin.settings.fontAssetsPath;
    if (typeof this.isLocalCJKFontAvailabe === "undefined") {
      this.isLocalCJKFontAvailabe = this.plugin.app.vault
        .getFiles()
        .some((file) => file.path.startsWith(assetsFoler));
    }
    if (!this.isLocalCJKFontAvailabe) {
      return { c: false, j: false, k: false };
    }
    return {
      c: this.plugin.settings.loadChineseFonts,
      j: this.plugin.settings.loadJapaneseFonts,
      k: this.plugin.settings.loadKoreanFonts,
    };
  }

  /** Reads a configured CJK font asset from the vault. */
  public async loadFontFromFile(
    fontName: string,
  ): Promise<ArrayBuffer | undefined> {
    const assetsFoler = this.plugin.settings.fontAssetsPath;

    if (!this.isLocalCJKFontAvailabe) {
      return;
    }
    const file = this.plugin.app.vault.getFileByPath(
      normalizePath(`${assetsFoler}/${fontName}`),
    );
    if (!file || !(file instanceof TFile)) {
      return;
    }
    return await this.plugin.app.vault.readBinary(file);
  }

  /**
   * Loads configured CJK and custom fonts into every open Obsidian document
   * and registers custom font metrics with the shared Excalidraw runtime.
   */
  public async initializeFonts(): Promise<void> {
    const { excalidrawLib } = this.getRuntimePackage();
    this.unregisterFontResolvers ??= excalidrawLib.registerFontResolvers({
      [VAULT_FONT_PROVIDER]: this.resolveVaultFont,
    });
    if (!this.unregisterLocalFontMigration) {
      this.updateLocalFontMigration();
    }
    const cjkFontFaceData = await getCJKFontFaceData(
      this.plugin,
      excalidrawLib.Fonts,
    );
    if (cjkFontFaceData === false) {
      new Notice(
        t("FONTS_LOAD_ERROR") + this.plugin.settings.fontAssetsPath,
        6000,
      );
    }

    if (cjkFontFaceData) {
      const fontDefinitions: RuntimeFontFaceDefinition[] = cjkFontFaceData.map(
        ({ dataURL, descriptors }) => ({
          family: "Xiaolai",
          source: `url(${JSON.stringify(dataURL)})`,
          descriptors: {
            ...descriptors,
            display: "swap",
            weight: "400",
          },
        }),
      );
      for (const ownerDocument of this.getOpenObsidianDocuments()) {
        await this.registerFontFaces(
          fontDefinitions,
          ownerDocument,
          CJK_STYLE_ID,
        );
      }
      new Notice(t("FONTS_LOADED"));
    }

    this.fontsReady = true;
  }

  private async registerFontFaces(
    definitions: RuntimeFontFaceDefinition[],
    ownerDocument: Document,
    registrationId: string,
  ): Promise<void> {
    const ownerWindow = ownerDocument.defaultView;
    const FontFaceConstructor: typeof FontFace | undefined = ownerWindow
      ? Reflect.get(ownerWindow, "FontFace")
      : undefined;
    if (!FontFaceConstructor) {
      throw new Error("FontFace is unavailable in the target document.");
    }

    const newFaces = definitions.map(
      ({ family, source, descriptors }) =>
        new FontFaceConstructor(family, source, descriptors),
    );

    let registrations = this.registeredFontFaces.get(ownerDocument);
    if (!registrations) {
      registrations = new Map<string, FontFace[]>();
      this.registeredFontFaces.set(ownerDocument, registrations);
    }
    const oldFaces = registrations.get(registrationId) ?? [];
    newFaces.forEach((face) => ownerDocument.fonts.add(face));
    oldFaces.forEach((face) => ownerDocument.fonts.delete(face));
    registrations.set(registrationId, newFaces);

    // Remove a stylesheet left by an earlier in-session implementation.
    ownerDocument.getElementById(registrationId)?.remove();
  }

  /** Removes custom and CJK font registrations from all open documents. */
  public removeFonts(): void {
    const vaultFontFaces = this.unregisterFontResolvers
      ? [...this.getRuntimePackage().excalidrawLib.Fonts.registered]
        .flatMap(([family, entry]) =>
          typeof family === "string" && family.startsWith(`${VAULT_FONT_PROVIDER}:`)
            ? entry.fontFaces.map(({ fontFace }) => fontFace)
            : [],
        )
      : [];
    this.unregisterFontResolvers?.();
    this.unregisterFontResolvers = undefined;
    this.unregisterLocalFontMigration?.();
    this.unregisterLocalFontMigration = undefined;
    this.getOpenObsidianDocuments().forEach((ownerDocument) => {
      vaultFontFaces.forEach((face) => ownerDocument.fonts.delete(face));
      const registrations = this.registeredFontFaces.get(ownerDocument);
      registrations?.forEach((faces) => {
        faces.forEach((face) => ownerDocument.fonts.delete(face));
      });
      this.registeredFontFaces.delete(ownerDocument);
      const oldCJKFontStylesheet = ownerDocument.getElementById(CJK_STYLE_ID);
      if (oldCJKFontStylesheet) {
        ownerDocument.head.removeChild(oldCJKFontStylesheet);
      }
    });
  }

  private getOpenObsidianDocuments(): Document[] {
    const visitedDocuments = new Set<Document>();
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const ownerDocument = DEVICE.isMobile
        ? mainDocument
        : leaf.view.containerEl.ownerDocument;
      if (!ownerDocument || visitedDocuments.has(ownerDocument)) {
        return;
      }
      visitedDocuments.add(ownerDocument);
    });
    return Array.from(visitedDocuments);
  }
}
