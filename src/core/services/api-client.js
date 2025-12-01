import { AppConfig } from '../config/app-config.js';
import { AuthService } from './auth-service.js';

/**
 * Wrapper padrão para chamadas HTTP (fetch)
 */
export class ApiClient {
    
    /**
     * Método genérico de requisição
     * @param {string} endpoint - Endpoint da API (ex: '/plants')
     * @param {Object} options - Opções do fetch (method, body, headers)
     */
    static async request(endpoint, options = {}) {
        const url = `${AppConfig.API_BASE_URL}${endpoint}`;
        
        const defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };

        const token = AuthService.getToken();
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        };

        // Se body for objeto, converter para JSON
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            // Em modo Mock, interceptamos a chamada aqui
            if (AppConfig.USE_MOCK_DATA) {
                await this._simulateDelay();
                return this._mockHandler(endpoint, config);
            }

            const response = await fetch(url, config);
            
            // Ignora redirecionamento de sessão se for erro no próprio login (ex: senha errada)
            if (response.status === 401 && !endpoint.includes('/login')) {
                AuthService.logout();
                throw new Error('Sessão expirada');
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Erro na requisição: ${response.status}`);
            }

            // Handle empty responses (204 No Content or empty body)
            const contentLength = response.headers.get('content-length');
            const contentType = response.headers.get('content-type');
            
            if (response.status === 204 || contentLength === '0' || !contentType?.includes('application/json')) {
                return { success: true };
            }

            return await response.json().catch(() => ({ success: true }));

        } catch (error) {
            console.error(`[API Error] ${endpoint}:`, error);
            if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
                throw new Error(`Não foi possível conectar ao servidor (${AppConfig.API_BASE_URL}). Verifique se a API está rodando e se o certificado SSL é aceito.`);
            }
            throw error;
        }
    }

    static async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    static async post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    }

    static async put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    }

    static async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // --- Mock Utilities ---

    static async _simulateDelay() {
        return new Promise(resolve => setTimeout(resolve, AppConfig.MOCK_DELAY));
    }

    static async _mockHandler(endpoint, config) {
        console.log(`[MOCK API] ${config.method || 'GET'} ${endpoint}`, config.body);
        // Aqui você pode adicionar lógica para retornar dados falsos baseados no endpoint
        // Os serviços específicos (PlantService, etc) devem lidar com seus próprios mocks
        // se a chamada chegar até aqui sem ser interceptada antes.
        return { success: true, mock: true };
    }
}
