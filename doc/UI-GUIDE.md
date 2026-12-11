# Forge mobile UI guide

For calendar suggestions and sport-planning changes, see the [Phase 2 UI architecture and review checklist](PHASE-2-UI-ARCHITECTURE.md).

The shared React Native UI uses separate StyleSheet modules for Android and iOS.

| Need | Use |
| --- | --- |
| Add or adjust a palette | Put color and platform appearance values in `src/themes.mjs`. Use named roles such as surface, accent, and text. |
| Style a reusable control | Add named styles to `src/styles/components.styles.js`. The theme provider prepares each palette’s styles once. |
| Style navigation, screen padding, or notices | Use `src/styles/app-shell.styles.js` and the shared shell. |
| Build a screen | Compose `Hero`, `Card`, `Title`, `Body`, `Row`, `Button`, `Input`, `Choice`, `Emphasis`, and `Bars` from `src/ui.jsx`. |
| Add a repeated interaction | Reuse an existing primitive first. Extract a component when it shares behavior or accessibility semantics across screens. Keep workout, schedule, and data rules with their features. |

Use style arrays for state variations such as pressed, active, and disabled. Calculate data-dependent dimensions, such as chart widths, in the style module. Preserve accessible labels, selected and disabled states, and the existing 48-point button targets. Check new text colors on every theme and verify screen content and controls on Android and iOS.

[React Native StyleSheet](https://reactnative.dev/docs/stylesheet) · [React context and theming](https://react.dev/learn/passing-data-deeply-with-context)
