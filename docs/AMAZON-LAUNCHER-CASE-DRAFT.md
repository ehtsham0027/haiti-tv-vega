# Draft only - Haiti TV Vega launcher metadata/artwork failure

This case has NOT been sent to Amazon.

Package: com.haitinewstv.firetv
Version/build available for reproduction: 24.0.0 / 26 (armv7 Release)
SDK: 2.0.15159; React Native 0.83; native Vega WebView wrapper.

Customer-reported environment: physical Fire TV, Vega OS 2.0, sideloaded VPKG.
Exact hardware model and OS/launcher build are unavailable. Client device logs
cannot currently be provided. Please do not treat this as an asserted match to
a specific OS build.

Reported behavior:

1. The app icon is correct in Manage Installed Applications.
2. Home/Recently Used Apps shows a generic APP tile.
3. With that tile selected, the details area shows YouTube's title/description.

Expected behavior: the Haiti TV tile artwork and Haiti TV identity are shown,
without retaining another app's details.

Package evidence supplied:

- Validated build-26 VPKG and verified SHA-256.
- 512x512 8-bit RGB PNG, 118339 bytes, correctly declared and packaged.
- Resolved manifest with one com.amazon.category.main interactive component,
  com.haitinewstv.firetv.main; AppRegistry/launch identity matches that component.
- Strict VPT validation and package metadata reports.

Please try installing and opening this supplied VPKG on physical Vega OS 2.0
hardware, visiting YouTube then Home, and focusing the Haiti TV recent-app tile.
The focus order is suggested to reproduce stale details; the client did not
provide a complete event trace. Confirm whether Home resolves the correct
package/component and whether artwork/metadata loading failures leave previous
selection details visible.

Relevant public cases: topics 27651, 30077 and 30125, linked in the research
report. Topic 27651 had matching stale-metadata symptoms but a 4096x4096 icon;
that confirmed root cause does not match our 512x512 icon. The other reports
describe correct icons/main registration and stock-template/public-install
reproductions without a published repair in the retrieved discussions.

Please advise whether this reproduces, which Launcher/Appstore/OS versions are
affected, and whether there is a supported package-level remedy or platform fix.
The upcoming source display name is Haiti TV Channel; the attached build 26
still has the historical title Haiti TV. No ASIN or package-name substitution
was made to try to influence the launcher.
