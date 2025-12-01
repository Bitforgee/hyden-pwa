import '../../../core/pwa.js';
import { AuthService } from '../../../core/services/auth-service.js';
import { UserService } from '../../../core/services/user-service.js';
import { NotificationService } from '../../../core/services/notification-service.js';

// Elements
const profileAvatar = document.getElementById('profileAvatar');
const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
const nameInput = document.getElementById('nameInput');
const surnameInput = document.getElementById('surnameInput');
const emailInput = document.getElementById('emailInput');
const saveBtn = document.getElementById('saveBtn');

let currentUser = null;
let selectedPhotoFile = null;

// Initialize notification service
NotificationService.init();

// Initialize
async function init() {
    try {
        // Check if user is logged in
        if (!AuthService.isLoggedIn()) {
            window.location.href = '/src/features/auth/login/index.html';
            return;
        }

        // Get user data
        const session = AuthService.getUserSession();
        const userId = session?.id;

        if (!userId) {
            NotificationService.error('auth_required');
            setTimeout(() => {
                window.location.href = '/src/features/auth/login/index.html';
            }, 2000);
            return;
        }

        // Loading state
        showLoadingState();
        NotificationService.loading('Carregando Perfil', 'Recuperando suas informações...');

        // Fetch user profile data
        const response = await UserService.getUserById(userId);
        const userData = response.data || response;
        currentUser = userData;

        // Populate form with user data
        populateForm(userData);

        // Update avatar
        updateAvatar(userData);

        hideLoadingState();
        NotificationService.hide();

    } catch (error) {
        console.error('Error loading profile:', error);
        hideLoadingState();
        NotificationService.showError(error);
    }
}

// Show avatar with initials if no photo
function updateAvatar(userData) {
    const photoUrl = userData.profilePictureUrl || userData.avatar_url;
    
    if (photoUrl && photoUrl.trim()) {
        profileAvatar.style.backgroundImage = `url('${photoUrl}')`;
        profileAvatar.textContent = '';
    } else {
        // Show initials instead
        let firstName = userData.name || '';
        let surname = userData.surname || '';
        
        // Se não houver surname, tenta separar do name
        if (!surname) {
            const fullName = userData.name || '';
            const nameParts = fullName.split(' ');
            firstName = nameParts[0] || '';
            surname = nameParts[nameParts.length - 1] || '';
        }
        
        const initials = (firstName.charAt(0) || '') + (surname.charAt(0) || '');
        
        profileAvatar.textContent = initials.toUpperCase();
        profileAvatar.style.backgroundImage = 'none';
        profileAvatar.style.backgroundColor = '#4ade80';
    }
}

// Populate form with user data
function populateForm(userData) {
    // Se os dados já vêm separados (name e surname)
    if (userData.surname) {
        nameInput.value = userData.name || '';
        surnameInput.value = userData.surname || '';
    } else {
        // Fallback: split full name into first name and last name
        const fullName = userData.name || '';
        const nameParts = fullName.split(' ');
        
        let firstName = nameParts[0] || '';
        let lastName = nameParts.slice(1).join(' ') || '';
        
        nameInput.value = firstName;
        surnameInput.value = lastName;
    }
    
    emailInput.value = userData.email || '';
}

// Show loading state
function showLoadingState() {
    saveBtn.disabled = true;
    saveBtn.classList.add('opacity-50', 'cursor-not-allowed');
}

// Hide loading state
function hideLoadingState() {
    saveBtn.disabled = false;
    saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
}

// Handle photo selection with cross-platform support
uploadPhotoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showPhotoSourceOptions();
});

// Show options to select photo source (camera/gallery)
function showPhotoSourceOptions() {
    // Show a choice between camera and gallery for all platforms
    const options = document.createElement('div');
    options.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in';
    options.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl max-w-sm mx-4 animate-scale-up">
            <h2 class="text-xl font-bold text-gray-800 dark:text-white mb-6 text-center">Selecionar Foto</h2>
            <div class="flex flex-col gap-3">
                <button id="cameraOption" class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-medium-green hover:bg-deep-green text-white font-semibold transition-colors">
                    <span class="material-symbols-outlined">photo_camera</span>
                    <span>Câmera</span>
                </button>
                <button id="galleryOption" class="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold transition-colors">
                    <span class="material-symbols-outlined">image</span>
                    <span>Galeria</span>
                </button>
                <button id="cancelOption" class="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold transition-colors">
                    Cancelar
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(options);
    
    document.getElementById('cameraOption').addEventListener('click', () => {
        options.remove();
        handleCameraAction();
    });
    
    document.getElementById('galleryOption').addEventListener('click', () => {
        options.remove();
        openPhotoInput('gallery');
    });
    
    document.getElementById('cancelOption').addEventListener('click', () => {
        options.remove();
    });
    
    // Close on outside click
    options.addEventListener('click', (e) => {
        if (e.target === options) {
            options.remove();
        }
    });
}

// Handle camera action (native for mobile, WebRTC for desktop)
function handleCameraAction() {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    
    if (isMobile) {
        // Mobile: use native file input with capture
        openPhotoInput('camera');
    } else {
        // Desktop: use WebRTC camera modal
        openWebRTCCamera();
    }
}

// Open WebRTC camera for desktop
function openWebRTCCamera() {
    try {
        // Check if browser supports getUserMedia
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            NotificationService.error('Câmera não suportada', 'Seu navegador não suporta acesso à câmera.');
            return;
        }

        // Request camera access
        navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
        }).then((stream) => {
            // Create camera modal
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 bg-black/90 flex items-center justify-center z-50 animate-fade-in';
            modal.innerHTML = `
                <div class="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto px-4 animate-scale-up">
                    <video id="cameraStream" autoplay playsinline style="width: 100%; max-height: 70vh; border-radius: 1rem; object-fit: cover; background: black;"></video>
                    <div class="flex gap-3 w-full justify-center">
                        <button id="captureBtn" class="flex items-center gap-2 px-6 py-3 rounded-xl bg-medium-green hover:bg-deep-green text-white font-semibold transition-colors">
                            <span class="material-symbols-outlined">photo_camera</span>
                            <span>Capturar Foto</span>
                        </button>
                        <button id="closeCameraBtn" class="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-600 hover:bg-gray-700 text-white font-semibold transition-colors">
                            <span class="material-symbols-outlined">close</span>
                            <span>Cancelar</span>
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Set video stream
            const video = document.getElementById('cameraStream');
            video.srcObject = stream;

            let isCapturing = false;

            // Handle capture button
            document.getElementById('captureBtn').addEventListener('click', () => {
                if (isCapturing) return;
                isCapturing = true;

                try {
                    // Create canvas from video frame
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0);

                    // Convert to blob and create file
                    canvas.toBlob((blob) => {
                        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
                        
                        // Stop camera stream
                        stream.getTracks().forEach(track => track.stop());
                        modal.remove();

                        // Process the file
                        selectedPhotoFile = file;
                        NotificationService.success('✅ Foto Capturada', 'Foto pronta para envio.');

                        // Preview image
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            profileAvatar.style.backgroundImage = `url('${event.target.result}')`;
                            profileAvatar.textContent = '';
                        };
                        reader.readAsDataURL(file);

                        isCapturing = false;
                    }, 'image/jpeg', 0.95);
                } catch (error) {
                    console.error('Erro ao capturar foto:', error);
                    NotificationService.error('Erro na captura', 'Não foi possível capturar a foto.');
                    isCapturing = false;
                }
            });

            // Handle close button
            document.getElementById('closeCameraBtn').addEventListener('click', () => {
                stream.getTracks().forEach(track => track.stop());
                modal.remove();
            });

            // Close on ESC key
            const handleEsc = (e) => {
                if (e.key === 'Escape') {
                    stream.getTracks().forEach(track => track.stop());
                    modal.remove();
                    document.removeEventListener('keydown', handleEsc);
                }
            };
            document.addEventListener('keydown', handleEsc);

        }).catch((error) => {
            console.error('Erro ao acessar câmera:', error);
            
            if (error.name === 'NotAllowedError') {
                NotificationService.error('Permissão negada', 'Você negou acesso à câmera.');
            } else if (error.name === 'NotFoundError') {
                NotificationService.error('Câmera não encontrada', 'Nenhuma câmera disponível no dispositivo.');
            } else if (error.name === 'NotReadableError') {
                NotificationService.error('Câmera em uso', 'A câmera está sendo usada por outro aplicativo.');
            } else {
                NotificationService.error('Erro na câmera', 'Não foi possível acessar a câmera.');
            }
        });

    } catch (error) {
        console.error('Erro geral:', error);
        NotificationService.error('Erro', 'Ocorreu um erro ao tentar abrir a câmera.');
    }
}

// Open photo input with specific source
function openPhotoInput(source) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    // For mobile, use capture attribute to force camera or gallery
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        if (source === 'camera') {
            input.capture = 'environment'; // Force back camera
        } else {
            // For gallery on mobile, remove capture to allow gallery selection only
            input.removeAttribute('capture');
        }
    }
    
    input.addEventListener('change', handlePhotoSelection);
    input.click();
}

// Handle photo file input
function handlePhotoSelection(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        NotificationService.error('Tipo de arquivo inválido', 'Apenas imagens são aceitas.');
        return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        NotificationService.error('Arquivo muito grande', 'Máximo 5MB permitido.');
        return;
    }

    selectedPhotoFile = file;
    NotificationService.success('✅ Foto Selecionada', `${file.name} pronta para envio.`);

    // Preview image
    const reader = new FileReader();
    reader.onload = (event) => {
        profileAvatar.style.backgroundImage = `url('${event.target.result}')`;
        profileAvatar.textContent = '';
    };
    reader.onerror = () => {
        NotificationService.error('Erro ao processar', 'Não foi possível ler o arquivo.');
    };
    reader.readAsDataURL(file);
}

// Handle save button click
saveBtn.addEventListener('click', async () => {
    try {
        const firstName = nameInput.value.trim();
        const surname = surnameInput.value.trim();

        // Validate
        if (!firstName || !surname) {
            NotificationService.error('field_required');
            return;
        }

        // Show loading state
        showLoadingState();
        const originalText = saveBtn.querySelector('span').textContent;
        saveBtn.querySelector('span').textContent = 'Salvando...';
        NotificationService.loading('Processando', 'Suas alterações estão sendo salvas...');

        let profilePictureUrl = currentUser.profilePictureUrl || '';

        // Step 1: Upload photo if selected
        if (selectedPhotoFile) {
            try {
                NotificationService.loading('Enviando Foto', 'Aguarde enquanto sua foto é processada...');
                const uploadResponse = await UserService.uploadProfilePicture(currentUser.id, selectedPhotoFile);
                profilePictureUrl = uploadResponse.data?.imageUrl || uploadResponse.imageUrl || '';
                console.log('Upload response:', uploadResponse);
            } catch (error) {
                console.error('Upload error:', error);
                NotificationService.showError(error);
                throw error; // Re-throw para sair do fluxo
            }
        }

        // Step 2: Update user data com novo formato (id como GUID, com surname)
        const updatePayload = {
            id: currentUser.id,
            profilePictureUrl: profilePictureUrl,
            name: firstName,
            surname: surname,
            email: currentUser.email
        };

        NotificationService.loading('Salvando Dados', 'Atualizando suas informações...');
        await UserService.updateProfile(updatePayload);

        // Update session storage
        const session = AuthService.getUserSession();
        session.name = firstName;
        session.surname = surname;
        session.profilePictureUrl = profilePictureUrl;
        session.avatar_url = profilePictureUrl;
        localStorage.setItem('hyden_user_session', JSON.stringify(session));

        // Update current user
        currentUser.name = firstName;
        currentUser.surname = surname;
        currentUser.profilePictureUrl = profilePictureUrl;

        // Reset photo selection
        selectedPhotoFile = null;

        NotificationService.success('✅ Perfil Atualizado', 'Suas informações foram salvas com sucesso!');

    } catch (error) {
        console.error('Error saving profile:', error);
        // Erro já foi mostrado acima, apenas reseta o estado UI
        NotificationService.showError(error);
    } finally {
        hideLoadingState();
        const btn = document.getElementById('saveBtn');
        btn.querySelector('span').textContent = 'Salvar alterações';
    }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
