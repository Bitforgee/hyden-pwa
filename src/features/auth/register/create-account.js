import { AuthService } from '../../../core/services/auth-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

// Elements
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const emailInput = document.getElementById('email');
const nextBtn = document.getElementById('nextBtn');

// Error message elements
const firstNameError = document.getElementById('firstNameError');
const lastNameError = document.getElementById('lastNameError');
const emailError = document.getElementById('emailError');

// Initialize notification service
NotificationService.init();

// Helper: Simple email validation
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Helper: Show error message
function showError(input, errorElement, message) {
    input.classList.add('border-red-500');
    input.classList.remove('border-gray-300', 'dark:border-gray-600');
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
}

// Helper: Clear error message
function clearError(input, errorElement) {
    input.classList.remove('border-red-500');
    input.classList.add('border-gray-300', 'dark:border-gray-600');
    errorElement.textContent = '';
    errorElement.classList.add('hidden');
}

// Real-time validation on input
firstNameInput.addEventListener('input', () => {
    if (firstNameInput.value.trim()) {
        clearError(firstNameInput, firstNameError);
    }
});

lastNameInput.addEventListener('input', () => {
    if (lastNameInput.value.trim()) {
        clearError(lastNameInput, lastNameError);
    }
});

emailInput.addEventListener('input', () => {
    if (emailInput.value.trim() && isValidEmail(emailInput.value.trim())) {
        clearError(emailInput, emailError);
    }
});

// Next Button Handler
window.handleNextClick = async () => {
    
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const email = emailInput.value.trim();

    // Clear all previous errors
    clearError(firstNameInput, firstNameError);
    clearError(lastNameInput, lastNameError);
    clearError(emailInput, emailError);

    // Validation
    let isValid = true;

    if (!firstName) {
        showError(firstNameInput, firstNameError, 'Nome é obrigatório');
        isValid = false;
    }

    if (!lastName) {
        showError(lastNameInput, lastNameError, 'Sobrenome é obrigatório');
        isValid = false;
    }

    if (!email) {
        showError(emailInput, emailError, 'E-mail é obrigatório');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showError(emailInput, emailError, 'E-mail inválido');
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    // Loading State
    const originalBtnText = nextBtn.innerText;
    nextBtn.innerText = 'Verificando...';
    nextBtn.disabled = true;
    nextBtn.classList.add('opacity-70', 'cursor-not-allowed');

    try {
        // Check if email already exists
        const emailCheckResponse = await AuthService.checkEmailExists(email);
        console.log('Email check response:', emailCheckResponse);
        
        if (emailCheckResponse.exists) {
            // Email already registered - redirect to account exists page
            console.log('Email already exists, redirecting to account_exists');
            window.location.href = '/src/features/auth/register/account_exists.html';
            return;
        }
        
        // Email is available - send verification code
        nextBtn.innerText = 'Enviando...';
        const fullName = `${firstName} ${lastName}`.trim();
        await AuthService.sendVerificationCode(email, fullName, 0);
        
        // Save temporary state for the flow
        sessionStorage.setItem('register_firstName', firstName);
        sessionStorage.setItem('register_lastName', lastName);
        sessionStorage.setItem('register_email', email);
        sessionStorage.setItem('flow', 'create_account');

        // Navigate to verification
        window.location.href = '/src/features/auth/recovery/verify_email.html'; 

    } catch (error) {
        console.error('Error in handleNextClick:', error);
        NotificationService.showError(error);
    } finally {
        nextBtn.innerText = originalBtnText;
        nextBtn.disabled = false;
        nextBtn.classList.remove('opacity-70', 'cursor-not-allowed');
    }
};
