import '../../../core/pwa.js';
import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('togglePassword');
const submitBtn = document.querySelector('button[onclick="Logar()"]');

// Initialize notification service
NotificationService.init();

// Toggle password visibility
togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    const icon = togglePasswordBtn.querySelector('span');
    icon.textContent = isPassword ? 'visibility_off' : 'visibility';
});

// Global login function called by onclick
window.Logar = async () => {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validation
    if (!email) {
        NotificationService.error('field_required', 'Por favor, digite seu e-mail.');
        return;
    }

    if (!password) {
        NotificationService.error('field_required', 'Por favor, digite sua senha.');
        return;
    }

    // UI Feedback
    const originalText = submitBtn.querySelector('span').textContent;
    
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Entrando...';
    NotificationService.loading('Entrando', 'Aguarde um momento...');

    try {
        await AuthService.login(email, password);
        NotificationService.success('✅ Bem-vindo!', 'Redirecionando...');
        setTimeout(() => {
            window.location.href = '/src/features/dashboard/home/index.html';
        }, 1000);
    } catch (error) {
        console.error(error);
        NotificationService.showError(error);
        submitBtn.disabled = false;
        submitBtn.querySelector('span').textContent = originalText;
    }
};