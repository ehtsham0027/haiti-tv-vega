# December 30, 2026 source changes

Scope: standalone Vega application only. Fire OS projects, Laravel backend,
package ID `com.haitinewstv.firetv`, API endpoints and supplied artwork are
preserved. App version remains 24.0.0. The next packaging default is 27 because
26 was already generated and delivered. Following user authorization, build 27
was generated and validated; see [its report](BUILD-27-VALIDATION.md).

## Implemented

- Access and Device information use one website-only dialog:

  ```text
  Haiti TV Channel

  To watch all channels, visit:
  https://haititvonline.com

  Your device ID: <actual persisted device ID>

  [Cancel]
  ```

- No phone number, hyperlink, browser launch or dialing action. Text is assigned
  through textContent. Existing device ID storage and API use are unchanged.
- Menu and the Device information handler cannot replace an open dialog.
  Repeated dialog updates preserve the original focus target for Cancel/Back.
- Existing 20-second expiry pauses media, detaches its source, releases the
  player once and opens access information without a dismissal timeout.
  Media Play and late playing events cannot resume expired playback. Explicit
  Cancel/Back closes the dialog without resuming. Reselecting the same expired
  channel rechecks backend access but cannot restart a denied preview.
- Removed Retry channel markup, click handler, enable logic and playback error
  instructions. Users can select a channel again to request fresh authorization.
  The native Retry action for failure to open the application is retained; it
  is a separate recovery path, not the removed Retry channel button.
- Display name is Haiti TV Channel in the package manifest, generated native
  app.json, document title, header, accessibility text, media-session artist,
  access dialog, exit prompt and native error message. Embedded image artwork
  is preserved; package/component identifiers are unchanged.
- Footer shows the actual version and build from the packaging workflow inputs.
- Source/native checks reject mismatched titles, multiple main components,
  wrong launch targets, wrong AppRegistry names and wrong native display names.
  The collector now also checks the actual unpacked bundle/assets/app.json and
  VPT title, and writes logs/launcher-identity.json on a future successful build.

## Root causes and launcher boundary

Subsequent online investigation found a primary-source report of the same stale
previous-selection metadata symptom, with a confirmed oversized-icon cause in
that other app, plus separate correct-icon/stock-template and public-install
reports. Our PNG does not have that size defect. See
[online findings](LAUNCHER-ONLINE-FINDINGS.md) for comparisons and limitations.

Confirmed UI defects: access text and Device information text were independent;
the latter retained old instructions. The Menu key handler could replace any
open dialog. The display name was literally Haiti TV in the source configuration.
These defects are corrected in source.

For the Home/Recently Used Apps issue, the user confirms the correct icon appears
in Manage Installed Applications but a generic APP tile appears on Home and
YouTube details appear above that selected tile. This is not evidence that a PNG
is missing from the VPKG. Build 26's locally stored checksum still matches its
validation report, and its package ID, supplied icon, one main interactive
component, launch offers/messages and generated AppRegistry identity are
consistent. No YouTube identity mapping was found in the reviewed source.

Amazon documents a single com.amazon.category.main component for Home launching.
The existing manifest already satisfies that requirement. The manifest icon is
used in Settings; the latest documentation additionally describes the Appstore
tile artwork and the pre-listing sideload fallback to the manifest icon.
Sideloading alone therefore does not establish that a generic tile is expected.

The exact Home/Recents/YouTube cause remains UNRESOLVED. Static package validation
cannot observe the affected launcher's installed package/component records,
Appstore identity association or selected-tile state. Cache, catalog association
and OS defects remain hypotheses. The source checks added here are preventive
validation, not a proven launcher repair. Renaming the app is a requested branding
change, not evidence of a launcher root-cause fix.

One affected device's full model/OS build, installed package/component details,
result of selecting the generic tile, and logs captured at reproduction time
are needed to distinguish those hypotheses. This is representative diagnostics,
not a requirement to customize or register every client's device. Do not clear
app data or uninstall as a diagnostic shortcut: that can discard its persisted
device ID and change backend access identity.

No guessed ASIN, Android intent filter, system-only launcher category or
undocumented manifest field was added. No Amazon submission or account metadata
changes were made.

## Verification

Local source validation and all 19 tests pass: 6 core, 3 WebView error-policy,
3 package/native-configuration identity tests and 7 browser tests, including
production web-bundle startup. Browser media/API calls are simulated. Checks
cover website-only text in both entry paths, actual persisted ID, Menu blocking,
focus restoration, fullscreen expiry, three-minute dialog persistence, remote
Play, late playing events, Cancel/Back, denied reselection and continued free
channel playback. Native configuration tests use a temporary template fixture;
they are not SDK compilation or device launcher tests.

Production web assets, native TypeScript/SDK compilation and strict VPT
validation passed in build 27. Physical-device launcher/playback checks remain
pending. Historical build-26 reports are unchanged.

References:

- https://developer.amazon.com/docs/vega/2.0/manifest-components
- https://developer.amazon.com/docs/vega/latest/manifest-package
- https://developer.amazon.com/docs/vega/2.0/triage-guidelines
