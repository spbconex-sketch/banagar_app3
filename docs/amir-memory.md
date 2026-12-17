# Amir Hybrid Memory — phase 1
Local, opt-in memory module at `amir-memory.js` using a separate IndexedDB database. It does not modify existing Banagar authentication, project, settings or backups.

## Security / release gates
- Saving requires explicit consent; memory items are user-approved and editable/deletable.
- No microphone recording or transcript is automatically persisted.
- Do not store credentials, tokens or passwords. The text filter is defense-in-depth, **not** a comprehensive secret scanner.
- Local IndexedDB is **not encrypted at rest by this module**; device-level protections may apply.
- Cloud synchronization is disabled until authenticated account binding, per-user encryption, key management, conflict resolution, recovery, and device tests are implemented.
- Local memory is origin/app-storage scoped: PWA and Android WebView may not share data. Do not promise migration without tested export/import.
- Existing app data must never be cleared to upgrade Amir memory.

## Next steps
1. Add an explicit UI for consent, inspect/edit/delete/export and permission status.
2. Connect memory retrieval to conversational model with user-scoped access controls.
3. Build optional end-to-end encrypted sync; do not put encryption keys in the repository.
4. Test data preservation and rollback on Android and PWA before release.
