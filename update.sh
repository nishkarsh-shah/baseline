#!/bin/sh
# Copies the newest app and demo from the main branch and makes the walkthrough the first page. Run it here, then commit and push.
set -e
cd "$(dirname "$0")"
rm -rf app demo docs
git archive main:src app demo | tar x
git archive main docs/images/logo.svg | tar x
rm -rf app/addons
sed -e 's#"\.\./app/#"app/#g' -e 's#"\.\./\.\./docs/#"docs/#g' -e 's#"guide\.#"demo/guide.#g' -e 's#"mock\.js"#"demo/mock.js"#g' demo/guided.html > index.html
rm demo/guided.html
mv demo/update.html update.html
