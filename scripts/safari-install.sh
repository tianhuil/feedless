#!/usr/bin/env bash
# One-time setup: build extension, wrap it in a macOS app, launch it so
# Safari registers the extension. Requires Xcode + Safari.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/build.mjs

if [ ! -d "safari/Undistracted/Undistracted.xcodeproj" ]; then
  # No --copy-resources: project references extension/, so code edits
  # propagate on the next xcodebuild instead of being frozen into the project.
  # Converter appends app name to --project-location.
  xcrun safari-web-extension-converter extension \
    --project-location safari \
    --app-name "Undistracted" \
    --bundle-identifier "dev.tianhuil.Undistracted" \
    --swift --macos-only --no-open --no-prompt
fi

xcodebuild -project safari/Undistracted/Undistracted.xcodeproj \
  -scheme Undistracted \
  -configuration Debug \
  -derivedDataPath safari/build \
  ${DEVELOPMENT_TEAM:+DEVELOPMENT_TEAM=$DEVELOPMENT_TEAM CODE_SIGN_STYLE=Automatic} \
  ${DEVELOPMENT_TEAM:+-allowProvisioningUpdates} \
  build

APP="safari/build/Build/Products/Debug/Undistracted.app"
open "$APP"

cat <<'EOF'

Extension registered with Safari. One-time manual steps:
  1. System Settings -> Privacy & Security -> Developer Mode -> enable (if not already).
  2. Safari -> Settings -> Advanced -> "Show Develop menu in menu bar".
  3. Safari -> Develop -> Allow Unsigned Extensions -> restart Safari.
  4. Safari -> Settings -> Extensions -> Undistracted -> enable + grant access to the listed sites.
After edits, re-run: npm run safari:reload
EOF
