import { AppConfig } from '../config/app-config.js';
import { ApiClient } from './api-client.js';

export class AuthService {

    static getUserSession() {
        const session = localStorage.getItem(AppConfig.STORAGE_KEYS.USER_SESSION);
        return session ? JSON.parse(session) : null;
    }

    static getToken() {
        const session = this.getUserSession();
        return session ? session.token : null;
    }

    static isLoggedIn() {
        return !!this.getUserSession();
    }

    /**
     * Realiza o Login (Mock ou Real)
     */
    static async login(email, password) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 1000)); // Mock delay

            if (email === 'demo@hyden.com' || email.includes('@')) {
                const userData = {
                    id: 'u_12345',
                    name: 'Marina', // Mockado como no design
                    email: email,
                    avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDupZM9WHtO6fXeDsD8z-ZZmWTu3Xxs3lUEBfXG7U7oda0-cXd78XsqAIeinp00ku-ErhnN1Iun83ZNJFbp72E3SpAtilZfcGNQ_zyNEVFm8vcGYXg92s1GORaT5MD523dEsF4PjO9EzpTS6XA9MPoagY781Djf3RQ9CyoV9PvFFgq27iE-p2ftAUSRBV3UpRlhkNjCaICh06WuMngsb9nwArWjmBQn69-yYPe_5a6rrRQY1kDd3ALjYjtcrBV1zJCb54Hy_93Q_w0',
                    token: 'mock_jwt_token_xyz'
                };
                this._saveSession(userData);
                return userData;
            } else {
                throw new Error('Credenciais inválidas');
            }
        }


        // Implementação real
        try {
            const loginResponse = await ApiClient.post('/v1/auth/login', { email, password });
            
            if (loginResponse && loginResponse.data && loginResponse.data.accessToken) {
                const apiData = loginResponse.data;
                
                // Formata o nome (Primeiro e Último)
                const nameParts = this._formatName(apiData.name);

                const sessionData = {
                    token: apiData.accessToken,
                    tokenType: apiData.tokenType,
                    expiresIn: apiData.expiresIn,
                    
                    // Dados do Usuário
                    id: apiData.userId,
                    email: apiData.email,
                    name: apiData.name,
                    firstName: nameParts.firstName,
                    lastName: nameParts.lastName,
                    avatar_url: apiData.profilePictureUrl
                };
                
                this._saveSession(sessionData);
                return sessionData;
            } else {
                throw new Error('Resposta de login inválida: accessToken não encontrado');
            }
        } catch (error) {
            console.error('Erro no login real:', error);
            // Verifica se o erro é de credenciais inválidas (status 401)
            if (error.message.includes('401')) {
                throw new Error('Email ou senha inválidos');
            }
            throw error;
        }
    }

    /**
     * Envia o código de verificação por e-mail
     * @param {string} email 
     * @param {string} name 
     * @param {number} purpose 0 - register, 1 - reset password
     */
    static async sendVerificationCode(email, name, purpose) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 1000));
            console.log(`[MOCK] Code sent to ${email} (${name}) for purpose ${purpose}`);
            return { success: true };
        }

        return ApiClient.postAnonymous('/v1/auth/send-verification-code', { email, name, purpose });
    }

    /**
     * Valida o código de verificação
     * @param {string} email 
     * @param {number} purpose 0 - register, 1 - reset password
     * @param {string} code 
     */
    static async verifyCode(email, purpose, code) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 1000));
            if (code === '123456') {
                return { success: true };
            }
            throw new Error('Código inválido');
        }

        return ApiClient.postAnonymous('/v1/auth/verify-code', { email, purpose, code });
    }

    /**
     * Verifica se um email já existe
     * @param {string} email 
     */
    static async checkEmailExists(email) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 500));
            if (email === 'demo@hyden.com') {
                return { exists: true };
            }
            return { exists: false };
        }

        try {
            // Try to fetch endpoint - returns 200 if exists, 404 if not
            const response = await ApiClient.get(`/v1/users/exists/${encodeURIComponent(email)}`);
            // If API returns 200, email exists
            return { exists: true };
        } catch (error) {
            // If error occurs with 404, email doesn't exist
            if (error.message && error.message.includes('404')) {
                return { exists: false };
            }
            // Re-throw other errors (network, server errors, etc)
            throw error;
        }
    }

    /**
     * Registra um novo usuário
     * @param {Object} userData 
     */
    static async register(userData) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 1500));
            console.log('[MOCK] User registered:', userData);
            return { success: true };
        }

        return ApiClient.postAnonymous('/v1/users', userData);
    }

    /**
     * Reseta a senha do usuário
     * @param {string} email 
     * @param {string} newPassword 
     */
    static async resetPassword(email, newPassword) {
        if (AppConfig.USE_MOCK_DATA) {
            await new Promise(r => setTimeout(r, 1000));
            console.log('[MOCK] Password reset for:', email);
            return { success: true };
        }

        return ApiClient.put('/v1/auth/reset-password', { email, newPassword });
    }

    /**
     * Extrai primeiro e último nome de uma string completa
     */
    static _formatName(fullName) {
        if (!fullName) return { firstName: '', lastName: '' };
        const parts = fullName.trim().split(/\s+/);
        return {
            firstName: parts[0],
            lastName: parts.length > 1 ? parts.slice(1).join(' ') : ''
        };
    }

    static logout() {
        window.location.href = '/src/features/auth/login/index.html';
    }

    static _saveSession(userData) {
        localStorage.setItem(AppConfig.STORAGE_KEYS.USER_SESSION, JSON.stringify(userData));
    }

    // Guards
    static requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/src/features/auth/login/index.html';
        }
    }
}