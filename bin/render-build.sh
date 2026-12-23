#!/usr/bin/env bash
# Render build: install, build the JS/CSS bundles, precompile, migrate, and (re)seed the demo.
# Every step is safe to repeat; the seed upserts demo events by title.
set -o errexit -o nounset -o pipefail

bundle install
npm ci
npm run build
npm run build:css
bin/rails assets:precompile
bin/rails assets:clean
bin/rails db:migrate
bin/rails db:seed
