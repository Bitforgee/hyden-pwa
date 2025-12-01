import { ApiClient } from './api-client.js';
import { AuthService } from './auth-service.js';
import { AppConfig } from '../config/app-config.js';

/**
 * Serviço para gerenciar alertas/notificações do usuário
 */
export class AlertService {
    
    /**
     * Busca todas as notificações do usuário
     * @returns {Promise<Array>} Lista de notificações
     */
    static async getNotifications() {
        const session = AuthService.getUserSession();
        
        if (!session?.id) {
            throw new Error('Usuário não autenticado');
        }

        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 800));
            return this._getMockNotifications();
        }

        try {
            const response = await ApiClient.get(`/v1/notifications/${session.id}`);
            return response.data || [];
        } catch (error) {
            // Se retornar 404, significa que não há notificações
            if (error.message?.includes('404') || error.message?.includes('Not Found') || error.message?.includes('not found')) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Retorna dados mockados para desenvolvimento
     */
    static _getMockNotifications() {
        return [
            {
                id: '1',
                userId: 'u_12345',
                isRead: false,
                title: 'Sensor desconectado',
                message: 'Ação necessária',
                type: 2, // critical
                sentAt: new Date().toISOString(),
                status: 0,
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                userId: 'u_12345',
                isRead: false,
                title: 'Nível de água baixo',
                message: 'Repor reservatório',
                type: 1, // warning
                sentAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                status: 0,
                createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
            },
            {
                id: '3',
                userId: 'u_12345',
                isRead: true,
                title: 'Solo muito seco',
                message: 'Regar planta',
                type: 1, // warning
                sentAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                status: 1,
                createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '4',
                userId: 'u_12345',
                isRead: true,
                title: 'Bateria do sensor baixa',
                message: 'Resolvido',
                type: 0, // info
                sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                status: 1,
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }

    /**
     * Mapeia o tipo de notificação para configurações visuais
     * @param {number} type - Tipo da notificação (0=info, 1=warning, 2=critical)
     * @param {boolean} isRead - Se a notificação foi lida
     */
    static getNotificationStyle(type, isRead) {
        if (isRead) {
            return {
                bgClass: 'bg-white dark:bg-gray-800',
                borderClass: 'border-gray-100 dark:border-gray-700',
                iconBgClass: 'bg-gray-100 dark:bg-gray-700',
                iconTextClass: 'text-gray-500 dark:text-gray-400',
                subtitleClass: 'text-gray-400',
                opacity: 'opacity-70'
            };
        }

        switch (type) {
            case 2: // Critical
                return {
                    bgClass: 'bg-red-50 dark:bg-red-900/20',
                    borderClass: 'border-red-100 dark:border-red-900/30',
                    iconBgClass: 'bg-status-critical',
                    iconTextClass: 'text-white',
                    subtitleClass: 'text-status-critical',
                    opacity: ''
                };
            case 1: // Warning
                return {
                    bgClass: 'bg-yellow-50 dark:bg-yellow-900/20',
                    borderClass: 'border-yellow-100 dark:border-yellow-900/30',
                    iconBgClass: 'bg-status-warning',
                    iconTextClass: 'text-gray-900',
                    subtitleClass: 'text-yellow-700 dark:text-yellow-400',
                    opacity: ''
                };
            default: // Info
                return {
                    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
                    borderClass: 'border-blue-100 dark:border-blue-900/30',
                    iconBgClass: 'bg-blue-500',
                    iconTextClass: 'text-white',
                    subtitleClass: 'text-blue-700 dark:text-blue-400',
                    opacity: ''
                };
        }
    }

    /**
     * Retorna o ícone apropriado para o tipo de notificação
     * @param {number} type - Tipo da notificação
     * @param {string} title - Título para inferir ícone contextual
     */
    static getNotificationIcon(type, title = '') {
        const lowerTitle = title.toLowerCase();
        
        if (lowerTitle.includes('sensor') || lowerTitle.includes('desconectado')) {
            return 'signal_disconnected';
        }
        if (lowerTitle.includes('água') || lowerTitle.includes('water')) {
            return 'water_drop';
        }
        if (lowerTitle.includes('solo') || lowerTitle.includes('soil')) {
            return 'grass';
        }
        if (lowerTitle.includes('bateria') || lowerTitle.includes('battery')) {
            return 'battery_alert';
        }
        if (lowerTitle.includes('temperatura') || lowerTitle.includes('temperature')) {
            return 'thermostat';
        }
        if (lowerTitle.includes('luz') || lowerTitle.includes('light')) {
            return 'light_mode';
        }

        // Ícones padrão por tipo
        switch (type) {
            case 2: return 'error';
            case 1: return 'warning';
            default: return 'info';
        }
    }

    /**
     * Formata a data/hora da notificação
     * @param {string} dateString - Data ISO
     */
    static formatNotificationTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        // Menos de 1 hora
        if (diffMins < 60) {
            return diffMins <= 1 ? 'Agora' : `${diffMins} min`;
        }

        // Menos de 24 horas - mostra hora
        if (diffHours < 24) {
            return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        }

        // Ontem
        if (diffDays === 1) {
            return 'Ontem';
        }

        // Mais de 1 dia - mostra data
        return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    }
}
