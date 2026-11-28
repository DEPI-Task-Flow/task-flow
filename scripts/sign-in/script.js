
const passwordInput = document.getElementById("password");
const togglePasswordButton = document.getElementById("togglePassword");
const signinAlert = document.getElementById("signinAlert");

togglePasswordButton.addEventListener("click", () => {
  const isPasswordHidden = passwordInput.type === "password";

  passwordInput.type = isPasswordHidden ? "text" : "password";
  togglePasswordButton.textContent = isPasswordHidden ? "Hide" : "Show";
  togglePasswordButton.setAttribute("aria-pressed", String(isPasswordHidden));
});

document.getElementById("dismissAlert").addEventListener("click", () => {
  signinAlert.remove();
});


document.getElementById("signinForm").addEventListener("submit", (event) => {
  event.preventDefault();
});
