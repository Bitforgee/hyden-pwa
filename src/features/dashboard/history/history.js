import '../../../core/pwa.js';
import { IrrigationHistoryService } from '../../../core/services/irrigation-history-service.js';
import { AuthService } from '../../../core/services/auth-service.js';

// Verifica autenticação
AuthService.requireAuth();

// Elementos da página
const historyContainer = document.getElementById('historyContainer');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const errorState = document.getElementById('errorState');

/**
 * Carrega o histórico de irrigações do usuário
 */
async function loadHistory() {
    showLoading();
    
    try {
        const history = await IrrigationHistoryService.getHistory();
        
        if (!history || history.length === 0) {
            showEmptyState();
            return;
        }

        renderHistory(history);
    } catch (error) {
        console.error('Erro ao carregar histórico:', error);
        showErrorState();
    }
}

/**
 * Renderiza a lista de irrigações
 */
function renderHistory(history) {
    hideAllStates();
    historyContainer.classList.remove('hidden');
    historyContainer.innerHTML = '';

    history.forEach((irrigation, index) => {
        const potName = IrrigationHistoryService.getPotName(irrigation);
        const time = IrrigationHistoryService.formatIrrigationTime(irrigation.timestamp || irrigation.createdAt);
        const waterAmount = IrrigationHistoryService.formatWaterAmount(irrigation.waterAmount);

        const historyHTML = `
            <div class="history-item flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700" 
                 style="animation-delay: ${index * 0.1}s;">
                <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400">
                    <span class="material-symbols-outlined text-xl">water_drop</span>
                </div>
                <div class="flex flex-col justify-center flex-1 min-w-0">
                    <p class="text-gray-800 dark:text-gray-100 text-base font-medium leading-tight truncate">${potName}</p>
                    <p class="text-gray-500 dark:text-gray-400 text-sm font-normal mt-0.5">${time}</p>
                </div>
                ${waterAmount ? `<span class="shrink-0 text-xs font-medium text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-full">${waterAmount}</span>` : ''}
            </div>
        `;

        historyContainer.insertAdjacentHTML('beforeend', historyHTML);
    });
}

/**
 * Estados da UI
 */
function showLoading() {
    hideAllStates();
    loadingState.classList.remove('hidden');
}

function showEmptyState() {
    hideAllStates();
    emptyState.classList.remove('hidden');
}

function showErrorState() {
    hideAllStates();
    errorState.classList.remove('hidden');
}

function hideAllStates() {
    loadingState.classList.add('hidden');
    emptyState.classList.add('hidden');
    errorState.classList.add('hidden');
    historyContainer.classList.add('hidden');
}

/**
 * Função para tentar novamente
 */
window.retryLoadHistory = loadHistory;

// Inicializa a página
loadHistory();
