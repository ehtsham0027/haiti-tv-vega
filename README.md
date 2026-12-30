# Haiti TV Vega: free GitHub Actions packaging

> December 30: **build 27** includes website-only dialogs, Menu guard, removal of
> Retry channel, the display name **Haiti TV Channel**, and an on-screen build
> number. It passed all 19 tests, native compilation and strict package checks.
> [Build 27 validation and client checks](docs/BUILD-27-VALIDATION.md).
> Physical-device launcher appearance and playback remain unverified.

> Build 26 includes the access dialog, preview expiry, fullscreen overlays and
> WebView error-handling changes described in
> [the device investigation](docs/PENDING-DEVICE-FIXES.md). Build validation is
> recorded separately; physical-device playback testing remains required.

This is a standalone **Vega-only** repository. It does not include or modify the
Laravel backend or existing Fire OS application.

**Current status: build 27 Release VPKG was generated and validated.**
[Successful build](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/52733396194) produced the genuine package for
`com.haitinewstv.firetv`, version **24.0.0**, build **27**. All 19 tests, native
Release compilation and strict VPT/content validation passed. The downloaded
file's SHA-256 was verified. Physical-device testing remains separate; nothing
was submitted to Amazon. See [build 27 validation](docs/BUILD-27-VALIDATION.md).
The previous [build 26 report](docs/BUILD-26-VALIDATION.md) and build 25 report in
[VALIDATION.md](VALIDATION.md) are preserved.

## Supplied branding

The supplied 512px icon is used for the Vega launcher and player placeholder;
the supplied 114px icon is used in the header. The supplied background JPEG
fills the app behind the readable panels. The supplied 1920x1080 splash JPEG
is shown while the app initializes and loads its channel catalog, then dismissed
on either success or error. Artwork is copied unchanged, without cropping or
regeneration. This is an in-app loading screen, not an OS-controlled boot screen.

All four supplied images and the complete runtime/API integrations are preserved
for the package-ID change. The workflow verifies the actual packaged artwork
and compiled payload before uploading a release artifact.

## Pinned toolchain

| Item | Version / configuration |
| --- | --- |
| Runner | Standard GitHub-hosted `ubuntu-22.04`, x64 |
| Amazon Vega SDK | `2.0.15159`, pinned in `vega-sdk-requirements.json` |
| Node.js | `22.14.0`, pinned in `.nvmrc` |
| Device OS | Vega OS minimum `2.0`, target `2.0` |
| Runtime | React Native `0.83`, Vega `react-native-kepler` 4.x |
| Physical-device package | `armv7` Release VPKG |
| Package ID | `com.haitinewstv.firetv` |
| Default app version / next build | `24.0.0` / `27` |

Amazon's [CI guide](https://developer.amazon.com/docs/vega/2.0/continuous-integration)
documents non-interactive installation and optional VVD exclusion. Its example
version `2.0.10945` was rejected by the live registry. The current pin
`2.0.15159` was verified in the official SDK manager's remote version list
during [this GitHub run](https://github.com/ehtsham0027/haiti-tv-vega/actions/runs/51658758785).
The [compatibility matrix](https://developer.amazon.com/docs/vega/2.0/target-os-version)
supports SDK 2.0, RN 0.83 and Ubuntu x64. Amazon documents Node.js 22.14.0 or later
in its [installation guide](https://developer.amazon.com/docs/vega/2.0/install-vega-sdk).
This exact baseline passed installation, native type checking, Release compilation
and strict package validation in the successful run. No automatic fallback to
another SDK is used.

The SDK generates the native project from `vegaWebview`, retains its native build
files and resolves the compatible Amazon dependencies. Root `package.json` and
`package-lock.json` control the bundled web application and test tooling. The
generated native dependency versions are recorded in the diagnostics artifact.

## Free-use requirements

Use a **public repository** with the standard runner in this workflow. GitHub
[provides standard hosted runner compute free for public repositories](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job).
The job deliberately skips private repositories, which can incur charges after
their included allowance. There are no paid runners, cloud VMs, Codespaces,
marketplace subscriptions or paid external services in this pipeline.

GitHub [artifact storage is subject to the account's included allowance](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
This workflow retains artifacts for **one day**, caps its package at **100 MiB**
and diagnostics at **20 MiB**, and serializes builds. To keep the entire account
at zero cost, [configure an Actions spending budget](https://docs.github.com/en/billing/how-tos/set-up-budgets)
of **$0 with usage stopped at the limit** and stay within included storage across all your repositories.
Delete old run artifacts after downloading them if you run several builds in a
day. The workflow cannot control usage or billing settings in other repositories.
It requires no Amazon secrets, personal access tokens, signing keys or GitHub
secrets; standard checkout/artifact operations use GitHub's built-in job token.

## Push this repository from Windows

1. Sign in to GitHub and create a new repository named, for example,
   **`haiti-tv-vega`**. Select **Public** for free hosted compute. Leave automatic
   README, license and `.gitignore` initialization unchecked so it starts empty.
2. Open PowerShell in **this standalone folder**, not the Laravel project root:

```powershell
Set-Location 'D:\Project\Laravel\streamcontrolfinal\Haiti-TV-Vega-GitHub'

# Needed only if you extracted the source ZIP without its .git directory:
if (-not (Test-Path -LiteralPath '.git')) { git init -b main }

git status --short
git add .
git diff --cached --stat
git commit -m "Add standalone Haiti TV Vega packaging workflow"

# Replace YOUR_GITHUB_USERNAME with your GitHub user or organization name.
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/haiti-tv-vega.git
git push -u origin main
```

If Git asks for an author identity, configure `user.name` and `user.email` for
this repository and repeat `git commit`. GitHub provides a private noreply email
in your account email settings if preferred. Use Git Credential Manager/browser
authentication for the push. Do not put a password or token into the remote URL,
workflow, `.npmrc`, source file or commit.

The working repository is published at
https://github.com/ehtsham0027/haiti-tv-vega on `main`. A ZIP export does not contain
`.git`, so its first command initializes it. If `origin` already exists, inspect
`git remote -v` and use `git remote set-url origin <your repository URL>` as needed.

## Run the manual build

1. Open the new repository on GitHub.
2. Select **Actions**. Enable workflows for the repository if GitHub asks.
3. Select **Build Haiti TV for Vega**.
4. Select **Run workflow**, choose branch **main**, and supply:
   - **build_number**: `25` for the branding update only if it exceeds any existing
     Vega build submitted to Amazon. Increase it for subsequent submissions.
   - **app_version**: `24.0.0` for the initial version; increase it for updates.
5. Select **Run workflow** and open the resulting run to watch the steps.

The workflow must be on the default branch before GitHub offers the manual
button. There are no push, pull-request, scheduled or automatic publishing triggers.
The job has a **75-minute overall timeout**, individual step limits, and no VVD.
Playwright installs Chromium for the 7 existing browser tests; Chromium is not
the Vega Virtual Device and does not test Vega playback.

## What the workflow does

1. Checks the public-repository condition, Ubuntu x64 host, exact Node version,
   version inputs and tracked-file scope.
2. Installs native Ubuntu build tools and downloads the official installer from
   `https://sdk-installer.vega.labcollab.net/get_vvm.sh`.
3. Installs SDK `2.0.15159` with `NONINTERACTIVE=true`,
   `SKIP_VVD_INSTALL=true`, `SKIP_SDK_INSTALL=false` and the exact
   `VEGA_SDK_VERSION`. Records the downloaded installer's SHA-256.
4. Verifies active SDK output, runs `vega sdk config doctor` and confirms VPT
   is available. A different active SDK stops the job.
5. Runs `npm ci`, installs the test browser, parses/checks the committed manifest
   and executes all **6 core + 7 browser = 13 existing tests**. Skips/failures
   prevent packaging. API/media responses are simulated; no real stream is fetched.
6. Creates a fresh native project with the pinned SDK, applies the committed
   manifest/application source, and runs:

```sh
vega project update-manifest --os-min 2.0 --os-version 2.0
vega project install @amazon-devices/webview --os-version 2.0 --rn-version 0.83
vega project install --fix
npm install
vega project doctor
npx --no-install tsc --project tsconfig.ci.json --noEmit
npx --no-install react-native build-vega --build-type Release --build-version "$VEGA_APP_VERSION" --build-number "$VEGA_BUILD_NUMBER"
```

The SDK adds OS-version module declarations at build time. Direct VPT validation
of the pre-build source is premature; source checks and `project doctor` run
before compilation, and VPT validates the real generated package afterward.

7. Requires exactly one fresh `build/armv7-release/*.vpkg`. Runs
   `vega exec vpt validate <package>` with strict ABI checking, reads actual
   package metadata with `vpt info --json`, and unpacks it with VPT to confirm
   the manifest, compiled runtime, launcher icon and exact bundled HTML/JS/CSS/branding/license.
8. Writes a SHA-256 checksum and `VALIDATED.json` **only after all checks pass**.
   Only that successful build can upload the package artifact. Failed runs still
   try to upload bounded diagnostics without uploading a partial/stale package.

No fake package, renamed ZIP, generic archive masquerading as VPKG, alternate
SDK provider, authentication bypass or production signing identity is created.

## Download the compiled package

After the workflow finishes successfully:

1. Open **Actions → the completed run → Summary**.
2. Under **Artifacts**, click
   **`Haiti-TV-Vega-v24.0.0-build25-armv7`** (or your selected version/build).
   You must be signed in to download. Download within the one-day retention period.
3. Extract the downloaded artifact ZIP. Its contents are:

```text
Haiti-TV-Vega-v24.0.0-build25-armv7.vpkg
SHA256SUMS.txt
PACKAGE-INFO.json
SDK-VERSION.txt
SDK-INSTALLED.txt
VALIDATED.json
```

4. Verify the extracted file with PowerShell (adjust paths/version/build):

```powershell
$downloadFolder = Join-Path $env:USERPROFILE 'Downloads\Haiti-TV-Vega-build25'
Expand-Archive -LiteralPath (Join-Path $env:USERPROFILE 'Downloads\Haiti-TV-Vega-v24.0.0-build25-armv7.zip') -DestinationPath $downloadFolder
$packagePath = Join-Path $downloadFolder 'Haiti-TV-Vega-v24.0.0-build25-armv7.vpkg'
$expectedHash = ((Get-Content -LiteralPath (Join-Path $downloadFolder 'SHA256SUMS.txt') -Raw) -split '\s+')[0]
$actualHash = (Get-FileHash -LiteralPath $packagePath -Algorithm SHA256).Hash
if ($actualHash -ne $expectedHash) { throw 'Package checksum mismatch' }
Get-Content -LiteralPath (Join-Path $downloadFolder 'VALIDATED.json')
```

Upload the extracted **`.vpkg`**, not the GitHub artifact ZIP, to the Vega OS
new Amazon Appstore listing for **com.haitinewstv.firetv** after physical-device
acceptance. The original Fire OS application keeps its original package ID and
listing. CI does not submit or publish anything to Amazon.

The diagnostics artifact is named
`Haiti-TV-Vega-diagnostics-<run-id>-<attempt>`. It contains installer/build/test
logs, SDK version, resolved native manifest/package and available VPT reports.
The GitHub UI also offers **Download log archive** for the full workflow log.

## Failure and access restrictions

If no package artifact exists, the run has **not** established a validated VPKG.
Inspect the first failed step and diagnostics. Do not rename the source ZIP.

- **HTTP 401/403, E401/E403, login, license or registry access refusal**: stop at
  the official error. Use Amazon's documented access/support process. This
  workflow has no secret-based workaround and does not bypass restricted SDKs.
- **Pinned SDK unavailable or wrong active version**: keep the failure logs.
  Review Amazon's available SDK versions and update the pin only after checking
  OS/RN/Node compatibility. CI does not silently install the latest version.
- **No private repository run**: this is the deliberate free-use condition.
- **Storage/quota failure**: download/delete older artifacts or wait for their
  one-day expiration. Do not enable paid usage to run this pipeline.
- **Native template/runtime, TypeScript, doctor or VPT failure**: that run has
  not established a validated package. Fix the reported native issue; do not skip
  validation, disable ABI checking or force a success marker.

The official SDK and native dependencies installed successfully on the Ubuntu
GitHub runner without Amazon credentials. No SDK authentication/access refusal
was observed. Future access restrictions must be reported from their actual logs.

## Local checks and device testing

Use the pinned Node.js version if running checks locally:

```sh
npm ci
npm run check:source
npm run test:ci
```

On Windows the existing installed Chrome is used by tests. On Ubuntu, first run
`npx playwright install --with-deps chromium`. Native packaging requires Ubuntu
x64 with the verified SDK; Windows cannot perform it directly.

Test the resulting package on physical Vega Fire TV hardware before publication:
launch/home navigation, all D-pad/media/Back/Menu controls, authorized/free and
preview playback, preview expiry, device ID persistence, audio focus, network
loss, sleep/wake, process relaunch, real stream codecs and CORS. WebView RTSP
and DRM-license limitations from the source port still apply. CI does not create
or modify subscriptions, backend access, production accounts or channel rights.

See [VALIDATION.md](VALIDATION.md), [source review](docs/REVIEW.md) and the
[original application notes](docs/ORIGINAL_SOURCE_README.md). Original notes are
historical; use the build instructions in this README for this repository.
