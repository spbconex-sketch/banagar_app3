// Banagar offline command router prototype. No model, ASR, or TTS included.
// Action adapters must be supplied by the authenticated host application.
export function createOfflineCommandRouter({ actions = {}, authorize = () => false } = {}) {
  const registry = new Map(Object.entries(actions));
  return {
    async execute(command, context = {}) {
      if (!command || typeof command !== "object" || typeof command.action !== "string")
        return { ok: false, error: "invalid_command" };
      const action = registry.get(command.action);
      if (typeof action !== "function") return { ok: false, error: "unsupported_offline_action" };
      if (!authorize(command.action, context)) return { ok: false, error: "permission_denied" };
      if (command.mutates === true || command.sensitive === true)
        return { ok: false, error: "confirmation_required" };
      try {
        const data = await action(command.params ?? {}, context);
        return { ok: true, data };
      } catch {
        return { ok: false, error: "action_failed" };
      }
    },
    supportedActions() { return [...registry.keys()]; }
  };
}
