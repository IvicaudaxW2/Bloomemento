# Bloomemento · 心上生花

**Bloomemento** is an Obsidian desktop plugin for collecting fanfiction, art, edits, and official extras. Open a favorite book, show, or game to find everything you saved from X, Bilibili, LOFTER, Xiaohongshu (RedNote), and Archive of Our Own (AO3).

**Import X likes in batches.** Bloomemento automatically matches posts to titles in your collection, skips duplicates, and leaves uncertain matches for you to review. Rate your favorites, jot down the scene you keep replaying, and share a few picks with a friend.

[Download 1.0.0](https://github.com/IvicaudaxW2/Bloomemento/releases/download/1.0.0/Bloomemento-1.0.0.zip) · [English guide](README.en.md) · [简体中文](#心上生花) · [安装](#安装)

<details>
<summary>Quick start in English</summary>

**Installation**

1. Download `Bloomemento-1.0.0.zip` from [Release assets](https://github.com/IvicaudaxW2/Bloomemento/releases/tag/1.0.0). Use `SHA256SUMS.txt` there to verify the download.
2. Extract it and copy the entire `xinshangshenghua` folder into your vault’s `.obsidian/plugins/`.
3. Reload Obsidian and enable Bloomemento in Community plugins.

**Open your collection**

Click the **disc icon** on the left ribbon. If it’s hidden, press **Ctrl + P** (**⌘ + P** on Mac) and search for **Open my collection**.

Choose **New work**, open the title and select **Add to collection**. A card can hold both the original post and a link to a file on your computer.

Search by title, creator, series, summary or your own notes. Type “never sent” to find *The Thirteenth Letter* from a note you left months ago. Inside a title, filter by platform, creator or category and sort by rating or date.

**Bulk import**

- **X** — Import `data/like.js` from your archive offline, or use the built-in browser to detect posts as you scroll. Automatic scrolling is optional.
- **Bilibili, LOFTER, RedNote and AO3** — Browse and select the works you want to keep.

Add aliases and character names to help Bloomemento match works to titles. It checks for duplicates, suggests categories and leaves uncertain matches for review.

**Share images**

Choose **Share images** inside a title and select up to **ten works**. For example, picking an edit and an official extra from *Northbound* gives you [an overview](docs/share-en.png), two individual cards and an editable caption.

</details>

## 心上生花

原作里，两个人错过了末班车。后来有人把最后三十秒倒着剪了一遍，让他们赶上了。

当时随手点了颗心。没想到几年后，还会为这三十秒翻遍收藏夹。

**心上生花**是给爱囤粮的人做的 Obsidian 桌面插件。把散落各处的同人文、剪辑、画作和官方番外按原作收在一起。打星、写点评，想重温时翻出来，也能挑几篇分享给朋友。

**支持 5 个平台**　哔哩哔哩 · 网易 LOFTER · 小红书 · X（原 Twitter） · Archive of Our Own（AO3）

[下载](https://github.com/IvicaudaxW2/Bloomemento/releases/download/1.0.0/Bloomemento-1.0.0.zip) · [安装](#安装) · [多图分享](#多图分享) · [插件设置](#插件设置) · [图床配置](docs/STORAGE.md#picgo-图床) · [English](README.en.md)

## 打开收藏

点 Obsidian 左侧工具栏的**光盘图标**。找不到时，按 **Ctrl + P**（Mac 用 **⌘ + P**），搜索「打开我的收藏」。

![鼠标停在光盘图标上，会显示心上生花](docs/disc.png)

第一次用，点「新增原作」，再进入原作点「添加作品」。同一张卡可以保存原帖链接，也可以关联电脑里的文件。

![《月台以北》的六件收藏](docs/cards.png)

首页能搜标题、创作者、系列、概述和点评。比如忘了《第十三封信》的篇名，搜点评里的「没有寄出去」也能找到。点开原作，还能按平台、创作者和类型筛选，按评分或收藏时间排序。

## 原作类型

**小说、游戏、漫画、动画、广播剧、影视**，分别做成精装书、卡带、漫画分格、动画原画、磁带和电影票根。可以换封面、切换竖排。同一系列的作品可拖进一个文件夹。

![六种原作的陈列样式](docs/shelf.png)

## 批量导入喜欢

- **X**　离线导入归档里的 `data/like.js`，或在内嵌浏览器里边滚动边识别，也可以选择自动滚动。
- **哔哩哔哩（B 站）、LOFTER、小红书、AO3**　在内嵌浏览器里浏览，勾选想收藏的作品。

先填好原作别名和角色名，导入时会自动查重、匹配原作和分类。拿不准的留给你选。

## 多图分享

在原作里点「多图分享」，一次最多选 **10 件**。选一支剪辑和一篇官方番外，就能生成[推荐总览](docs/share.png)、两张单篇卡和可编辑的文案。

<p align="center">
<a href="docs/share-edit.png"><img src="docs/share-edit.png" width="396" alt="B 站剪辑《假如赶上了末班车》，含作者、概述、点评与评分"></a>
<a href="docs/share-extra.png"><img src="docs/share-extra.png" width="396" alt="小红书官方番外《站台上的两个人》，含作者、概述、点评与评分"></a>
</p>

单篇卡按评分从高到低排列。原帖链接默认关闭，图片和文案由你自己发布。

## 年度回顾

按存入时间回顾这一年，看看因为哪部原作认识了哪些创作者，又收藏了他们多少篇作品。

## 安装

1. 在[发布页](https://github.com/IvicaudaxW2/Bloomemento/releases/tag/1.0.0)的 Assets 下载 `Bloomemento-1.0.0.zip`。同页提供 `SHA256SUMS.txt` 供校验。
2. 解压，把整个 `xinshangshenghua` 文件夹放进库的 `.obsidian/plugins/`。
3. 重载 Obsidian，在「第三方插件」启用心上生花。[打开收藏](#打开收藏)

## 插件设置

点左下角齿轮，搜索 `Bloomemento`。本地收藏无需配置，查封面或浏览平台时再点「允许联网」。

![在插件设置里调整语言、背景和联网](docs/settings.png)

**封面默认保存在本机。** 已有 PicGo 的用户，在收藏首页点「封面设置」，开启上传，填写图片域名和本机端口（默认 `36677`）。[图床配置图解](docs/STORAGE.md#picgo-图床) · [迁移与备份](docs/STORAGE.md#备份与恢复)

## 数据与联网

插件可读取你选择的归档和库外文件。关联的原文件留在原处，请单独备份。分享图保存在系统图片目录。

浏览和链接补全会访问对应平台，部分页面需要登录。封面来源包括 TVmaze、Bangumi、可选的 TMDB 和手动搜索的短喵。X API 和 TMDB 需要自备凭据，第三方服务可能收费。

作者本人使用 X 网页导入期间，暂未遇到账号受限或停用的情况。使用前请查看 [X 自动化规则](https://help.x.com/en/rules-and-policies/x-automation)。

[界面语言](docs/LANGUAGES.md) · [源码构建](docs/DEVELOPMENT.md) · [来源与署名](SOURCES.md) · [PolyForm 非商业许可](LICENSE)

## 从源码构建

在仓库根目录使用 Node.js 22 或 24。先运行 `npm ci`，再运行 `npm test` 构建并测试。只需构建时运行 `npm run build`。插件文件 `main.js`、`manifest.json` 和 `styles.css` 都在根目录。
