# Banagar offline-first Android agent

Status: implementation plan only; not deployed or tested.

## Target
Redmi Note 13 Pro 5G (Snapdragon 7s Gen 2); confirm physical RAM and free storage during installation.

## Architecture
1. Native Android runtime (Kotlin service or embedded native bridge) hosts quantized 1–3B multilingual instruction model using llama.cpp/compatible mobile runtime. Benchmark 1B first and then 3B 4-bit only if memory and latency allow.
2. Offline Persian speech recognition (on-device ASR), on-device Persian TTS, microphone permissions and audio focus. Verify actual Persian quality and device compatibility before selecting engines.
3. Typed action registry for each Banagar module (sales, products, projects, maps, design, reports). Expose only validated, permission-checked actions; never allow unrestricted model-generated code or SQL.
4. Local encrypted data store with operation queue, idempotency keys, conflict resolution and explicit sync on reconnection. Remote-only functions report unavailable offline.
5. Router uses local inference by default for offline-supported commands, optional secure server API for online advanced reasoning and high-quality voice. Never bundle API keys in browser or Android assets.
6. Confirm destructive/financial actions; enforce per-user permissions; retain existing auth/session/data and keep main untouched until tests pass.

## Milestones
- Inventory repository's actual client architecture and existing action APIs; document compatibility before implementation.
- Build Android offline runtime prototype and benchmark memory, startup, ASR accuracy, first-token and speech latency on physical device.
- Integrate one read-only module action, then offline CRUD with sync and confirmations.
- Expand module adapters and add integration tests; verify airplane-mode and reconnect behavior.
- Deploy only after explicit approval and verified end-to-end tests.

## Acceptance criteria
- Airplane mode: Persian speech -> recognized text -> authorized local action -> spoken Persian response.
- Offline operations persist across restart and sync without duplication/conflicts on reconnection.
- No secret keys in GitHub or client bundle; no regression to existing users' data or authentication.
