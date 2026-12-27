# 封面怎么保存

- 单部原作 → 新增或编辑 → 手动搜短喵。每次点击仅查询一个片名，可再点下一页。没有片名时用英文名。点击来源可回到作品页。手动查询时会向短喵发送片名。
- 首页的「补齐封面」仅在有原作未填封面时出现。也可以从命令面板找「批量补齐原作封面」。影视批量和输入时自动搜索只用 TVmaze 和可选的 TMDB。小说、漫画、动画、游戏、广播剧按名称和类别查询 Bangumi，非影视的输入时自动搜索默认关闭。广播剧与音乐共用类别，需手选。其他、未指定类型跳过。不会替换已填封面，即使文件已经失效。
- 默认本机存储。PicGo 使用本机当前图床，需先在 PicGo 配好，填写实际返回的图片域名和端口并手动确认。图片发出后才能核对返回域名和内容。失败会保留本机副本，图床可能已有文件，重试前请先核对。插件不接收图床密钥。
- 兼容腾讯云 COS。其他已支持的域名格式包括 `桶名.oss-地域.aliyuncs.com`、`空间.upaiyun.com`、`空间.qiniucdn.com`、`pub-标识.r2.dev`、`raw.githubusercontent.com`、`i.imgur.com`。只接受匹配域名的稳定 HTTPS 图片直链。自有域名、带查询参数的签名链接或会重定向、压缩、转码的图床可能无法核验。
- 上传授权在关闭收藏视图后失效。新图床读图许可记在本机，在封面保存设置里可逐项取消。换设备后可以只允许读图。兼容旧版逻辑，联网后可加载已有的腾讯云 COS 图片。

默认查询原作名和英文名。影视的别名与 CP 标签需另行勾选。新增时可关闭输入后自动搜索。来源选择只保留在本次运行中。令牌仅留在内存，清空输入可停用。图片沿用当前本机或用户已启用的图床设置。来源站能看到查询和普通联网信息。公开链接只支持列出的部分 HTTPS 站点和图片域名，去掉查询参数，不携带登录信息，不跟随跳转。

## 数据与工具来源

- [Bangumi API 维护者及社区，v0 搜索接口](https://github.com/bangumi/api/blob/master/open-api/v0.yaml) 和 [User-Agent 说明](https://github.com/bangumi/api/blob/master/docs-raw/user%20agent.md)。请求标识使用插件开发者的公开 GitHub 账号、插件名、版本和仓库网址。名称和类型发送到 api.bgm.tv，预览图来自 lain.bgm.tv，候选链接回对应条目。v0 搜索仍属实验接口。实测样本为站内条目 [9585](https://bgm.tv/subject/9585)、[42232](https://bgm.tv/subject/42232)、[400602](https://bgm.tv/subject/400602)、[284157](https://bgm.tv/subject/284157)、[292979](https://bgm.tv/subject/292979)。最后一条为原声带。未随插件分发这些图片，图片权利归各自权利人。
- [TVmaze 团队 API](https://www.tvmaze.com/api) 提供剧名、年份和图片链接。数据使用 [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/)，每个候选可点回 TVmaze。
- [短喵站方与社区](https://www.shortmew.cn/) 提供公开短剧搜索和封面预览。此来源仅在点击时使用，网页有变动时可能失效。
- [TMDB 团队 v3 搜索](https://developer.themoviedb.org/reference/search-multi) 与[图片服务](https://developer.themoviedb.org/docs/image-basics) 使用用户自备的 API 读取令牌。This product uses the TMDB API but is not endorsed or certified by TMDB. 正式发布前按 [TMDB 要求](https://developer.themoviedb.org/docs/faq) 核对使用范围与标识。
- [Open Graph protocol](https://ogp.me/) 描述详情页图片字段。[Electron 团队 webview](https://www.electronjs.org/docs/latest/api/webview-tag) 用于临时浏览短喵公开页面。[Microsoft Playwright](https://github.com/microsoft/playwright) 用于本地测试。
- 海报权利属于各自权利人。项目没有打包剧照、账号、用户收藏、访问令牌或搜索结果。
