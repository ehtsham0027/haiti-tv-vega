# Vega launcher investigation - December 30, 2026

## Result

The public record contains the same symptom combination reported for Haiti TV:
an empty/generic Recent Apps tile and the previous selection's metadata remaining
visible. This supports investigating launcher metadata resolution rather than
assuming Haiti TV contains a YouTube identifier. It does NOT prove the exact
underlying cause on the client's device.

No additional evidence-backed app-code repair was found during this research.
The UI changes and identity checks were subsequently compiled and validated in
[build 27](BUILD-27-VALIDATION.md) following user authorization. Home/Recents
appearance is still not device-verified or claimed fixed.

## Primary-source cases

### 1. Matching symptom, but a different confirmed asset defect

[Amazon Developer Community topic 27651](https://community.amazondeveloper.com/t/some-sideloaded-app-are-not-visible-in-the-your-apps-and-channels/27651)

The developer reported missing artwork and stale metadata from the previous
selection in Recently Used Apps. Amazon reproduced the problem and, on April 29,
2026, identified a 4096x4096 package icon where 512x512 was expected. The developer
confirmed on June 3 that correcting dimensions resolved that app's visibility.

This is an important causal distinction: the same symptoms can originate from
an app asset defect. It is not proof that every affected app has an OS bug.

Haiti TV's supplied icon already has 512x512 dimensions. Its actual PNG header,
compressed image data and size were inspected, not just its filename:

- 118339 bytes; 8-bit RGB; non-interlaced PNG.
- Standard PNG compression/filter methods; IDAT data decompresses successfully.
- Inflated image bytes: 786944, consistent with 512 RGB scanlines plus filters.
- SHA-256: ca0b15c9e0dfe53b75d5eac1341de122e2e6e3037499bdc4f5185d13e4447bb9
- Packaged build-26 icon matched that source during collection.

The dimension defect confirmed in topic 27651 therefore does not match the
inspected Haiti TV build. Resizing/replacing the same correctly sized icon is
not an evidence-backed repair for this project.

### 2. Correct icons and stock-template apps affected on physical hardware

[Amazon Developer Community topic 30077](https://community.amazondeveloper.com/t/post-vega-os-2-1-2802010053420-sideloaded-apps-missing-from-home-and-your-apps-channels-visible-in-manage-installed-applications-and-vvd-os-2-0/30077)

A December 3 report describes missing Home/Your Apps entries on physical Vega
OS 2.1 build 2802010053420 after Launcher/Appstore updates, despite correct
512x512 icons, a main component and successful VPT checks. The developer reports
reproducing with the unmodified RN 0.83 vegaWebview template under SDK 2.0.15159.
Amazon's response says the team is investigating. The retrieved discussion does
not publish a confirmed app-side repair or a fixed OS/launcher version.

This report has an OS version different from the client's reported Vega 2.0;
it supports a possible platform failure class, not an identical build diagnosis.

### 3. Public Appstore installation is not a guaranteed cure

[Amazon Developer Community topic 30125](https://community.amazondeveloper.com/t/public-appstore-app-opens-on-vega-fire-tv-stick-but-is-missing-from-home-and-your-apps-channels/30125)

A December report describes an Appstore-installed app that opens successfully
but is missing from Home/Your Apps while appearing in Manage Installed
Applications. The reported device is Vega OS 2.0 build 2502000009020. Its listing
has Fire TV artwork and the app has a package icon and main category. Amazon
requested diagnostics. The retrieved discussion provides no confirmed fix.

This means changing from sideload to LAT or the public store is a useful
distribution comparison, not a proven solution to all launcher visibility bugs.

## Requirements checked against Haiti TV

[Package documentation](https://developer.amazon.com/docs/vega/latest/manifest-package)
describes the 512x512 package icon, Appstore Fire TV artwork and pre-listing
sideload fallback. [Component documentation](https://developer.amazon.com/docs/vega/2.0/manifest-components)
requires exactly one default main interactive component for Home launching.

The reviewed build-26 evidence has:

- Package ID com.haitinewstv.firetv.
- Exactly one main component com.haitinewstv.firetv.main, singleton, RN 0.83.
- Icon @image/HaitiTV.png at assets/image/HaitiTV.png, matched to supplied PNG.
- Generated AppRegistry name matching that component, with matching launch offer
  and pkg:// message names.
- Validated package checksum 8a6dd2b0c2045ccaf908979b25dff073f2c2e644d6be5bddc0871ef03c09bd72.

The current source changes display name to Haiti TV Channel without changing
package/component identity. Future collection additionally checks the actual
packaged app.json identity/display name and VPT title. These are preventive
checks, not a claim to alter the system launcher's selected-tile metadata.

## What can and cannot be done without client logs

We can rule out the known oversized-icon defect in the inspected artifact and
verify the declared identity/registration. We cannot inspect the installed
launcher's records or establish a particular OS/cache/Appstore-association cause
remotely from screenshots. No public repair applicable to this correctly sized
package was found. There is no justified manifest field or YouTube mapping to
change based on the retrieved evidence.

Do not invent an ASIN, use the system-only launcher category, rewrite the package
ID, clear app data or uninstall to force a refresh. These would either be
unsupported or risk changing the persisted backend device ID without proving
the cause. Do not promise that a rebuild, SDK upgrade or Appstore install fixes
the issue; the stock-template and public-install reports contradict that claim.

The evidence bundle accompanying this report can be provided to Amazon for
independent reproduction even when client logs cannot be obtained. It contains
the existing validated build 26, icon, manifest and package evidence, plus a case
draft. It does not contain client logs or credentials, and was not sent anywhere.

The supported alternative distribution test is
[Live App Testing](https://developer.amazon.com/docs/vega/2.0/live-app-testing)
with its required 512x512 and 1280x720 artwork, rather than publishing solely to
test the launcher. This still needs a tester to observe the outcome. No LAT test,
upload or Amazon submission was created in this investigation.
