const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const togglePasswordButton = document.getElementById("togglePassword");
const strengthFill = document.getElementById("strengthFill");

togglePasswordButton.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordButton.textContent = isHidden ? "Hide" : "Show";
  togglePasswordButton.setAttribute("aria-pressed", String(isHidden));
});

passwordInput.addEventListener("input", () => {
  const password = passwordInput.value;
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[^A-Za-z0-9]/.test(password),
    /[0-9]/.test(password)
  ];

  const strength = checks.filter(Boolean).length;
  strengthFill.style.width = `${strength * 25}%`;
});

document.getElementById("createAccountForm").addEventListener("submit", (event) => {
  event.preventDefault();

  if (passwordInput.value !== confirmPasswordInput.value) {
    confirmPasswordInput.setCustomValidity("Passwords do not match.");
    confirmPasswordInput.reportValidity();
    return;
  }

  confirmPasswordInput.setCustomValidity("");
});

confirmPasswordInput.addEventListener("input", () => {
  confirmPasswordInput.setCustomValidity("");
});