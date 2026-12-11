# 07 · Workout timers on the lock screen

## Workout defaults

- Keep the selected plan's exercises, set count, rep targets and rests at workout start. Log actual reps on confirmation. Planned targets never create completed entries by themselves.
- Start the prescribed rest countdown after a newly saved set when more sets are planned for that exercise. Keep a manually started WOD countdown running when a set is logged. Start the WOD explicitly so warm-up or strength work does not consume the conditioning clock.
- Use an absolute start time and duration. Saving updates the active workout record, and the countdown catches up after a pause or relaunch. Finish clears the timer.

## Android implementation and verification

On a standalone Android build, turn on the timer in **More → Settings → Lock-screen timer**, then start a WOD or rest timer and lock the phone. Android 13 and later may ask for notification permission. Lock-screen visibility also depends on the phone’s notification settings.

Forge shows a generic countdown using the saved timer deadline. Clearing or finishing the active timer removes its notification, and the notification expires at its deadline. Tapping it opens Forge. The opt-in is stored per installation, outside JSON workout backups.

The Android implementation still requires a native build and device verification. iOS continues to use the in-app timer until an ActivityKit widget extension is added.

## Native presentation

- **Android:** Add a notification channel and a countdown notification tied to the active workout. Use the platform chronometer, a return-to-workout action, and user-controlled lock-screen visibility. Verify behavior with notifications denied or hidden. Use an in-app fallback and avoid exposing exercise or workout details on the lock screen by default. [Android notification builder](https://developer.android.com/reference/android/app/Notification.Builder)
- **iOS:** Add an ActivityKit Live Activity with a WidgetKit extension and an elapsed or remaining-time presentation based on the stored deadline. Start it from the active workout, and end it when the workout finishes or the user clears the timer. Use in-app timers when Live Activities are unavailable or disabled. [Apple Live Activities](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)
- Keep the platform adapter independent of SQLite timing so a permission denial does not block a workout or corrupt its records. Ship in standalone builds for both platforms.

## Acceptance

1. Start a planned workout, save a set, lock the phone, and confirm the prescribed rest countdown appears when lock-screen display is enabled.
2. Start a WOD countdown, leave the app, and verify the same deadline, including after an airplane-mode relaunch.
3. Clear or switch timers and finish the session. Check that any old surface is dismissed and the completed workout contains only confirmed entries.
4. Verify Android and iOS with permissions allowed, denied, and lock-screen previews hidden. Record native build and device results.
