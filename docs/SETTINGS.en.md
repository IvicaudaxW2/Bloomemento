# Bloomemento settings

[Back to README](../README.en.md) · [简体中文](STORAGE.md)

Click the gear in the lower left of Obsidian. Under Community plugins, choose **Bloomemento**, or search for `Bloomemento` in Settings.

![Bloomemento language, background and network settings](settings-en.png)

The defaults work for saving links, writing notes, linking files and importing an X archive.

## Language and appearance

Follow Obsidian or select a language and background. After changing the language, reopen the collection and dialogs. Reload the plugin to update command names. [Language coverage](LANGUAGES.md)

## Network and privacy

Enable network access to browse platforms, look up covers, complete links or load remote images. Expand the details to see what the plugin sends. PicGo uploads require a separate choice. This section also shows the current collection and cover paths.

Allow custom auto-fill per site. It only contacts the site and supported preview services without login cookies. Embedded pages may load third-party resources. Choose **Clear permissions** to revoke custom auto-fill permissions.

## Backup and restore

- **Move storage**　Export a backup first. Enter a folder relative to the vault, such as `Media/Library`. Check the destination, confirm the move, then reopen the collection. Old files remain in place.
- **Snapshots**　By default, the first save of the day creates a backup. Extra snapshots are taken on first load after an upgrade and before migration or restore.
- **Export collection**　Copy the `.xsb` file from `Xinshang-Exports/` to a location outside the vault. Remote covers are links by default. Choose to include cloud images to fetch them for export or check them for missing files.
- **Restore**　Choose a backup file or a local snapshot, check the totals and confirm. This replaces the current collection. Back up linked files separately and relink them after switching devices.

## Cover folder and PicGo

From the shelf, choose **Cover settings**. Leave the local folder blank to use the default or enter a vault-relative path such as `Media/Covers`. Changing this folder affects new images only.

## PicGo

This step is optional. If you are new to PicGo, follow the [official image host setup guide](https://picgo.github.io/PicGo-Doc/guide/config.html) first.

Open **Cover settings** on the shelf. To upload covers, select the target in PicGo and start its local server. Enable uploads for this session, then enter the returned image hostname without the protocol or path. Enter your local port, usually `36677`. Check the port, verify the target, confirm and save. A successful port check only confirms that the local service responded.

For a URL such as `https://i.imgur.com/example.png`, enter only `i.imgur.com`. Keep your image host credentials in PicGo.

Closing the collection ends upload permission. PicGo uses the system temporary directory. The plugin can verify the returned URL only after upload. [Supported hosts](COVER-SOURCES.md)

## Account safety

X archive import requires no login. Closing the embedded X page triggers a local cleanup attempt. Manage login data to clear older X sessions, then check active sessions on the platform. The other four platforms have separate temporary sessions of up to 20 minutes. You can clear them earlier.

## Storage and updates

The default list is `.obsidian/plugins/xinshangshenghua/data.json`, with adjacent `covers/`. A custom folder uses `collection.json`. Local snapshots are kept in `.xinshangshenghua-backups/` in the vault. Backups are unencrypted. Check your sync settings.

Export a backup before updating or uninstalling. To update manually, disable the plugin and replace only `main.js`, `manifest.json` and `styles.css` from the same version, then enable it again.
