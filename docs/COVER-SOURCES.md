# 封面怎么保存

- 新增或编辑影视原作时，勾选「短喵 · 短剧 / 漫剧」将其加入本次搜索。勾选「输入名称自动搜索」后，输入停顿时查询，否则点「搜索封面」。只按片名和英文名查询，不向短喵发送别名和 CP 标签。可继续翻页，点击来源可回到作品页。
- 首页的「补齐封面」仅在有原作未填封面时出现。也可以从命令面板找「批量补齐原作封面」。影视输入时自动搜索使用 TVmaze、可选的 TMDB 和短喵。小说、漫画、动画、游戏、广播剧按名称和类别查询 Bangumi，非影视的输入时自动搜索默认关闭。广播剧与音乐共用类别，需手选。其他、未指定类型跳过。不会替换已填封面，即使文件已经失效。
- 批量查询可另勾选「短喵」，每次打开默认关闭。只查缺图影视的片名，未匹配时再试英文名，不向短喵发送别名和 CP 标签。点击候选下的「短喵 ↗」核对来源。「选中唯一同名图」会跳过重名、结果不完整或查询失败的作品。手动核对后点「保存所选」才写入。
- 默认本机存储。PicGo 使用本机当前图床，需先在 PicGo 配好，填写实际返回的图片域名和端口并手动确认。图片发出后才能核对返回域名和内容。失败会保留本机副本，图床可能已有文件，重试前请先核对。插件不接收图床密钥。
- 兼容腾讯云 COS。其他已支持的域名格式包括 `桶名.oss-地域.aliyuncs.com`、`空间.upaiyun.com`、`空间.qiniucdn.com`、`pub-标识.r2.dev`、`raw.githubusercontent.com`、`i.imgur.com`。只接受匹配域名的稳定 HTTPS 图片直链。自有域名、带查询参数的签名链接或会重定向、压缩、转码的图床可能无法核验。
- 上传授权在关闭收藏视图后失效。新图床读图许可记在本机，在封面保存设置里可逐项取消。换设备后可以只允许读图。兼容旧版逻辑，联网后可加载已有的腾讯云 COS 图片。

默认查询原作名和英文名。影视的别名与 CP 标签需另行勾选。新增时可关闭输入后自动搜索。来源选择只保留在本次运行中。令牌仅留在内存，清空输入可停用。图片沿用当前本机或用户已启用的图床设置。来源站能看到查询和普通联网信息。公开链接只支持列出的部分 HTTPS 站点和图片域名，去掉查询参数，不携带登录信息，不跟随跳转。

## 数据与工具来源

- [Bangumi API 维护者及社区，v0 搜索接口](https://github.com/bangumi/api/blob/master/open-api/v0.yaml) 和 [User-Agent 说明](https://github.com/bangumi/api/blob/master/docs-raw/user%20agent.md)。请求标识使用插件开发者的公开 GitHub 账号、插件名、版本和仓库网址。名称和类型发送到 api.bgm.tv，预览图来自 lain.bgm.tv，候选链接回对应条目。v0 搜索仍属实验接口。实测样本为站内条目 [9585](https://bgm.tv/subject/9585)、[42232](https://bgm.tv/subject/42232)、[400602](https://bgm.tv/subject/400602)、[284157](https://bgm.tv/subject/284157)、[292979](https://bgm.tv/subject/292979)。最后一条为原声带。未随插件分发这些图片，图片权利归各自权利人。
- [TVmaze 团队 API](https://www.tvmaze.com/api) 提供剧名、年份和图片链接。数据使用 [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)，每个候选可点回 TVmaze。
- [短喵站方与社区](https://www.shortmew.cn/) 提供公开短剧搜索和封面预览。经短喵开发者邮件同意，可用于用户个人收藏，包括批量补齐缺失封面。封面版权归原制作方，插件不附带这些图片。网页变动可能导致搜索失效。
- [TMDB 团队 v3 搜索](https://developer.themoviedb.org/reference/search-multi) 与[图片服务](https://developer.themoviedb.org/docs/image-basics) 使用用户自备的 API 读取令牌。This product uses the TMDB API but is not endorsed or certified by TMDB. 正式发布前按 [TMDB 要求](https://developer.themoviedb.org/docs/faq) 核对使用范围与标识。
- [Open Graph protocol](https://ogp.me/) 描述详情页图片字段。[Electron 团队 webview](https://www.electronjs.org/docs/latest/api/webview-tag) 用于临时浏览短喵公开页面。[Microsoft Playwright](https://github.com/microsoft/playwright) 用于本地测试。
- 海报权利属于各自权利人。项目没有打包剧照、账号、用户收藏、访问令牌或搜索结果。
