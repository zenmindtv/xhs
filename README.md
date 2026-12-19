# 小红书排版 (xhs)

小红书排版的静态网站，发布在 https://xhs.zenmind.club 。

把一整篇文字排成小红书多图：选一张纸，贴进文章，自动分页，一次下载全部图片。从 card 的「小红书版」单独拆出来，纸张换成「写信 Letter」（letter.zenmind.club）的整套纸。

没有构建步骤，Cloudflare Pages 直接发布仓库根目录的静态文件。所有文件要放在一起。

- 视觉与排版规矩：`DESIGN.md`
- 使用说明：`guide.html`（页面顶栏「使用说明」）
- 文章只存在浏览器的 localStorage 里（键名 `xhs.v1`），照片在 IndexedDB（`xhs-photos`），都不上传。
- 导出三档：小（WebP，短边 720）/ 中（PNG，1080）/ 大（PNG，1620），逐张或 zip。

## 文件

| 文件 | 作用 |
| --- | --- |
| `index.html` | 界面、分页、封面、下载、Markdown 导入导出 |
| `paper.js` | 纸张：预设、纸色、墨色、线格，把 letter 的纸画到 canvas 上 |
| `textures.js` | 纸张材质纹理（程序生成，来自 letter） |
| `decor.js` | 纸面装饰和纸张版式（航空信纸、明信片、笔记本、节日纸，来自 letter） |
| `md.js` | Markdown 解析、换行（避头尾）、稿纸一字一格 |
| `photos.js` | 正文照片：存进 IndexedDB（库 `xhs-photos`）、拆出照片行、排版测量、Markdown 内嵌 / 收回 |
| `localfonts.js` | 本机字体：导入自己电脑上的字体文件，只存在浏览器 IndexedDB（`zm-local-fonts`），不上传（letter / xhs / poster 同一份） |
| `photo-frames.js` | 照片边框（与 card 照片拼贴、poster 同一份） |
| `guide.html` | 使用说明 |
| `fonts/` | 字体：card 小红书版的 9 个 + letter 多出来的 10 个 |
| `_headers` | Cloudflare Pages 缓存设置 |

## 字体授权

思源宋体 / 思源黑体、霞鹜文楷、霞鹜漫黑、站酷快乐 / 站酷小薇、昭源甜圆、龙藏体、马善政毛笔楷书、志莽行书、Caveat、Lora、Crimson Text、Anonymous Pro、EB Garamond、Playfair Display、悠哉字体、小赖字体均为 SIL Open Font License；Special Elite 为 Apache License 2.0。授权文本见 `fonts/`。

部署：推送到 `main` 后 Cloudflare Pages 自动发布。

## 桌面版（Pake）

`.github/workflows/desktop.yml` 用 [Pake](https://pake.run) 把 https://xhs.zenmind.club 打包成 Windows（`XHS-Setup.msi`）和 Mac（`XHS-Mac.dmg`，Apple 芯片 + Intel 通用）安装文件，发布在 GitHub 的 Releases 里。改动这个文件或图标（`icon.png` / `icon.ico` / `icon.icns`）后推送会自动打包，也可以在 Actions 页面手动点 Run workflow。桌面版打开的是线上网站，网站更新后应用里自动是新版。


## 本机字体（V1.2）
字体菜单最下面「＋ 导入 / 管理本机字体…」：选自己电脑上的 TTF / OTF / WOFF 字体。字体只存在这台电脑的这个浏览器里，不上传、不进仓库，适合买来只能自己用的商业字体。换电脑或换浏览器要重新导入；在 letter、poster 导入过的，在这里也要再导入一次（每个网站各存一份）。

## 手机简版（V1.4）
手机打开（触屏、屏幕短边小于 700）自动用手机简版，和电脑版是同一个 `index.html`，样式都在 `html.m` 下面，电脑版不受影响。`?full` 留在完整版（这次打开期间有效），`?m` 强制手机版。
- 一列从上往下：编辑文章 → 预览（横着滑）→ 选纸（纸样、材质横着滑，其余收在「更多设置」）。底部大按钮「存到相册」：先生成好图片，再用系统分享（iPhone 选「存储 N 张图像」进相册）；不支持分享时逐张下载或 zip。
- 放到手机桌面（PWA）：`m.webmanifest`、`sw.js`（离线缓存，页面和脚本网络优先，字体缓存优先）、图标 `icon-180.png`（iPhone）、`icon-192.png` / `icon-512.png` / `icon-maskable.png`。从桌面图标打开（`/?app`）总是手机版。
