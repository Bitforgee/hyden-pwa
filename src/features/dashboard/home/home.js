import '../../../core/pwa.js';
import { AuthService } from '../../../core/services/auth-service.js';
import { PlantService } from '../../../core/services/plant-service.js';
import { StatusUtils } from '../../../core/utils/formatters.js';

// Verificar autenticação
AuthService.requireAuth();

// Elements
const welcomeMessageElement = document.getElementById('welcomeMessage'); // Elemento para a mensagem de boas-vindas
const profileEmail = document.getElementById('profileEmail'); // Este pode não ser usado aqui
const profileName = document.getElementById('profileName'); // Este pode não ser usado aqui
const plantsContainer = document.querySelector('.flex.overflow-x-auto .flex'); // Container do carrossel
const featuredPlantContainer = document.querySelector('.pt-4 .px-6'); // Container do destaque

// Initialize page
async function initializePage() {
    try {
        const user = AuthService.getUserSession();
        if (user && welcomeMessageElement) {
            welcomeMessageElement.textContent = `Olá, ${user.firstName}`;
        }

        // Setup User Avatar (Profile Picture or Initial)
        const userAvatar = document.getElementById('userAvatar');
        const userAvatarFallback = document.getElementById('userAvatarFallback');
        if (user && userAvatar) {
            if (user.avatar_url) {
                userAvatar.style.backgroundImage = `url("${user.avatar_url}")`;
                userAvatarFallback.classList.add('hidden'); // Esconder fallback
            } else {
                userAvatar.style.backgroundImage = 'none'; // Remover imagem de fundo
                userAvatar.classList.remove('bg-cover', 'bg-center', 'bg-no-repeat'); // Remover classes de imagem
                userAvatar.classList.add('bg-medium-green/60', 'flex', 'items-center', 'justify-center'); // Adicionar BG Verde com opacidade para fallback
                userAvatarFallback.textContent = user.firstName ? user.firstName.charAt(0).toUpperCase() : '';
                userAvatarFallback.classList.remove('hidden'); // Mostrar fallback
            }
        }


        // Setup Logout with Custom Modal
        const logoutBtn = document.getElementById('logoutBtn');
        const logoutModal = document.getElementById('logoutModal');
        const modalBackdrop = document.getElementById('modalBackdrop');
        const modalPanel = document.getElementById('modalPanel');
        const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
        const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

        function openModal() {
            if (!logoutModal) return;
            logoutModal.classList.remove('hidden');
            // Small delay to allow display:block to apply before opacity transition
            setTimeout(() => {
                modalBackdrop.classList.remove('opacity-0');
                modalPanel.classList.remove('scale-95', 'opacity-0');
                modalPanel.classList.add('scale-100', 'opacity-100');
            }, 10);
        }

        function closeModal() {
            if (!logoutModal) return;
            modalBackdrop.classList.add('opacity-0');
            modalPanel.classList.remove('scale-100', 'opacity-100');
            modalPanel.classList.add('scale-95', 'opacity-0');
            
            setTimeout(() => {
                logoutModal.classList.add('hidden');
            }, 300); // Match transition duration
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                openModal();
            });
        }

        if (cancelLogoutBtn) {
            cancelLogoutBtn.addEventListener('click', closeModal);
        }

        if (modalBackdrop) {
            modalBackdrop.addEventListener('click', closeModal);
        }

        if (confirmLogoutBtn) {
            confirmLogoutBtn.addEventListener('click', () => {
                // Feedback visual no botão
                const originalText = confirmLogoutBtn.textContent;
                confirmLogoutBtn.textContent = 'Saindo...';
                confirmLogoutBtn.disabled = true;
                
                // Pequeno delay para UX
                setTimeout(() => {
                    AuthService.logout();
                }, 500);
            });
        }

        await loadPlants();
    } catch (error) {
        console.error('Erro ao carregar home:', error);
    }
}

// Load plants
async function loadPlants() {
    const plants = await PlantService.getPlants();

    // Renderizar Carrossel (Minhas Plantas)
    if (plantsContainer) {
        plantsContainer.innerHTML = plants.slice(0, 5).map(plant => `
            <div class="flex-none w-[160px] sm:w-[200px] h-full">
                <div class="flex flex-col h-full rounded-xl bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 p-4 group cursor-pointer" onclick="window.location.href='../../plants/details/index.html?id=${plant.id}'">
                    <div class="w-full flex justify-between items-start mb-4">
                        <div class="w-16 h-16 sm:w-20 sm:h-20 bg-center bg-no-repeat bg-contain group-hover:scale-110 transition-transform duration-300"
                            role="img" aria-label="${plant.name}"
                            style='background-image: url("${plant.image}");'>
                        </div>
                        <div class="size-3 rounded-full bg-${StatusUtils.getStatusColor(plant.status)} mt-1 ring-2 ring-white dark:ring-gray-800"></div>
                    </div>
                    <div class="flex flex-col flex-1 justify-end gap-1">
                        <p class="text-gray-800 dark:text-gray-200 text-base sm:text-lg font-medium leading-normal truncate">${plant.name}</p>
                        <p class="text-gray-600 dark:text-gray-400 text-xl sm:text-2xl font-bold leading-normal">${plant.humidity}%</p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Renderizar Destaque (Primeira planta saudável ou a primeira da lista)
    const featured = plants.find(p => p.status === 'healthy') || plants[0];
    if (featured && featuredPlantContainer) {
        featuredPlantContainer.innerHTML = `
            <div class="flex flex-col md:flex-row items-stretch justify-start rounded-xl shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 overflow-hidden group">
                <!-- Image -->
                <div class="w-full md:w-1/2 lg:w-2/5 h-48 sm:h-64 md:h-auto bg-center bg-no-repeat bg-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                    role="img" aria-label="${featured.scientificName}"
                    style='background-image: url("${featured.image}");'>
                </div>
                
                <!-- Content -->
                <div class="w-full md:w-1/2 lg:w-3/5 flex flex-col justify-center p-6 sm:p-8 gap-4 sm:gap-6 relative z-10 bg-white dark:bg-gray-800">
                    <div class="flex justify-between items-start">
                        <h3 class="text-gray-800 dark:text-gray-200 text-xl sm:text-2xl font-bold leading-tight">
                            ${featured.scientificName}
                        </h3>
                        <button class="text-gray-400 hover:text-red-500 transition-colors focus:outline-none">
                            <span class="material-symbols-outlined text-3xl">favorite</span>
                        </button>
                    </div>
                    
                    <div class="space-y-3">
                        <div class="flex items-center gap-3">
                            <div class="flex items-center gap-2 bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full border border-green-100 dark:border-green-800">
                                <div class="size-2.5 rounded-full bg-${StatusUtils.getStatusColor(featured.status)} animate-pulse"></div>
                                <span class="text-green-700 dark:text-green-300 text-sm font-semibold">${StatusUtils.getStatusLabel(featured.status)}</span>
                            </div>
                            <span class="text-gray-400 dark:text-gray-600 text-sm">•</span>
                            <p class="text-gray-600 dark:text-gray-400 text-base font-medium">${featured.humidity}% Hidratada</p>
                        </div>
                        
                        <p class="text-gray-600 dark:text-gray-400 text-sm sm:text-base font-normal leading-relaxed">
                            Sua planta está com excelentes níveis de umidade e nutrientes.
                        </p>
                    </div>
                    
                    <button onclick="window.location.href='../../plants/details/index.html?id=${featured.id}'" 
                        class="flex w-full sm:w-auto mt-2 cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-8 bg-medium-green hover:bg-primary transition-colors text-white text-base font-bold shadow-lg hover:shadow-xl active:scale-95 transform duration-100">
                        <span>Ver detalhes completos</span>
                    </button>
                </div>
            </div>
        `;
    }
}

// Initialize
initializePage();