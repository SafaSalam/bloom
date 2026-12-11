import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.bloom.habits",
  appName: "Bloom",
  webDir: "out",
  backgroundColor: "#FFFCF7",
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 800, backgroundColor: "#FFFCF7", showSpinner: false },
    LocalNotifications: { iconColor: "#A99BD8" },
  },
};

export default config;
