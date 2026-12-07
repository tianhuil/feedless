#!/usr/bin/env bash
# Dev loop: rebuild extension + app, relaunch so Safari picks up changes.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/build.mjs

xcodebuild -project safari/Undistracted/Undistracted.xcodeproj \
  -scheme Undistracted \
  -configuration Debug \
  -derivedDataPath safari/build \
  build

APP="safari/build/Build/Products/Debug/Undistracted.app"
osascript -e 'quit app "Undistracted"' 2>/dev/null || true
open "$APP"

echo "Relaunched. If Safari still shows old code: Settings -> Extensions -> Undistracted -> Reload."
