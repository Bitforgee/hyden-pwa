import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

const emailInput = document.getElementById('email');
const submitBtn = document.getElementById('submitBtn');

// Initialize notification service
NotificationService.init();

// Helper: Simple email validation
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Submit button - verify email exists and send code
submitBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();

    if (!email) {
        NotificationService.error('field_required', 'Por favor, digite seu e-mail.');
        return;
    }

    if (!isValidEmail(email)) {
        NotificationService.error('invalid_email');
        return;
    }

    // Loading State
    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = 'Verificando...';
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-70', 'cursor-not-allowed');

    try {
        // Check if user exists
        const userCheckResponse = await AuthService.checkEmailExists(email);
        console.log('User check response:', userCheckResponse);
        
        if (!userCheckResponse.exists) {
            NotificationService.error('user_not_found', 'Nenhuma conta foi encontrada com este e-mail.');
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
            return;
        }
        
        // User exists - send verification code
        submitBtn.innerText = 'Enviando...';
        await AuthService.sendVerificationCode(email, '', 1); // purpose: 1 = reset password, empty name
        
        // Save email to session for next step
        sessionStorage.setItem('recovery_email', email);
        sessionStorage.setItem('flow', 'reset_password');
        
        window.location.href = '/src/features/auth/recovery/verify_email.html';

    } catch (error) {
        console.error('Error in forgot password:', error);
        NotificationService.showError(error);
        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
    }
});
