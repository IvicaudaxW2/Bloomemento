# Bloomemento · 心上生花

**Now available in [Obsidian Community Plugins](https://community.obsidian.md/plugins/xinshangshenghua).** Search for `Bloomemento` or `心上生花` in Community plugins on desktop.

In the original, they miss the last train. A fan recut the final thirty seconds so they could catch it.

You tapped the little heart and kept scrolling. Years later, you’re digging through every bookmark just to watch those thirty seconds again.

**Bloomemento** is an Obsidian desktop plugin for people with bookmarks everywhere. Collect fanfiction, edits, art and official extras under each original title. Rate your favorites, jot down what you loved and share a few picks with friends.

**5 supported platforms**　Bilibili · NetEase LOFTER · Xiaohongshu (RedNote) · X (formerly Twitter) · Archive of Our Own (AO3)

[Latest release](https://github.com/IvicaudaxW2/Bloomemento/releases/latest) · [Install](#installation) · [Cover search](#cover-search) · [Share images](#share-images) · [Settings](#settings) · [PicGo setup](docs/SETTINGS.en.md#picgo) · [简体中文](docs/README.zh-CN.md)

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

### Search ShortMew as you type

For short dramas, choose **Film and TV**. Check **ShortMew · Short dramas** and **Search as I type**, then type a title. Covers appear when you pause. Click **ShortMew ↗** to check the source, or pick a cover and save the work.

![ShortMew example showing one match after typing a title](docs/cover-search-en.png)

### Find missing covers in bulk

When a work has no cover, **Find covers** appears on your shelf. Open it, check **ShortMew** and click **Search**. **Existing covers stay untouched.**

Click **Select unique matches**. In the example, *Northbound* has one exact match, so it gets selected. *Summer Letters* has two versions to choose from. Review your picks, then click **Save selected**.

![One unique match selected and two versions of Summer Letters awaiting a choice](docs/cover-batch-en.png)

ShortMew is off by default. Enable it separately for each work or batch. It receives the title and, if needed, the English title. Aliases and pairing tags are never sent to ShortMew.

For film and TV, you can also use TVmaze or optional TMDB. For fiction, comics, animation, games and audio dramas, use Bangumi.

Thanks to [ShortMew](https://www.shortmew.cn/) for allowing personal cover searches and batch lookups, and to [TVmaze](https://www.tvmaze.com/api#licensing), [Bangumi](https://bgm.tv/) and [TMDB](https://www.themoviedb.org/) for their catalogs. [Credits and terms](docs/COVER-SOURCES.md).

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

1. Download `Bloomemento-<version>.zip` from [Release assets](https://github.com/IvicaudaxW2/Bloomemento/releases/latest). Use `SHA256SUMS.txt` there to verify the download.
2. Extract it and copy the entire `xinshangshenghua` folder into your vault’s `.obsidian/plugins/`.
3. Reload Obsidian and enable Bloomemento in Community plugins. [Open your collection](#open-your-collection)

## Settings

Click the gear in the lower left and search for `Bloomemento`. Local collections work with the defaults. Enable network access for browsing and cover searches.

![Bloomemento language, background and network settings](docs/settings-en.png)

**Covers stay on your device by default.** To upload through PicGo, open **Cover settings** on the shelf, enable uploads and enter the image hostname and local port (default `36677`). [PicGo setup](docs/SETTINGS.en.md#picgo) · [Backup and restore](docs/SETTINGS.en.md#backup-and-restore)

## Data and connections

The plugin can read archives you select and files you link outside the vault. Linked files stay in place, so back them up separately. Share images are saved under Pictures. If you enable PicGo, Bloomemento writes the image to a temporary folder for upload and tries to remove it afterward. If cleanup fails, the plugin shows the folder name.

Browsing and link previews contact the selected platform. Some pages require sign-in. Cover searches use TVmaze, Bangumi, optional TMDB or ShortMew (opt in separately for each form or batch). The X API and TMDB require your credentials. Third-party fees may apply.

The author has not experienced account restrictions or suspension while using the X web import. Check [X’s automation rules](https://help.x.com/en/rules-and-policies/x-automation) before using it.

[Languages](docs/LANGUAGES.md) · [Build](docs/DEVELOPMENT.md) · [Credits](SOURCES.md) · [PolyForm Noncommercial](LICENSE)

## Build from source

Use Node.js 22 or 24 at the repository root. Run `npm ci`, then `npm test` to build and test. To build only, run `npm run build`. The plugin files `main.js`, `manifest.json` and `styles.css` are written to the root.
