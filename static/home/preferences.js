(() => {
  const key = "miku552.appearance";
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let mode = "system";

  try {
    const saved = localStorage.getItem(key);
    if (saved === "light" || saved === "dark") mode = saved;
  } catch {
    // System colors still work when storage is unavailable.
  }

  function applyTheme() {
    const dark = mode === "dark" || (mode === "system" && systemDark.matches);
    root.dataset.theme = dark ? "dark" : "light";
    themeColor.content = dark ? "#0f1414" : "#f6faf8";

    const preview = document.querySelector("[data-light-preview]");
    if (preview) preview.media = dark ? "not all" : "all";
  }

  applyTheme();

  document.addEventListener("DOMContentLoaded", () => {
    const pickers = Array.from(document.querySelectorAll(".picker"));
    const themePicker = document.querySelector(".theme-picker");
    const trigger = themePicker.querySelector("summary");
    const buttons = themePicker.querySelectorAll("[data-mode]");

    function updateTheme() {
      applyTheme();
      for (const button of buttons) {
        const selected = button.dataset.mode === mode;
        button.setAttribute("aria-pressed", String(selected));
        if (selected) {
          const label = `${themePicker.dataset.label} · ${button.textContent}`;
          trigger.setAttribute("aria-label", label);
          trigger.title = label;
        }
      }
    }

    updateTheme();
    themePicker.hidden = false;
    systemDark.addEventListener("change", updateTheme);

    for (const picker of pickers) {
      picker.addEventListener("toggle", () => {
        if (picker.open) {
          for (const other of pickers) {
            if (other !== picker) other.open = false;
          }
        }
      });
      picker.addEventListener("keydown", event => {
        if (event.key === "Escape" && picker.open) {
          event.preventDefault();
          picker.open = false;
          picker.querySelector("summary").focus();
        }
      });
    }

    document.addEventListener("pointerdown", event => {
      for (const picker of pickers) {
        if (!picker.contains(event.target)) picker.open = false;
      }
    });

    for (const button of buttons) {
      button.addEventListener("click", () => {
        mode = button.dataset.mode;
        updateTheme();
        themePicker.open = false;
        trigger.focus();
        try {
          localStorage.setItem(key, mode);
        } catch {
          // The selected mode still applies to this page.
        }
      });
    }
  });
})();
