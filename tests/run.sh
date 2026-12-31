#!/bin/sh
# 用 macOS 內建的 JavaScriptCore 跑測試，不需要安裝 Node。
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
[ -x "$JSC" ] || { echo "找不到 jsc"; exit 1; }
FILES="js/lexicon.js js/parser.js"
[ -f js/engine.js ] && FILES="$FILES js/rooms.js js/acts.js js/engine.js"
"$JSC" $FILES tests/parser.test.js $([ -f tests/engine.test.js ] && echo tests/engine.test.js) tests/act1.test.js tests/acts.test.js tests/review4.data.js tests/review4.test.js -e 'if (globalThis.FAILED) quit(1)'
