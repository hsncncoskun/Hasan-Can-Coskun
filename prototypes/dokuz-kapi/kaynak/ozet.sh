#!/bin/bash
# PROTOTYPE - NOT FOR PRODUCTION
# sw.js listesindeki dosyaların parmak izini ozet.json'a yazar: bash ozet.sh <klasör>
cd "$1" && node -e '
const fs = require("fs"), { createHash } = require("crypto"), s = fs.readFileSync("sw.js", "utf8"), i = s.indexOf("const P ="), F = new Function(s.slice(i, s.indexOf("];", i) + 2) + " return F;")(), o = {};
for (const u of F) o[u] = createHash("sha256").update(fs.readFileSync(u === "./" ? "index.html" : u)).digest("hex").slice(0, 16);
fs.writeFileSync("ozet.json", JSON.stringify(o, null, 1) + "\n"); console.log(Object.keys(o).length + " dosya, ozet.json");'
