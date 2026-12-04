(() => {
  const key = 'foxinsearch-docs-theme';
  const root = document.documentElement;
  const prefersDark = matchMedia('(prefers-color-scheme: dark)');

  function applyPreference(value) {
    if (value === 'light' || value === 'dark') {
      root.dataset.theme = value;
    } else {
      delete root.dataset.theme;
    }
  }

  try {
    applyPreference(localStorage.getItem(key));
  } catch {
    // Keep the system preference when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('[data-theme-toggle]');
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : prefersDark.matches;
    const updateToggle = () => toggle.setAttribute('aria-pressed', String(isDark()));

    updateToggle();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      applyPreference(next);
      updateToggle();
      try {
        localStorage.setItem(key, next);
      } catch {
        // The active theme still applies to the current page.
      }
    });
    prefersDark.addEventListener('change', updateToggle);
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) {
        applyPreference(event.newValue);
        updateToggle();
      }
    });
  });
})();
