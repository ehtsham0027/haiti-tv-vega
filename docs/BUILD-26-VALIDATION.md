# Haiti TV Vega 24.0.0 build 26

- Package: `Haiti-TV-Vega-v24.0.0-build26-armv7.vpkg`
- Package ID: `com.haitinewstv.firetv`
- Version: `24.0.0`; build number: `26`
- Source commit: `88c72181d604f7cb02816a3685d89a3ebfb35480`
- Successful workflow: https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/52090081626
- SDK: `2.0.15159`; Node.js: `22.14.0`; Ubuntu 22.04 x64 runner
- All 16 tests passed: 6 core, 7 browser, 3 native error-policy tests.
- Native TypeScript checking, release compilation and strict VPT validation passed.
- Package metadata matched the requested ID, version and build number.
- Packaged web assets matched the build output; compiled Hermes payload present.
- Packaged 512x512 PNG icon matched the supplied source image; manifest title is `Haiti TV`.
- SHA-256 verified again after downloading:
  `8a6dd2b0c2045ccaf908979b25dff073f2c2e644d6be5bddc0871ef03c09bd72`
- Size: 767457 bytes.

Changes include persistent access information after preview expiry, playback
shutdown after 20 seconds, fullscreen control hiding, bounded buffering targets,
and WebView error classification and retry isolation. Contact details remain
plain text. Existing API integrations and supplied branding are preserved.

Physical-device playback, long-duration stability and sideloaded launcher tile
appearance are NOT verified. The existing packaged icon and title were already
present in build 25; the generic home-screen tile's cause remains unresolved.
Client device model, OS version and appearance in Manage Installed Applications
are still needed. Do not describe this build as a confirmed launcher fix.

Original Fire OS app and Laravel backend were not modified by this build.
No Amazon upload or submission was performed.

Evidence: `VALIDATED.json`, `PACKAGE-INFO.json`, `SHA256SUMS.txt`, `BUILD.log`,
`SDK-VERSION.txt`, and the `diagnostics/` folder.
