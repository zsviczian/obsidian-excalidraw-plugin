# Fonts in Obsidian Excalidraw

Open **Configure fonts** in the canvas font picker to manage vault fonts,
Google Fonts and offline Xiaolai assets. The picker has a vault-wide favorites
list. Each drawing continues to own its quick-access choices.

## Set up fonts

The one-time wizard starts with **Font types**, then moves to **Choose your
fonts**. **Set up later** closes the wizard and leaves setup pending.
**Continue** lets you set the download mode for future use and add fonts from
the vault. With **Download fonts manually** or **Load and save as needed**,
you can also save the Excalidraw.com-compatible Google Fonts and the CJK
extension when you finish setup. The Google Fonts toggle downloads all nine
compatible families.

| Font source | What to expect when sharing |
|---|---|
| Built-in | Included in Obsidian Excalidraw and Excalidraw.com. |
| CJK extension | Adds Chinese, Japanese, and Korean characters to the built-in handwriting font. The plugin can store the extension for offline use. |
| Excalidraw.com-compatible Google Fonts | Excalidraw.com supports these families. Offline readers need the fonts available locally. |
| More Google Fonts | Excalidraw.com may use a fallback. |
| Vault fonts, including your legacy local font | The receiving vault needs access to the matching font file. |

Drawings save font references. Existing drawings continue to resolve their
fonts while setup is pending. The picker offers new fonts once setup completes.

## Font identity

A registered fixed face uses
`com.sketch-your-mind.excalidraw.vault:<PostScript-name>@<SHA-256>`. If no
PostScript name is available, registration uses the internal full name.
The fingerprint covers the complete original file. An identical copy in
another vault has the same identity. Different versions or encodings can have
different identities, even when their names match. Display names use the
font’s internal metadata.

The vault registry stores file locations, fingerprints, metadata, metrics
and subset ranges. Drawing files, libraries, clipboard scenes and scene data
embedded in images store the identifier. Register an equivalent file in a
receiving vault to render the same face. A missing file uses fallback text
and keeps its saved identity.

TTF, OTF, WOFF and WOFF2 metadata is supported. WOFF2 inspection reuses the
component’s existing decoder. Fonts with unusable vertical metrics are
marked as using fallback metrics. Local registration currently accepts
fixed faces. It recognizes variable axes and named instances during
inspection. Font collections require individual faces to be extracted
before registration.

## Existing fonts and recovery

Existing configured files are inspected as they become available. The old
fourth-font setting records one permanent migration target. An older
drawing with numeric ID 4 cannot tell which font was configured when its
text was created. Historical path-based IDs continue to resolve through
saved aliases. Opening a drawing with an older, unregistered path records
the alias if the file is available. Register the file before moving it if
the drawing has never been opened with the new registry.

**Manage vault fonts** scans the vault and previews matching files in their own typeface.
**Show all filtered fonts** and **Hide all filtered fonts** affect picker
visibility for the current results. Staged moves are kept.
Use **Show in picker** to select fonts and **Move to fonts folder** to collect
files stored elsewhere, then select **Apply changes**. Opening the dialog
also finds previously registered files that were moved and matches them by
fingerprint. Use
**Relink** when choosing the file manually. A replacement with different
bytes must be registered as a separate font.

Every vault font has a **File options** menu. SVG embedding is independent of
**Show in picker**. A previously registered font with a missing file can also
be relinked here.

The default managed folder is `Fonts` under the configured Excalidraw
folder. Use **Open fonts folder** to find it in the file explorer. To change
it, choose a vault path in **Font assets folder** and select **Move folder**.
This moves the managed font subfolders and preserves the font identities in
drawings. Choose a destination without conflicting font subfolders.
**Copy existing CJK assets** imports recognized Xiaolai subsets
from the previous configured folder. A pack download adds only missing
subsets. Previous locations remain available for incomplete or postponed
migrations.

## Google Fonts and networking

The ongoing Fonts page groups Google, vault, and CJK actions separately. To
browse more Google families, enable downloads and choose **Download catalogue**
under **More Google Fonts**. This sends a
metadata-only request to Google’s public catalog endpoint. The compact snapshot
is saved as `Google Fonts/catalog.json` inside the configured font assets
folder, which defaults to `Excalidraw/Fonts`. It can synchronize with the vault.
**Use available fonts only** shows Google families whose font files are saved locally.
Choose **Update catalogue** to pick up additions. The status shows whether the
saved catalog changed. Under either Google Fonts
group, open **Manage offline fonts**. Search the alphabetical list or filter
it by category and offline availability. Select **Store offline** beside the
families you want, then select **Apply changes**. Clearing the checkbox and
applying sends the downloaded font files to the vault’s configured trash.
Fonts linked to existing vault files stay in place. In modes with downloads
enabled, the list previews visible names by requesting their glyphs from
Google. The requests contain public family names, and the previews are released
when the list closes. The **Custom** badge identifies vault fonts and Google
Fonts outside the shared catalog, which may display in a fallback font on
Excalidraw.com.
Additional families retain their canonical `google:<Family>` identifier and
may render in a fallback font on Excalidraw.com.

Open **Set font download preference** to choose a download mode, then select **Apply changes**.
**Use available fonts only** turns off downloads and uses built-in fonts
and font files already in your vault.
**Download fonts manually** saves Google and CJK fonts you choose to download.
**Load as needed** fetches Google and CJK fonts when needed and can reuse
Obsidian's browser cache. This does not save font files in the vault.
**Load and save as needed** saves those font files in the vault on first use.
**Store offline** saves the complete family in any mode that allows downloads.
Installed fonts preview from the vault. Requests send the family name. Drawing
text and vault paths stay local. **Load and save as needed** can save a removed
font again when a drawing uses it.

An internally named match to a Google family is a suggestion. The regular
face can be assigned the canonical identity after the user checks face and
version equivalence. Weight and italic variants keep their distinct local
IDs. Cached subsets are tied to the exact downloaded fingerprint. The
registry retains the licensing metadata exposed by the binary. Individual
files may include limited licensing metadata.

## SVG export

External SVG export embeds eligible vault fonts by default. You can turn
off **Allow embedding in external SVGs** in the font’s file options. OpenType
restrictions can prevent embedding. Local drawing
embeds continue to inline eligible faces for consistent rendering. The
policy covers font declarations generated for the scene. Imported image
files can already contain their own font data.

The older CJK fallback follows the same network policy. An installation
that relied on remote CJK fallback may need to enable downloads or install
the corresponding pack. Existing local CJK subsets are still read.
