import type { ExcalidrawTextElement } from "@zsviczian/excalidraw/types/element/src/types";
import type { VaultFontMetadata } from "src/utils/fontMetadata";

export type DrawingFontFamily = ExcalidrawTextElement["fontFamily"];
export type FontNetworkPolicy = "offline" | "manual" | "on-demand" | "cache";

export interface FontAsset {
  path: string;
  fingerprint: string;
  size: number;
  unicodeRange?: string;
  /** Validated Google asset URL used only to repair an exact known digest. */
  remote?: string;
}

export interface RegisteredVaultFont {
  /** Complete provider-qualified scene identity. */
  id: `${string}:${string}`;
  label: string;
  source: "local" | "google";
  metadataVersion: 1;
  metadata: VaultFontMetadata;
  assets: FontAsset[];
  /** Historical path-based IDs (the part after the provider). */
  aliases: string[];
  externalEmbedding?: boolean;
}

/** A picker, file-location or external SVG change selected in the vault font manager. */
export type VaultFontChange = {
  id?: RegisteredVaultFont["id"];
  path: string;
  shown?: boolean;
  move?: boolean;
  externalEmbedding?: boolean;
};

export type VaultFontChangeFailure = {
  key: string;
  path: string;
  reason: "FONT_FILE_MISSING" | "FONT_VAULT_REGISTER_FAILED" | "FONT_VAULT_MOVE_CONFLICT" |
    "FONT_VAULT_MOVE_CHANGED" | "FONT_VAULT_MOVE_FAILED" | "FONT_SVG_EMBED_RESTRICTED";
};

export interface UserFontSettings {
  /** Empty follows the configured Excalidraw root. */
  folder: string;
  network: FontNetworkPolicy;
  /** Completion controls picker discovery, independently of saved drawing resolution. */
  setupComplete?: boolean;
  registry: RegisteredVaultFont[];
  offered: `${string}:${string}`[];
  favorites: DrawingFontFamily[];
  legacyIdentity?: `${string}:${string}`;
  /** Migration can be deferred while the legacy resolver continues working. */
  migrationVersion: number;
  cjkLocations?: string[];
}
