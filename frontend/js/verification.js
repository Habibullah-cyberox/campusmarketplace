/**
 * Verification & Password Reset JavaScript
 * Handles: OTP input, verification, resend timer, form validation
 */

import { showToast } from './core-interactions.js';

const API_BASE = 'http://localhost:3000/api/auth';

document.addEventListener('DOMContentLoaded', () => {
  // Check if we're on verify-email page
  if (document.getElementById('verify-form')) {
    initVerifyEmail();
  }

  // Check if we're on forgot-password page
  if (document.getElementById('forgot-form')) {
    initForgotPassword();
  }
});

// ============================================
// VERIFY EMAIL PAGE
// ============================================
function initVerifyEmail() {
  const verifyForm = document.getElementById('verify-form');
  const verifyBtn = document.getElementById('verify-btn');
  const resendBtn = document.getElementById('resend-btn');
  const resendTimer = document.getElementById('resend-timer');
  const emailDisplay = document.getElementById('email-display');
  const otpInputs = document.querySelectorAll('.otp-input');
  const successState = document.getElementById('success-state');
  const resendResetBtn = document.getElementById('resend-reset-btn');
  const sentEmail = document.getElementById('sent-email');

  let resendSeconds = 60;
  let resendTimerInterval = null;
  let email = '';

  // Get email from URL params or localStorage
  const urlParams = new URLSearchParams(window.location.search);
  email = urlParams.get('email') || localStorage.getItem('pendingVerificationEmail') || 'user@uttarauniversity.edu.bd';

  if (emailDisplay) {
    emailDisplay.textContent = email;
  }
  if (sentEmail) {
    sentEmail.textContent = email;
  }

  // OTP Input handling
  otpInputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      if (e.target.value && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
      e.target.classList.add('filled');
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && index > 0) {
        otpInputs[index - 1].focus();
      }
      if (e.key === 'ArrowLeft' && index > 0) {
        otpInputs[index - 1].focus();
      }
      if (e.key === 'ArrowRight' && index < otpInputs.length - 1) {
        otpInputs[index + 1].focus();
      }
    });

    // Paste handling
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
      pasted.split('').forEach((char, i) => {
        if (otpInputs[i]) {
          otpInputs[i].value = char;
          otpInputs[i].classList.add('filled');
        }
      });
      if (pasted.length === 6) {
        otpInputs[5].focus();
      }
    });
  });

  // Verify form submission
  verifyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const code = Array.from(otpInputs).map(input => input.value).join('');

    if (code.length !== 6) {
      showToast('Please enter the 6-digit verification code', 'error');
      otpInputs[0].focus();
      return;
    }

    setButtonLoading(verifyBtn, true);

    try {
      // Demo mode - simulate verification
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In production:
      // const response = await fetch(`${API_BASE}/verify-email`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, code, type: 'email_verification' })
      // });

      // Demo: accept any 6-digit code
      if (code.length === 6) {
        localStorage.setItem('accessToken', 'demo-access-token-' + Date.now());
        localStorage.setItem('refreshToken', 'demo-refresh-token-' + Date.now());
        localStorage.setItem('user', JSON.stringify({
          full_name: 'Demo User',
          email: email,
          role: 'student',
          marketplace_role: 'both'
        }));
        localStorage.removeItem('pendingVerificationEmail');

        showToast('Email verified successfully! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = 'buyer-dashboard.html';
        }, 1000);
      }
    } catch (error) {
      showToast('Verification failed. Please try again.', 'error');
      console.error('Verify error:', error);
    } finally {
      setButtonLoading(verifyBtn, false);
    }
  });

  // Resend OTP
  resendBtn?.addEventListener('click', async () => {
    if (resendSeconds > 0) return;

    try {
      // Demo mode
      await new Promise(resolve => setTimeout(resolve, 500));
      showToast('Verification code resent!', 'success');
      startResendTimer();
    } catch (error) {
      showToast('Failed to resend code', 'error');
    }
  });

  // Start resend timer
  startResendTimer();

  function startResendTimer() {
    resendSeconds = 60;
    if (resendBtn) {
      resendBtn.disabled = true;
      resendBtn.style.opacity = '0.6';
    }

    clearInterval(resendTimerInterval);
    resendTimerInterval = setInterval(() => {
      resendSeconds--;
      if (resendTimer) resendTimer.textContent = `(${resendSeconds}s)`;

      if (resendSeconds <= 0) {
        if (resendBtn) {
          resendBtn.disabled = false;
          resendBtn.style.opacity = '1';
        }
        if (resendTimer) resendTimer.textContent = '';
        clearInterval(resendTimerInterval);
      }
    }, 1000);
  }

  // Resend reset email (success state)
  resendResetBtn?.addEventListener('click', async () => {
    showToast('Reset email resent!', 'success');
  });
}

// ============================================
// FORGOT PASSWORD PAGE
// ============================================
function initForgotPassword() {
  const forgotForm = document.getElementById('forgot-form');
  const resetBtn = document.getElementById('reset-btn');
  const successState = document.getElementById('success-state');
  const sentEmail = document.getElementById('sent-email');
  const emailInput = document.getElementById('reset-email');
  const forgotHeader = document.getElementById('forgot-header');
  const resendResetBtn = document.getElementById('resend-reset-btn');

  forgotForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput?.value.trim();

    if (!email) {
      showToast('Please enter your email address', 'error');
      return;
    }

    if (!email.endsWith('@uttarauniversity.edu.bd')) {
      showToast('Email must end with @uttarauniversity.edu.bd', 'error');
      return;
    }

    setButtonLoading(resetBtn, true);

    try {
      // Demo mode - simulate sending reset email
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In production:
      // const response = await fetch(`${API_BASE}/forgot-password`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email })
      // });

      if (successState) {
        successState.style.display = 'block';
      }
      if (forgotForm) forgotForm.style.display = 'none';
      if (forgotHeader) forgotHeader.style.display = 'none';
      if (sentEmail) sentEmail.textContent = email;

      showToast('Password reset link sent! Check your email.', 'success');
    } catch (error) {
      showToast('Failed to send reset link', 'error');
      console.error('Forgot password error:', error);
    } finally {
      setButtonLoading(resetBtn, false);
    }
  });

  // Resend reset email
  resendResetBtn?.addEventListener('click', async () => {
    showToast('Reset email resent!', 'success');
  });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function setButtonLoading(button, loading) {
  if (!button) return;

  if (loading) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = 'Processing...';
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
}

export { initVerifyEmail, initForgotPassword };