# Forge Training

Forge is an offline workout planner and tracker for Android and iOS. Set up a weekly training plan, record fitness benchmarks, log lifts and conditioning, and see how your performance changes over time. Workout history stays on the device and can be backed up as JSON or exported to CSV.

## Features

- Weekly training plans, equipment-aware exercise selection and progression suggestions.
- Workout template library: strength, conditioning and mixed sessions, searchable by title or movement, with previews and direct start.
- Workout history search and active/completed filters.
- Live manual rep controls, animated split-flap counters, rest/WOD countdowns and set progress.
- Weekly training-day goal ring, session volume and conditioning summaries, theme-aware metric tiles, rounded navigation and decorative offline exercise sketches for selected movements.
- Separate planned and reported effort, performance trends, personal records and baseline tests.
- AI planner, CrossFit benchmarks, lift programs and cricket training tools.
- Local SQLite storage, JSON backup/restore and CSV export.

## Development

React Native 0.81 / Expo SDK 54, React 19. Core training features work offline.

```sh
npm ci
npm test
npm start
```

Use `npm run android` or `npm run ios` with the appropriate native toolchain. See [Setup.MD](Setup.MD) for details.

## UI redesign status

The dynamic UI is implemented incrementally. Counters, metrics, navigation, searchable history and template discovery are implemented in source; native device validation and visual parity with the concept and custom/sport-specific illustration coverage remain outstanding. Sketches are decorative, not exercise-form instruction. See [redesign plan](doc/DYNAMIC-UI-REDESIGN-PLAN.md) and [validation checklist](doc/DYNAMIC-UI-VALIDATION.md).

## UI ideas

These are historical design concepts with sample data, not screenshots of the current app.

![Three Forge Training UI concepts showing a weekly plan, a focused workout logger, and a progress dashboard](doc/media/ui-directions.png)

| Direction | What it emphasizes |
| --- | --- |
| **A · Training notebook** | A calm, light weekly view with training days and the next workout easy to scan. |
| **B · Lift focus** | A dark workout view with one set on screen, large values, and one bottom action. |
| **C · Progress dashboard** | A chart-first view that makes same-load comparisons and recent records easy to find. |

### Lift focus motion concept

The animation shows the set-entry, rest, and finish states. It uses sample data.

<img src="doc/media/lift-focus-concept.gif" width="320" alt="Lift focus concept showing set entry, the rest timer, and the finish workout action">

[Build and installation guide](Setup.MD)
