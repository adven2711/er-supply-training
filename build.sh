#!/bin/bash
# 用法：bash build.sh [config.json]
# 產生 dist/ 與 er-supply-game.zip，可直接上傳到 Netlify Drop / GitHub Pages
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist/img
cp index.html app.js data.js dist/ && cp img/*.jpg img/*.png dist/img/
# 加上版本號，學員瀏覽器才不會沿用舊的 app.js／data.js
V=$(date +%s); sed -i "s#src=\"data.js\"#src=\"data.js?v=$V\"#; s#src=\"app.js\"#src=\"app.js?v=$V\"#" dist/index.html
# 自動更新：網站會比對 version.txt，有新版就自動重新載入
printf '%s' "$V" > dist/version.txt; printf '\nwindow.BUILD_V = "%s";\n' "$V" >> dist/data.js
if [ -n "$1" ]; then printf '\nwindow.PRESET_CFG = %s;\n' "$(cat "$1")" >> dist/data.js; fi
rm -f er-supply-game.zip && (cd dist && zip -qr ../er-supply-game.zip .)
echo "done: $(du -h er-supply-game.zip | cut -f1)"
