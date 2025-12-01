document.addEventListener('DOMContentLoaded', () => {
    const backBtn = document.getElementById('backBtn');
    const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = '/src/features/auth/register/create_account.html';
        });
    }

    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', () => {
            window.location.href = '/src/features/auth/recovery/forgot_password.html';
        });
    }
});
