document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-password-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.querySelector(btn.getAttribute("data-password-toggle"));
      if (!input) return;

      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.textContent = isHidden ? "Hide" : "Show";
      btn.setAttribute("aria-pressed", String(isHidden));
    });
  });

  const dismissBtn = document.getElementById("dismissAlert");
  const authAlert = document.getElementById("authAlert");
  if (dismissBtn && authAlert) {
    dismissBtn.addEventListener("click", () => authAlert.remove());
  }

  const passwordInput = document.querySelector("[data-strength-input]");
  const segments = document.querySelectorAll("#strengthMeter .password-meter__segment");

  if (passwordInput && segments.length === 4) {
    const updateStrength = () => {
      const val = passwordInput.value || "";
      let score = 0;

      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      segments.forEach((seg, index) => {
        seg.classList.toggle("password-meter__segment--active", index < score);
      });
    };

    passwordInput.addEventListener("input", updateStrength);
    updateStrength();
  }
});