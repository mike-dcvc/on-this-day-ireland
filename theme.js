// Dark mode.
// This file loads in the <head>, before the page is drawn, so the right
// colours show straight away (no flash of the light page at night).
//
// How it picks a theme:
// 1. If you pressed the button before, use what you picked (saved in localStorage).
// 2. Otherwise, follow your phone or computer's own light/dark setting.
//
// The theme is stored as data-theme="light" or "dark" on the <html> element,
// and style.css swaps the colours based on that.

const THEME_KEY = "theme";
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)");

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null; // Some private browsing modes block localStorage.
  }
}

function currentTheme() {
  return savedTheme() || (systemPrefersDark.matches ? "dark" : "light");
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const button = document.getElementById("theme-toggle");
  if (button) {
    const isDark = theme === "dark";
    button.textContent = isDark ? "☀️ Light mode" : "🌙 Dark mode";
    button.setAttribute("aria-pressed", String(isDark));
  }
}

applyTheme(currentTheme());

// If you haven't picked a theme yourself, keep following the system setting
// when it changes (for example, a phone that goes dark at sunset).
systemPrefersDark.addEventListener("change", () => applyTheme(currentTheme()));

// The button doesn't exist yet while the <head> is loading, so wait for it.
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(currentTheme());
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Not saved, but it still switches for this visit.
    }
    applyTheme(next);
  });
});
