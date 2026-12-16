# Poly Haven 本地素材接入

本项目通过 Poly Haven 官方 API 搜索和下载素材，无需账号或 API 密钥。这是项目内的素材工具，并非 Blender 插件或 Codex MCP 服务。

运行目录为游戏根目录。

```sh
python3 tools/polyhaven.py search wood
python3 tools/polyhaven.py texture oak_veneer_01
```

下载的 1K JPEG 位于 assets/polyhaven，并按官方 MD5 校验。sources.json 保存来源和授权信息。textures.js 内嵌图片，支持直接双击 index.html，在无网络时使用已经下载的材质。新下载的材质不会自动替换场景，需要在 classroom.js 中选择。

当前课桌使用 oak_veneer_01。可移除 classroom.js 中的 oak 纹理加载块以恢复程序生成的木纹。

官方素材页 https://polyhaven.com/a/oak_veneer_01
官方 API https://api.polyhaven.com
授权 https://polyhaven.com/license
