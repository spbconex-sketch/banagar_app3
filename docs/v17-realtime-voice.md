# BANAGAR V17 — Realtime Persian Voice Agent

Implementation branch: `feature/v17-realtime-voice`.

## Existing baseline
The v16.1 Node server provides authenticated `POST /api/assistant` and `POST /api/speech`. Neither is a live duplex audio session. Keep existing routes, auth, passwords and user data unchanged.

## First implementation milestone
1. Add an authenticated server endpoint to issue **short-lived** realtime session credentials. Keep the permanent `OPENAI_API_KEY` on the server only. Apply existing authorization, rate limits, and origin controls.
2. Build a client voice panel with explicit mic consent, connect/disconnect, mute, listening/speaking states, interruption handling, and a text fallback.
3. Connect the client using supported realtime transport and API protocol after checking the deployed API version. Avoid placing permanent secrets in frontend code.
4. Configure Persian-first conversational responses with a warm, friendly, natural masculine voice where supported. Exact voice matching/cloning is **not** part of this milestone.
5. Gate any agent actions against existing authorization and request confirmation for consequential changes.

## Acceptance checks
- Android Chrome and desktop microphone permissions.
- Persian conversation, response interruption, reconnect, mute, error handling.
- No secret leakage; no recording persistence by default.
- No regression to v16 authentication or stored data.
- Validate latency and Persian voice quality with a configured API account.

## Deployment status
Branch created for development. Realtime voice is not yet implemented or deployed.
