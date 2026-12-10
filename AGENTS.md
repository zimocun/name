# Name（起名）

自用的 iPhone 起名 PWA：纯静态页面（原生 HTML/CSS/JS，无构建、无后端），Safari“添加到主屏幕”后离线使用。四个标签：起名、测名、收藏、设置。

- `js/data.js`：由 `../_dev/build.py` 生成，勿手改。内容：GB2312 6763 字的拼音、声调、康熙笔画、五行；取名白名单字（`_dev/charset.py`）的性别倾向、寓意（`_dev/meanings.py`）、部首；诗经、楚辞、两汉乐府、唐宋八大家诗词句（Werneror/Poetry，MIT）；默认“烂大街字”黑名单 `stock`。
- `js/engine.js`：`window.NE`，五格（康熙笔画，繁体字形按原部首计）、三才、音律、字形评分，按诗句取字生成候选，测名分析。
- `js/app.js`：界面。设置存 localStorage：`nm.form`、`nm.block`、`nm.fav`。
- `js/lunar.js`：lunar-javascript（MIT），用于八字五行，原样拷贝。
- 改了任何文件要提高 `sw.js` 的 `CACHE`（现为 `name-v5`）。
- 不联网、不加统计。仓库是公开的（GitHub Pages：https://zimocun.github.io/name/），不要写入个人信息。只在用户要求时提交推送。
