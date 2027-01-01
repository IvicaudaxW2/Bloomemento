# 来源与署名

本项目的许可只适用于作者有权授权的部分。外部数据、网站、图标和商标仍受各自条款约束。安装插件不代表平台授权。

- [PicGo 文档](https://picgo.github.io/PicGo-Doc/zh/guide/advance.html)，Molunerfinn 和 PicGo 社区维护的本机上传服务。参考 [Image Auto Upload](https://github.com/MarkShawn2020/obsidian-image-auto-upload-plugin) 的使用方式，没有引入其代码。
- Obsidian 团队，[API](https://github.com/obsidianmd/obsidian-api)、[语言资源](https://github.com/obsidianmd/obsidian-translations)、[Importer](https://github.com/obsidianmd/obsidian-importer)。参考本机 1.15.1 的语言代号和按界面语言加载的方式。本项目译文单独编写，繁中初稿通过 Microsoft.VisualBasic 简繁转换并调整部分用词。
- TMDB，[使用说明](https://developer.themoviedb.org/docs/faq)、[官方 SVG](https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg)。src/official-tmdb.js 以 Base64 保留原图。This product uses the TMDB API but is not endorsed or certified by TMDB.
- TVmaze 团队，[API 与署名说明](https://www.tvmaze.com/api#licensing)，返回数据遵循 CC BY-SA。短喵与其他图片来源见 [封面说明](docs/COVER-SOURCES.md)。短喵支持按次勾选的自动或手动搜索和批量补图，封面仅供用户个人收藏。
- src/platforms.js 的既有图标来源为 [哔哩哔哩 9.23.0](https://apps.apple.com/cn/app/id736536022)、[网易 LOFTER 8.3.80](https://apps.apple.com/cn/app/id494514224)、[小红书 9.59](https://apps.apple.com/cn/app/id741292507)。仅作来源标识，相关权利属于原权利人。
- X Corp.，[X API v2](https://docs.x.com/x-api/users/get-liked-posts)、[价格](https://docs.x.com/x-api/getting-started/pricing)、[自动化规则](https://help.x.com/en/rules-and-policies/x-automation)。其他平台包括 [哔哩哔哩](https://www.bilibili.com/)、[网易 LOFTER](https://www.lofter.com/)、[小红书](https://www.xiaohongshu.com/) 和 [OTW 的 AO3](https://archiveofourown.org/)。安装包不含收藏或账号。
- Microsoft，[Playwright](https://github.com/microsoft/playwright) 1.65.2，Apache-2.0，仅在本地运行合成样本测试，未分发依赖。测试截图来自本项目布局验证页，未使用真实收藏。
- 卡片交叠交互参考 [Designer_Elo 的演示](https://x.com/Designer_Elo/status/2130246880877556103/video/1)，本地自编实现见 src/deck.js。



## Desktop build

[TypeScript 5.9.3](https://github.com/microsoft/TypeScript/tree/v5.9.3) by Microsoft, Apache-2.0, is used at build time only. Source modules use [ES imports](https://typescript-eslint.io/rules/no-require-imports/). The desktop entry targets CommonJS as in the [Obsidian team sample](https://github.com/obsidianmd/obsidian-sample-plugin/blob/master/esbuild.config.mjs). No compiler is bundled with the plugin.

## 本地文件与许可

- PolyForm Project，[PolyForm Noncommercial License 1.0.0 官方文本](https://polyformproject.org/licenses/noncommercial/1.0.0.txt)。许可只适用于作者有权授权的部分。
- 参考 [Yaozhuwa 的 AttachFlow](https://github.com/Yaozhuwa/AttachFlow) 的默认应用打开方式。独立实现，未包含其代码。文件选择与打开使用 Electron 团队的 [webUtils](https://www.electronjs.org/docs/latest/api/web-utils) 与 [shell.openPath](https://www.electronjs.org/docs/latest/api/shell)，位置用 Obsidian 团队的 [App 本地设置](https://github.com/obsidianmd/obsidian-api) 保存。
- 收藏架和作品卡片截图取自本项目 1.0.0 桌面代码与模拟宿主，分享卡用本项目 src/album.js 的排版输出为 1080 × 1440 PNG，铁路和站台插画由项目自行绘制。示例使用自编数据和项目绘制的风景封面，未使用个人收藏。未打包示例书籍或影视片段。

- 0.8.13 陈列与装帧均为项目自制。设计调研参考 [Obsidian Bookshelf](https://github.com/dsebastien/obsidian-bookshelf)（dsebastien）和 [Cartridge](https://play.google.com/store/apps/details?id=com.tristonia.cartridge)（Tristonia）。未引入其代码、图标或图片。

- 造型参考 [Nintendo Support 游戏卡说明](https://en-americas-support.nintendo.com/app/answers/detail/a_id/22403/~/how-to-insert/remove-game-cards-on-nintendo-switch) 和 [MediaRange BOX112-200 光盘托盘](https://www.mediarange.de/getfactsheet.php?lg=en&pid=1832)。外观由本项目自制，未包含上述厂商的标识、产品图片或代码。

## 0.8.14 设计参考

[豆瓣官方博客](https://blog.douban.com/?p=2630) 的按年月整理与 [Spotify Wrapped 2025](https://newsroom.spotify.com/2025-12-03/wrapped-clubs-overview/) 的偏好回顾用于交互调研。[Media DB，dsynkd](https://github.com/dsynkd/obsidian-media-db) 用于对照分类型查询。英文术语参考 [AO3，OTW](https://archive.transformativeworks.org/)。未复制外部实现或素材。新增的数据来源见 [封面说明](docs/COVER-SOURCES.md)。

## 0.8.15 · 本地封面适配

装帧组件、样式与测试图形由项目自行实现。手动设置只保存在原作的可选 jacket 字段，分享、原图和本地文件不改动。自动匹配基于图片宽高和抽样色彩，不进行人物识别。优先使用可读像素，外链不允许取色时保留默认颜色。不引入额外依赖。

- 画廊交互参考 [Notion 团队的 Gallery view](https://www.notion.com/help/galleries)，书封比例对照 [dsebastien，Obsidian Bookshelf](https://github.com/dsebastien/obsidian-bookshelf/blob/main/CHANGELOG.md)。
- 选色设计参考 [Android Developers，Palette](https://developer.android.com/develop/ui/views/graphics/palette-colors)。项目按色相区间加权抽样，自行实现，未包含 Android 库。
- 实现依据为 MDN 贡献者的 [measureText](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/measureText)、[naturalWidth](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalWidth)、[getImageData](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData)、[跨域图像与 Canvas](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image)。
- 自动测试使用 [Microsoft Playwright](https://github.com/microsoft/playwright) 及合成图形。独立本地验证另用了私人收藏副本和有来源记录的试样图，均不随插件提供。

## 0.8.16 · 年度回顾

交互参考 Apple 支持团队 [Apple Music Replay](https://support.apple.com/en-au/109356)、[Spotify Newsroom 2025 Wrapped](https://newsroom.spotify.com/2025-12-03/2025-wrapped-user-experience/)、[YouTube Recap](https://support.google.com/youtube/answer/16723638) 和 [哔哩哔哩创作中心年度报告](https://www.bilibili.com/opus/1012957518392983553)。未引入上述平台源码与统计数据。仅按本地存入日期回顾；不记录浏览时长。

## 1.0.0 · 链接识别

- B 站列表 URL 格式参考 [Joey-Project / BBDown-rust 用户指南](https://github.com/Joey-Project/BBDown-rust/blob/master/docs/user-guide.zh-CN.md)。本项目独立编写解析和去重，未引入该项目代码。测试中的标识、网址参数和样例均为合成输入。

## 使用说明与设置页

- 桌面截图取自 Windows 上的 Obsidian 1.16.2 独立测试库。英文工具栏和英文设置使用 Bloomemento 1.0.1 与 Seniblue 的 [Underwater](https://github.com/Seniblue/Underwater) 1.6.60 主题。中文工具栏、中文设置、备份及封面存储选项使用 Bloomemento 1.0.0。截图未包含日常库数据。入口和快捷键参见 Obsidian 团队的 [Ribbon](https://help.obsidian.md/ribbon) 与 [Command palette](https://help.obsidian.md/plugins/command-palette)。
- 1.0.2 的中英文封面搜索和批量补齐截图使用本项目的本地测试界面，片名、封面和查询结果均为自制示例，不含短喵站内图片或用户收藏。

## 1.0.3 · 自定义平台

- 公开链接预览使用 [oEmbed](https://oembed.com/) 及其[提供方列表](https://oembed.com/providers.json)、[Open Graph](https://ogp.me/) 和 [Schema.org CreativeWork](https://schema.org/CreativeWork)。作品、署名和图片归相应权利人所有。
- 临时网页与点选参考 Electron 团队的 [webview](https://www.electronjs.org/docs/latest/api/webview-tag)、[NativeImage](https://www.electronjs.org/docs/latest/api/native-image) 和 MDN 贡献者的 [elementsFromPoint](https://developer.mozilla.org/docs/Web/API/Document/elementsFromPoint) 文档。
- src/tests/browser-read.cjs 和 src/tests/browser-pick.cjs 列出各站公开作品的链接，供离线路径测试。测试不附带原文或图片。
