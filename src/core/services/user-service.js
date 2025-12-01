import { AppConfig } from '../config/app-config.js';
import { ApiClient } from './api-client.js';
import { AuthService } from './auth-service.js';

export class UserService {
    
    /**
     * Obtém os dados do usuário pelo ID
     * @param {string} userId 
     */
    static async getUserById(userId) {
        if (AppConfig.USE_MOCK_DATA) {
            await ApiClient._simulateDelay();
            return {
                data: {
                    id: 'user_123',
                    name: 'Alfredo Neto',
                    email: 'eu.alfredoneto@hotmail.com',
                    profilePictureUrl: '',
                    emailConfirmed: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                message: 'Usuário recuperado com sucesso!'
            };
        }
        return ApiClient.get(`/v1/users/${userId}`);
    }

    /**
     * Faz upload da foto de perfil (JSON com base64)
     * @param {string} userId 
     * @param {File} file 
     */
    static async uploadProfilePicture(userId, file) {
        if (AppConfig.USE_MOCK_DATA) {
            await ApiClient._simulateDelay();
            console.log('[MOCK] Profile picture uploaded for user:', userId);
            return { 
                data: {
                    imageUrl: 'https://lh3.googleusercontent.com/aida-public/mock-photo-url',
                    publicId: 'mock-public-id'
                },
                message: 'Foto enviada com sucesso!'
            };
        }

        // Convert file to base64
        const base64 = await this._fileToBase64(file);
        
        const payload = { 
            userId: userId,
            base64: base64,
            mime: file.type,
            pictureName: file.name
        };

        console.log('Upload payload:', {
            userId: userId,
            mime: file.type,
            pictureName: file.name,
            base64Length: base64.length
        });

        try {
            return await ApiClient.post('/v1/users/upload-profile-picture', payload);
        } catch (error) {
            console.error('Upload error:', error);
            throw error;
        }
    }

    /**
     * Helper: Convert file to base64
     */
    static _fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                // Remove the data URL prefix and keep only the base64 part
                const base64String = reader.result.split(',')[1];
                console.log('File converted to base64:', {
                    filename: file.name,
                    size: file.size,
                    type: file.type,
                    base64Length: base64String.length
                });
                resolve(base64String);
            };
            reader.onerror = error => reject(error);
        });
    }

    /**
     * Atualiza os dados do usuário
     * @param {Object} userData 
     */
    static async updateProfile(userData) {
        if (AppConfig.USE_MOCK_DATA) {
            await ApiClient._simulateDelay();
            console.log('[MOCK] Profile updated:', userData);
            return { success: true };
        }
        return ApiClient.put('/v1/users', userData);
    }

    /**
     * Obtém o perfil do usuário logado (legacy method)
     */
    static async getProfile() {
        if (AppConfig.USE_MOCK_DATA) {
            await ApiClient._simulateDelay();
            return AuthService.getUserSession() || {
                name: 'Marina',
                lastName: 'Silva',
                email: 'marina@hyden.app',
                avatar_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDupZM9WHtO6fXeDsD8z-ZZmWTu3Xxs3lUEBfXG7U7oda0-cXd78XsqAIeinp00ku-ErhnN1Iun83ZNJFbp72E3SpAtilZfcGNQ_zyNEVFm8vcGYXg92s1GORaT5MD523dEsF4PjO9EzpTS6XA9MPoagY781Djf3RQ9CyoV9PvFFgq27iE-p2ftAUSRBV3UpRlhkNjCaICh06WuMngsb9nwArWjmBQn69-yYPe_5a6rrRQY1kDd3ALjYjtcrBV1zJCb54Hy_93Q_w0'
            };
        }
        return ApiClient.get('/user/profile');
    }
}
