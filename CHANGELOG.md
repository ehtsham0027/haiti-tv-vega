# Changes

## December 25, 2026

- New-listing package `com.haitinewstv.firetv` passed all 13 tests and native/VPT
  validation in run `51753921424` from commit `586cfa5af80178f6e9a9a83fce15ab0e993f5911`.
  Downloaded the 766,870-byte version 24.0.0/build 25 VPKG and verified
  SHA-256 `438880c8201f4bca4373362509a89fd988d90eba988664001822f6834d482a0a`.
  Preserve the previous package separately; no Amazon submission was performed.

- Change the standalone Vega package and all launch/message identities to
  `com.haitinewstv.firetv` for the new Amazon listing. Keep version 24.0.0 and
  build 25; align the local build default with the existing workflow input.
  Preserve previous validation under its original identity as historical evidence.

- Branding build 25 succeeded in run `51740226444` from source commit
  `91dedce4147853e896c389dcb65817400d04d234`. All 13 tests, native compilation,
  strict VPT validation, eight web-asset comparisons and launcher-icon comparison
  passed. Downloaded the genuine 766,859-byte VPKG and verified SHA-256
  `5b09af18c07783f76b520e925de72878a874b97eb64c9d7285773cd36f8ef9a3`.
  Refreshed the three full-HD listing screenshots with the supplied artwork.

- Apply the four supplied icon, background and splash images unchanged. Display
  the splash during app initialization, dismiss it on success/error, and verify
  all eight bundled web assets plus the launcher icon in the native package.
  Increase the workflow default build number to 25 for the branding update.
- Successfully built and strictly validated the genuine armv7 Release VPKG in
  GitHub Actions run `51661174364` from commit `9ab1ae2f688e04779883e59737eb9f26c45c3031`.
  All 13 tests passed. Uploaded package and diagnostic artifacts, downloaded the
  package locally and verified its SHA-256 against both validation records.
  Physical-device playback and Amazon submission remain outstanding.
- Published the standalone repository and started manual GitHub Actions runs.
- Corrected the SDK pin from the documentation example `2.0.10945` (rejected
  by the actual registry) to **2.0.15159**, explicitly listed by Amazon's SDK
  manager as the latest available Vega 2.0 SDK on the Ubuntu runner.
- Preserve official SDK version discovery in failed-installer diagnostics.
  There is no silent version fallback or alternate SDK provider.
- Added the launch-message module declaration required by VPT. Source checks
  and project doctor run before the build; strict VPT checks run on the actual
  generated package after the SDK inserts its OS-version module declarations.
- Discover the package manifest beneath VPT's extraction directory rather than
  assuming a flat extraction layout; preserve VPT metadata/unpack diagnostics.
- Check the actual RN 0.83 compiled payload in `bundle/index.hermes.bundle`;
  an app-owned `lib/` is not required when using the OS-provided RN runtime.
- Run `vpt unpack` with an isolated working directory. The installed CLI's
  extraction behavior ignored `--dest-path`, so validation uses its actual
  current-directory default without weakening package/asset checks.
