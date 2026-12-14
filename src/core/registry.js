// Decoupled Plugin Discovery Kernel (Zero hardcoded plugin imports in Core)
const manifestModules = import.meta.glob('../plugins/*/manifest.js', { eager: true });

export function getRegisteredPlugins() {
  return Object.values(manifestModules)
    .map((m) => m.default)
    .filter(Boolean)
    .sort((a, b) => (a.order || 99) - (b.order || 99));
}
