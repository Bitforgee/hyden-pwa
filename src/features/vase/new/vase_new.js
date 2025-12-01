/**
 * Vase Registration Page Handler
 * Manages the flow for adding new smart vases to the platform
 */

class VaseRegistrationManager {
  constructor() {
    this.currentStream = null;
    this.initializeEventListeners();
    this.setupActionHandlers();
  }

  /**
   * Initialize event listeners for option buttons
   */
  initializeEventListeners() {
    const optionButtons = document.querySelectorAll('.vase-option-btn');
    
    optionButtons.forEach(button => {
      button.addEventListener('click', (e) => this.handleOptionClick(e));
      button.addEventListener('touchstart', () => button.classList.add('active'));
      button.addEventListener('touchend', () => button.classList.remove('active'));
    });

    // Camera controls
    document.getElementById('close-camera-btn')?.addEventListener('click', () => this.closeCamera());
    document.getElementById('capture-photo-btn')?.addEventListener('click', () => this.capturePhoto());
  }

  /**
   * Handle option button clicks
   * @param {Event} event - Click event
   */
  handleOptionClick(event) {
    const button = event.currentTarget;
    const action = button.dataset.action;
    
    this.triggerAction(action);
  }

  /**
   * Setup handlers for each action type
   */
  setupActionHandlers() {
    this.handlers = {
      'scan-qr': () => this.handleScanQR(),
      'gallery-qr': () => this.handleGalleryQR(),
    };
  }

  /**
   * Trigger the appropriate action
   * @param {string} action - Action type to trigger
   */
  triggerAction(action) {
    if (this.handlers[action]) {
      this.handlers[action]();
    }
  }

  /**
   * Detect if running on mobile device
   */
  isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  /**
   * Handle QR code scanning via camera
   */
  async handleScanQR() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Câmera não suportada neste dispositivo');
        return;
      }

      const constraints = {
        video: {
          facingMode: this.isMobileDevice() ? 'environment' : 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.currentStream = stream;

      // Show camera view
      const video = document.getElementById('camera-video');
      const cameraContainer = document.getElementById('camera-container');
      const optionsContainer = document.getElementById('options-container');

      video.srcObject = stream;
      cameraContainer.classList.remove('hidden');
      optionsContainer.classList.add('hidden');
      
    } catch (error) {
      console.error('Erro ao acessar câmera:', error);
      
      if (error.name === 'NotAllowedError') {
        alert('Permissão de câmera negada. Verifique as configurações do seu dispositivo.');
      } else if (error.name === 'NotFoundError') {
        alert('Nenhuma câmera encontrada no dispositivo.');
      } else if (error.name === 'NotReadableError') {
        alert('A câmera está sendo usada por outro aplicativo.');
      } else {
        alert('Não foi possível acessar a câmera.');
      }
    }
  }

  /**
   * Close camera and return to options
   */
  closeCamera() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => track.stop());
      this.currentStream = null;
    }

    const cameraContainer = document.getElementById('camera-container');
    const optionsContainer = document.getElementById('options-container');
    const video = document.getElementById('camera-video');

    video.srcObject = null;
    cameraContainer.classList.add('hidden');
    optionsContainer.classList.remove('hidden');
  }

  /**
   * Capture photo from camera
   */
  capturePhoto() {
    const video = document.getElementById('camera-video');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/png');
    sessionStorage.setItem('qrImageData', imageData);
    
    this.closeCamera();
    window.location.href = '../qr_code/scanner/index.html?source=camera';
  }

  /**
   * Handle QR code selection from gallery
   */
  handleGalleryQR() {
    try {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.multiple = false;

      // On mobile devices, set capture to open gallery/camera
      if (this.isMobileDevice()) {
        // Don't use capture attribute - let the system open gallery by default
        // Remove capture to trigger gallery picker on iOS/Android
      }

      // Handle file selection
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
          console.log('Arquivo selecionado:', file.name);
          
          try {
            const reader = new FileReader();
            reader.onload = (event) => {
              sessionStorage.setItem('qrImageData', event.target.result);
              window.location.href = '../qr_code/scanner/index.html?source=gallery';
            };
            reader.readAsDataURL(file);
          } catch (error) {
            console.error('Erro ao processar arquivo:', error);
            alert('Erro ao processar a imagem. Tente novamente.');
          }
        }
      });

      // Trigger file picker (opens gallery on mobile, file explorer on desktop)
      fileInput.click();
    } catch (error) {
      console.error('Erro ao abrir galeria:', error);
      alert('Não foi possível abrir a galeria.');
    }
  }

  /**
   * Clean up resources (called on page unload)
   */
  cleanup() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => track.stop());
    }
  }
}

/**
 * Initialize on DOM content loaded
 */
let vaseManager;
document.addEventListener('DOMContentLoaded', () => {
  vaseManager = new VaseRegistrationManager();
});

/**
 * Cleanup on page unload
 */
window.addEventListener('beforeunload', () => {
  if (vaseManager) {
    vaseManager.cleanup();
  }
});
