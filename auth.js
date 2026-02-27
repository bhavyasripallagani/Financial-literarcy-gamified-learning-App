auth.js
/**
 * Frontend Authentication Logic for FinEdu
 * Handles linking login/signup forms to the backend API via Fetch.
 */

const API_BASE = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {

    // LOGIN LOGIC
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('login-error');
            const submitBtn = loginForm.querySelector('button');

            try {
                submitBtn.textContent = 'Signing In...';
                submitBtn.disabled = true;

                const response = await fetch(`${API_BASE}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to sign in');
                }

                // Store token and user locally
                localStorage.setItem('finedu_token', data.token);
                localStorage.setItem('finedu_user', JSON.stringify(data.user));

                // Redirect to Dashboard
                window.location.href = 'index.html';

            } catch (error) {
                errorDiv.textContent = error.message;
                errorDiv.style.display = 'block';
            } finally {
                submitBtn.textContent = 'Sign In';
                submitBtn.disabled = false;
            }
        });
    }

    // SIGNUP LOGIC
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('signup-error');
            const successDiv = document.getElementById('signup-success');
            const submitBtn = signupForm.querySelector('button');

            try {
                errorDiv.style.display = 'none';
                successDiv.style.display = 'none';
                submitBtn.textContent = 'Creating Account...';
                submitBtn.disabled = true;

                const response = await fetch(`${API_BASE}/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to sign up');
                }

                // Show success and redirect to login
                successDiv.style.display = 'block';
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);

            } catch (error) {
                errorDiv.textContent = error.message;
                errorDiv.style.display = 'block';
            } finally {
                if (submitBtn) {
                    submitBtn.textContent = 'Sign Up';
                    submitBtn.disabled = false;
                }
            }
        });
    }
});