#!/usr/bin/env bash
set -euo pipefail
project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$project_root"
source scripts/ci/sdk-env.sh
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'This CI packaging script requires Ubuntu x64.' >&2; exit 1; }
command -v vega >/dev/null || { echo 'The official Vega SDK is unavailable. Build stopped.' >&2; exit 1; }
export VEGA_BUILD_NUMBER="${VEGA_BUILD_NUMBER:-24}"
export VEGA_APP_VERSION="${VEGA_APP_VERSION:-24.0.0}"
node scripts/ci/preflight.mjs
node scripts/validate-config.mjs
test -f dist/haiti/app.js || { echo 'Run npm ci and npm run test:ci before the native build.' >&2; exit 1; }
test -f logs/tests-verified.json || { echo 'All 13 tests must pass before packaging.' >&2; exit 1; }
native_root="$project_root/native-build/HaitiTV"
# Require fresh output so an old VPKG can never be uploaded as a new build.
[[ ! -e "$native_root" && ! -e "$project_root/artifacts/package" ]] || { echo 'Use a fresh checkout: native build or package output already exists.' >&2; exit 1; }
mkdir -p "$project_root/native-build" "$project_root/logs"
vega project generate --template vegaWebview --name HaitiTV --packageId com.haiti.haitinewschannel --outputDir "$native_root"
node scripts/configure-native.mjs "$native_root"
cd "$native_root"
vega project update-manifest --os-min 2.0 --os-version 2.0
vega project install @amazon-devices/webview --os-version 2.0 --rn-version 0.83
vega project install --fix
npm install
vega project doctor
node "$project_root/scripts/validate-config.mjs" "$native_root"
cp manifest.toml "$project_root/logs/resolved-manifest.toml"
cp package.json "$project_root/logs/resolved-native-package.json"
npx --no-install tsc --project tsconfig.ci.json --noEmit
# SDK 2.0 generates OS-version module declarations during the build. VPT must
# inspect that generated package, not the pre-build source lacking those entries.
# Registry URLs in native lockfiles/npmrc are not uploaded as diagnostics.
npx --no-install react-native build-vega --build-type Release --build-version "$VEGA_APP_VERSION" --build-number "$VEGA_BUILD_NUMBER"
cd "$project_root"
node scripts/collect-artifacts.mjs "$native_root" "$VEGA_BUILD_NUMBER" "$VEGA_APP_VERSION"
