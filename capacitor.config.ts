import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.aquaria.app",
  appName: "Aquar.IA",
  webDir: "dist",
  ios: {
    // "never": a safe-area passa a ser controlada pelo CSS (env() + barra fixa
    // em index.css), evitando inset duplicado nativo+CSS no topo.
    contentInset: "never",
  },
};

export default config;
