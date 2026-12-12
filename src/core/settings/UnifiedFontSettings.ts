import { ButtonComponent, Modal, Notice, normalizePath, Setting, type TFolder } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import type { FontNetworkPolicy, VaultFontChange } from "src/types/fontRegistry";
import { t } from "src/lang/helpers";
import { getSelectableFontFiles } from "src/utils/fontUtils";
import { setStyle } from "src/utils/styleUtils";
import { setElementHidden } from "src/utils/htmlUtils";
import { isVaultFontPath } from "src/core/settings/userFontSettings";
import { GoogleOfflineFontsModal } from "src/shared/Dialogs/GoogleOfflineFontsModal";
import { VaultFontManagementModal } from "src/shared/Dialogs/VaultFontManagementModal";
import { VaultPathSuggest } from "src/shared/Suggesters/VaultPathSuggest";
import { renderSystemFontSettings } from "./SystemFontSettings";

const downloads = {
  offline: ["FONT_OFFLINE_ONLY", "FONT_POLICY_OFFLINE"],
  manual: ["FONT_POLICY_MANUAL_NAME", "FONT_POLICY_MANUAL"],
  "on-demand": ["FONT_POLICY_SESSION_NAME", "FONT_POLICY_SESSION"],
  cache: ["FONT_POLICY_CACHE_NAME", "FONT_POLICY_CACHE"],
} as const;
const cjkLanguages = { c: true, j: true, k: true };
const layoutOwners = new WeakMap<HTMLElement, HTMLElement>();
const offersSetupDownloads = (mode: FontNetworkPolicy) => mode === "manual" || mode === "cache";

/** Mount the same setup and management journey in both Obsidian settings layouts. */
export function renderUnifiedFontSettings(container: HTMLElement, plugin: ExcalidrawPlugin,
  renderCjkStartup: (container: HTMLElement) => void): () => void {
  const {app} = plugin;
  const manager = plugin.getFontManager();
  const {registry, google} = manager;
  const panel = container.createDiv({cls: "excalidraw-font-settings"});
  const policyGroupId = "excalidraw-font-downloads-" + crypto.randomUUID();
  const ownerWindow = panel.ownerDocument.defaultView;
  let settingsLayout: HTMLElement | null = null;
  const layoutFrame = ownerWindow?.requestAnimationFrame(() => {
    settingsLayout = panel.closest(".setting-page-content")?.closest<HTMLElement>(".vertical-tabs-container") ?? null;
    if (settingsLayout) {
      layoutOwners.set(settingsLayout, panel);
      settingsLayout.addClass("excalidraw-fonts-layout");
      container.addClass("excalidraw-fonts-setting");
    }
  });
  let live = true;
  let busy = false;
  let folderSuggest: VaultPathSuggest | undefined;
  let systemFontDialog: Modal | undefined;
  const openSystemFontDialog = (dialog: Modal) => {
    if (systemFontDialog?.modalEl.isConnected) systemFontDialog.close();
    systemFontDialog = dialog;
    dialog.open();
  };
  let update = () => {};
  let updateSetupSummary = () => {};
  const files = () => getSelectableFontFiles(app, plugin.settings.fontAssetsPath)
    .filter((file) => !file.path.startsWith(registry.folder + "/Google Fonts/"))
    .sort((a, b) => a.basename.localeCompare(b.basename));
  const perform = (work: () => Promise<void>, refresh = true) => {
    if (!live || busy) return;
    busy = true;
    panel.setAttribute("aria-busy", "true");
    void work().catch(() => {
      if (live) new Notice(t("FONT_RETRY_OPERATION"));
    }).finally(() => {
      busy = false;
      panel.removeAttribute("aria-busy");
      if (live && refresh) update();
    });
  };
  const note = (host: HTMLElement) => host.createDiv({cls: "setting-item-description", attr: {"aria-live": "polite"}});
  const saveCompatible = async (status: HTMLElement) => {
    const {fonts} = await plugin.getCLIRuntime().loadGoogleFontCatalog();
    google.setCurated(fonts);
    for (const name of google.compatibleFamilies) {
      if (!google.isLocal(name)) {
        status.setText(t("FONT_DOWNLOADING").replace("{font}", name));
        await google.resolve(name, true);
      }
    }
  };
  const saveCjk = (status: HTMLElement, download: boolean, languages = cjkLanguages) => {
    const message = download ? "FONT_CJK_DOWNLOADING" : "FONT_CJK_COPYING";
    status.setText(t(download ? "FONT_CJK_DOWNLOAD_START" : "FONT_CJK_COPY_START"));
    return manager.installCjk(languages, download, (done, total) =>
      status.setText(t(message).replace("{done}", String(done)).replace("{total}", String(total))));
  };

  let step = 0;
  let mode: FontNetworkPolicy = "manual";
  let prefetch = true;
  const previousCjk = manager.getCJKFontSettings();
  const hasCjkPreference = previousCjk.c || previousCjk.j || previousCjk.k;
  let cjk = hasCjkPreference;
  let vaultPlan = new Map<string, VaultFontChange>();
  let catalogStatus: Parameters<typeof t>[0] | undefined;

  function downloadPolicy(host: HTMLElement, value: FontNetworkPolicy, onChange: (value: FontNetworkPolicy) => void,
    legend?: string) {
    const choices = host.createEl("fieldset", {cls: "excalidraw-font-policies"});
    if (legend) choices.createEl("legend", {text: legend});
    else choices.setAttribute("aria-label", t("FONT_NETWORK"));
    for (const [policy, [label, description]] of Object.entries(downloads)) {
      const option = choices.createEl("label", {cls: "excalidraw-font-choice"});
      const radio = option.createEl("input", {type: "radio", attr: {name: policyGroupId, value: policy}});
      radio.dataset.fontPolicy = policy;
      radio.checked = policy === value;
      const text = option.createSpan();
      text.createSpan({text: t(label)});
      const hint = t(description);
      if (hint) text.createEl("small", {text: hint, cls: "setting-item-description"});
      radio.addEventListener("change", () => {
        if (busy) {
          choices.querySelector<HTMLInputElement>(`[data-font-policy="${value}"]`).checked = true;
          return;
        }
        if (radio.checked) onChange(policy as FontNetworkPolicy);
      });
    }
    return choices;
  }

  function setup(focusHeading = false) {
    panel.empty();
    const heading = panel.createEl("h3", {
      text: t(step ? "FONT_SETUP_CHOOSE" : "FONT_SETUP_TITLE"),
      attr: {tabindex: "-1"},
    });
    if (step === 0) panel.createEl("p", {text: t("FONT_SETUP_INTRO")});
    const steps = panel.createEl("ol", {
      cls: "excalidraw-font-setup-steps",
      attr: {"aria-label": t("FONT_SETUP_STEPS"), role: "list"},
    });
    for (const [index, label] of (["FONT_SETUP_STEP_TYPES", "FONT_SETUP_CHOOSE"] as const).entries()) {
      const item = steps.createEl("li");
      if (step === index) item.setAttribute("aria-current", "step");
      item.createSpan({text: String(index + 1), cls: "excalidraw-font-setup-step-number", attr: {"aria-hidden": "true"}});
      item.createSpan({text: t(label)});
    }
    if (focusHeading) heading.focus();
    if (step === 0) {
      const kinds = panel.createEl("dl", {cls: "excalidraw-font-types"});
      for (const [name, description] of [
        ["FONT_KIND_BUILT_IN", "FONT_KIND_BUILT_IN_DESC"],
        ["FONT_KIND_CJK", "FONT_KIND_CJK_DESC"],
        ["FONT_KIND_COMPATIBLE", "FONT_KIND_COMPATIBLE_DESC"],
        ["FONT_KIND_MORE_GOOGLE", "FONT_KIND_MORE_GOOGLE_DESC"],
        ["FONT_KIND_VAULT", "FONT_KIND_VAULT_DESC"],
        ["FONT_SYSTEM_TITLE", "FONT_SYSTEM_OVERVIEW"],
      ] as const) {
        kinds.createEl("dt", {text: t(name)});
        const detail = name === "FONT_KIND_VAULT" && plugin.settings.legacyVaultFontPath
          ? t("FONT_KIND_LEGACY_VAULT_DESC") : t(description);
        kinds.createEl("dd", {text: detail});
      }
      panel.createEl("p", {text: t("FONT_SHARING")});
      if (!manager.system.supported(ownerWindow)) panel.createEl("p", {text: t("FONT_SYSTEM_UNSUPPORTED")});
      const actions = panel.createDiv({cls: "excalidraw-font-setup-actions"});
      new ButtonComponent(actions).setButtonText(t("FONT_SETUP_CONTINUE")).setCta().onClick(() => {
        step = 1;
        setup(true);
      });
      new ButtonComponent(actions).setButtonText(t("FONT_SETUP_LATER")).onClick(() => {
        if (typeof app.setting.close === "function") app.setting.close();
        else app.setting.openTabById(plugin.manifest.id);
      });
      return;
    }
    downloadPolicy(panel, mode, (next) => {
      mode = next;
      setup();
      panel.querySelector<HTMLInputElement>(`[data-font-policy="${mode}"]`)?.focus({preventScroll: true});
    }, t("FONT_SETUP_DOWNLOAD_MODE"));
    if (offersSetupDownloads(mode)) {
      const setupDownloads = panel.createEl("fieldset", {cls: "excalidraw-font-setup-downloads"});
      setupDownloads.createEl("legend", {text: t("FONT_SETUP_DOWNLOADS")});
      new Setting(setupDownloads).setName(t("FONT_KIND_COMPATIBLE")).setDesc(t("FONT_SETUP_RECOMMENDED_DESC"))
        .addToggle((toggle) => toggle.setValue(prefetch).onChange((enable) => { prefetch = enable; describeSetup(); }));
      new Setting(setupDownloads).setName(t("FONT_KIND_CJK")).setDesc(t("FONT_KIND_CJK_DESC"))
        .addToggle((toggle) => toggle.setValue(cjk).onChange((enable) => { cjk = enable; describeSetup(); }));
    }
    new Setting(panel).setName(t("FONT_KIND_VAULT")).setDesc(t("FONT_SETUP_VAULT_DESC"))
      .addButton((button) => button.setButtonText(t("FONT_MANAGE_VAULT")).onClick(() => manageVault(true)));
    renderSystemFontSettings(panel, app, manager.system, openSystemFontDialog);
    const status = note(panel);
    const summary = note(panel);
    let finish: ButtonComponent;
    function describeSetup() {
      const downloads = offersSetupDownloads(mode);
      const count = downloads && prefetch ? google.compatibleFamilies.filter((name) => !google.isLocal(name)).length : 0;
      finish.setButtonText(count === 1 ? t("FONT_SETUP_FINISH_SAVE_ONE") : count > 1
        ? t("FONT_SETUP_FINISH_SAVE").replace("{count}", String(count)) : t("FONT_SETUP_FINISH"));
      const changes: string[] = [];
      if (downloads && cjk) changes.push(t("FONT_SETUP_SAVE_CJK"));
      const moves = [...vaultPlan.values()].filter(({move}) => move).length;
      if (moves) changes.push(t("FONT_SETUP_MOVE_VAULT"));
      else if (plugin.settings.legacyVaultFontPath) changes.push(t("FONT_SETUP_KEEP_LOCAL"));
      summary.setText(changes.join(" "));
    }
    new Setting(panel).addButton((button) => button.setButtonText(t("FONT_SETUP_BACK")).onClick(() => {
      if (!busy) { step = 0; setup(true); }
    })).addButton((button) => {
      finish = button.setCta().onClick(() => perform(async () => {
        const plan = {mode, prefetch, cjk, vaultPlan};
        const download = offersSetupDownloads(plan.mode);
        await manager.setNetworkPolicy(plan.mode);
        if (download && plan.prefetch) await saveCompatible(status);
        if (download && plan.cjk) await saveCjk(status, true, hasCjkPreference ? previousCjk : cjkLanguages);
        if (plan.vaultPlan.size) {
          const failures = await manager.applyVaultFontChanges(plan.vaultPlan, (path) => {
            if (live) status.setText(t("FONT_VAULT_APPLYING").replace("{path}", () => path));
          });
          if (live && failures.length) new Notice(t("FONT_IMPORT_RESULT").replace("{count}", String(failures.length)));
        }
        await manager.finishFontSetup();
        if (live) render();
      }, false));
    });
    updateSetupSummary = describeSetup;
    describeSetup();
    if (!google.compatibleFamilies.length) void plugin.getCLIRuntime().loadGoogleFontCatalog().then(({fonts}) => {
      if (!live || busy || !panel.contains(summary)) return;
      google.setCurated(fonts);
      describeSetup();
    }).catch((): undefined => undefined);
  }

  // The settings chooser shares the editor's registry and font renderer.
  // Use the installed face when available.
  const googleSample = (name: string, el: HTMLElement) => {
    if (!google.isLocal(name)) return;
    const family = `google:${name}` as const;
    const lib = plugin.getCLIRuntime();
    const loadSample = async () => {
      if (!lib.Fonts.registered.has(family)) {
        const {metadata, fontFaces: [first, ...rest]} = await google.resolve(name);
        if (!live || !el.isConnected) return;
        lib.Fonts.registerCustomFont(family, metadata, first, ...rest);
      }
      await lib.Fonts.loadFontFaces([family], {[family]: new Set(name)}, el.ownerDocument);
      if (live && el.isConnected) setStyle(el, {fontFamily: lib.getFontFamilyString({fontFamily: family})});
    };
    void loadSample().catch((): undefined => undefined);
  };

  let googleChooser: GoogleOfflineFontsModal | undefined;
  let vaultManager: VaultFontManagementModal | undefined;
  let downloadPreferences: Modal | undefined;

  const openDownloadPreferences = () => {
    if (!live || busy || downloadPreferences?.modalEl.isConnected) return;
    const modal = new Modal(app);
    downloadPreferences = modal;
    modal.setTitle(t("FONT_MANAGE_DOWNLOADS"));
    modal.modalEl.addClass("excalidraw-font-chooser", "excalidraw-font-download-preferences");
    const previous = registry.settings.network;
    let selected = previous;
    let apply: ButtonComponent;
    const choices = downloadPolicy(modal.contentEl, previous, (value) => {
      selected = value;
      apply.setDisabled(selected === previous);
    });
    const status = note(modal.contentEl);
    new Setting(modal.contentEl).addButton((button) => {
      apply = button.setButtonText(t("FONT_APPLY_CHANGES")).setCta().setDisabled(true).onClick(async () => {
        if (!live || busy || selected === previous) return;
        busy = true;
        choices.disabled = true;
        apply.setDisabled(true);
        status.setText("");
        try {
          await manager.setNetworkPolicy(selected);
          if (modal.modalEl.isConnected) modal.close();
          if (live) management();
        } catch {
          if (modal.modalEl.isConnected) status.setText(t("FONT_RETRY_OPERATION"));
        } finally {
          busy = false;
          choices.disabled = false;
          apply.setDisabled(selected === previous);
        }
      });
    });
    modal.open();
  };

  const manageVault = (setup = false) => {
    if (!live || busy) return;
    if (vaultManager?.modalEl.isConnected) vaultManager.close();
    vaultManager = new VaultFontManagementModal(app, manager, files, async (changes, progress) => {
      if (!setup) return await manager.applyVaultFontChanges(changes, progress);
      vaultPlan = new Map(changes);
      updateSetupSummary();
      return [];
    }, setup ? vaultPlan : undefined);
    vaultManager.open();
  };
  const manageGoogle = (title: string, names: string[]) => {
    if (!live || busy) return;
    googleChooser?.close();
    const policy = registry.settings.network;
    googleChooser = new GoogleOfflineFontsModal(app, title, names, google, policy !== "offline", policy === "cache",
      (name) => registry.settings.offered.includes(`google:${name}`), googleSample, async (changes, progress) => {
        if (!live || busy) return [...changes.keys()];
        busy = true;
        try {
          return await manager.applyGoogleFontChanges(changes, progress);
        } finally {
          busy = false;
        }
      }, () => {
        if (live) management();
      });
    googleChooser.open();
  };

  const openFontFolder = async () => {
    const {workspace} = app;
    const viewType = "file-explorer";
    let leaf = workspace.getLeavesOfType(viewType)[0];
    if (!leaf && app.internalPlugins?.getPluginById?.(viewType)?._loaded) {
      leaf = workspace.getLeftLeaf(true);
      if (leaf) await leaf.setViewState({type: viewType});
    }
    if (!leaf || !live) throw Error("No file explorer is available");
    // revealLeaf loads a deferred sidebar before its view can be used.
    await workspace.revealLeaf(leaf);
    const explorer = leaf.view as {revealInFolder?: (folder: TFolder) => void};
    if (typeof explorer.revealInFolder !== "function") throw Error("No file explorer is available");
    if (!live) return;
    const path = registry.folder;
    const folder = app.vault.getFolderByPath(path) ?? await app.vault.createFolder(path);
    if (!live || path !== registry.folder) return;
    explorer.revealInFolder(folder);
    app.setting.close?.();
  };

  function management() {
    folderSuggest?.destroy();
    folderSuggest = undefined;
    const expanded = new Set(Array.from(panel.querySelectorAll<HTMLDetailsElement>("details[open]"),
      (details) => details.dataset.fontOptions));
    const details = (host: HTMLElement, key: string, title: string) => {
      const element = host.createEl("details", {cls: "excalidraw-font-details"});
      element.dataset.fontOptions = key;
      element.open = expanded.has(key);
      element.createEl("summary", {text: title});
      return element;
    };
    panel.empty();
    panel.createEl("p", {text: t("FONT_SHARING")});
    panel.createEl("p", {text: t("FONT_SHARING_WEB")});
    const currentFolder = registry.folder;
    let folder = currentFolder;
    let moveButton: ButtonComponent;
    new Setting(panel).setName(t("FONT_ASSET_FOLDER")).addText((input) => {
      input.setValue(currentFolder);
      input.inputEl.setAttribute("aria-label", t("FONT_ASSET_FOLDER"));
      input.onChange((path) => {
        const candidate = path.trim().replace(/\/$/, "");
        folder = isVaultFontPath(candidate) ? normalizePath(candidate) : "";
        setElementHidden(moveButton.buttonEl, !folder || folder === currentFolder);
      });
      input.inputEl.addEventListener("focus", () => {
        folderSuggest = new VaultPathSuggest(app, input.inputEl, "folder", undefined, {openOnFocus: false});
      }, {once: true});
    }).addButton((button) => button.setButtonText(t("FONT_OPEN_FOLDER")).onClick(() => perform(openFontFolder, false)))
      .addButton((button) => {
        moveButton = button.setButtonText(t("FONT_MOVE_FOLDER")).onClick(() => {
          if (!folder || folder === currentFolder) return;
          perform(async () => {
            if (!await manager.changeAssetFolder(folder)) new Notice(t("FONT_FOLDER_CONFLICT"));
          });
        });
        setElementHidden(moveButton.buttonEl, true);
      });
    const policy = registry.settings.network;
    const online = policy !== "offline";
    const web = google.compatibleFamilies;
    const installed = web.filter((name) => google.isLocal(name)).length;
    const manageableWeb = online ? web : web.filter((name) => google.offlineState(name) !== "missing");
    new Setting(panel).addButton((button) => button.setButtonText(t("FONT_MANAGE_DOWNLOADS"))
      .onClick(openDownloadPreferences));

    panel.createEl("h3", {text: t("FONT_GOOGLE_NAME")});
    if (manageableWeb.length) {
      const title = t("FONT_KIND_COMPATIBLE");
      const status = installed === web.length ? t("FONT_COMPATIBLE_ALL_STORED")
        : t("FONT_COMPATIBLE_STATUS").replace("{done}", String(installed)).replace("{total}", String(web.length));
      new Setting(panel).setName(title).setDesc(status).addButton((button) => button
        .setButtonText(t("FONT_MANAGE_OFFLINE")).onClick(() => manageGoogle(title, manageableWeb)));
    }

    const customBadge = (element: HTMLElement) => element.createSpan({cls: "excalidraw-custom-font-badge", text: t("FONT_CUSTOM_BADGE")});
    const browse = new Setting(panel).setName(t("FONT_KIND_MORE_GOOGLE"));
    customBadge(browse.nameEl);
    browse.setDesc(t("FONT_CUSTOM_BADGE_DESC"));
    if (online) browse.addButton((button) => button
      .setButtonText(t(google.hasCatalog ? "FONT_UPDATE_CATALOG" : "FONT_DOWNLOAD_CATALOG")).onClick(() => {
        if (!live || busy) return;
        catalogStatus = "FONT_CATALOG_UPDATING";
        catalogFeedback.setText(t(catalogStatus));
        button.setDisabled(true);
        perform(async () => {
          try {
            const result = await google.refreshCatalog();
            catalogStatus = result === "unchanged" ? "FONT_CATALOG_CURRENT" : "FONT_CATALOG_UPDATED";
          } catch { catalogStatus = "FONT_CATALOG_FAILED"; }
        });
      }));
    const more = google.families.map(({name}) => name)
      .filter((name) => !google.isCurated(name) && (online || google.offlineState(name) !== "missing"));
    if (google.hasCatalog && more.length) browse.addButton((button) => button.setButtonText(t("FONT_MANAGE_OFFLINE"))
      .onClick(() => manageGoogle(t("FONT_KIND_MORE_GOOGLE"), more)));
    const catalogFeedback = note(panel);
    catalogFeedback.dataset.fontCatalogStatus = "";
    if (catalogStatus) catalogFeedback.setText(t(catalogStatus));

    customBadge(panel.createEl("h3", {text: t("FONT_KIND_VAULT")}));
    new Setting(panel).addButton((button) => button.setButtonText(t("FONT_MANAGE_VAULT")).onClick(() => manageVault()));
    renderSystemFontSettings(panel, app, manager.system, openSystemFontDialog);

    panel.createEl("h3", {text: t("FONT_KIND_CJK")});
    const {done, total, bytes, hasPreviousAssets} = manager.cjkAvailability();
    const cjkRow = new Setting(panel).setName(t("FONT_KIND_CJK_DESC")).setDesc(
      t("FONT_CJK_PROGRESS").replace("{done}", String(done)).replace("{total}", String(total))
        .replace("{mb}", (bytes / (1024 * 1024)).toFixed(1)));
    const cjkProgress = cjkRow.descEl;
    cjkProgress.setAttribute("aria-live", "polite");
    if (online && done < total) cjkRow.addButton((button) => button.setButtonText(t("FONT_CJK_DOWNLOAD"))
      .onClick(() => perform(() => saveCjk(cjkProgress, true))));
    if (hasPreviousAssets) cjkRow.addButton((button) => button.setButtonText(t("FONT_IMPORT_DOWNLOADED"))
      .onClick(() => perform(() => saveCjk(cjkProgress, false))));
    const {c, j, k} = manager.getCJKFontSettings();
    if (done || c || j || k) renderCjkStartup(details(panel, "cjk-startup", t("FONT_CJK_STARTUP")));

  }

  function render() {
    if (!registry.settings.setupComplete) {
      update = setup;
      setup();
      return;
    }
    update = management;
    management();
    void google.loadCatalog().then(() => { if (live && !busy) management(); });
  }
  render();
  return () => {
    live = false;
    if (systemFontDialog?.modalEl.isConnected) systemFontDialog.close();
    folderSuggest?.destroy();
    if (downloadPreferences?.modalEl.isConnected) downloadPreferences.close();
    googleChooser?.close();
    if (vaultManager?.modalEl.isConnected) vaultManager.close();
    if (layoutFrame !== undefined) ownerWindow?.cancelAnimationFrame(layoutFrame);
    if (settingsLayout && layoutOwners.get(settingsLayout) === panel) {
      settingsLayout.removeClass("excalidraw-fonts-layout");
      layoutOwners.delete(settingsLayout);
    }
    container.removeClass("excalidraw-fonts-setting");
  };
}
