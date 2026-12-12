import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.bloom.habits",
  appName: "Waddle",
  webDir: "out",
  backgroundColor: "#FBF6EE",
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 800, backgroundColor: "#FBF6EE", showSpinner: false },
    LocalNotifications: { iconColor: "#A99BD8" },
  },
};

export default config;
