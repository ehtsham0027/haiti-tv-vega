# Packaging pipeline validation — December 25, 2026

**No genuine `.vpkg` has been generated or validated during this preparation.**
GitHub runs are recorded below. No Amazon upload or physical-device playback is claimed.

## Passed locally

| Check | Result |
| --- | --- |
| Pinned Node.js | Official portable Windows Node `22.14.0`; SHA-256 matched Node's published checksum |
| Root lock/dependency installation | `npm ci` passed under Node 22.14.0 |
| Committed manifest/configuration | `npm run check:source` passed |
| Production web bundle | Built with the existing Shaka Player dependency |
| Existing core tests | 6 passed, 0 skipped/failed |
| Existing Chrome browser tests | 7 passed, 0 skipped/failed/flaky |
| CI test-count gate | `npm run test:ci` confirmed all 13 tests passed |
| Workflow validation | actionlint `1.7.12` passed; its official download checksum matched |
| Shell parsing | Git Bash `bash -n` passed for all four shell scripts |
| Workflow trigger/runner | YAML parsed; only workflow_dispatch; standard Ubuntu 22.04 x64 job |

The tests mock media/API behavior and block external stream requests. They do
not establish native SDK type compatibility, codec support or real playback.
Local actionlint was run without external shellcheck/pyflakes integrations;
shell scripts were separately parsed by Bash.

## Official download access observed

- `https://sdk-installer.vega.labcollab.net/get_vvm.sh`: HTTP **200**.
- Official installer's Linux CLI metadata endpoint:
  `https://k-artifactory-external.labcollab.net/artifactory/api/kpm/kpm-default-prod-local/metadata/KeplerVersionManager?platform=linux-x86_64`:
  HTTP **200** without credentials.

Those responses establish reachability of the bootstrap and CLI metadata only.
The SDK payload, its npm dependencies, and GitHub runner access have not been
tested. No Amazon SDK access refusal was observed at these two endpoints.
The workflow preserves actual installer/build errors and stops on access
restrictions rather than using a substitute SDK or bypass.

## Still unverified until the GitHub run

- SDK 2.0.15159 non-interactive installation without VVD.
- Active SDK doctor, generated template and dependency resolution.
- Generated native manifest VPT check, project doctor and native TypeScript.
- Release compilation and creation of the armv7 `.vpkg`.
- Strict VPT package/ABI validation, metadata, unpacked asset/runtime checks.
- SHA-256 of a real generated package and GitHub artifact upload.

## Release gate implemented

The native job refuses stale build output and requires the all-13-tests marker.
The collector calls official VPT validation and metadata/unpack commands on the
SDK-produced file. It compares the actual packaged web assets, checks compiled
runtime presence, bounds the artifact size, then writes `VALIDATED.json` last.
The package upload step runs only after the native step succeeds and reports
`validated=true`. Diagnostic files are separately available after failures.

No fake `.vpkg`, renamed source archive, placeholder package, production signing
key or Amazon account credential is included in this repository/export.

## Preserved originals

This work is confined to the new `Haiti-TV-Vega-GitHub` standalone folder and its
separate repository ZIP. Existing source application files are copied unchanged.
The existing release hashes remain:

```
8B6D9D91BF2CDFA791A77DBC7A70D9487CB36C661912CF8FD40C3185E303AEE5  Haiti-TV-FireTV-v24.0-amazon-upload-unsigned.apk
40C74E236EE5EE17EC6A7F7B25CB18D4985E1656DF04127B6825356CACC51F8E  Haiti-TV-FireTV-v24.0-sideload-test.apk
A02E148C49A131148A2DEDA2D91DB2E15D88E4B41880AF9076C06C44417473CE  Haiti-TV-Vega-v24.0.0-SOURCE-NOT-UPLOADABLE.zip
```

The Laravel backend and Fire OS source were not edited. Device playback,
subscription/account access, content rights, privacy and Amazon review remain
separate release acceptance requirements after a genuine package is built.

## Initial GitHub runs

- [Initial run](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51658565204):
  Ubuntu host setup and Node 22.14.0 passed. The official installer installed
  Vega CLI 1.4.10, then rejected the documentation example SDK pin with
  `Version not found: main@2.0.10945 (channel: main)`.
- [SDK discovery run](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51658758785):
  repeated the exact error and ran the official `vega sdk list-remote` command.
  Amazon listed `2.0.15159 [LATEST]`, `2.0.14568`, and `2.0.13986`.
  The reviewed SDK pin and validation checks were updated to **2.0.15159**.
  Neither run produced a VPKG; diagnostics were uploaded. No HTTP authentication
  refusal was observed in these installer attempts.
