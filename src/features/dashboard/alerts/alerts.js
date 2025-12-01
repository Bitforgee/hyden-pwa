import '../../../core/pwa.js';
import { AlertService } from '../../../core/services/alert-service.js';
import { AuthService } from '../../../core/services/auth-service.js';

// Verifica autenticação
AuthService.requireAuth();

// Elementos da página
const alertsContainer = document.getElementById('alertsContainer');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const errorState = document.getElementById('errorState');

/**
 * Carrega as notificações do usuário
 */
async function loadNotifications() {
    showLoading();
    
    try {
        const notifications = await AlertService.getNotifications();
        
        if (!notifications || notifications.length === 0) {
            showEmptyState();
            return;
        }

        renderNotifications(notifications);
    } catch (error) {
        console.error('Erro ao carregar notificações:', error);
        showErrorState();
    }
}

/**
 * Renderiza a lista de notificações
 */
function renderNotifications(notifications) {
    hideAllStates();
    alertsContainer.classList.remove('hidden');
    alertsContainer.innerHTML = '';

    notifications.forEach((notification, index) => {
        const style = AlertService.getNotificationStyle(notification.type, notification.isRead);
        const icon = AlertService.getNotificationIcon(notification.type, notification.title);
        const time = AlertService.formatNotificationTime(notification.sentAt || notification.createdAt);

        const alertHTML = `
            <div class="alert-item flex w-full items-center gap-4 rounded-2xl ${style.bgClass} p-4 border ${style.borderClass} shadow-sm ${style.opacity}" 
                 style="animation-delay: ${index * 0.1}s;">
                <div class="flex size-12 shrink-0 items-center justify-center rounded-full ${style.iconBgClass} ${style.iconTextClass} shadow-md">
                    <span class="material-symbols-outlined text-2xl">${icon}</span>
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-base font-bold text-gray-800 dark:text-gray-100 leading-tight truncate">${notification.title}</p>
                    <p class="text-xs ${style.subtitleClass} mt-0.5 font-medium">${notification.message}</p>
                </div>
                <p class="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">${time}</p>
            </div>
        `;

        alertsContainer.insertAdjacentHTML('beforeend', alertHTML);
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
    alertsContainer.classList.add('hidden');
}

/**
 * Função para tentar novamente
 */
window.retryLoadNotifications = loadNotifications;

// Inicializa a página
loadNotifications();
