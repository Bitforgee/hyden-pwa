/**
 * Simple QR Code Scanner and Setup Flow for IoT Plant Device
 * Simplified workflow without Access Point
 */

class VaseSetupFlow {
  constructor() {
    this.deviceId = null;
    this.currentStep = 'decode';
    this.setupData = {
      wifiSsid: null,
      wifiPassword: null,
      plantName: null,
      plantType: null
    };
    this.userId = this.getUserId();
    this.initialize();
  }

  /**
   * Get or generate userId from localStorage
   */
  getUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Date.now();
      localStorage.setItem('userId', userId);
    }
    return userId;
  }

  /**
   * Initialize the flow
   */
  async initialize() {
    try {
      await this.decodeQRFromImage();
    } catch (error) {
      console.error('Erro ao inicializar:', error);
      this.showError('Erro ao processar QR Code. Tente novamente.');
    }
  }

  /**
   * Decode QR code from captured image
   */
  async decodeQRFromImage() {
    const imageData = sessionStorage.getItem('qrImageData');

    if (!imageData) {
      this.showError('Nenhuma imagem foi capturada. Tente novamente.');
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const img = new Image();
      img.onload = () => {
        const canvas = document.getElementById('decode-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          this.parseQRData(code.data);
        } else {
          this.showError(
            'Não foi possível ler o QR Code. Certifique-se de que a imagem está clara e tente novamente.'
          );
        }
      };
      img.onerror = () => {
        this.showError('Erro ao carregar a imagem. Tente novamente.');
      };
      img.src = imageData;
    } catch (error) {
      console.error('Erro ao decodificar QR:', error);
      this.showError('Erro ao processar QR Code.');
    }
  }

  /**
   * Parse and validate QR code data
   */
  parseQRData(data) {
    try {
      let parsed;
      try {
        parsed = JSON.parse(data);
      } catch {
        parsed = { deviceId: data };
      }

      if (!parsed.deviceId) {
        this.showError('QR Code não contém o ID do dispositivo válido.');
        return;
      }

      this.deviceId = parsed.deviceId;
      this.showStep1Confirmation();
    } catch (error) {
      console.error('Erro ao validar QR:', error);
      this.showError('Formato de QR Code inválido.');
    }
  }

  /**
   * Step 1: Show device ID and ask for confirmation
   */
  showStep1Confirmation() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '1/4';
    content.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'p-4 sm:p-6 rounded-2xl bg-medium-green/10 dark:bg-medium-green/20 border border-medium-green/30 dark:border-medium-green/40';
    card.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-medium-green text-2xl flex-shrink-0">verified_user</span>
        <div>
          <p class="font-semibold text-deep-green dark:text-gray-100">Dispositivo Detectado</p>
          <p class="text-sm text-gray-700 dark:text-gray-300 mt-2">Confirme o ID do dispositivo para prosseguir.</p>
        </div>
      </div>
    `;
    content.appendChild(card);

    const infoBox = document.createElement('div');
    infoBox.className = 'p-4 sm:p-6 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700';
    infoBox.innerHTML = `
      <div>
        <label class="text-xs font-semibold uppercase text-gray-600 dark:text-gray-400">ID do Dispositivo</label>
        <p class="mt-2 text-lg font-mono text-deep-green dark:text-medium-green break-all">${this.deviceId}</p>
      </div>
    `;
    content.appendChild(infoBox);

    const buttons = document.createElement('div');
    buttons.className = 'flex gap-3';
    buttons.innerHTML = `
      <button id="cancel-btn" class="px-6 py-3 rounded-lg bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors flex-1">
        Cancelar
      </button>
      <button id="confirm-btn" class="px-6 py-3 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
        <span class="material-symbols-outlined">check_circle</span>Configurar
      </button>
    `;
    content.appendChild(buttons);

    document.getElementById('confirm-btn').onclick = () => this.showStep2WiFiForm();
    document.getElementById('cancel-btn').onclick = () => this.goBack();

    this.switchStep('step-setup');
  }

  /**
   * Step 2: Collect WiFi credentials
   */
  showStep2WiFiForm() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '2/4';
    content.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'p-4 sm:p-6 rounded-2xl bg-medium-green/10 dark:bg-medium-green/20 border border-medium-green/30 dark:border-medium-green/40';
    card.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-medium-green text-2xl flex-shrink-0">wifi</span>
        <div>
          <p class="font-semibold text-deep-green dark:text-gray-100">Dados do Wi-Fi da Casa</p>
          <p class="text-sm text-gray-700 dark:text-gray-300 mt-2">Insira as informações de conexão da sua rede Wi-Fi.</p>
        </div>
      </div>
    `;
    content.appendChild(card);

    const form = document.createElement('form');
    form.className = 'flex flex-col gap-4';
    form.innerHTML = `
      <div>
        <label class="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-2">
          Nome da Rede (SSID)
        </label>
        <input 
          type="text" 
          id="wifi-ssid" 
          placeholder="Ex: MeuWiFi" 
          class="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-deep-green"
          required
        >
      </div>
      <div>
        <label class="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-2">
          Senha do Wi-Fi
        </label>
        <input 
          type="password" 
          id="wifi-password" 
          placeholder="Sua senha" 
          class="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-deep-green"
          required
        >
      </div>
      <div class="flex gap-3 pt-2">
        <button type="button" id="back-btn-step2" class="px-6 py-2 rounded-lg bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors flex-1">
          Voltar
        </button>
        <button type="submit" class="px-6 py-2 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
          <span class="material-symbols-outlined">check_circle</span>Próximo
        </button>
      </div>
    `;

    content.appendChild(form);

    document.getElementById('back-btn-step2').addEventListener('click', () => this.showStep1Confirmation());

    form.onsubmit = async (e) => {
      e.preventDefault();
      const ssid = document.getElementById('wifi-ssid').value.trim();
      const password = document.getElementById('wifi-password').value.trim();

      if (!ssid || !password) {
        alert('Por favor, preencha todos os campos.');
        return;
      }

      this.setupData.wifiSsid = ssid;
      this.setupData.wifiPassword = password;
      await this.sendWiFiSetup();
    };
  }

  /**
   * Step 3: Send WiFi setup to API
   */
  async sendWiFiSetup() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '3/4';
    content.innerHTML = '';

    const loadingCard = document.createElement('div');
    loadingCard.className = 'flex flex-col items-center gap-4 py-8';
    loadingCard.innerHTML = `
      <div class="w-12 h-12 rounded-full bg-medium-green/20 dark:bg-medium-green/30 flex items-center justify-center animate-spin">
        <div class="w-8 h-8 rounded-full border-2 border-medium-green border-t-deep-green"></div>
      </div>
      <p class="text-center text-gray-600 dark:text-gray-400">Enviando configurações...</p>
    `;
    content.appendChild(loadingCard);

    try {
      const response = await fetch('/api/devices/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: this.deviceId,
          wifiSsid: this.setupData.wifiSsid,
          wifiPassword: this.setupData.wifiPassword,
          userId: this.userId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      this.showStep3Success();
    } catch (error) {
      console.error('Erro ao enviar configurações:', error);
      this.showStep3Error(error.message);
    }
  }

  /**
   * Step 3: Show success and ask to register plant
   */
  showStep3Success() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '3/4';
    content.innerHTML = '';

    const successCard = document.createElement('div');
    successCard.className = 'p-4 sm:p-6 rounded-2xl bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800';
    successCard.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-green-600 dark:text-green-400 text-2xl flex-shrink-0">check_circle</span>
        <div>
          <p class="font-semibold text-green-900 dark:text-green-200">Wi-Fi Configurado com Sucesso!</p>
          <p class="text-sm text-green-800 dark:text-green-300 mt-2">As informações foram enviadas. O dispositivo buscará essas configurações ao ligar e tentará se conectar automaticamente.</p>
        </div>
      </div>
    `;
    content.appendChild(successCard);

    const infoCard = document.createElement('div');
    infoCard.className = 'p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 mt-4';
    infoCard.innerHTML = `
      <p class="text-sm text-blue-900 dark:text-blue-200">
        <strong>Próxima etapa:</strong> Você pode agora cadastrar a planta associada a este vaso.
      </p>
    `;
    content.appendChild(infoCard);

    const buttons = document.createElement('div');
    buttons.className = 'flex gap-3 mt-4';
    buttons.innerHTML = `
      <button id="skip-plant-btn" class="px-6 py-3 rounded-lg bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors flex-1">
        Pular
      </button>
      <button id="add-plant-btn" class="px-6 py-3 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
        <span class="material-symbols-outlined">add</span>Cadastrar Planta
      </button>
    `;
    content.appendChild(buttons);

    document.getElementById('skip-plant-btn').addEventListener('click', () => this.showComplete());
    document.getElementById('add-plant-btn').addEventListener('click', () => this.showStep4PlantForm());
  }

  /**
   * Step 3: Show error
   */
  showStep3Error(error) {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '3/4';
    content.innerHTML = '';

    const errorCard = document.createElement('div');
    errorCard.className = 'p-4 sm:p-6 rounded-2xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800';
    errorCard.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-red-600 dark:text-red-400 text-2xl flex-shrink-0">error</span>
        <div>
          <p class="font-semibold text-red-900 dark:text-red-200">Erro ao Configurar Wi-Fi</p>
          <p class="text-sm text-red-800 dark:text-red-300 mt-2">${error}</p>
        </div>
      </div>
    `;
    content.appendChild(errorCard);

    const buttons = document.createElement('div');
    buttons.className = 'flex gap-3 mt-4';
    buttons.innerHTML = `
      <button id="retry-btn" class="px-6 py-3 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
        <span class="material-symbols-outlined">refresh</span>Tentar Novamente
      </button>
    `;
    content.appendChild(buttons);

    document.getElementById('retry-btn').addEventListener('click', () => this.showStep2WiFiForm());
  }

  /**
   * Step 4: Plant registration form
   */
  showStep4PlantForm() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '4/4';
    content.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'p-4 sm:p-6 rounded-2xl bg-medium-green/10 dark:bg-medium-green/20 border border-medium-green/30 dark:border-medium-green/40';
    card.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-medium-green text-2xl flex-shrink-0">local_florist</span>
        <div>
          <p class="font-semibold text-deep-green dark:text-gray-100">Cadastre sua Planta</p>
          <p class="text-sm text-gray-700 dark:text-gray-300 mt-2">Associe uma planta a este dispositivo.</p>
        </div>
      </div>
    `;
    content.appendChild(card);

    const form = document.createElement('form');
    form.className = 'flex flex-col gap-4';
    form.innerHTML = `
      <div>
        <label class="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-2">
          Nome da Planta
        </label>
        <input 
          type="text" 
          id="plant-name" 
          placeholder="Ex: Meu Suculento" 
          class="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-deep-green"
          required
        >
      </div>
      <div>
        <label class="text-sm font-semibold text-gray-700 dark:text-gray-300 block mb-2">
          Tipo de Planta
        </label>
        <select 
          id="plant-type" 
          class="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-deep-green cursor-pointer"
          required
        >
          <option value="">Selecionar tipo...</option>
          <option value="succulent">Suculenta</option>
          <option value="herb">Erva Aromática</option>
          <option value="flower">Flor</option>
          <option value="vegetable">Vegetal</option>
          <option value="other">Outro</option>
        </select>
      </div>
      <div class="flex gap-3 pt-2">
        <button type="button" id="back-btn-step4" class="px-6 py-2 rounded-lg bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors flex-1">
          Voltar
        </button>
        <button type="submit" class="px-6 py-2 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
          <span class="material-symbols-outlined">check_circle</span>Concluir
        </button>
      </div>
    `;

    content.appendChild(form);

    document.getElementById('back-btn-step4').addEventListener('click', () => this.showStep3Success());

    form.onsubmit = async (e) => {
      e.preventDefault();
      const plantName = document.getElementById('plant-name').value.trim();
      const plantType = document.getElementById('plant-type').value.trim();

      if (!plantName || !plantType) {
        alert('Por favor, preencha todos os campos.');
        return;
      }

      this.setupData.plantName = plantName;
      this.setupData.plantType = plantType;
      await this.sendPlantSetup();
    };
  }

  /**
   * Send plant setup to API
   */
  async sendPlantSetup() {
    const content = document.getElementById('setup-content');

    const loadingCard = document.createElement('div');
    loadingCard.className = 'flex flex-col items-center gap-4 py-8';
    loadingCard.innerHTML = `
      <div class="w-12 h-12 rounded-full bg-medium-green/20 dark:bg-medium-green/30 flex items-center justify-center animate-spin">
        <div class="w-8 h-8 rounded-full border-2 border-medium-green border-t-deep-green"></div>
      </div>
      <p class="text-center text-gray-600 dark:text-gray-400">Cadastrando planta...</p>
    `;
    content.innerHTML = '';
    content.appendChild(loadingCard);

    try {
      const response = await fetch('/api/plants/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: this.deviceId,
          name: this.setupData.plantName,
          type: this.setupData.plantType,
          userId: this.userId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      this.showComplete();
    } catch (error) {
      console.error('Erro ao cadastrar planta:', error);
      this.showStep4Error(error.message);
    }
  }

  /**
   * Step 4: Show error
   */
  showStep4Error(error) {
    const content = document.getElementById('setup-content');
    content.innerHTML = '';

    const errorCard = document.createElement('div');
    errorCard.className = 'p-4 sm:p-6 rounded-2xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800';
    errorCard.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-red-600 dark:text-red-400 text-2xl flex-shrink-0">error</span>
        <div>
          <p class="font-semibold text-red-900 dark:text-red-200">Erro ao Cadastrar Planta</p>
          <p class="text-sm text-red-800 dark:text-red-300 mt-2">${error}</p>
        </div>
      </div>
    `;
    content.appendChild(errorCard);

    const buttons = document.createElement('div');
    buttons.className = 'flex gap-3 mt-4';
    buttons.innerHTML = `
      <button id="retry-plant-btn" class="px-6 py-3 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1">
        Tentar Novamente
      </button>
      <button id="skip-plant-error-btn" class="px-6 py-3 rounded-lg bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors flex-1">
        Pular
      </button>
    `;
    content.appendChild(buttons);

    document.getElementById('retry-plant-btn').addEventListener('click', () => this.showStep4PlantForm());
    document.getElementById('skip-plant-error-btn').addEventListener('click', () => this.showComplete());
  }

  /**
   * Final step: Complete setup
   */
  showComplete() {
    const content = document.getElementById('setup-content');
    const progress = document.getElementById('setup-step-count');

    progress.textContent = '✓';

    content.innerHTML = '';

    const completeCard = document.createElement('div');
    completeCard.className = 'p-6 rounded-2xl bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800';
    completeCard.innerHTML = `
      <div class="flex gap-3 items-start">
        <span class="material-symbols-outlined text-green-600 dark:text-green-400 text-4xl flex-shrink-0">check_circle</span>
        <div>
          <p class="font-bold text-green-900 dark:text-green-200 text-lg">Configuração Concluída!</p>
          <p class="text-sm text-green-800 dark:text-green-300 mt-2">Seu dispositivo está pronto para uso.</p>
        </div>
      </div>
    `;
    content.appendChild(completeCard);

    const summaryCard = document.createElement('div');
    summaryCard.className = 'p-4 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 mt-4 space-y-2 text-sm';
    summaryCard.innerHTML = `
      <div class="flex justify-between">
        <span class="text-gray-600 dark:text-gray-400">ID do Dispositivo:</span>
        <span class="font-mono text-gray-900 dark:text-gray-100">${this.deviceId}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-600 dark:text-gray-400">Wi-Fi:</span>
        <span class="font-mono text-gray-900 dark:text-gray-100">${this.setupData.wifiSsid}</span>
      </div>
      ${this.setupData.plantName ? `
        <div class="flex justify-between">
          <span class="text-gray-600 dark:text-gray-400">Planta:</span>
          <span class="font-mono text-gray-900 dark:text-gray-100">${this.setupData.plantName}</span>
        </div>
      ` : ''}
    `;
    content.appendChild(summaryCard);

    const infoCard = document.createElement('div');
    infoCard.className = 'p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 mt-4 text-sm text-blue-900 dark:text-blue-200';
    infoCard.innerHTML = `
      <strong>Próximos passos:</strong><br>
      1. Conecte o dispositivo à energia<br>
      2. O dispositivo se conectará automaticamente ao Wi-Fi informado<br>
      3. Você receberá notificação quando estiver online
    `;
    content.appendChild(infoCard);

    const buttons = document.createElement('div');
    buttons.className = 'flex gap-3 mt-6';
    buttons.innerHTML = `
      <button id="home-btn" class="px-6 py-3 rounded-lg bg-deep-green text-white font-semibold hover:bg-medium-green transition-colors flex-1 flex items-center justify-center gap-2">
        <span class="material-symbols-outlined">home</span>Voltar para Casa
      </button>
    `;
    content.appendChild(buttons);

    document.getElementById('home-btn').addEventListener('click', () => {
      sessionStorage.removeItem('qrImageData');
      window.location.href = '../../index.html';
    });
  }

  /**
   * Show error step
   */
  showError(message) {
    document.getElementById('error-message').textContent = message;

    const tryAgainBtn = document.getElementById('try-again-btn');
    tryAgainBtn.onclick = () => {
      sessionStorage.removeItem('qrImageData');
      window.location.href = '../../new/index.html';
    };

    this.switchStep('step-error');
  }

  /**
   * Switch visible step
   */
  switchStep(stepId) {
    document.querySelectorAll('.scanner-step').forEach(step => {
      step.classList.remove('active');
      step.classList.add('hidden');
    });

    const step = document.getElementById(stepId);
    if (step) {
      step.classList.remove('hidden');
      step.classList.add('active');
    }
  }

  /**
   * Go back to initial state
   */
  goBack() {
    sessionStorage.removeItem('qrImageData');
    window.location.href = '../../new/index.html';
  }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  new VaseSetupFlow();
});
