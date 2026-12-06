# Visual Resource Manager

Open **Visual Resource Manager** from the Excalidraw command palette or use the shapes button beside **Insert Any File**. **Images** includes ordinary vault images, including SVGs. **Vault icons** finds the resources matched by your icon discovery rules. The **Icon Library** command opens this same browser with only **Vault icons** selected to start.

## Find and use resources

| What you want to do | Where to start | What the interface makes clear |
| --- | --- | --- |
| Find a vault icon by its group | Enable **Vault icons**, then choose a group. | The filter popover stays open while you make changes. **Select all** and **Select none** affect resource types and preserve group choices. |
| Use a named frame | Enable **Drawings**, then use **Browse named frames** on a drawing card. | An accent outline identifies the drawing shown in the frame pane. Search can find a drawing by one of its frame names. The pane shows all named frames for the selected drawing and closes when the drawing leaves the results. **Has named frames** uses metadata saved with Excalidraw 2.29.4 or newer. |
| Insert an SVG into a drawing | Choose **Insert linked SVG** or **Insert as editable strokes**. | Stroke insertion asks whether to record a source link. Pick a document property or use `excalidraw-svg-sources`. With K-Plex enabled, choose a relationship direction and one of its configured fields. **SVG stroke options** lets you set defaults while browsing. |
| Add a visual to a note or Canvas | Open **Visual Resource Manager** from an editable Markdown note or Canvas, then select an image, drawing, or frame. | The browser shows vault resources in these editors. Markdown accepts a click or a drop at the pointer. Canvas adds a file node with the frame reference. |
| Work with several results at once | Choose **Select multiple resources**, check items, then choose **Actions for selected resources**. | Add items to collections, move eligible stencils, or insert the selection into the current drawing in a single undo step. |
| Switch collections or adjust the gallery | Use **Collections** beside Search to browse, or use **Collections** on a card to change the item's membership. | **Favorites** is built in. Stencil and framework files appear as collections when their resource type is selected. Their names come from the filenames. |

Drag the divider to resize the gallery and frame selector, or focus it and use the Up and Down arrow keys. On desktop, double-click a vault resource to open its source, or drag it to an Excalidraw drawing to insert it at the drop position. Hold Ctrl (Cmd on macOS) and hover over a vault image or drawing to open Obsidian’s Page Preview. The Page Preview settings control whether the modifier is required.

Drawings reuse fresh exports and suitable cached previews. Otherwise, the browser renders a small PNG of the saved drawing or its chosen thumbnail frame. Named frame cards also render as small PNGs. The renderer downsizes local PNG, JPEG and WebP assets and renders linked vault drawings or their named frames within the same work budget. It uses placeholders for assets outside that budget. The Excalidraw ribbon icon marks drawings that exceed the scene budget.

With image caching enabled, Excalidraw keeps the generated drawing and frame PNGs in a device-local IndexedDB cache with a 100 MiB budget. It evicts the least recently used entries when full, follows the local image cache retention setting, and refreshes previews when their sources change. Use **Purge Cache** under image caching settings to clear it.

Open **Visual Resource Manager settings** to edit one discovery rule at a time, page through rules, and test them against vault filenames. Frame search rules add search keywords without hiding frames from the selected drawing. The options below the tester control excluded folders, size, and light and dark thumbnail backgrounds.

When **Offer Thinking Frameworks when creating a drawing** is enabled, new drawings start with the regular template selection, then offer a framework. A single configured template is applied automatically. The picker shares the browser's **Collections**, grid or list, and settings controls. Select a framework to place its editable elements beside the template content. **Empty canvas** continues without a framework and still applies your regular drawing template. Use the toggle at the bottom to turn off future prompts. The **Create drawing with a Thinking Framework** command opens the picker at any time.

Open the **Thinking Framework Library** from the picker or run **Browse Thinking Framework Libraries**. When the configured folder has no usable frameworks, the picker offers the catalog directly. Select the libraries you want and choose **Download or update selected**. The plugin downloads the selected files from its GitHub repository into the configured **Thinking Frameworks folder**. Installed files work offline. If you select a local copy that differs from the published or previously installed version, Excalidraw asks before replacing it.

With the plugin's version-update preference enabled, Excalidraw checks for newer revisions of catalog-managed libraries at most once every 24 hours. Updates are marked in the catalog and applied when you select them.

## Vault data

Favorites, manual selections and collection memberships live in `resource-collections.json` in the Excalidraw folder. Local edits replay against the latest vault contents. Obsidian Sync or another sync provider still determines how simultaneous offline edits to that file are reconciled. Confirmed deletions leave unresolved registry entries, while currently unavailable resources are omitted from the gallery until they resolve.

To rename a stencil, click its name and press Enter to save or Escape to cancel. You can also choose **Rename** from its action menu. The name is saved in the stencil’s owning library. The renamed stencil stays in place, even if its new name no longer matches the current search. Changing the search, filters, or collection applies the current name and sort order.

Stencil moves preserve the original item ID and check the destination before removing the source copy. If the second write fails, both copies may remain. Empty stencil libraries stay available until explicitly deleted.
