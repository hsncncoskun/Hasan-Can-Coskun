#!/usr/bin/env bash
# bpy'yi ayrı bir ortama kurar, son satırda Python yolunu yazar.
set -euo pipefail
SURUM=5.3.1
D="${BLENDER_PY_DIR:-$HOME/.cache/blender-py-$SURUM}"
if ! "$D/bin/python" -c "import importlib.metadata as m; assert m.version('bpy')=='$SURUM'" 2>/dev/null; then
  command -v python3.13 >/dev/null || { echo "Python 3.13 bulunamadı" >&2; exit 1; }
  python3.13 -m venv "$D"
  "$D/bin/pip" install -q --disable-pip-version-check "bpy==$SURUM" >&2
fi
echo "$D/bin/python"
