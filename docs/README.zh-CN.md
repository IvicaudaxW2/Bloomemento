# 心上生花 · Bloomemento

心上生花已上架 [Obsidian 社区插件市场](https://community.obsidian.md/plugins/xinshangshenghua)，可在桌面端按原作收藏来自 **5 个平台** 的同人文、剪辑、同人图、二创 AU 和官方番外。批量导入 X 喜欢时，自动匹配原作、跳过重复内容。下次想重温那段剪辑，记得剧名就够了。

[安装](#安装) · [批量导入喜欢](#批量导入喜欢) · [English](https://github.com/IvicaudaxW2/Bloomemento/blob/main/README.md) · **[爱发电支持作者](https://afdian.com/a/IvicaudaxW10)**

![《月台以北》的六件收藏](cards.png)

哔哩哔哩 · 网易 LOFTER · 小红书 · X（原 Twitter） · Archive of Our Own（AO3）

给收藏打星、写点评，再挑几篇做成推荐图发给朋友。

[搜索封面](#搜索封面) · [多图分享](#多图分享) · [插件设置](#插件设置) · [图床配置](STORAGE.md#picgo-图床)

**遇到问题或有建议？** 欢迎发邮件到 [ivicaudax.works@gmail.com](mailto:ivicaudax.works@gmail.com?subject=%E5%BF%83%E4%B8%8A%E7%94%9F%E8%8A%B1%20Bloomemento)。

## 打开收藏

点 Obsidian 左侧工具栏的**光盘图标**。找不到时，按 **Ctrl + P**（Mac 用 **⌘ + P**），搜索「打开我的收藏」。

![鼠标停在光盘图标上，会显示心上生花](disc.png)

第一次用，点「新增原作」，再进入原作点「添加作品」。同一张卡可以保存原帖链接，也可以关联电脑里的文件。

首页能搜标题、创作者、系列、概述和点评。比如忘了《第十三封信》的篇名，搜点评里的「没有寄出去」也能找到。点开原作，还能按平台、创作者和类型筛选，按评分或收藏时间排序。

## 原作类型

**小说、游戏、漫画、动画、广播剧、影视**，分别做成精装书、卡带、漫画分格、动画原画、磁带和电影票根。可以换封面、切换竖排。同一系列的作品可拖进一个文件夹。

![六种原作的陈列样式](shelf.png)

## 搜索封面

### 短喵自动搜索

找短剧或漫剧时，把原作类型选为「影视」，勾选 **「短喵 · 短剧 / 漫剧」** 和 **「输入名称自动搜索」**。输入片名，稍停一下就能看到候选封面。点「短喵 ↗」可以核对原作，点封面选用，保存原作后生效。

![短喵自动搜索示例，输入片名后出现一张候选封面](cover-search-zh.png)

### 批量补齐封面

首页有原作缺图时，点 **「补齐封面」**，勾选「短喵」，再点「开始搜索」。**已有封面会保留。**

点「选中唯一同名图」后，示例里的《开往北方》会被选中。《夏日来信》有两个同名版本，需要自己挑。核对后点 **「保存所选」** 才会写入收藏。

![批量补齐示例，一部已选中，一部有两张同名封面待选](cover-batch-zh.png)

短喵每次打开默认关闭，单部和批量分别勾选。只向短喵发送片名，未匹配时再试英文名，不发送别名和 CP 标签。

影视也可用 TVmaze 和可选的 TMDB。小说、漫画、动画、游戏和广播剧可以用 Bangumi。

感谢[短喵](https://www.shortmew.cn/)授权个人收藏使用及批量补齐封面，感谢 [TVmaze](https://www.tvmaze.com/api#licensing)、[Bangumi](https://bgm.tv/) 和 [TMDB](https://www.themoviedb.org/) 提供作品资料。[来源与致谢](COVER-SOURCES.md)。

## 批量导入喜欢

- **X**　离线导入归档里的 `data/like.js`，或在内嵌浏览器里边滚动边识别，也可以选择自动滚动。
- **哔哩哔哩（B 站）、LOFTER、小红书、AO3**　在内嵌浏览器里浏览，勾选想收藏的作品。

先填好原作别名和角色名，导入时会自动查重、匹配原作和分类。拿不准的留给你选。

## 多图分享

在原作里点「多图分享」，一次最多选 **10 件**。选一支剪辑和一篇官方番外，就能生成[推荐总览](share.png)、两张单篇卡和可编辑的文案。

<p align="center">
<a href="share-edit.png"><img src="share-edit.png" width="396" alt="B 站剪辑《假如赶上了末班车》，含作者、概述、点评与评分"></a>
<a href="share-extra.png"><img src="share-extra.png" width="396" alt="小红书官方番外《站台上的两个人》，含作者、概述、点评与评分"></a>
</p>

单篇卡按评分从高到低排列。原帖链接默认关闭，图片和文案由你自己发布。

## 年度回顾

按存入时间回顾这一年，看看因为哪部原作认识了哪些创作者，又收藏了他们多少篇作品。

## 安装

心上生花已上架 [Obsidian 社区插件目录](https://community.obsidian.md/plugins/xinshangshenghua)。

在 Obsidian 桌面端打开「设置 → 第三方插件 → 浏览」，搜索 **心上生花** 或 **Bloomemento**。打开 **Bloomemento**，点击「安装」，再点「启用」。[打开收藏](#打开收藏)

### 手动安装

1. 在[发布页](https://github.com/IvicaudaxW2/Bloomemento/releases/latest)的 Assets 下载 `Bloomemento-版本号.zip`。同页提供 `SHA256SUMS.txt` 供校验。
2. 解压，把整个 `xinshangshenghua` 文件夹放进库的 `.obsidian/plugins/`。
3. 重载 Obsidian，在「第三方插件」启用心上生花。[打开收藏](#打开收藏)

## 插件设置

点左下角齿轮，搜索 `Bloomemento`。本地收藏无需配置，查封面或浏览平台时再点「允许联网」。

![在插件设置里调整语言、背景和联网](settings.png)

**封面默认保存在本机。** 已有 PicGo 的用户，在收藏首页点「封面设置」，开启上传，填写图片域名和本机端口（默认 `36677`）。[图床配置图解](STORAGE.md#picgo-图床) · [迁移与备份](STORAGE.md#备份与恢复)

## 数据与联网

插件可读取你选择的归档和库外文件。关联的原文件留在原处，请单独备份。分享图保存在系统图片目录。启用 PicGo 后，插件会在系统临时目录暂存待上传的图片，上传后尝试清理。若清理失败，会显示文件夹名。

浏览和链接补全会访问对应平台，部分页面需要登录。封面来源包括 TVmaze、Bangumi、可选的 TMDB 和短喵（单部和批量查询分别勾选）。X API 和 TMDB 需要自备凭据，第三方服务可能收费。

作者本人使用 X 网页导入期间，暂未遇到账号受限或停用的情况。使用前请查看 [X 自动化规则](https://help.x.com/en/rules-and-policies/x-automation)。

[界面语言](LANGUAGES.md) · [源码构建](DEVELOPMENT.md) · [来源与署名](../SOURCES.md) · [PolyForm 非商业许可](../LICENSE)

## 从源码构建

在仓库根目录使用 Node.js 22 或 24。先运行 `npm ci`，再运行 `npm test` 构建并测试。只需构建时运行 `npm run build`。插件文件 `main.js`、`manifest.json` 和 `styles.css` 都在根目录。
