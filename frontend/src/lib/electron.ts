/** Returns true when the app is running inside the Electron wrapper. */
export function isElectron(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window as any).lexio;
}

/** Safe wrapper around the Electron window controls exposed via preload. */
export const electronWindow = {
  minimize: () => (window as any).lexio?.window?.minimize(),
  maximize: () => (window as any).lexio?.window?.maximize(),
  close:    () => (window as any).lexio?.window?.close(),
};
