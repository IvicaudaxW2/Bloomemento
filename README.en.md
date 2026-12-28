# Bloomemento · 心上生花

**Now available in [Obsidian Community Plugins](https://community.obsidian.md/plugins/xinshangshenghua).** Search for `Bloomemento` or `心上生花` in Community plugins on desktop.

In the original, they miss the last train. A fan recut the final thirty seconds so they could catch it.

You tapped the little heart and kept scrolling. Years later, you’re digging through every bookmark just to watch those thirty seconds again.

**Bloomemento** is an Obsidian desktop plugin for people with bookmarks everywhere. Collect fanfiction, edits, art and official extras under each original title. Rate your favorites, jot down what you loved and share a few picks with friends.

**5 supported platforms**　Bilibili · NetEase LOFTER · Xiaohongshu (RedNote) · X (formerly Twitter) · Archive of Our Own (AO3)

[Download 1.0.1](https://github.com/IvicaudaxW2/Bloomemento/releases/download/1.0.1/Bloomemento-1.0.1.zip) · [Install](#installation) · [Cover search](#cover-search) · [Share images](#share-images) · [Settings](#settings) · [PicGo setup](docs/SETTINGS.en.md#picgo) · [简体中文](docs/README.zh-CN.md)

**Questions or feedback?** Email [ivicaudax.works@gmail.com](mailto:ivicaudax.works@gmail.com?subject=Bloomemento).

## Open your collection

Click the **disc icon** on the left ribbon. If it’s hidden, press **Ctrl + P** (**⌘ + P** on Mac) and search for **Open my collection**.

![Bloomemento disc icon on the left ribbon](docs/disc-en.png)

Choose **New work**, open the title and select **Add to collection**. A card can hold both the original post and a link to a file on your computer.

![Six favorites from Northbound](docs/cards-en.png)

Search by title, creator, series, summary or your own notes. Type “never sent” to find *The Thirteenth Letter* from a note you left months ago. Inside a title, filter by platform, creator or category and sort by rating or date.

## Original work types

Collect **fiction, games, comics, animation, audio dramas, and film or TV**. Each has its own look, from a hardcover to a movie ticket. Pick your own covers, switch to spines or group related works into a series.

![Books, cartridges, comics, animation art, tapes and tickets](docs/shelf-en.png)

## Cover search

Choose **Film and TV** and type a title. With **Search as I type** on, Bloomemento checks TVmaze and, if configured, TMDB. For short dramas, click **Search ShortMew** to look up that title. Pick a cover and save the work.

![New work showing Search as I type, TVmaze and Search ShortMew](docs/cover-search-en.png)

For fiction, comics, animation, games and audio dramas, use **Bangumi**. To fill in missing covers in bulk, click **Find covers** on the shelf. This keeps existing covers and skips ShortMew.

## Bulk import

- **X** — Import `data/like.js` from your archive offline, or use the built-in browser to detect posts as you scroll. Automatic scrolling is optional.
- **Bilibili, LOFTER, RedNote and AO3** — Browse and select the works you want to keep.

Add aliases and character names to help Bloomemento match works to titles. It checks for duplicates, suggests categories and leaves uncertain matches for review.

## Share images

Choose **Share images** inside a title and select up to **ten works**. For example, picking an edit and an official extra from *Northbound* gives you [an overview](docs/share-en.png), the two cards below and an editable caption.

<p align="center">
<a href="docs/share-edit-en.png"><img src="docs/share-edit-en.png" width="396" alt="Fan edit with a creator credit, summary, review and rating"></a>
<a href="docs/share-extra-en.png"><img src="docs/share-extra-en.png" width="396" alt="Official extra with a creator credit, summary, review and rating"></a>
</p>

Cards appear in descending rating order. Links are off by default. You decide what to publish.

## Year in review

See which creators you discovered through each title and how many of their works you saved. Dates reflect when you added each card.

## Installation

In Obsidian for desktop, go to **Settings → Community plugins → Browse**. Search for **Bloomemento** or **心上生花**, open **Bloomemento**, then select **Install** and **Enable**. [Open your collection](#open-your-collection)

### Manual installation

1. Download `Bloomemento-1.0.1.zip` from [Release assets](https://github.com/IvicaudaxW2/Bloomemento/releases/tag/1.0.1). Use `SHA256SUMS.txt` there to verify the download.
2. Extract it and copy the entire `xinshangshenghua` folder into your vault’s `.obsidian/plugins/`.
3. Reload Obsidian and enable Bloomemento in Community plugins. [Open your collection](#open-your-collection)

## Settings

Click the gear in the lower left and search for `Bloomemento`. Local collections work with the defaults. Enable network access for browsing and cover searches.

![Bloomemento language, background and network settings](docs/settings-en.png)

**Covers stay on your device by default.** To upload through PicGo, open **Cover settings** on the shelf, enable uploads and enter the image hostname and local port (default `36677`). [PicGo setup](docs/SETTINGS.en.md#picgo) · [Backup and restore](docs/SETTINGS.en.md#backup-and-restore)

## Data and connections

The plugin can read archives you select and files you link outside the vault. Linked files stay in place, so back them up separately. Share images are saved under Pictures. If you enable PicGo, Bloomemento writes the image to a temporary folder for upload and tries to remove it afterward. If cleanup fails, the plugin shows the folder name.

Browsing and link previews contact the selected platform. Some pages require sign-in. Cover searches use TVmaze, Bangumi, optional TMDB or a manual ShortMew search. The X API and TMDB require your credentials. Third-party fees may apply.

The author has not experienced account restrictions or suspension while using the X web import. Check [X’s automation rules](https://help.x.com/en/rules-and-policies/x-automation) before using it.

[Languages](docs/LANGUAGES.md) · [Build](docs/DEVELOPMENT.md) · [Credits](SOURCES.md) · [PolyForm Noncommercial](LICENSE)

## Build from source

Use Node.js 22 or 24 at the repository root. Run `npm ci`, then `npm test` to build and test. To build only, run `npm run build`. The plugin files `main.js`, `manifest.json` and `styles.css` are written to the root.
