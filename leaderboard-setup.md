# 昵称排行榜

可直接开局，也可先设置公开昵称。同一浏览器在同一站点自动保存昵称凭证，每个昵称只显示最高成绩。更换设备、清除网站数据或从本地切到线上后，需要选新昵称。

当前项目已启用 nickname_record。另建数据库时依次执行 leaderboard.sql、nickname-claims.sql、game-accounts.sql、nickname-record.sql，再把项目网址和公开密钥填入 index.html。游戏以公开身份调用 nickname_record，浏览器凭证在数据库里以摘要形式保存。分数由浏览器提交，适用于课堂小游戏。

上传游戏时请包含 index.html、classroom.js、game-account.js 和整个 assets 目录。
