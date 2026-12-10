(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const alertBox = document.getElementById('authAlert');

    function showAlert(message, type = 'danger') {
      if (!alertBox) return;
      alertBox.className = `alert alert-${type} py-2 px-3 mb-3 rounded-1`;
      alertBox.textContent = message;
    }

    function hideAlert() {
      if (!alertBox) return;
      alertBox.classList.add('d-none');
    }

    // Inline "Show" / "Hide" password toggle
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;

        const reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        btn.textContent = reveal ? 'Hide' : 'Show';
        btn.setAttribute('aria-pressed', String(reveal));
        btn.setAttribute(
          'aria-label',
          reveal ? 'Hide password' : 'Show password',
        );
      });
    });

    // Forgot password feedback
    document
      .getElementById('forgotPasswordBtn')
      ?.addEventListener('click', () => {
        const emailInput = document.getElementById('loginEmail');
        const email = emailInput ? emailInput.value.trim() : '';
        if (email && emailInput.checkValidity()) {
          showAlert(`Password reset instructions sent to ${email}.`, 'info');
        } else {
          showAlert(
            'Enter your work email address first, then click Forgot password.',
            'warning',
          );
          emailInput?.focus();
        }
      });

    // Help signing in feedback
    document.getElementById('authHelpBtn')?.addEventListener('click', () => {
      showAlert(
        'Contact your workspace Owner or IT administrator to reset federated access.',
        'info',
      );
    });

    // Login form validation
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (event) => {
        hideAlert();
        if (!loginForm.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
          loginForm.classList.add('was-validated');
          showAlert('Please check your work email and password.');
          return;
        }
        event.preventDefault();
        window.location.href = 'workspace.html';
      });
    }

    // Register form validation + password match check
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
      const passwordInput = document.getElementById('registerPassword');
      const confirmInput = document.getElementById('registerConfirmPassword');

      function validatePasswordMatch() {
        if (!passwordInput || !confirmInput) return true;
        if (confirmInput.value && confirmInput.value !== passwordInput.value) {
          confirmInput.setCustomValidity('Passwords do not match.');
          return false;
        }
        confirmInput.setCustomValidity('');
        return true;
      }

      passwordInput?.addEventListener('input', validatePasswordMatch);
      confirmInput?.addEventListener('input', validatePasswordMatch);

      registerForm.addEventListener('submit', (event) => {
        hideAlert();
        const matched = validatePasswordMatch();

        if (!registerForm.checkValidity() || !matched) {
          event.preventDefault();
          event.stopPropagation();
          registerForm.classList.add('was-validated');
          showAlert(
            matched
              ? 'Please complete all required fields.'
              : 'Passwords do not match.',
          );
          return;
        }

        event.preventDefault();
        window.location.href = 'workspace.html';
      });
    }
  });
})();
