// Dark/Light theme hook — choice localStorage me save hoti hai.
// useSyncExternalStore se saare components ek saath update hote hain.
import { useSyncExternalStore } from "react";

const listeners = new Set();
const getTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export const setTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* private mode me localStorage fail ho sakta hai */
  }
  listeners.forEach((l) => l());
};

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light");
  return { theme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
}
