export const AppConfig = {
    // Base URL da API (Altere aqui quando tiver o backend real)
    API_BASE_URL: 'http://localhost:5280',

    // Configurações de Mock (Para desenvolvimento sem backend)
    USE_MOCK_DATA: false,

    // Timeouts e Delays
    REQUEST_TIMEOUT: 10000,
    MOCK_DELAY: 800,

    // Chaves de Storage
    STORAGE_KEYS: {
        USER_SESSION: 'hyden_user_session',
        THEME: 'hyden_theme',
        PLANTS_CACHE: 'hyden_plants_cache'
    }
};
