import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

const toggleNewPassword = document.getElementById('toggleNewPassword');
const newPasswordInput = document.getElementById('newPassword');
const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');

// Initialize notification service
NotificationService.init();

// Toggle New Password Visibility
if (toggleNewPassword && newPasswordInput) {
    toggleNewPassword.addEventListener('click', () => {
        const type = newPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        newPasswordInput.setAttribute('type', type);
        
        const icon = toggleNewPassword.querySelector('span');
        if (icon) {
            icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
        }
    });
}

// Toggle Confirm Password Visibility
if (toggleConfirmPassword && confirmPasswordInput) {
    toggleConfirmPassword.addEventListener('click', () => {
        const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        confirmPasswordInput.setAttribute('type', type);
        
        const icon = toggleConfirmPassword.querySelector('span');
        if (icon) {
            icon.textContent = type === 'password' ? 'visibility' : 'visibility_off';
        }
    });
}

window.handleCreateAccountClick = async () => {
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const createAccountBtn = document.getElementById('createAccountBtn');

    const password = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!password || !confirmPassword) {
        NotificationService.error('field_required', 'Preencha as senhas.');
        return;
    }

    if (password !== confirmPassword) {
        NotificationService.error('passwords_mismatch');
        return;
    }

    if (password.length < 8) {
        NotificationService.error('invalid_password', 'A senha deve ter pelo menos 8 caracteres.');
        return;
    }

    // Retrieve data from session
    const firstName = sessionStorage.getItem('register_firstName');
    const lastName = sessionStorage.getItem('register_lastName');
    const email = sessionStorage.getItem('register_email');

    if (!email) {
        NotificationService.error('generic_error', 'Dados de registro perdidos. Por favor, comece novamente.');
        setTimeout(() => {
            window.location.href = '/src/features/auth/register/create_account.html';
        }, 2000);
        return;
    }

    // Prepare Payload
    const payload = {
        username: `${firstName} ${lastName}`.trim(),
        email: email,
        password: password,
        emailConfirmed: true,
        profilePictureUrl: ""
    };

    // UI Loading State
    const originalText = createAccountBtn.innerText;
    createAccountBtn.innerText = 'Criando conta...';
    createAccountBtn.disabled = true;
    createAccountBtn.classList.add('opacity-70');
    NotificationService.loading('Criando Conta', 'Aguarde um momento...');

    try {
        await AuthService.register(payload);
        
        // Success!
        NotificationService.success('✅ Conta Criada', 'Bem-vindo! Faça login para continuar.');
        
        // Clear session
        sessionStorage.removeItem('register_firstName');
        sessionStorage.removeItem('register_lastName');
        sessionStorage.removeItem('register_email');
        sessionStorage.removeItem('flow');

        setTimeout(() => {
            window.location.href = '/src/features/auth/login/index.html';
        }, 2000);

    } catch (error) {
        console.error(error);
        NotificationService.showError(error);
        createAccountBtn.innerText = originalText;
        createAccountBtn.disabled = false;
        createAccountBtn.classList.remove('opacity-70');
    }
};

window.handleBackClick = () => {
    window.history.back();
};
