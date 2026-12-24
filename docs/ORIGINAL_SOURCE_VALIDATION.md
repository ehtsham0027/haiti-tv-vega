# Validation status — December 25, 2026

This is a source handoff, not a publishable Vega binary.

## Passed locally

- `npm run build:web`: production web bundle with Shaka Player 5.4.0 built.
- `npm test`: 6 core tests and 7 Chrome browser tests passed.
- Core checks cover catalog validation, URL filtering, exact-channel
  authorization, explicit preview authorization, deadline expiry and device IDs.
- Browser checks cover D-pad focus, device information, persistent ID after
  reload, full screen, pause, denied playback, expired-preview Retry, late
  authorization responses, background cancellation and production-bundle boot.
- Browser media/API responses are simulated and external requests are blocked.
  No stream was fetched or played during validation.
- Native TSX transpilation/syntax check passed with native packages external.
  This does not check Vega SDK package types or native runtime compatibility.
- `bash -n scripts/build-vega.sh`: shell syntax passed using Git Bash.
- Running the native build script on this Windows host exits with:
  `Vega packaging requires a supported Ubuntu or macOS host.`

## Not completed

- Vega SDK project generation, dependency installation and doctor/type checks.
- Actual native release build, VPT metadata inspection or device package output.
- Installation on Vega, real stream playback/codec/CORS checks, audio focus,
  physical remote, sleep/wake and storage persistence across native upgrades.
- Amazon Developer Console upload, device targeting, review or publication.

No `.vpkg` is included. The source ZIP and `dist/` assets are not accepted as a
Vega application binary. See README.md for the supported-host build command.

## Existing Fire OS artifacts

The two original APK hashes still match `../releases/firetv-v24/SHA256SUMS.txt`:

```
8B6D9D91BF2CDFA791A77DBC7A70D9487CB36C661912CF8FD40C3185E303AEE5  Haiti-TV-FireTV-v24.0-amazon-upload-unsigned.apk
40C74E236EE5EE17EC6A7F7B25CB18D4985E1656DF04127B6825356CACC51F8E  Haiti-TV-FireTV-v24.0-sideload-test.apk
```
