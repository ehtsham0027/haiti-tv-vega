# New-listing Vega package validation ? December 25, 2026

**A genuine Release VPKG for the new Amazon listing was built, strictly validated,
downloaded and checksum-verified. No Amazon submission was performed.**

| Item | Verified result |
| --- | --- |
| Package ID | `com.haitinewstv.firetv` |
| Main component / AppRegistry | `com.haitinewstv.firetv.main` |
| Version / build | **24.0.0 / 25** |
| Physical-device architecture | armv7 Release |
| Vega SDK / Node.js | 2.0.15159 / 22.14.0 |
| Host | Standard GitHub-hosted Ubuntu 22.04 x64 |
| Source commit | `586cfa5af80178f6e9a9a83fce15ab0e993f5911` |
| File | `Haiti-TV-Vega-v24.0.0-build25-armv7.vpkg` |
| Size | 766,870 bytes |
| SHA-256 | `438880c8201f4bca4373362509a89fd988d90eba988664001822f6834d482a0a` |

[Successful workflow run](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51753921424).
[Package artifact](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51753921424/artifacts/17836580372)
(one-day retention; the local download is preserved).

## Checks that passed

- All **13 tests** passed locally and on GitHub: 6 core and 7 browser tests.
- Source manifest/toolchain checks, actionlint and Bash parsing passed locally.
- Generated AppRegistry, launch/component/message identities were checked locally.
- Official SDK installation and active version verification passed on Ubuntu.
- SDK config doctor, native project doctor and native TypeScript checks passed.
- Production Release compilation succeeded using the official Vega build command.
- Official VPT validation passed with strict ABI checks and zero manifest errors.
- Actual VPT metadata matched package ID `com.haitinewstv.firetv`, version 24.0.0,
  and build number 25. The resolved native manifest contains no old package ID.
- VPT unpacking/content validation matched all eight bundled web assets and the
  launcher icon against their sources; compiled Hermes bytecode is present.
- Package and diagnostic artifacts uploaded successfully. Their downloaded ZIPs
  passed integrity checks. The local VPKG SHA-256 matched `SHA256SUMS.txt` and
  `VALIDATED.json`; its file size matched the validation record.

The native build command was:

```sh
npx --no-install react-native build-vega --build-type Release --build-version 24.0.0 --build-number 25
```

## Exact local output

```text
D:\Project\Laravel\streamcontrolfinal\releases\vega-com.haitinewstv.firetv-v24.0.0-build25\Haiti-TV-Vega-v24.0.0-build25-armv7.vpkg
```

The same directory includes the checksum, SDK versions, package metadata,
`VALIDATED.json`, GitHub run record, full successful job log, diagnostics ZIP,
resolved manifest and VPT validation log.

## Scope and preservation

The manifest package/main/interaction/module/message identities, native project
creation ID and package validation constant use `com.haitinewstv.firetv`.
Generated `app.json` and AppRegistry inherit `com.haitinewstv.firetv.main`.
The local build default is 25, matching the existing workflow's input. App version
remains 24.0.0. This is a new listing identity; the prior branding package also
used build 25 under its different package ID.

Runtime source, all four supplied branding images, API integration, access checks,
preview behavior, dependencies and existing tests are unchanged from the branding
build. The original Fire OS app, original Vega source and Laravel backend were not
modified. Existing Fire OS APK and original Vega source ZIP hashes were rechecked
and match the earlier records.

Previous builds and validation are preserved under their original package ID in
[the historical record](docs/VALIDATION-LEGACY-ID-build25.md). Old identifiers in
historical source notes are intentional and are not used by the build.

## Remaining acceptance

Physical Vega hardware playback has **not** been tested. The tests simulate media
and API responses. Remote navigation, codecs/CORS, playback/access behavior and
lifecycle recovery still need physical-device acceptance. Amazon publication and
submission were not performed.
