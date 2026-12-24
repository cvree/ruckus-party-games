#!/bin/sh
# Puts game/public on the website: GitHub Pages serves the gh-pages branch.
set -e
cd "$(git rev-parse --show-toplevel)"
export GIT_INDEX_FILE="$(mktemp -u)"
git read-tree HEAD:game/public
git rm -q --cached lab.html
git update-index --add --cacheinfo "100644,$(git hash-object -w --stdin </dev/null),.nojekyll"
git fetch -q origin gh-pages 2>/dev/null && old="-p FETCH_HEAD" || old=
new=$(git commit-tree "$(git write-tree)" $old -m "Site from $(git rev-parse --short HEAD)")
rm -f "$GIT_INDEX_FILE"
git push origin "$new:refs/heads/gh-pages"
