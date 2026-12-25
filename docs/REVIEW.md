# Source and packaging review

Reviewed December 25, 2026. The standalone repository was copied using an explicit
allowlist from `Vega_Haiti_TV`. The original Vega source, existing source ZIP,
Fire OS app and Laravel backend are not modified by this repository.

## Findings and changes

1. The original source has **no committed `manifest.toml`**. Its configurator
   constructs one from the SDK's WebView template. This repository adds a
   reviewable app manifest for `com.haiti.haitinewschannel`, Vega OS 2.0 and
   the RN 0.83 runtime. CI checks its syntax/identity/services, merges it with
   SDK template capabilities. VPT validates the SDK-generated package manifest
   after the build supplies its required OS module declarations.
2. Original root `package.json` contains only web/test tooling, not the native
   Vega runtime. CI generates the native project with the official SDK template
   and resolves its WebView dependencies through `vega project install`.
   It refuses a runtime other than `react-native-kepler` 4.x / RN 0.83.
3. The original Node range `>=22` is too broad to encode Amazon's minimum.
   This repository pins Node **22.14.0** and declares `>=22.14.0 <23`.
   `vega-sdk-requirements.json` now pins SDK **2.0.15159**, listed as latest
   by the official SDK manager in the GitHub runner. Amazon's CI example pin
   `2.0.10945` failed with `Version not found`; it was corrected using the
   official remote version list, without an SDK-provider substitution.
4. Original artifact collection checks package metadata but does not invoke
   strict VPT package/ABI validation or examine packaged assets. The new
   collector requires `vpt validate`, checks VPT ID/version/build number,
   unpacks the actual package using VPT, compares all eight web assets with the
   built source, and requires the compiled RN 0.83 Hermes bytecode payload in
   `bundle/index.hermes.bundle` (the RN runtime itself is OS-provided).
5. CI refuses existing native output to prevent an old package from being
   mistaken for a fresh build. `VALIDATED.json` is written last, and the upload
   step requires both a successful build step and that validation marker.
6. The existing 6 core and 7 browser tests remain unchanged. The CI test runner
   verifies all 13 ran successfully without skips or flaky retries. API and
   media behavior are simulated; tests do not fetch or play real streams.
7. Native configuration, SDK doctor, project doctor and native TypeScript checks
   run before compilation. Strict VPT checks run on the generated package.
   These checks, native Release compilation and final VPT validation passed on
   Ubuntu in [run 51740226444](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51740226444).
   Actual playback remains unverified pending physical-device testing.
8. No `.env`, `.npmrc`, keys, credentials, PHP files, Android source, APKs,
   database files, SDK redistributions or backend files are included. The
   application's existing public API URL and branding remain in the source.

## Scope and remaining risks

The initial port copied application files unchanged. The later branding update
applies the user's four supplied images, adds the in-app initialization splash,
and updates the web asset build/validation paths. Native playback and backend
authorization behavior are unchanged. The public API contract remains `platform=fire_tv`.

Read the original application notes for preview behavior, device IDs and
limitations. WebView playback depends on stream codec and CORS support. RTSP
is unsupported by this port, DRM license integration is absent, and HTTP-only
streams/images require the existing cleartext exception. The client preview
timer preserves the original backend model; it is not server enforcement.
Do not change backend access controls as part of running this pipeline.

The workflow packages a Release build; it does not upload to Amazon or test a
physical device. Amazon account/listing access, content rights, privacy details,
target-device selection and store review remain separate.

## Primary references

- [Official CI guide](https://developer.amazon.com/docs/vega/2.0/continuous-integration)
- [SDK/OS/RN compatibility matrix](https://developer.amazon.com/docs/vega/2.0/target-os-version)
- [SDK installation and Node prerequisite](https://developer.amazon.com/docs/vega/2.0/install-vega-sdk)
- [RN 0.83 prerequisites](https://developer.amazon.com/docs/vega/2.0/rn-migration)
- [SDK pin file and active version](https://developer.amazon.com/docs/vega/2.0/sdk-manager)
- [VPT manifest and ABI validation](https://developer.amazon.com/docs/vega/2.0/vpt)
- [Release version/build flags and VPT info](https://developer.amazon.com/docs/vega/2.0/app-version)
