# Phase 2 UI architecture

Phase 2 covers calendar-aware session suggestions, sport-specific setup, and reviewed replanning. Extend the shared Android and iOS UI already on main. Keep the existing tabs, workout logger, and three appearance options.

## File ownership

| Layer | Location | Owns |
| --- | --- | --- |
| Palette tokens | `src/themes.mjs` | The role-based colors and platform appearance for Midnight Blue, Warm Stone, and Graphite + Orange. |
| Theme context | `src/styles/theme-context.jsx` | Resolves the saved theme and supplies the palette and prepared style sheets through the existing provider. |
| Shared styles | `src/styles/components.styles.js` and `src/styles/app-shell.styles.js` | Primitive styles, common interaction states, safe area, screen padding, navigation, and announcements. |
| Phase 2 styles | `src/styles/calendar.styles.js` and other feature-specific style modules as needed | Calendar rows, session details and review layouts when they need styles beyond the shared primitives. Consume palette roles from the existing theme. Keep data-dependent dimensions in named style helpers. |
| Shared UI | `src/ui.jsx` and `src/components/AppShell.jsx` | Accessible buttons, cards, labeled inputs, choices, text, chart bars, tabs, and the scrolling shell. |
| Phase 2 views | `src/CalendarSuggestions.jsx`, `src/Schedule.jsx`, and feature components in `src/components/` as reuse emerges | Render approved content and drafts by state. Pass user actions to a screen controller. |
| Domain and storage | `src/calendar.mjs`, `src/session-allocation.mjs`, `src/store.mjs` | Dates, allocation, safety validation, approval, and SQLite writes. UI components receive results through props. |

Use React Native `StyleSheet.create` in dedicated style files. Compose state variants through style arrays. Keep ordinary style values and raw colors out of JSX. Apply any additional styles from the existing theme provider instead of adding a second provider. See the [shared UI guide](UI-GUIDE.md).

## Reuse across the Phase 2 flows

Start with the existing primitives: `Card`, `Title`, `Body`, `Row`, `Button`, `Input`, `Choice`, `Hero`, `Emphasis`, and `Bars`. The names below describe proposed feature components. Extract them when a second caller shares the same semantics.

| Proposed component | Reuse | Render inputs |
| --- | --- | --- |
| `CalendarDayCard` | Weekly suggestions and the calendar review | Date, commitments, available window, visible reason, optional session and action. |
| `SessionSummary` | Calendar suggestions and replan preview | Purpose, estimated duration, warm-up, strength or skill, conditioning, rests and equipment. |
| `ScheduleChangeReview` | One-week changes and missed-session or moved-event replanning | Scope, current and proposed changes, unresolved issues, approval state, and cancel/save actions. |
| Sport profile fields | Cricket, soccer, American football and marathon setup | Reuse labeled fields and choices. Keep sport-specific labels and validation close to each feature. |

Leave business logic and persistence outside presentational components. For example, a day card shows a reason supplied by the allocator and passes a callback to start the existing workout logger. It does not infer priorities or write a record.

## State and interaction

- **Calendar suggestions:** Display the selected week and time zone, approved windows, and a reason when a session is missing or reduced. Keep conditional rendering in the feature view and dates in the calendar logic.
- **Sport setup:** Ask only for fields used by the selected sport. When “football” is ambiguous, request a choice before showing position-specific options. Leave draft fields editable until confirmation.
- **Review and approval:** Keep current, draft, saving, conflict, error, and approved states distinct. Visibly identify recurring versus one-week changes. Use text labels for added, moved, and removed sessions so color is supplemental. Disable repeat approval while saving and direct stale drafts back to review.
- **Workout continuity:** Use the existing log and timer routes. Preview and cancellation do not change SQLite. Approved changes affect their selected scope and preserve completed workouts. The lock-screen timer remains a separate native integration.

## Phase 2 PR review checklist

- [ ] **Placement and reuse.** Palette values live in `themes.mjs`, styles live in their stylesheet, and the change reuses appropriate primitives before adding a component. Any new reusable component has a clear shared responsibility.
- [ ] **Theme and readability.** Check all three themes for text, selected actions, disabled states, and chart labels used by the change. Controls and meaning remain clear in grayscale.
- [ ] **Mobile interaction.** Check a narrow layout, larger system text, keyboard and safe-area behavior, and usable touch targets. Confirm accessible labels, selected and disabled states, and relevant status announcements.
- [ ] **Calendar and review states.** Cover an empty week, an occupied window, a session with a visible reason, and any applicable preview, cancel, saving, stale, and error states.
- [ ] **Data boundaries.** Confirm rendering and preview do not write records. Test the correct scope for approved changes and preservation of recurring schedules, adjacent weeks, and completed workouts where affected.
- [ ] **Verification.** Run `npm test`. Add focused tests for any changed allocator or approval behavior. For UI changes, attach a representative preview or recording and note Android/iOS coverage and any checks still pending.

References: [React Native StyleSheet](https://reactnative.dev/docs/stylesheet) · [React context](https://react.dev/learn/passing-data-deeply-with-context) · [Phase 2 implementation plan](plans/03-sport-planning.md)
