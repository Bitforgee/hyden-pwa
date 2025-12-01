import { ApiClient } from './api-client.js';
import { AuthService } from './auth-service.js';
import { AppConfig } from '../config/app-config.js';

/**
 * Serviço para gerenciar histórico de irrigações do usuário
 */
export class IrrigationHistoryService {
    
    /**
     * Busca o histórico de irrigações do usuário
     * @returns {Promise<Array>} Lista de irrigações
     */
    static async getHistory() {
        const session = AuthService.getUserSession();
        
        if (!session?.id) {
            throw new Error('Usuário não autenticado');
        }

        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 800));
            return this._getMockHistory();
        }

        try {
            const response = await ApiClient.get(`/v1/irrigation-histories/user/${session.id}`);
            return response.data || [];
        } catch (error) {
            // Se retornar 404, significa que não há histórico
            if (error.message?.includes('404') || error.message?.includes('Not Found') || error.message?.includes('not found')) {
                return [];
            }
            throw error;
        }
    }

    /**
     * Retorna dados mockados para desenvolvimento
     */
    static _getMockHistory() {
        const now = new Date();
        return [
            {
                id: '1',
                smartPotId: 'sp_001',
                smartPot: {
                    id: 'sp_001',
                    qrCode: 'QR001',
                    location: 'Hortelã — Vaso 01',
                    connectionStatus: true,
                    reservoirLevel: 75,
                    lastSoilMoisture: 65,
                    lastIrrigation: now.toISOString()
                },
                timestamp: now.toISOString(),
                waterAmount: 150,
                moistureBefore: 35,
                moistureAfter: 65,
                createdAt: now.toISOString()
            },
            {
                id: '2',
                smartPotId: 'sp_003',
                smartPot: {
                    id: 'sp_003',
                    qrCode: 'QR003',
                    location: 'Manjericão — Vaso 03',
                    connectionStatus: true,
                    reservoirLevel: 60,
                    lastSoilMoisture: 58,
                    lastIrrigation: new Date(now - 5 * 60 * 60 * 1000).toISOString()
                },
                timestamp: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
                waterAmount: 120,
                moistureBefore: 28,
                moistureAfter: 58,
                createdAt: new Date(now - 5 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '3',
                smartPotId: 'sp_002',
                smartPot: {
                    id: 'sp_002',
                    qrCode: 'QR002',
                    location: 'Suculenta — Vaso 02',
                    connectionStatus: true,
                    reservoirLevel: 45,
                    lastSoilMoisture: 42,
                    lastIrrigation: new Date(now - 24 * 60 * 60 * 1000).toISOString()
                },
                timestamp: new Date(now - 24 * 60 * 60 * 1000).toISOString(),
                waterAmount: 80,
                moistureBefore: 22,
                moistureAfter: 42,
                createdAt: new Date(now - 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '4',
                smartPotId: 'sp_001',
                smartPot: {
                    id: 'sp_001',
                    qrCode: 'QR001',
                    location: 'Hortelã — Vaso 01',
                    connectionStatus: true,
                    reservoirLevel: 75,
                    lastSoilMoisture: 65,
                    lastIrrigation: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString()
                },
                timestamp: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
                waterAmount: 140,
                moistureBefore: 30,
                moistureAfter: 60,
                createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
    }

    /**
     * Formata a data/hora da irrigação
     * @param {string} dateString - Data ISO
     */
    static formatIrrigationTime(dateString) {
        const date = new Date(dateString);
        const dateStr = date.toLocaleDateString('pt-BR', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        });
        const timeStr = date.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        return `${dateStr} — ${timeStr}`;
    }

    /**
     * Obtém o nome/localização do vaso
     * @param {Object} irrigation - Objeto de irrigação
     */
    static getPotName(irrigation) {
        if (irrigation.smartPot?.location) {
            return irrigation.smartPot.location;
        }
        if (irrigation.smartPot?.qrCode) {
            return `Vaso ${irrigation.smartPot.qrCode}`;
        }
        return `Vaso ${irrigation.smartPotId?.slice(-4) || 'Desconhecido'}`;
    }

    /**
     * Formata a quantidade de água
     * @param {number} waterAmount - Quantidade em ml
     */
    static formatWaterAmount(waterAmount) {
        if (!waterAmount) return '';
        return `${waterAmount}ml`;
    }
}
