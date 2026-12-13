# 星夜圣诞 · Starry Christmas

一张能继续传递的圣诞贺卡。礼盒落地，星光聚成圣诞树，随后写下收件人、祝福和署名。

![星夜圣诞示例画面](preview.jpg)

## 本地启动

下载并解压仓库，或用 Git 克隆。需要 Python 3.8 或更高版本，无需安装 Python 包或 Node.js。

- macOS 双击 `start.command`，也可以在项目目录运行 `python3 start.py`。
- Windows 双击 `start.bat`，或在项目目录运行 `py -3 start.py`。
- Linux 在项目目录运行 `python3 start.py`。

启动程序会生成独立的 `index.html`，并用默认浏览器打开本机页面。优先使用 http://127.0.0.1:38761/ ，端口被占用时以终端显示的地址为准。关闭服务请按 Ctrl+C。建议用桌面版 Chrome 或 Edge 体验手势。

只生成离线文件可运行 `python3 start.py --build-only`。仅启动服务、不自动打开浏览器可使用 `--no-browser`。指定端口可使用 `--port 8080`。

## 玩法

- 等待开场播放，或按 Enter 跳到完成画面。按 R 重播。
- 单击画面或按空格切换散开、聚合。若音乐被浏览器拦截，点击右下角音乐键。
- 点击「开启手势」后由本人授权摄像头，张手散开，握拳聚合。可随时关闭。手势识别在浏览器本地完成，服务仅监听本机回环地址。
- 点击「把祝福送给别人」，填写收件人、正文和署名，预览或下载。发送下载的 HTML 文件即可，对方无需安装本项目。直接打开文件时，部分浏览器可能限制摄像头访问。

- 「随机祝福语」会从 100 条圣诞节和平安夜祝福中抽取，每轮不重复。可修改抽到的内容，或在手动修改前点击「恢复原文」找回自己的草稿。

## 源码和资源

- `src/card.js` 包含动画、手势识别、手写粒子与贺卡生成逻辑。
- `src/template.html` 包含样式、示例祝福、字形路径和资源占位符。
- `assets/song.m4a` 是项目提供者所选的背景音轨。更换时使用相同文件名和格式。音乐版权归原权利人所有，公开使用前请确认授权。
- `assets/vision_*` 来自 [MediaPipe Tasks Vision 0.10.14](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.14)，见 [Apache 2.0 许可](LICENSE-MediaPipe.txt)。[Hand Landmarker 模型](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) 已随项目提供。
- 修改后重新运行启动脚本。生成的 index.html 可覆盖，请另外保存个人定制的贺卡。
