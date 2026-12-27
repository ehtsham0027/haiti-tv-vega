# Pending Vega device fixes — December 27, 2026

These changes are scheduled for version 24.0.0 build 26 following the user's
build request. They are not device-validated. Do not represent the existing
build-25 VPKG or historical VALIDATION.md as containing these fixes.

## Persistent fullscreen overlays

Confirmed source defect: the Back to channels button and playerNotice were always
shown in fullscreen. They had no inactivity timer. Source now hides both after
four seconds of active playback, moves focus to the video, and restores controls
on remote input. Back still exits fullscreen directly; the first arrow/OK while
hidden reveals and focuses Back to channels instead of activating a hidden button.
Pausing, errors and preview expiry reveal the controls. Preview enforcement stays
at 20 seconds even while its temporary fullscreen notice is hidden.

## Retry screen during playback

Preview expiry now immediately pauses and detaches the media source, queues
one-time player destruction and automatically opens the channel-access dialog.
The dialog has no dismissal timeout; only explicit Cancel/Back dismisses it.
It remains visible while idle and ignores media Play. Dismissing it does not
resume playback. Play or a denied Retry reopens access information without
reloading the expired preview. A fresh backend grant can still authorize playback.
Browser regression checks cover fullscreen expiry, three minutes of idle time,
remote Play, a late media playing event, Cancel, Back and denied Retry.

Confirmed source behavior: WebView onError unconditionally set failed=true and
unmounted the entire WebView. The photographed Retry text is this native fallback;
it does not on its own prove a process crash or identify the underlying error.

New error policy distinguishes failures of the local document from media/image
requests. A known subresource failure no longer replaces the entire app. A known
main-document failure still shows Retry; retry aborts old API requests and prevents
responses from the prior WebView generation reaching the new one. Ambiguous
errors without URL/frame details remain fatal during startup, and diagnostic-only
after the page reports ready. Error logs include only error code and classification,
not stream URLs, device IDs or tokens. HTTP errors use the same policy.

Media buffering is reduced to a 10-second forward target and 10-second buffer
behind. These are Shaka targets, not hard process-memory limits. Preview expiry
now releases the player once. Previously the 200ms expiry poll repeatedly paused
the video and rewrote status while the paused player could retain/fetch buffers.
Stream failure also queues player release. These changes reduce avoidable work;
they do not prove an out-of-memory or codec cause for the reported device failure.

The user reports failure on every channel after sideloading. No Vega device is
connected in this workspace. Device model, OS build and logs from the failure
timestamp remain required to distinguish WebView resource/renderer failure,
stream incompatibility, process crash, resource exhaustion or OS issues.

## Missing sideload launcher identity

The previously built resolved manifest already contains:

```toml
[package]
id = "com.haitinewstv.firetv"
title = "Haiti TV"
icon = "@image/HaitiTV.png"
```

The package collector already checks the actual icon equals the supplied image.
Local inspection confirms this image is a 512x512 PNG below 1 MiB and the manifest
contains the main category. A hard-coded title is supported by Amazon's documented
schema. There is therefore no confirmed missing-title/icon declaration to repair.
Do not add unsupported banner/title fields or claim the launcher issue is fixed.

Validation now additionally enforces the PNG dimensions, signature and size in
source, generated native output and final unpacked package. This catches future
asset mistakes; the existing image already satisfies these checks. The device's
installed package identity/resources, launcher registration/cache and exact OS
version need inspection. The Appstore listing's tile artwork is separate from
the packaged settings icon; a sideloaded placeholder does not identify which part
of registration failed.

## Checks and boundaries

- Node syntax and source manifest/icon validation pass.
- Six existing core tests and three new WebView error-policy tests pass.
- Browser regressions cover overlay hiding/reveal/Back, bounded-buffer settings,
  preview enforcement, one-time player destruction, and plain-text access dialog.
- Build 26 requires production bundling, all 16 tests, native TypeScript/SDK
  compilation and strict VPT validation. Refer to its build report for results.
- Physical-device testing remains pending. No Amazon upload or submission.
- The previously requested access text remains pending locally in both standalone
  apps. These playback/error changes apply only to the Vega standalone source.

References:

- https://developer.amazon.com/docs/vega-api/2.0/webview-component-reference
- https://developer.amazon.com/docs/vega/2.0/manifest-package
- https://developer.amazon.com/docs/vega/2.0/triage-guidelines
