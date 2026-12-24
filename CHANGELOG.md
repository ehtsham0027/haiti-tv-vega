# Changes

## December 25, 2026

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
