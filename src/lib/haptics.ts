import { Capacitor } from "@capacitor/core";

/** A tiny, happy buzz when something gets completed. */
export async function celebrateTap() {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
      await Haptics.impact({ style: ImpactStyle.Light });
    } else if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(12);
    }
  } catch {
    /* haptics are a nice-to-have */
  }
}
