# Release evidence

Generate an empty report outside the repository and check it after testing.

```sh
node scripts/release-check.mjs --template > ../forge-evidence.json
node scripts/release-check.mjs ../forge-evidence.json
```

Use the same candidate commit ID in each build field. Record the OS, device, signed package version and actual observations for each platform. Use disposable accounts and synthetic workouts. Keep tokens, signing keys, private logs and workouts out of the report. Set each status to pass only after reviewing the result and referencing a dated test record in evidence. A missing field, failure or unrun check blocks the report. The checker validates completeness only.

## Device checks

Run standalone signed builds on physical devices. Start clean and skip baseline setup. Log offline, restart and compare entries. Upgrade the previous build in place with an active workout. Restore a backup into an isolated installation and compare IDs, sets, timestamps and both effort scopes. Exercise permission denial and approval, supported dictation and Android countdowns under lock. The iOS lock-screen surface remains unimplemented and outside this matrix.

## Recovery and rollback

Use an isolated deployment. Interrupt requests before and after commit. Verify replay, quota handling, conflicts, offline sign-out, account switching and deletion with two users. Confirm alerts with a controlled threshold. Before migration, snapshot the database and record schema version and counts. Restore to an isolated target and compare keys and payloads. Run the previous client against the migrated schema. If incompatible, stop rollout and prepare a forward fix. Never overwrite newer writes with an old snapshot.

## Approval

Verify environment separation, public client settings and signing identities. Record coaching review for release templates. Review evidence manually. Obtain separate approval for costs and distribution with target accounts, scope and estimated usage. Start with closed testing. No command above publishes a build.
