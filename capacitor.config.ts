import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.bloom.habits",
  appName: "Bloom",
  webDir: "out",
  backgroundColor: "#FAF8F5",
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 800, backgroundColor: "#FAF8F5", showSpinner: false },
    LocalNotifications: { iconColor: "#A99BD8" },
  },
};

export default config;
