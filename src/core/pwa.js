import { registerSW } from 'virtual:pwa-register'

// Estado
let deferredPrompt = null;
const isIos = /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
const isInStandaloneMode = ('standalone' in window.navigator) && (window.navigator.standalone);

// Helper para verificar se já está instalado
function isPwaInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || isInStandaloneMode;
}

// Configuração do SW
const updateSW = registerSW({
    onNeedRefresh() {
        if (confirm('Nova versão disponível! Deseja atualizar?')) {
            updateSW(true);
        }
    },
    onOfflineReady() {
        console.log('App pronto para funcionar offline');
    },
});

function createInstallUI() {
    // Se já estiver instalado, não faz nada
    if (isPwaInstalled()) return;

    // Criar elementos UI
    const container = document.createElement('div');
    container.id = 'pwa-install-banner';
    // Design flutuante estilo Toast, posicionado no canto inferior direito em desktop
    // e centralizado na parte inferior em mobile.
    container.className = 'fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 transform transition-all duration-500 translate-y-[150%] opacity-0 flex items-center gap-4';
    
    const content = `
        <div class="flex-shrink-0 bg-medium-green/10 p-2.5 rounded-xl">
            <span class="material-symbols-outlined text-medium-green text-2xl">install_mobile</span>
        </div>
        <div class="flex-1 min-w-0">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white truncate">Instalar App</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 truncate">Acesso rápido e offline</p>
        </div>
        <div class="flex items-center gap-3">
            <button id="pwa-close-btn" class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                <span class="material-symbols-outlined text-xl">close</span>
            </button>
            <button id="pwa-install-action-btn" class="bg-medium-green hover:bg-opacity-90 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-md shadow-medium-green/20 transition-all active:scale-95 whitespace-nowrap">
                Instalar
            </button>
        </div>
    `;

    container.innerHTML = content;
    document.body.appendChild(container);

    // Event Listeners
    document.getElementById('pwa-close-btn').addEventListener('click', dismissInstallBanner);
    document.getElementById('pwa-install-action-btn').addEventListener('click', handleInstallClick);

    // Mostrar o banner após um delay
    setTimeout(() => {
        showInstallBanner();
    }, 4000);
}

function showInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    // Verifica se o usuário já dispensou anteriormente
    if (banner && !localStorage.getItem('pwa_install_dismissed')) {
        banner.classList.remove('translate-y-[150%]', 'opacity-0');
    }
}

function dismissInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) {
        banner.classList.add('translate-y-[150%]', 'opacity-0');
        // Salva a preferência do usuário para não mostrar novamente nesta sessão/período
        localStorage.setItem('pwa_install_dismissed', 'true'); 
        
        // Opcional: Remover do DOM após a animação para limpar recursos
        setTimeout(() => {
            banner.remove();
        }, 500);
    }
}

function handleInstallClick() {
    if (isIos) {
        showIosInstructions();
    } else if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('Usuário aceitou a instalação do A2HS');
            }
            deferredPrompt = null;
            dismissInstallBanner();
        });
    }
}

function showIosInstructions() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in';
    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };

    modal.innerHTML = `
        <div class="bg-white dark:bg-gray-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-slide-up relative">
            <button onclick="this.closest('.fixed').remove()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <span class="material-symbols-outlined">close</span>
            </button>
            
            <div class="text-center mb-6">
                <div class="mx-auto bg-gray-100 dark:bg-gray-700 w-16 h-16 rounded-xl flex items-center justify-center mb-4">
                    <span class="material-symbols-outlined text-3xl text-gray-600 dark:text-gray-300">ios_share</span>
                </div>
                <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2">Instalar no iPhone</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">Siga os passos abaixo para adicionar o Hyden à sua tela de início.</p>
            </div>

            <div class="space-y-4">
                <div class="flex items-start gap-3 text-left">
                    <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-medium-green/10 text-medium-green text-xs font-bold">1</span>
                    <p class="text-sm text-gray-600 dark:text-gray-300">Toque no botão <span class="font-bold">Compartilhar</span> na barra inferior do Safari.</p>
                </div>
                <div class="flex items-start gap-3 text-left">
                    <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-medium-green/10 text-medium-green text-xs font-bold">2</span>
                    <p class="text-sm text-gray-600 dark:text-gray-300">Role para baixo e selecione <span class="font-bold">Adicionar à Tela de Início</span>.</p>
                </div>
                <div class="flex items-start gap-3 text-left">
                    <span class="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-medium-green/10 text-medium-green text-xs font-bold">3</span>
                    <p class="text-sm text-gray-600 dark:text-gray-300">Toque em <span class="font-bold">Adicionar</span> no canto superior direito.</p>
                </div>
            </div>
            
            <div class="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                <p class="text-xs text-center text-gray-400">Isso permite que você use o app em tela cheia e offline.</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Inicialização
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Se não for iOS (que sempre mostra se não instalado) e capturamos o evento, mostramos a UI
    if (!isIos && !isPwaInstalled()) {
        createInstallUI();
    }
});

// Para iOS, verificamos no load se deve mostrar
window.addEventListener('load', () => {
    if (isIos && !isPwaInstalled()) {
        createInstallUI();
    }
});

window.addEventListener('appinstalled', () => {
    console.log('PWA instalado com sucesso');
    dismissInstallBanner();
});