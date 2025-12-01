/**
 * Auth Helper - Funções auxiliares para autenticação
 * Usar em qualquer página que precise verificar autenticação
 */

export class AuthHelper {
    constructor() {
        this.storageKey = 'hyden_user_session'
        this.firstVisitKey = 'hyden_first_visit'
    }

    /**
     * Marca a primeira visita do usuário
     */
    markFirstVisit() {
        localStorage.setItem(this.firstVisitKey, 'true')
    }

    /**
     * Verifica se é a primeira visita do usuário
     */
    isFirstVisit() {
        return !localStorage.getItem(this.firstVisitKey)
    }

    /**
     * Salva os dados de sessão do usuário
     * @param {Object} userData - Dados do usuário (id, email, nome, etc)
     */
    setUserSession(userData) {
        localStorage.setItem(this.storageKey, JSON.stringify({
            ...userData,
            loginTime: new Date().getTime()
        }))
    }

    /**
     * Recupera os dados de sessão do usuário
     */
    getUserSession() {
        const session = localStorage.getItem(this.storageKey)
        return session ? JSON.parse(session) : null
    }

    /**
     * Verifica se o usuário está logado
     */
    isLoggedIn() {
        return this.getUserSession() !== null
    }

    /**
     * Realiza logout do usuário
     */
    logout() {
        localStorage.removeItem(this.storageKey)
        window.location.href = '/src/pages/login/login.html'
    }

    /**
     * Obtém um token do usuário (se houver)
     */
    getToken() {
        const session = this.getUserSession()
        return session ? session.token : null
    }

    /**
     * Redireciona para login se não autenticado
     */
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = '/src/pages/login/login.html'
        }
    }

    /**
     * Redireciona para home se já autenticado
     */
    redirectIfLoggedIn() {
        if (this.isLoggedIn()) {
            window.location.href = '/src/pages/home/home.html'
        }
    }

    /**
     * Limpa todos os dados do usuário
     */
    clearAll() {
        localStorage.removeItem(this.storageKey)
        localStorage.removeItem(this.firstVisitKey)
    }
}

// Exportar instância singleton
export const authHelper = new AuthHelper()
