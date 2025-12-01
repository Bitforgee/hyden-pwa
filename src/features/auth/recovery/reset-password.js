import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const toggleNewPasswordBtn = document.getElementById('toggleNewPassword');
const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
const resetBtn = document.getElementById('resetBtn');
const backBtn = document.getElementById('backBtn');

// Initialize notification service
NotificationService.init();

// Toggle Password Visibility Function
function setupPasswordToggle(input, button) {
    button.addEventListener('click', () => {
        const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
        input.setAttribute('type', type);
        
        const icon = button.querySelector('span');
        icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
    });
}

// Setup toggles
if (toggleNewPasswordBtn && newPasswordInput) {
    setupPasswordToggle(newPasswordInput, toggleNewPasswordBtn);
}

if (toggleConfirmPasswordBtn && confirmPasswordInput) {
    setupPasswordToggle(confirmPasswordInput, toggleConfirmPasswordBtn);
}

// Reset Password Handler
resetBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    
    const newPass = newPasswordInput.value;
    const confirmPass = confirmPasswordInput.value;

    if (!newPass || !confirmPass) {
        NotificationService.error('field_required', 'Preencha as senhas.');
        return;
    }

    if (newPass !== confirmPass) {
        NotificationService.error('passwords_mismatch');
        return;
    }

    if (newPass.length < 8) {
        NotificationService.error('invalid_password', 'A senha deve ter pelo menos 8 caracteres.');
        return;
    }

    // Get email from session storage
    const email = sessionStorage.getItem('recovery_email');
    if (!email) {
        NotificationService.error('generic_error', 'Dados de recuperação perdidos. Por favor, comece novamente.');
        setTimeout(() => {
            window.location.href = '/src/features/auth/recovery/forgot_password.html';
        }, 2000);
        return;
    }

    // Loading State
    const originalBtnText = resetBtn.innerText;
    resetBtn.innerText = 'Redefinindo...';
    resetBtn.disabled = true;
    resetBtn.classList.add('opacity-70', 'cursor-not-allowed');
    NotificationService.loading('Redefinindo Senha', 'Aguarde um momento...');

    try {
        await AuthService.resetPassword(email, newPass);
        
        // Success
        NotificationService.success('✅ Senha Redefinida', 'Você pode fazer login com a nova senha.');
        
        // Clear session
        sessionStorage.removeItem('recovery_email');
        sessionStorage.removeItem('flow');
        
        setTimeout(() => {
            window.location.href = '/src/features/auth/login/index.html';
        }, 2000);

    } catch (error) {
        console.error('Error resetting password:', error);
        NotificationService.showError(error);
        resetBtn.innerText = originalBtnText;
        resetBtn.disabled = false;
        resetBtn.classList.remove('opacity-70', 'cursor-not-allowed');
    }
});

// Back Button
backBtn.addEventListener('click', () => {
    window.history.back();
});
