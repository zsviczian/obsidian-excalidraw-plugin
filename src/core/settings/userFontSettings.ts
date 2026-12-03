import { isSettingsDataRecord } from "src/core/settings/settingsDataValidation";
import type { RegisteredVaultFont, UserFontSettings } from "src/types/fontRegistry";

export const DEFAULT_USER_FONTS: UserFontSettings = {
  folder: "",
  network: "offline",
  registry: [],
  offered: [],
  favorites: [],
  migrationVersion: 0,
};

export function isVaultFontPath(path: unknown): path is string {
  return typeof path === "string" && path.length <= 1024 &&
    path.split("/").every((part) => part && part !== "." && part !== ".." &&
      // eslint-disable-next-line no-control-regex -- Vault paths must reject control characters.
      !/[\\:<>|?*"\u0000-\u001f]/.test(part));
}

/** Validate the fields this build uses while retaining extensions from other versions. */
export function normalizeUserFontSettings(value: UserFontSettings | undefined): UserFontSettings {
  const settings = isSettingsDataRecord(value) ? value : undefined;
  const isQualified = (id: unknown): id is RegisteredVaultFont["id"] =>
    typeof id === "string" && /^[a-z0-9.-]+:.+$/u.test(id);
  const registry = Array.isArray(settings?.registry) ? settings.registry.filter((entry) =>
    entry && isQualified(entry.id) && entry.metadataVersion === 1 &&
    (entry.source === "local" || entry.source === "google") && typeof entry.label === "string" &&
    ["ttf", "otf", "woff", "woff2"].includes(entry.metadata?.format) &&
    Array.isArray(entry.aliases) && entry.aliases.every(isVaultFontPath) &&
    Array.isArray(entry.assets) && entry.assets.length <= 200 && entry.assets.every((asset) =>
      asset && isVaultFontPath(asset.path) && /^[a-f0-9]{64}$/.test(asset.fingerprint) &&
      Number.isInteger(asset.size) && asset.size > 0 && asset.size <= 16 * 1024 * 1024),
  ) : [];
  return structuredClone({
    ...settings,
    folder: isVaultFontPath(settings?.folder) ? settings.folder : "",
    network: settings?.network === "on-demand" || settings?.network === "cache" || settings?.network === "manual" ? settings.network : "offline",
    setupComplete: settings?.setupComplete === true,
    registry,
    offered: Array.isArray(settings?.offered) ? [...new Set(settings.offered.filter(isQualified))] : [],
    favorites: Array.isArray(settings?.favorites) ? [...new Set(settings.favorites.filter((id) =>
      Number.isSafeInteger(id) || isQualified(id)))] : [],
    legacyIdentity: isQualified(settings?.legacyIdentity) ? settings.legacyIdentity : undefined,
    migrationVersion: settings?.migrationVersion === 1 ? 1 : 0,
    cjkLocations: Array.isArray(settings?.cjkLocations) ? [...new Set(settings.cjkLocations.filter(isVaultFontPath))] : undefined,
  });
}
