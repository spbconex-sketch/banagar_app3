// Banagar experimental voice engine registry. No credentials or undocumented API calls.
export const VOICE_ENGINES = Object.freeze({
  device: { id: 'device', label: 'صدای دستگاه', mode: 'local', supportsLive: false },
  zombieExternal: { id: 'zombieExternal', label: 'Zombie AI (وب‌سایت خارجی)', mode: 'external', url: 'https://zombieai.ir', supportsLive: false },
  openaiServer: { id: 'openaiServer', label: 'صدای سرور بناگر', mode: 'server', supportsLive: false }
});
export function selectVoiceEngine(id, { online = false, serverConfigured = false } = {}) {
  if (!Object.hasOwn(VOICE_ENGINES, id)) throw new Error('Unknown voice engine');
  if (id === 'zombieExternal' && !online) return { engine: VOICE_ENGINES.device, reason: 'offline-fallback' };
  if (id === 'openaiServer' && (!online || !serverConfigured)) return { engine: VOICE_ENGINES.device, reason: 'server-unavailable' };
  return { engine: VOICE_ENGINES[id], reason: null };
}
export function externalVoiceWorkflow() {
  return { url: VOICE_ENGINES.zombieExternal.url, steps: ['Open website in browser', 'Generate audio manually under provider terms', 'Download audio', 'Import audio file into Banagar'], automaticIntegration: false };
}
