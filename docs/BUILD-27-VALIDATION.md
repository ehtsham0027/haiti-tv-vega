# Haiti TV Channel - Vega 24.0.0 build 27

Built December 30, 2026. A genuine armv7 Release VPKG was generated, strictly
validated, downloaded and checksum-verified. No Amazon upload or submission
was performed.

| Item | Result |
| --- | --- |
| File | Haiti-TV-Vega-v24.0.0-build27-armv7.vpkg |
| Package ID | com.haitinewstv.firetv |
| Packaged title | Haiti TV Channel |
| Version / build | 24.0.0 / 27 |
| Source commit | b8c45387416238486ff85af7d7fb8a63c62cd062 |
| SDK / Node.js | 2.0.15159 / 22.14.0 |
| Host | GitHub-hosted Ubuntu 22.04 x64 |
| Size | 767254 bytes |
| SHA-256 | 9a036d67c0ea39cb4da56acfa43c7dfc72d01057b6b54d0205ccf3ce455f3435 |

[Successful workflow](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/52733396194).

## Passed checks

- All 19 tests passed locally and on GitHub: 6 core, 7 browser, 3 WebView
  error-policy and 3 package/native-configuration identity tests.
- Production web bundling, native TypeScript checking and Release compilation.
- Strict VPT package validation, with zero manifest validation errors.
- Actual VPT ID, title, version and build number matched the requested release.
- Actual unpacked app.json AppRegistry name matched the main component; native
  display name matched Haiti TV Channel. One main component, matching launch
  offers/messages and supported RN 0.83 runtime were verified.
- Actual 512x512 PNG package icon matched the supplied artwork. Packaged web
  assets matched the tested build output; compiled Hermes bytecode was present.
- Downloaded file SHA-256 matched SHA256SUMS.txt and VALIDATED.json.

## Included changes

- Website-only access and Device information dialog with the actual persisted
  device ID, no telephone number, and no clickable links.
- Menu cannot overwrite an open dialog; focus restoration is preserved.
- Expired previews stop media and release the player; dialog has no auto-dismiss
  timer. Cancel/Back does not resume expired playback. Denied reselection cannot
  restart the same preview.
- Retry channel button and its playback instructions removed. Native startup
  Retry recovery remains available.
- Haiti TV Channel display name across manifest, native display metadata and UI.
- Footer shows v24.0.0 / Build 27 using the actual packaging workflow inputs.
- Additional identity checks on source, generated native output and unpacked
  package. No guessed ASIN or unsupported launcher category was added.

Original Fire OS application, Laravel backend, package ID, API endpoints and
supplied branding artwork are preserved.

## Limits and client test

This is a best-effort release for testing the discussed changes. Physical-device
playback, long-duration stability and the Home/Recently Used Apps icon/YouTube
details issue are NOT verified. The launcher root cause is not proven. Branding
consistency and stronger package checks are not claimed as a confirmed fix for
the system launcher's stale metadata behavior. See LAUNCHER-ONLINE-FINDINGS.md.

On the client device:

1. Install build 27 as an update and confirm Build 27 in the app footer. Record
   the existing device ID first; avoid uninstalling or clearing data, which can
   discard it and change backend access identity.
2. Confirm Haiti TV Channel name and icon in Manage Installed Applications.
3. Visit YouTube, return Home, focus the Haiti TV recent-app tile and check its
   artwork, title and description. Verify selecting it opens Haiti TV Channel.
4. On a channel without access, allow the 20-second preview to expire. Confirm
   video/audio stop, website/device ID appear with no phone number, and the
   dialog persists. Press Menu and Play; it must stay unchanged and media must
   remain stopped. Cancel/Back must not resume the expired preview.
5. Confirm Retry channel is absent and authorized/free channels still play.

The VPKG is the uploadable binary. Diagnostics ZIPs, support bundles and source
archives are not Appstore app binaries. Keep 512x512 and 1280x720 listing artwork
configured for an Amazon Live App Test; listing artwork is separate from the
packaged Settings icon. No LAT test or release was created on the user's behalf.
