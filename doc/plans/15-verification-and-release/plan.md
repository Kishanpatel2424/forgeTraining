# 15 · Native verification and release

**Outcome.** A repeatable release process with clear evidence and separate approval for paid or public actions.

1. **Build and record a device matrix.** Create signed standalone Android and iOS builds. Record OS, device, build and actual result. Test fresh setup, baseline skipping, airplane-mode logging, restart, upgrade without uninstall, backup restore, notification permissions, supported dictation and lock-screen behavior. Keep the still-unimplemented iOS lock-screen surface separate from tests that can run now.
2. **Test failures and recovery.** Exercise connectivity loss, server quota errors, replay, conflicting edits, account switching, isolation and deletion. Restore an export to a test environment and compare records. Confirm usage alerts and verify what each provider quota actually does.
3. **Prepare deployment.** Document environment configuration, signing, database migrations, pre-release backups and rollback. Test additive schema with the previous app build. Document what requires a forward fix or isolated restore. Keep secrets out of app builds and logs.
4. **Request release approval when ready.** Present exact action, accounts, current costs and expected usage. Record qualified coaching approval for release templates. Stage closed distribution first. Submit publicly only after approval and verified release evidence.

**Done when** the release matrix names devices and results for every required check, rollback and restore are rehearsed, and paid or public actions have explicit approval.
