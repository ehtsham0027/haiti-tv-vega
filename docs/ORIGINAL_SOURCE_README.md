# Haiti TV for Vega OS 2.0

Source port prepared December 25, 2026. Package ID: `com.haiti.haitinewschannel`.
Version: `24.0.0`. Default Vega build number: `24`.

**Status: source implementation with local browser checks; no Vega SDK build or device validation has been completed. This directory and its source ZIP cannot be uploaded as an app binary. No `.vpkg` has been produced.**

The existing Fire OS project at `../FireTV_Haiti_Channel-develop` and APKs in
`../releases/firetv-v24` are preserved. Their APKs cannot be uploaded as a Vega
binary. Vega receives a separate release track under the same existing app listing.

## Implemented

- Bundled TV interface using the supported Vega WebView component, with visible
  focus, D-pad navigation, channel ordering, full-screen viewing, Back and exit.
- Persistent random device ID in WebView DOM storage. The app fails closed if
  storage is unavailable. Data clearing or uninstalling generates a new ID.
- Native HTTPS API bridge to the existing catalog and playback authorization
  endpoints. Sends `platform=fire_tv`, which the existing Laravel API accepts.
  No backend deployment or schema change is needed.
- Fresh authorization for every channel selection; no fallback to a catalog URL
  when authorization fails. Free channels and existing account entitlements use
  the same backend behavior as the Fire OS app.
- Shaka Player bundled locally for HLS/DASH and ordinary supported media URLs.
  No remotely hosted application script or player CDN is required.
- A 20-second paid-channel preview when the backend explicitly supplies a preview
  URL with a recognized access denial. Its deadline survives pause/resume and
  retry for the current channel. Expired previews cannot resume via media keys.
- Pause on backgrounding or connection loss, stale response rejection, explicit
  retry after errors, media controls and device information.
- Native project generation, compatible SDK package resolution, release build,
  VPT metadata verification and SHA-256 artifact collection scripts.

No new purchasing flow is included. The UI displays access information for
existing accounts and does not display backend phone/payment directions. Paid
device entitlements must be associated with the new Vega device ID through the
existing administration workflow; Android preferences cannot be imported.

## Local checks (Windows, macOS or Linux)

Use Node.js 22 or later:

```sh
npm ci
npm run build:web
npm test
```

Browser tests use an installed Chrome on Windows. On other hosts, install a
Playwright Chromium browser (`npx playwright install chromium`) or set
`CHROME_PATH` to an existing Chrome executable. Browser tests mock the API and
media engine. They fetch no external streams and do not validate real codecs,
stream availability or Vega native APIs.

`dist/haiti` contains generated web assets, not an installable Vega package.

## Build the actual Vega package

Amazon requires a supported native Ubuntu or macOS host and the official Vega
SDK. Windows is unsupported. This source package does not include the SDK.

1. Follow Amazon's installation instructions:
   https://developer.amazon.com/docs/vega/2.0/install-vega-sdk
2. Activate an SDK that supports Vega OS 2.0 and React Native 0.83. Make sure
   `vega --version` works and Node.js 22+ is available.
3. In this directory, run:

```sh
VEGA_BUILD_NUMBER=24 bash scripts/build-vega.sh
```

Choose a build number greater than any Vega build already submitted on your
account. The existing listing's submitted numbers cannot be determined locally.
The script generates `native-build/HaitiTV` from the SDK's `vegaWebview` template,
retains its native build machinery, and overlays this app's source/assets.
It invokes `vega project doctor` and builds a Release package using
`react-native build-vega --build-version 24.0.0 --build-number <number>`.

After a successful SDK build, the script inspects each package with
`vega exec vpt info <file> --json`, verifies package ID/version/build number, then
copies release outputs into `artifacts/`, alongside metadata and checksums.
For the physical Fire TV target currently documented by Amazon, the expected file is:

```
artifacts/Haiti-TV-Vega-v24.0.0-build24-armv7.vpkg
```

The script requires an armv7 release output before reporting device artifact
collection complete. Other generated architectures are retained for their
matching virtual/device targets. Check the actual target device architecture
against Amazon's current device specifications before distribution.

The generation/build steps are **not yet executed against a real SDK**. SDK or
template differences, dependency issues, type errors or native packaging errors
must be resolved on the supported build host before a release can be claimed.

## Device acceptance required before publication

Install the actual package on a Vega device or a matching Vega Virtual Device:

```sh
vega run-app artifacts/Haiti-TV-Vega-v24.0.0-build24-armv7.vpkg com.haiti.haitinewschannel.main -d YOUR_DEVICE_SERIAL
```

Use the component ID printed by the build if the SDK generates a different one.
Physical-device checks remain necessary for playback and remote behavior:

- Launch from Home; verify all controls using only D-pad, OK, Back and Menu.
  Check 720p/1080p layouts, full screen, focus return, and exit.
- Play representative free HLS/DASH streams and paid channels on an entitled
  review device. Confirm denied channels receive only their intended preview.
- Verify preview expiry, pause/resume, Retry, fast-forward/rewind, Home,
  sleep/wake, interruption, network loss, relaunch and process recreation.
- Verify device ID persists across app restarts and package upgrades. Never
  clear application data on an entitled device without reassociating its ID.
- Verify stream manifests, segments and keys permit WebView's cross-origin
  requests, including the local file origin. Native Android playback passing
  does not establish WebView compatibility. Streaming-host CORS changes may be
  necessary; no proxy or CORS bypass is implemented.
- The existing catalog includes plain HTTP images/streams. The Vega manifest
  enables cleartext for compatibility while blocking HTTP to the API domain;
  the API always uses HTTPS. Replace stream/image URLs with HTTPS where supported.
- RTSP and other non-HTTP URLs are rejected. This is a difference from the
  Android Media3 app. Such channels need a backend-provided HLS/DASH rendition.
  DRM-specific license integrations are not implemented by this port.

The existing backend returns preview URLs and relies on the client preview
timer. This port preserves that model; server-side stream enforcement is not
established by a UI timer.

## Amazon Developer Console handoff

After the SDK build and device acceptance pass, open the existing Haiti TV app
listing, add a Vega OS release track and upload the **device `.vpkg`**. Keep the
existing Fire OS APK on its Fire OS track. Both use
`com.haiti.haitinewschannel`. Do not upload this source ZIP, web assets or a
virtual-device package as the physical-device release.

Supply current TV screenshots from the built app, accurate device/data privacy
disclosures and a working review device-access procedure. The app stores a
generated device identifier and sends it and the selected channel ID to
`https://haititivi.net`. Existing content rights, listing/account status, review
requirements and Amazon acceptance are not verified by this source port.

References:

- WebView: https://developer.amazon.com/docs/vega/2.0/overview-of-webview
- Web app integration: https://developer.amazon.com/docs/vega/2.0/develop-your-app-with-webview
- SDK CLI: https://developer.amazon.com/docs/vega/2.0/cli-tools
- Versioning: https://developer.amazon.com/docs/vega/2.0/app-version
- Submission: https://developer.amazon.com/docs/app-submission/publish-app-upload-app-files
