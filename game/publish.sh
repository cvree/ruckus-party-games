#!/bin/sh
# Push main first: the patch notes say who pushed what and when, and that is looked up here.
# Puts game/public on the website: GitHub Pages serves the gh-pages branch.
set -e
cd "$(git rev-parse --show-toplevel)"
git fetch -q origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse FETCH_HEAD)" ]; then echo "Not published: this is not what is on main. Merge main, push, then publish again." >&2; exit 1; fi
export GIT_INDEX_FILE="$(mktemp -u)"
git read-tree HEAD:game/public
git rm -q --cached lab.html
git update-index --add --cacheinfo "100644,$(git hash-object -w --stdin </dev/null),.nojekyll"
if node game/tools/pushes.mjs --print "$(git rev-parse HEAD)" >"$GIT_INDEX_FILE.json"; then git update-index --add --cacheinfo "100644,$(git hash-object -w "$GIT_INDEX_FILE.json"),data/pushes.json"; else echo "Could not ask GitHub about the pushes. The patch notes keep the last list."; fi
rm -f "$GIT_INDEX_FILE.json"
git fetch -q origin gh-pages 2>/dev/null && old="-p FETCH_HEAD" || old=
new=$(git commit-tree "$(git write-tree)" $old -m "Site from $(git rev-parse --short HEAD)")
rm -f "$GIT_INDEX_FILE"
git push origin "$new:refs/heads/gh-pages"
