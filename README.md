# 今年入藏 · Year in Cards

把相册里舍不得删的 1–6 张照片装进一个卡包。撕开封口，转动小卡看箔光掠过照片，再把这一帧或整套合影存成 3:4 竖图。

十款卡面有各自的卡背、卡包和展台。横卡和竖卡可以混排。你可以在编辑里移动取景、保留全图、指定主卡和调整顺序，也可以随时重拆卡包。照片在设备内处理。

![十款无字卡袋，含贝壳银箔、烫金月相、热敏波纹和巡演蝴蝶结](docs/card-packs.jpg)

## 本地试玩

在仓库根目录运行以下命令，然后在浏览器打开 [http://localhost:8000](http://localhost:8000)。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory app
```

拖动小卡可以旋转，点击「翻面」查看背纹。想先看效果，可以直接点「试拆卡包」。要制作自己的卡，点「用我的照片制卡」选图。

## 构建网页和小红书小工具

安装 Python 3.8 或以上版本，在仓库根目录运行以下命令。构建仅使用 Python 标准库。

```sh
python tools/build.py
```

| 产物 | 使用方式 |
| --- | --- |
| `dist/year-in-cards.html` | 双击打开，断网也可以试玩、选图和导出。 |
| `dist/year-in-cards-2.10.1.zip` | 在小红书创作服务平台的小工具入口选择此包。包内根目录为 `index.html`，构建时会检查 10 MiB 上限。 |

提交自己的版本前，请用同一份 ZIP 在创服平台模拟器、Android 和 iOS 客户端检查选图、撕袋、保存到相册和带图发笔记。网页可直接预览导出图，客户端有相应能力时还可以打开笔记发布页。[小红书小工具规范](https://miniapp-sandbox.xiaohongshu.com/minitool/doc)

## 源码和素材

`app/` 包含可直接运行的 HTML、CSS、JavaScript 和本地素材。`studio.js` 负责转卡渲染，`pack*.js` 和 `sleeves.js` 负责袋面、旋转和撕袋，`album.js` 负责合影排版。替换默认样片时，保留 `app/originals/01.png` 至 `06.png` 的文件名，并按需要更新加载图 `app/poster.jpg`。

代码采用 [MIT 许可证](LICENSE)。示例图片和展台素材的来源与使用范围见 [素材说明](ASSETS.md)。
