// Importar lógica PWA
import './pwa.js'

// ===== GERENCIAMENTO DE AUTENTICAÇÃO =====
class AuthManager {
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
     */
    setUserSession(userData) {
        localStorage.setItem(this.storageKey, JSON.stringify(userData))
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
    }

    /**
     * Limpa todos os dados do usuário
     */
    clearAll() {
        localStorage.removeItem(this.storageKey)
        localStorage.removeItem(this.firstVisitKey)
    }
}

// ===== ROUTER =====
class Router {
    constructor() {
        this.auth = new AuthManager()
    }

    /**
     * Determina a rota correta com base no estado do usuário
     */
    getNextRoute() {
        // Se é primeira visita, vai para o carrossel
        if (this.auth.isFirstVisit()) {
            console.log('Primeira visita detectada → Carrossel')
            return '/src/features/onboarding/carousel/index.html'
        }

        // Se não está logado, vai para o login
        if (!this.auth.isLoggedIn()) {
            console.log('Usuário não autenticado → Login')
            return '/src/features/auth/login/index.html'
        }

        // Se está logado, vai para a home
        console.log('Usuário autenticado → Home')
        return '/src/features/dashboard/home/index.html'
    }

    /**
     * Redireciona para a rota apropriada
     */
    navigate() {
        const route = this.getNextRoute()
        console.log(`Redirecionando para: ${route}`)
        window.location.href = route
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    const router = new Router()

    // Adicionar pequeno delay para garantir que tudo está carregado
    setTimeout(() => {
        router.navigate()
    }, 300)
})

// Exportar para uso em outros módulos
window.AuthManager = AuthManager
window.Router = Router
