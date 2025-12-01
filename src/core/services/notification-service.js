/**
 * Serviço de Notificações
 * Gerencia toasts e mensagens amigáveis ao usuário
 * Nunca expõe erros técnicos reais
 */
export class NotificationService {
    
    static toastElement = null;
    static toastIcon = null;
    static toastTitle = null;
    static toastMessage = null;
    static toastTimeout = null;

    /**
     * Inicializa o serviço de notificações
     * Deve ser chamado uma vez ao carregar a página
     */
    static init() {
        this.toastElement = document.getElementById('toast');
        this.toastIcon = document.getElementById('toastIcon');
        this.toastTitle = document.getElementById('toastTitle');
        this.toastMessage = document.getElementById('toastMessage');

        if (!this.toastElement) {
            console.warn('Toast element not found. Notifications will not be displayed.');
        }
    }

    /**
     * Mapa de mensagens amigáveis para erros
     */
    static errorMap = {
        // Erros de Rede
        'network_error': {
            title: '⚠️ Conexão Perdida',
            message: 'Verifique sua conexão com a internet e tente novamente.'
        },
        'timeout': {
            title: '⏱️ Tempo Limite Excedido',
            message: 'A requisição demorou muito. Tente novamente em alguns instantes.'
        },
        'server_error': {
            title: '🔧 Erro no Servidor',
            message: 'Estamos com um problema. Tente novamente mais tarde.'
        },

        // Erros de Autenticação
        'auth_expired': {
            title: '🔐 Sessão Expirada',
            message: 'Sua sessão expirou. Faça login novamente.'
        },
        'auth_invalid': {
            title: '🔐 Não Autorizado',
            message: 'Você não tem permissão para realizar essa ação.'
        },
        'auth_required': {
            title: '🔐 Login Necessário',
            message: 'Por favor, faça login para continuar.'
        },

        // Erros de Validação
        'validation_error': {
            title: '⚠️ Dados Inválidos',
            message: 'Por favor, verifique seus dados e tente novamente.'
        },
        'field_required': {
            title: '⚠️ Campos Obrigatórios',
            message: 'Preencha todos os campos obrigatórios.'
        },
        'invalid_email': {
            title: '📧 Email Inválido',
            message: 'Por favor, insira um email válido.'
        },
        'invalid_password': {
            title: '🔑 Senha Inválida',
            message: 'A senha não atende aos requisitos de segurança.'
        },
        'passwords_mismatch': {
            title: '🔑 Senhas Não Coincidem',
            message: 'As senhas digitadas não são iguais.'
        },

        // Erros de Arquivo/Upload
        'file_too_large': {
            title: '📸 Arquivo Muito Grande',
            message: 'A foto deve ter no máximo 5MB.'
        },
        'invalid_file_type': {
            title: '📸 Formato Inválido',
            message: 'Por favor, selecione uma imagem válida (JPG, PNG, etc).'
        },
        'upload_failed': {
            title: '📸 Erro ao Enviar Foto',
            message: 'Houve um problema ao enviar a foto. Tente com outro arquivo.'
        },

        // Erros de Dados
        'email_exists': {
            title: '📧 Email Já Cadastrado',
            message: 'Este email já está registrado. Tente com outro ou faça login.'
        },
        'user_not_found': {
            title: '👤 Usuário Não Encontrado',
            message: 'Não conseguimos encontrar este usuário.'
        },
        'resource_not_found': {
            title: '🔍 Não Encontrado',
            message: 'O recurso que você está procurando não existe.'
        },

        // Erros de Conflito
        'conflict': {
            title: '⚡ Conflito',
            message: 'Não foi possível processar sua requisição. Tente novamente.'
        },
        'duplicate': {
            title: '📋 Duplicado',
            message: 'Este item já existe no sistema.'
        },

        // Erro Genérico
        'generic_error': {
            title: '❌ Algo Deu Errado',
            message: 'Não conseguimos processar sua requisição. Tente novamente.'
        }
    };

    /**
     * Mostra uma notificação de sucesso
     */
    static success(title = '✅ Sucesso', message = 'Operação realizada com sucesso!', duration = 3000) {
        this.show('success', title, message, duration);
    }

    /**
     * Mostra uma notificação de informação
     */
    static info(title = 'ℹ️ Informação', message = '', duration = 3000) {
        this.show('info', title, message, duration);
    }

    /**
     * Mostra uma notificação de aviso
     */
    static warning(title = '⚠️ Aviso', message = '', duration = 3000) {
        this.show('warning', title, message, duration);
    }

    /**
     * Mostra uma notificação de erro
     * @param {string} errorCode - Código do erro (ex: 'network_error', 'auth_expired')
     * @param {string} customMessage - Mensagem customizada (opcional)
     */
    static error(errorCode = 'generic_error', customMessage = '') {
        const errorData = this.errorMap[errorCode] || this.errorMap['generic_error'];
        const message = customMessage || errorData.message;
        this.show('error', errorData.title, message, 4000);
    }

    /**
     * Mostra uma notificação de loading
     */
    static loading(title = 'Carregando...', message = 'Aguarde um momento.', duration = 0) {
        this.show('info', title, message, duration);
    }

    /**
     * Método interno para mostrar a notificação
     */
    static show(type = 'info', title = '', message = '', duration = 3000) {
        if (!this.toastElement) {
            console.warn('Toast not initialized. Call NotificationService.init() first.');
            return;
        }

        // Clear previous timeout
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }

        // Update content
        this.toastTitle.textContent = title;
        this.toastMessage.textContent = message;

        // Set icon and color based on type
        const icons = {
            success: 'check_circle',
            error: 'error',
            warning: 'warning',
            info: 'info'
        };

        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            warning: 'bg-amber-500',
            info: 'bg-blue-500'
        };

        this.toastIcon.textContent = icons[type] || 'notifications';
        
        // Remove previous color classes and add new one
        this.toastElement.classList.remove('bg-green-500', 'bg-red-500', 'bg-amber-500', 'bg-blue-500');
        this.toastElement.classList.add(colors[type]);

        // Show toast
        this.toastElement.classList.remove('translate-y-40', 'opacity-0', 'pointer-events-none');

        // Auto hide
        if (duration > 0) {
            this.toastTimeout = setTimeout(() => {
                this.toastElement.classList.add('translate-y-40', 'opacity-0', 'pointer-events-none');
            }, duration);
        }
    }

    /**
     * Esconde a notificação
     */
    static hide() {
        if (this.toastElement) {
            this.toastElement.classList.add('translate-y-40', 'opacity-0', 'pointer-events-none');
        }
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }
    }

    /**
     * Categoriza um erro técnico e retorna o código apropriado
     * @param {Error|string} error - O erro a categorizar
     * @returns {string} - Código do erro
     */
    static categorizeError(error) {
        const errorMessage = error?.message?.toLowerCase() || error?.toString()?.toLowerCase() || '';
        const statusCode = error?.status || error?.statusCode || 0;

        // Erros de rede
        if (errorMessage.includes('networkerror') || errorMessage.includes('failed to fetch')) {
            return 'network_error';
        }
        if (errorMessage.includes('timeout')) {
            return 'timeout';
        }

        // HTTP Status Codes
        if (statusCode === 400 || errorMessage.includes('bad request')) {
            return 'validation_error';
        }
        if (statusCode === 401 || statusCode === 403 || errorMessage.includes('unauthorized') || errorMessage.includes('forbidden')) {
            return 'auth_expired';
        }
        if (statusCode === 404 || errorMessage.includes('not found')) {
            return 'resource_not_found';
        }
        if (statusCode === 409 || errorMessage.includes('conflict')) {
            return 'conflict';
        }
        if (statusCode >= 500 || errorMessage.includes('server error') || errorMessage.includes('internal server')) {
            return 'server_error';
        }

        // Erros específicos de aplicação
        if (errorMessage.includes('email') && errorMessage.includes('already')) {
            return 'email_exists';
        }
        if (errorMessage.includes('user') && errorMessage.includes('not found')) {
            return 'user_not_found';
        }
        if (errorMessage.includes('password')) {
            return 'invalid_password';
        }
        if (errorMessage.includes('file') && errorMessage.includes('large')) {
            return 'file_too_large';
        }
        if (errorMessage.includes('file') && errorMessage.includes('type')) {
            return 'invalid_file_type';
        }
        if (errorMessage.includes('upload')) {
            return 'upload_failed';
        }
        if (errorMessage.includes('mismatch')) {
            return 'passwords_mismatch';
        }

        // Erro genérico
        return 'generic_error';
    }

    /**
     * Shortcut: categoriza e mostra erro
     * Prioriza mensagem da API se disponível
     */
    static showError(error, customMessage = '') {
        // Tenta extrair mensagem da resposta da API
        let apiMessage = error?.message || customMessage || '';
        
        // Se há mensagem da API, mostra ela
        if (apiMessage && !apiMessage.includes('NetworkError') && !apiMessage.includes('Failed to fetch')) {
            this.show('error', '❌ Erro', apiMessage, 4000);
            return;
        }

        // Caso contrário, categoriza o erro
        const errorCode = this.categorizeError(error);
        this.error(errorCode, customMessage);
    }
}
