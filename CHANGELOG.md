# Changes

## December 25, 2026

- Published the standalone repository and started manual GitHub Actions runs.
- Corrected the SDK pin from the documentation example `2.0.10945` (rejected
  by the actual registry) to **2.0.15159**, explicitly listed by Amazon's SDK
  manager as the latest available Vega 2.0 SDK on the Ubuntu runner.
- Preserve official SDK version discovery in failed-installer diagnostics.
  There is no silent version fallback or alternate SDK provider.
