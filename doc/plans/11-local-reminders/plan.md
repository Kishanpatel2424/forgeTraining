# 11 · Local workout reminders

**Outcome.** Users can opt into offline reminders and choose encouraging, playfully sarcastic, extra sarcastic or off.

1. **Persist local preferences.** Save enabled types, tone, time zone and quiet hours. Ask for permission when enabling, not at onboarding. Test permission denied, settings reopened, disabled reminders and crossing midnight.
2. **Add a local message bank.** Use workout type and planned intensity for reminders. Use actual reported effort for completion messages only when it was recorded and matches the applicable scope. Keep missed workouts and unrated completions supportive. Test every tone against representative inputs and review language about rest, injury and scaling.
3. **Integrate scheduling.** Use deterministic notification IDs tied to the workout or reminder. Replace on schedule changes and cancel on opt-out, completion or deletion. Offer an optional scoped effort reminder without duplicating open prompts. Avoid workout details in public lock-screen text by default. Test DST, manual time-zone change, duplicate IDs, denied permissions, and offline restart.

**Done when** approved reminders fire at the chosen time on supported Android and iOS builds, and users can disable them without affecting workouts.
