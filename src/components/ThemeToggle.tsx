"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function currentTheme(): Theme {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Notifies every toggle when the system theme or the saved choice changes. */
function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  listeners.add(onChange);
  media.addEventListener("change", onChange);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onChange);
  };
}

/** Switches between the light and dark modes of the design and remembers the choice. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  // The server cannot know the system theme, so it renders the neutral state (null).
  const theme = useSyncExternalStore<Theme | null>(subscribe, currentTheme, () => null);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.cookie = `sinete_theme=${next}; path=/; max-age=31536000; samesite=lax`;
    listeners.forEach((notify) => notify());
  }

  return (
    <button type="button" className={`theme-toggle ${className}`} onClick={toggle}>
      <Icon name={theme === "dark" ? "sol" : "lua"} size={16} />
      <span>{theme === "dark" ? "Modo claro" : "Modo escuro"}</span>
    </button>
  );
}
