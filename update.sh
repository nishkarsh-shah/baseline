#!/bin/sh
# Copies the newest app and demo from the main branch. Run it here, then commit and push.
set -e
cd "$(dirname "$0")"
rm -rf app demo
git archive main:src app demo | tar x
git archive main docs/images/logo.svg docs/images/flow.svg docs/images/plans.svg | tar x
rm -rf app/addons
