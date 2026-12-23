#!/usr/bin/env bash
# Render build: install, precompile (which builds the JS and CSS bundles), migrate, and
# (re)seed the demo.
# Every step is safe to repeat; the seed upserts demo events by title.
set -o errexit -o nounset -o pipefail

bundle install
npm ci
# jsbundling/cssbundling build both bundles inside assets:precompile; this flag (named for
# yarn, honoured for npm) skips their second `npm install` after the `npm ci` above.
SKIP_YARN_INSTALL=1 bin/rails assets:precompile
bin/rails assets:clean
bin/rails db:migrate
bin/rails db:seed
