# 12 · Offline sync core

**Outcome.** SQLite changes remain usable offline, with a deterministic sync protocol verified against a fake server.

1. **Add owner-scoped storage and an outbox.** Keep unlinked workouts local. Partition records and pending operations by local profile or authenticated owner. Commit a record mutation and its queued operation atomically. Keep stable IDs through migration, and reserve explicit tombstones for deletes. Test migration, crash rollback, restart, and switching users without exposing another owner's data.
2. **Define the transport contract.** Send stable operation IDs, base revisions and payload versions. A successful acknowledgement removes only that operation. Fetch changes using an owner-scoped cursor, and commit data and cursor together. Define transient retry backoff, authentication pause and quota handling. Test replays, reordered responses, dropped acknowledgements and partial failures.
3. **Review conflicts instead of losing edits.** Preserve local draft and server revision on stale updates. Make delete-versus-edit explicit. Track local, queued, synced and needs-attention states without exposing another account's records. Test concurrent edits, retry after approval and cancel.
4. **Gate local data upload.** Show what will upload and require a separate approval before converting an existing local-only profile. Reject mismatched account tokens, including after network activity resumes. Test account switch mid-flight and offline sign-out with unsynced data.

**Done when** fake-server tests prove idempotence, durable offline operation, conflict recovery and zero cross-account record bleed.
