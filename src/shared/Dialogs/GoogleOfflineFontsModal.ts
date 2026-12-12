import { Modal, type App, type ButtonComponent } from "obsidian";
import type { GoogleVaultFonts } from "src/core/managers/GoogleVaultFonts";
import { t } from "src/lang/helpers";
import { FontPreviews } from "src/shared/components/FontPreviews";
import { addFontManagementCheckbox, createFontManagementList } from "src/shared/components/fontManagementList";
import { setElementHidden } from "src/utils/htmlUtils";
import type { GoogleFontCategory } from "src/utils/googleFontCatalog";

type FontChange = { stored?: boolean; offered?: boolean };
const categoryLabels = {
  serif: "FONT_FILTER_SERIF", "sans-serif": "FONT_FILTER_SANS", handwriting: "FONT_FILTER_HANDWRITING",
  monospace: "FONT_FILTER_MONOSPACE", display: "FONT_FILTER_DISPLAY",
} as const satisfies Record<GoogleFontCategory, string>;

/** Batch offline downloads and picker changes from either Google Fonts catalog. */
export class GoogleOfflineFontsModal extends Modal {
  private readonly changes = new Map<string, FontChange>();
  private previews?: FontPreviews;
  private samples?: IntersectionObserver;
  private openForUpdates = false;

  constructor(app: App, title: string, private readonly names: readonly string[],
    private readonly google: GoogleVaultFonts, private readonly online: boolean,
    private readonly cache: boolean, private readonly isOffered: (name: string) => boolean,
    private readonly sample: (name: string, element: HTMLElement) => void,
    private readonly apply: (changes: ReadonlyMap<string, FontChange>, progress: (name: string) => void) => Promise<string[]>,
    private readonly onApplied: () => void) {
    super(app);
    this.setTitle(title);
    this.modalEl.addClass("excalidraw-font-chooser");
  }

  onOpen() {
    this.openForUpdates = true;
    this.contentEl.createEl("p", {text: t("FONT_OFFLINE_LIST_DESC")});
    if (this.online) this.contentEl.createEl("p", {text: t("FONT_GOOGLE_PREVIEW_DESC"), cls: "setting-item-description"});
    if (this.cache) this.contentEl.createEl("p", {text: t("FONT_OFFLINE_CACHE_NOTE"), cls: "setting-item-description"});
    const {toolbar, viewport, fields, results, status, actions} = createFontManagementList(this.contentEl, t("FONT_MANAGE_OFFLINE"));
    if (this.online) this.previews = new FontPreviews(viewport,
      async (name, signal) => ({source: await this.google.preview(name, signal)}));
    const owner = results.ownerDocument.defaultView;
    const Observer: typeof IntersectionObserver | undefined = owner?.IntersectionObserver;
    if (Observer) this.samples = new Observer((entries, observer) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || !results.contains(target)) continue;
        observer.unobserve(target);
        const label = target as HTMLElement;
        this.sample(label.dataset.fontFamily, label);
      }
    }, {root: viewport});

    let query = "";
    let categoryFilter = "";
    let storageFilter = "";
    const fonts = [...this.names].sort((a, b) => a.localeCompare(b));
    const categories = new Map(this.google.families.map(({name, category}) => [name, category]));
    const availableCategories = new Set(fonts.map((name) => categories.get(name)));
    let busy = false;
    let applyButton: ButtonComponent;
    const updateActions = () => {
      const edits = [...this.changes.values()];
      const save = edits.filter(({stored}) => stored === true).length;
      const remove = edits.filter(({stored}) => stored === false).length;
      applyButton.setDisabled(busy || !edits.length);
      status.setText(save || remove ? t("FONT_OFFLINE_PENDING").replace("{save}", String(save))
        .replace("{remove}", String(remove)) : "");
    };
    const refresh = () => {
      this.samples?.disconnect();
      results.empty();
      const search = query.trim().toLowerCase();
      for (const name of fonts) {
        if (!name.toLowerCase().includes(search) || (categoryFilter && categories.get(name) !== categoryFilter)) continue;
        const state = this.google.offlineState(name);
        const installed = state === "stored" || state === "linked";
        if (storageFilter && installed !== (storageFilter === "stored")) continue;
        const automatic = this.google.canDownloadAutomatically();
        const baselineOffer = this.isOffered(name);
        const change = {...this.changes.get(name)};
        const row = results.createDiv({cls: "excalidraw-font-management-row"});
        const preview = row.createSpan({text: name, cls: "excalidraw-font-management-name"});
        preview.dataset.fontFamily = name;
        if (installed) {
          if (this.samples) this.samples.observe(preview);
          else this.sample(name, preview);
        } else this.previews?.observe(name, preview);
        const checkbox = (text: string) => addFontManagementCheckbox(row, name, text);
        const {input: stored} = checkbox(t(state === "linked" ? "FONT_LINKED_VAULT_FILE" : "FONT_STORE_OFFLINE"));
        stored.checked = change.stored ?? (installed || state === "partial");
        stored.indeterminate = state === "partial" && change.stored === undefined;
        stored.disabled = state === "linked" || (!installed && state !== "partial" && !this.online);
        const offer = !this.google.isCurated(name) ? checkbox(t("FONT_OFFER")) : undefined;
        const updateOffer = () => {
          if (!offer) return;
          const canOffer = automatic || (change.stored ?? installed);
          setElementHidden(offer.label, !canOffer);
          offer.input.checked = change.offered ?? (baselineOffer || change.stored === true);
        };
        const record = () => {
          if (change.stored === undefined && change.offered === undefined) this.changes.delete(name);
          else this.changes.set(name, change);
          updateOffer();
          updateActions();
        };
        stored.addEventListener("change", () => {
          if (!this.online && stored.checked && !installed) {
            stored.checked = false;
            return;
          }
          change.stored = stored.checked === installed && state !== "partial" ? undefined : stored.checked;
          if (!automatic && !stored.checked) change.offered = undefined;
          record();
        });
        offer?.input.addEventListener("change", () => {
          change.offered = offer.input.checked === (baselineOffer || change.stored === true) ? undefined : offer.input.checked;
          record();
        });
        updateOffer();
      }
      if (!results.childElementCount) results.createEl("p", {text: t("FONT_NO_GOOGLE_RESULTS")});
    };
    toolbar.addSearch((search) => search.setPlaceholder(t("FONT_FILTER_GOOGLE")).onChange((value) => {
      query = value;
      refresh();
    }));
    if (Object.keys(categoryLabels).some((category: GoogleFontCategory) => availableCategories.has(category))) {
      toolbar.addDropdown((dropdown) => {
        dropdown.selectEl.setAttribute("aria-label", t("FONT_FILTER_CATEGORY"));
        dropdown.addOption("", t("FONT_FILTER_ALL_CATEGORIES"));
        for (const [category, label] of Object.entries(categoryLabels)) {
          if (availableCategories.has(category as GoogleFontCategory)) dropdown.addOption(category, t(label));
        }
        dropdown.onChange((value) => { categoryFilter = value; refresh(); });
      });
    }
    toolbar.addDropdown((dropdown) => {
      dropdown.selectEl.setAttribute("aria-label", t("FONT_FILTER_STORAGE"));
      dropdown.addOption("", t("FONT_FILTER_ALL_STORAGE")).addOption("stored", t("FONT_FILTER_OFFLINE"))
        .addOption("missing", t("FONT_FILTER_NOT_OFFLINE")).onChange((value) => { storageFilter = value; refresh(); });
    });
    actions.addButton((button) => {
      applyButton = button.setButtonText(t("FONT_APPLY_CHANGES")).setCta().onClick(async () => {
        if (busy || !this.changes.size) return;
        busy = true;
        fields.disabled = true;
        applyButton.setDisabled(true);
        try {
          const failed = await this.apply(new Map(this.changes), (name) => {
            if (this.openForUpdates) status.setText(name);
          });
          const remaining = new Set(failed);
          for (const name of this.changes.keys()) if (!remaining.has(name)) this.changes.delete(name);
          if (this.openForUpdates) {
            if (!failed.length) this.close();
            else {
              refresh();
              status.setText(t("FONT_OFFLINE_FAILED").replace("{count}", String(failed.length)));
            }
          }
        } catch {
          if (this.openForUpdates) status.setText(t("FONT_RETRY_OPERATION"));
        } finally {
          busy = false;
          this.onApplied();
          if (this.openForUpdates) {
            fields.disabled = false;
            applyButton.setDisabled(!this.changes.size);
          }
        }
      });
    });
    updateActions();
    refresh();
  }

  onClose() {
    this.openForUpdates = false;
    this.previews?.close();
    this.samples?.disconnect();
    this.contentEl.empty();
  }
}
