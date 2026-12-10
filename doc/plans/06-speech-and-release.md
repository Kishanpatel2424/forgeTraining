# 06 · On-device speech and release checks

1. **Add capability adapters.** Enable native on-device speech for supported Android and iOS device and locale combinations. Keep typing enabled if supported recognition or permission is unavailable. A denied recognition request must not fall back to network speech. Test capability states with mocked adapters and check actual behavior on both platforms.
2. **Send final transcripts to typed review.** Display editable text and reuse the same parser and safeguards. Cancel or ignore background or partial transcripts. Verify no audio is retained and no schedule item is written by speech alone.
3. **Run standalone device checks.** Install Android and iOS builds. Test airplane-mode typing and supported speech, denied permissions, app restart, upgrade, one-week overrides, benchmark comparisons, a recurring lift and JSON backup/restore. Record device, OS, locale, and observed result. Keep unverified device cases open.

**Done when** typed and supported spoken input both reach the same review flow on standalone builds, and an offline restart preserves the approved calendar and history.
