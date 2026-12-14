# 13 · Optional hosted accounts

**Outcome.** Optional accounts enable sync without changing the local-only path.

1. **Approve a test environment.** Confirm provider assumptions from the deployment plan, auth method, backup and limits. For any new paid action, present the account, exact action and estimated cost for approval. Use disposable test accounts and separate development and production config.
2. **Build server ownership rules.** Apply versioned migrations, derive the owner from verified auth, enforce row-level ownership for direct list/read/mutate operations, and scope unique operation IDs by owner. Give the app public client configuration only. Test spoofed owner, guessed ID, replay, expired token and cross-account access in all directions.
3. **Connect sign-in and sync.** Use platform secure storage for session tokens. Support recovery and sign-out. Wire the plan 12 transport, and keep offline features working if auth, quota or availability blocks sync. Test expiry, account switch, reconnect and local-only first launch.
4. **Add export, deletion and operations.** Provide account export and an explicit account-deletion confirmation with documented scope. Exercise a restore into an isolated environment. Track failure counts, database usage, outbox age and cost without collecting workout payloads or secrets.

**Done when** direct API tests with two users pass, recovery is rehearsed, and local records remain accessible during an outage.
