# forgeTraining
Local first Free training app to achive goals at your own pase

Forge is a native React Native app for Android and iOS. It uses Expo SDK 54 and a persistent SQLite database. After you install a standalone build, the plan, benchmarks, workout log, charts, and nutrition calculator work without a network connection or an app account. The linked research pages require internet access.

## App preview

These illustrations show the current mobile app’s screens with sample data. The GIFs are walkthroughs assembled from the illustrations.

| Weekly plan | Fitness baseline |
| --- | --- |
| <img src="doc/media/training-week.png" width="280" alt="Training week with scheduled days, goblet squats, and a conditioning block"> | <img src="doc/media/fitness-baseline.png" width="280" alt="One-mile run benchmark entry with outdoor variation and a time of 8 minutes 35 seconds"> |

| Workout log | Progress |
| --- | --- |
| <img src="doc/media/workout-log.png" width="280" alt="Workout logger with goblet squat weight, reps, and reps in reserve"> | <img src="doc/media/training-progress.png" width="280" alt="Goblet squat progress showing more reps at the same weight"> |

### Walkthrough GIFs

| Set preferences and record a baseline | Log a set and view progress |
| --- | --- |
| <img src="doc/media/setup-and-baseline.gif" width="280" alt="Walkthrough showing training preferences, a one-mile baseline, and the weekly plan"> | <img src="doc/media/log-and-progress.gif" width="280" alt="Walkthrough showing set entry, a saved workout, and progress at a fixed weight"> |

### Current workout flow

```mermaid
flowchart TD
    Setup["Set training preferences"] --> Plan["Review weekly plan"]
    Setup --> Baseline["Record fitness baseline"]
    Baseline --> Plan
    Plan --> Log["Start workout"]
    Log --> Save["Save sets to SQLite"]
    Save --> Finish["Finish workout"]
    Finish --> Progress["Review progress"]
    Progress --> Plan
```

### Planned schedule approval flow

```mermaid
flowchart TD
    Enter["Type schedule"] --> Preview["Preview interpreted week"]
    Preview --> Check{"Anything unclear?"}
    Check -->|Yes| Edit["Clarify or edit"]
    Edit --> Preview
    Check -->|No| Scope{"Save scope"}
    Scope --> Recurring["Recurring schedule"]
    Scope --> Once["This week only"]
    Recurring --> Approve["Approve and save"]
    Once --> Approve
```

[Typed schedule implementation plan](doc/plans/02-typed-schedule.md)

## App brief and future programs

- [App brief](doc/APP-BRIEF.md)
- [Schedule-aware training research and implementation plan](doc/RESEARCH-AND-IMPLEMENTATION-PLAN.md)

See the [small implementation plans](doc/plans/README.md) for proposed changes and acceptance tests.

## Run from source

Install Node.js 22.13+ or Node.js 24, then run these commands from the repository root.

```sh
npm install
npx expo install --check
npm test
```

If Expo reports a native dependency mismatch, run `npx expo install --fix` before building. Node must support `node:sqlite` for the tests. Package downloads need internet access.

### Android development

1. Install Android Studio, the Android SDK and platform tools, and JDK 17. Configure `ANDROID_HOME` and add the platform tools to your path.
2. Start an Android emulator, or enable USB debugging on your phone and connect it by USB. Confirm the device with `adb devices`.
3. Run `npm run android` from the project folder. This launches a development build that uses Metro.

### Download and run Forge on Android

There is currently no Android APK in GitHub Releases. Build one from the repository on a computer, then download it on your phone. The standalone app runs without Metro, and Forge does not require an account.

1. On a computer with Git and Node.js 22.13+ installed, get the source and install dependencies:

   ```sh
   git clone https://github.com/Kishanpatel2424/forgeTraining.git
   cd forgeTraining
   npm install
   ```

2. Sign in to Expo and build the APK using the included `preview` profile in `eas.json`. On first setup, EAS may ask you to create or link an Expo project and generate an Android signing key.

   ```sh
   npx eas-cli@latest login
   npx eas-cli@latest build:configure
   npx eas-cli@latest build --platform android --profile preview
   ```

3. When the build finishes, open the EAS build link on your Android phone. Tap **Install** or download the **.apk**, then open it from **Downloads**. If Android prompts you to allow installation from the browser or file manager, allow it for the APK you built. You can turn that permission off afterward.
4. Tap **Install**, then open **Forge Training** from the app launcher. To check offline use, turn on airplane mode, open Forge, log a benchmark or workout set, and relaunch the app to confirm the entry is still there.

For an update, build with the same Android application ID and signing key and install over the existing app. Export a JSON backup before changing signing keys or uninstalling so you can restore your workouts.

If you already have a signed APK and Android platform tools, connect your phone with USB debugging enabled and run `adb install -r path/to/forge-training.apk`. To build locally, run `npx expo prebuild --platform android`, configure release signing, and run `./gradlew :app:assembleRelease` from `android/` (use `gradlew.bat` on Windows).

See [Expo’s Android APK build guide](https://docs.expo.dev/build-reference/apk/) for EAS build and download details.

### iOS development

1. Use a Mac with Xcode and its command-line tools. For a simulator, install an iOS simulator runtime in Xcode and start a simulator.
2. Run `npm run ios` for the simulator. For a physical iPhone, connect it, enable Developer Mode if prompted, select a signing team in Xcode, and run `npx expo run:ios --device`.
3. If your signing team cannot register the default bundle identifier, set a unique `expo.ios.bundleIdentifier` in `app.json` before the first build. Keep it stable for later updates.

### Install a standalone iOS build

Use a registered iPhone and Apple Developer Program signing for EAS internal distribution. Run `npx eas-cli@latest device:create` to register the iPhone, then build with `npx eas-cli@latest build --platform ios --profile preview`. Open the returned installation link on the registered iPhone. Alternatively, archive in Xcode and distribute via TestFlight. For an offline simulator build, use the `ios-simulator` EAS profile.

An iOS simulator build installs in a simulator. Use a signed device build for an iPhone. Apple or Expo accounts used for signing or distribution are independent of app use.

## Check the installed build

Use a standalone build for this checklist so the app does not depend on Metro.

1. Save preferences. Enter a run result such as **8:35** for **Outdoor run** and a second result for **Treadmill run**. Reopen the app and check **Baseline → All attempts**. The comparison for Outdoor run should contain only the outdoor attempt.
2. Start a workout, save a set, and force-close the app before finishing. Reopen **Log**, resume the session, and verify the set survived. Finish the workout and reopen again. The app should show one workout with one set.
3. Edit a sample day and log a body-weight measurement. Restart the phone and check the saved day and measurement. Install a new build over the old app using the same application identifier and signing identity, without uninstalling. Verify the records again.
4. Export JSON from **More → Settings** and save it outside the app. Log another entry. Restore the backup and confirm the additional entry is absent while the original records return. Export a CSV and inspect the workout rows in a spreadsheet.
5. Enable airplane mode and relaunch Forge. Add a benchmark and a set, change a plan, and open the charts. Relaunch once more and verify the new records are still present.

## Database behavior

Forge opens the same `forge-training.db` file on each launch. Schema upgrades use `PRAGMA user_version` and exclusive transactions. The sample week is generated from preferences and only saved edits become rows. Each saved set commits immediately, even when the workout is still in progress. Backup restore validates the entire input before opening a replacement transaction. The included tests use a real on-disk SQLite database and exercise reopening, an upgrade, an interrupted restore, and a JSON round trip.

Core data lives in the app sandbox. Uninstalling the app, clearing its storage, or losing the phone can erase local data. Save JSON backups to a location you can recover. CSV is a readable workout export. Backups produced by the earlier browser version use a different format.

## What was verified

The SQLite and training-logic checks run with `npm test`. The native device checklist above covers platform integration, including the file picker and share sheet. Android and iOS binaries are built and signed separately from the source package.

## Build references

- [Expo local app development](https://docs.expo.dev/guides/local-app-development/)
- [Android APK builds](https://docs.expo.dev/build-reference/apk/)
- [iOS internal distribution](https://docs.expo.dev/build/internal-distribution/)
