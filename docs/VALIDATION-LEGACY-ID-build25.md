# Historical validation: previous package identity

This record describes the old `com.haiti.haitinewschannel` package, not the new listing.

# Packaging validation — December 25, 2026

**A genuine armv7 Release VPKG was generated, validated and downloaded.**
Physical-device playback was not tested, and no Amazon submission was performed.

## Successful execution

- Repository: https://github.com/ehtsham0027/haiti-tv-vega
- [Successful workflow run 51740226444](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51740226444)
- Source commit: `91dedce4147853e896c389dcb65817400d04d234`
- [Package artifact](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51740226444/artifacts/17830577844)
  (one-day retention; the downloaded local copy remains available).
- Filename: `Haiti-TV-Vega-v24.0.0-build25-armv7.vpkg`
- File size: **766,859 bytes**.
- Package ID: `com.haiti.haitinewschannel`; version **24.0.0**, build **25**.
- SHA-256:
  `5b09af18c07783f76b520e925de72878a874b97eb64c9d7285773cd36f8ef9a3`

| Runner check | Result |
| --- | --- |
| Host | Standard GitHub-hosted Ubuntu 22.04 x64 |
| Node.js | Exact pinned version 22.14.0 |
| Official SDK installation | 2.0.15159; CLI 1.4.10; non-interactive; VVD skipped |
| SDK verification | Active version check and SDK config doctor passed |
| Project dependencies | Installed successfully; RN Kepler 4.0.0+rn0.83.0, WebView 4.0.5 |
| Source manifest/configuration | Passed |
| Existing tests | All 6 core + 7 browser tests passed; 0 skipped/failed |
| Native configuration | Project doctor and native TypeScript passed |
| Release build | Official react-native build-vega command succeeded |
| Final package validation | Official VPT passed with strict ABI checking |
| Package metadata | ID, version and build number matched |
| Unpacked package | All eight web assets and launcher icon matched; manifest verified |
| Compiled runtime | Hermes bytecode present, 34,710 bytes |
| Artifact upload | Package and diagnostics uploaded successfully |
| Download integrity | ZIP integrity passed; local SHA matched SHA256SUMS.txt and VALIDATED.json |

The native command was:

```sh
npx --no-install react-native build-vega --build-type Release --build-version 24.0.0 --build-number 25
```

Local release files are in `../releases/vega-v24-build25/` in the original Windows
workspace. They include the VPKG, checksum, SDK versions, package metadata,
`VALIDATED.json`, full successful job log and diagnostic artifact ZIP.

## Supplied artwork and screenshots

| Supplied image | App usage |
| --- | --- |
| App_Icon.png, 512x512 | Launcher icon and player placeholder |
| App_Icon_1.png, 114x114 | Header logo |
| Splash_Screen.jpeg, 1920x1080 | Full-screen in-app initialization splash |
| Background.jpeg, 1600x900 | App background beneath readable panels |

All four source images are copied unchanged. VPT extraction/content validation
confirmed the supplied images in the genuine package. The splash is dismissed
after initialization/catalog loading succeeds or fails; it is not an OS boot screen.

Three refreshed PNG screenshots are saved at 1920x1080 in the local release's
`screenshots/` folder and screenshot ZIP: home, channel browsing and splash.
They use the production web bundle with the existing local channel catalog and
a simulated native catalog bridge. No streams are fetched/played. These are
browser-rendered captures, not physical-device screenshots.

The earlier build 24 remains available locally in `../releases/vega-v24/`;
its [successful run](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51661174364)
is historical. Use build 25 for the supplied branding.

## Local preparation checks

Pinned Windows Node 22.14.0 passed its official download checksum. `npm ci`,
source checks, web bundling and all 13 existing tests passed locally as well.
actionlint 1.7.12 passed without external shellcheck/pyflakes integrations;
all four shell scripts passed Git Bash `bash -n`. The workflow uses only
workflow_dispatch with a standard Ubuntu runner and a 75-minute job timeout.

## SDK availability and corrections

The initial documentation-example pin `2.0.10945` was rejected by the official
manager: `Version not found: main@2.0.10945 (channel: main)`.
[Official remote-version discovery](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51658758785)
listed 2.0.15159 as latest; the pin was explicitly updated to that version.
The successful run installed this SDK and its native dependencies without
Amazon credentials. No authentication/access refusal was observed.

The committed manifest includes the launch-message module. The SDK supplies
OS-version modules at build time; strict VPT validates the resulting real package.
The collector uses VPT's working-directory extraction behavior and checks the
RN 0.83 Hermes payload. These changes preserve strict validation.

## Release gate

The job requires all 13 tests and fresh native output. The collector uses official
VPT validation, info and unpack commands, compares bundled assets, verifies
compiled bytecode, checks the artifact size, then writes `VALIDATED.json` last.
Upload requires both the successful build step and that marker. Failed builds
cannot upload a stale or partial package as a successful release.

No renamed source ZIP, placeholder package, production signing key or Amazon
account credential is included. GitHub's artifact ZIP is a download container;
the extracted `.vpkg` is the application package.

## Preserved originals and remaining acceptance

Changes are confined to the standalone `Haiti-TV-Vega-GitHub` repository and new
release outputs. The branding update changes the supplied images, background,
initialization splash and related asset validation. Playback/access logic remains
unchanged; the existing production browser test also checks splash dismissal.
The Laravel backend, Fire OS app and original Vega source were not edited.
Original release hashes remain:

```text
8B6D9D91BF2CDFA791A77DBC7A70D9487CB36C661912CF8FD40C3185E303AEE5  Haiti-TV-FireTV-v24.0-amazon-upload-unsigned.apk
40C74E236EE5EE17EC6A7F7B25CB18D4985E1656DF04127B6825356CACC51F8E  Haiti-TV-FireTV-v24.0-sideload-test.apk
A02E148C49A131148A2DEDA2D91DB2E15D88E4B41880AF9076C06C44417473CE  Haiti-TV-Vega-v24.0.0-SOURCE-NOT-UPLOADABLE.zip
```

Tests simulate media/API responses; they do not establish actual stream playback.
Physical Vega hardware testing must cover navigation, remote/media controls,
preview/access behavior, codecs/CORS, network interruption and lifecycle behavior.
Amazon submission/review and content/account requirements remain separate.
