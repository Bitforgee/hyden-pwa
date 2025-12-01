import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: './index.html',
                carousel: './src/features/onboarding/carousel/index.html',
                login: './src/features/auth/login/index.html',
                create_account: './src/features/auth/register/create_account.html',
                create_password: './src/features/auth/register/create_password.html',
                account_exists: './src/features/auth/register/account_exists.html',
                forgot_password: './src/features/auth/recovery/forgot_password.html',
                verify_email: './src/features/auth/recovery/verify_email.html',
                reset_password: './src/features/auth/recovery/reset_password.html',
                home: './src/features/dashboard/home/index.html',
                alerts: './src/features/dashboard/alerts/index.html',
                profile: './src/features/dashboard/profile/index.html',
                general_history: './src/features/dashboard/history/index.html',
                my_plants: './src/features/plants/list/index.html',
                plant_details: './src/features/plants/details/index.html',
                historical_plant: './src/features/plants/details/historical.html',
            }
        }
    },
    plugins: [
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ["favicon.ico", "icon-192.png", "icon-512.png"],
            injectRegister: 'auto',
            devOptions: {
                enabled: true,
                type: 'module',
            },
            manifest: {
                name: 'Hyden',
                short_name: 'Hyden',
                description: 'Uma Progressive Web App com Vite e Tailwind CSS',
                theme_color: '#081715',
                background_color: '#ffffff',
                display: 'standalone',
                start_url: '/',
                scope: '/',
                orientation: 'portrait-primary',
                categories: ['productivity'],
                icons: [
                    {
                        src: '/icon-192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any'
                    },
                    {
                        src: '/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any'
                    },
                    {
                        src: '/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'maskable'
                    }
                ]
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\//,
                        handler: 'NetworkFirst',
                        options: {
                            cacheName: 'https-calls',
                            networkTimeoutSeconds: 15
                        }
                    }
                ]
            }
        })
    ]
})
