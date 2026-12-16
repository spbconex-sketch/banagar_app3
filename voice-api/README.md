# Banagar secure voice API bridge (prototype)

This is an isolated server-side prototype. It does not change the installed app or its user data.

## Setup
Use Node.js 20+. Set OPENAI_API_KEY only in the server environment, never in public HTML, browser storage, or GitHub. Install dependencies with npm install, then start with npm start.

POST /api/voice/speak accepts JSON { "text": "سلام" } and returns MP3 audio. The server requires a separate application authentication layer before any public deployment; it deliberately binds to localhost by default. Do not expose this prototype to the Internet as-is.

This bridge uses the OpenAI text-to-speech API; it does not copy the voice from ChatGPT live conversations. Persian quality and latency must be evaluated with real samples. The browser's speech synthesis remains the fallback until integration is tested.
