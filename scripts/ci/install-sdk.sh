#!/usr/bin/env bash
set -euo pipefail
export NONINTERACTIVE=true
export SKIP_VVD_INSTALL=true
export SKIP_SDK_INSTALL=false
export VEGA_SDK_VERSION
VEGA_SDK_VERSION="$(node -p 'JSON.parse(require("fs").readFileSync("vega-sdk-requirements.json", "utf8")).vegaSdkVersion')"
installer_path="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/haiti-vega-get-vvm.sh"
printf 'Installing official Vega SDK %s; NONINTERACTIVE=%s; SKIP_VVD_INSTALL=%s\n' "$VEGA_SDK_VERSION" "$NONINTERACTIVE" "$SKIP_VVD_INSTALL"
if ! curl --fail-with-body --show-error --location --retry 2 --connect-timeout 15 --max-time 180 --output "$installer_path" --write-out 'Official installer HTTP %{http_code}\n' https://sdk-installer.vega.labcollab.net/get_vvm.sh; then
  echo 'Official Amazon installer download failed. See the HTTP status/error above. No alternate registry or authentication bypass will be attempted.' >&2
  exit 1
fi
sha256sum "$installer_path" > logs/installer-SHA256.txt
# Execute exactly the downloaded official installer, with the documented CI flags.
if ! bash "$installer_path"; then
  if [[ -x "$HOME/vega/bin/vega" ]]; then
    echo 'Available SDK versions from the official Amazon SDK manager:'
    "$HOME/vega/bin/vega" sdk list-remote || echo 'Official SDK version discovery also failed.'
  fi
  echo 'Official Amazon installer failed. The SDK build is stopped. If the preceding output reports 401, 403, authentication or license restrictions, obtain access through Amazon; do not substitute another distribution.' >&2
  exit 1
fi
