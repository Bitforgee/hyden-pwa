import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

// Initialize notification service
NotificationService.init();

const otpInputs = document.querySelectorAll('.otp-input');
const descriptionText = document.querySelector('p.text-soft-green');

// Setup Context
const flow = sessionStorage.getItem('flow');
const email = flow === 'create_account' 
    ? sessionStorage.getItem('register_email') 
    : sessionStorage.getItem('recovery_email');

// Update description with email if available
if (email && descriptionText) {
    descriptionText.innerHTML = `Enviamos um código de 6 dígitos para <strong>${email}</strong>. Insira o código abaixo para continuar.`;
}

// OTP Logic
otpInputs.forEach((input, index) => {
    // Handle input
    input.addEventListener('input', (e) => {
        const value = e.target.value;

        // Allow only numbers
        if (!/^\d*$/.test(value)) {
            e.target.value = value.replace(/\D/g, '');
            return;
        }

        if (value.length === 1) {
            // Focus next input
            if (index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        }
    });

    // Handle Keydown (Backspace & Arrow keys)
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
            if (input.value === '' && index > 0) {
                otpInputs[index - 1].focus();
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            otpInputs[index - 1].focus();
        } else if (e.key === 'ArrowRight' && index < otpInputs.length - 1) {
            otpInputs[index + 1].focus();
        }
    });

    // Handle Paste
    input.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').split('');
        
        if (pasteData.length > 0) {
            otpInputs.forEach((input, i) => {
                if (pasteData[i]) {
                    input.value = pasteData[i];
                }
            });
            
            const lastIndex = Math.min(pasteData.length, otpInputs.length) - 1;
            if (lastIndex >= 0 && lastIndex < otpInputs.length - 1) {
                otpInputs[lastIndex + 1].focus();
            } else {
                otpInputs[otpInputs.length - 1].focus();
            }
        }
    });
});

// Verify function
function getCode() {
    let code = '';
    otpInputs.forEach(input => {
        code += input.value;
    });
    return code;
}

window.handleVerifyCodeClick = async () => {
    const verifyBtn = document.getElementById('verifyBtn');
    const code = getCode();
    
    if (code.length !== 6) {
        NotificationService.error('validation_error', 'Por favor, digite o código completo de 6 dígitos.');
        return;
    }

    const originalText = verifyBtn.querySelector('span').textContent;
    verifyBtn.querySelector('span').textContent = 'Verificando...';
    verifyBtn.disabled = true;
    verifyBtn.classList.add('opacity-70');
    NotificationService.loading('Verificando', 'Validando seu código...');

    try {
        const purpose = flow === 'create_account' ? 0 : 1;
        
        await AuthService.verifyCode(email, purpose, code);
        
        NotificationService.success('✅ Código Validado', 'Prosseguindo...');

        // Success
        if (flow === 'create_account') {
            setTimeout(() => {
                window.location.href = '/src/features/auth/register/create_password.html';
            }, 1000);
        } else {
            setTimeout(() => {
                window.location.href = '/src/features/auth/recovery/reset_password.html';
            }, 1000);
        }

    } catch (error) {
        console.error(error);
        NotificationService.showError(error);
        verifyBtn.querySelector('span').textContent = originalText;
        verifyBtn.disabled = false;
        verifyBtn.classList.remove('opacity-70');
    }
};

window.handleBackClick = () => {
    window.history.back();
};

window.handleResendCodeClick = async (e) => {
    if (e) e.preventDefault();
    const resendLink = document.getElementById('resendLink');
    
    if (!email) {
        NotificationService.error('generic_error', 'E-mail não encontrado. Volte e tente novamente.');
        return;
    }

    resendLink.style.pointerEvents = 'none';
    resendLink.innerText = 'Enviando...';
    NotificationService.loading('Reenviando', 'Enviando novo código...');

    try {
        const purpose = flow === 'create_account' ? 0 : 1;
        
        // Get name from session storage (if available, for register flow)
        let nameForEmail = '';
        if (flow === 'create_account') {
            const firstName = sessionStorage.getItem('register_firstName') || '';
            const lastName = sessionStorage.getItem('register_lastName') || '';
            nameForEmail = `${firstName} ${lastName}`.trim();
        }
        
        await AuthService.sendVerificationCode(email, nameForEmail, purpose);
        
        // Reset inputs
        otpInputs.forEach(input => input.value = '');
        otpInputs[0].focus();
        NotificationService.success('✅ Código Reenviado', 'Verifique seu e-mail para o novo código.');
    } catch (error) {
        NotificationService.showError(error);
    } finally {
        resendLink.style.pointerEvents = 'auto';
        resendLink.innerText = 'Reenviar código';
    }
};