/**
 * Template HTML do Toast Notification
 * Copie e cole isto no final do <body> de cada página que precisar de notificações
 */

export const toastTemplate = `
<!-- Toast Notification - Mobile First -->
<div id="toast" class="fixed inset-x-3 bottom-4 sm:inset-x-auto sm:right-4 sm:max-w-sm px-4 py-4 sm:py-3 rounded-xl shadow-lg text-white font-medium transition-all duration-300 transform translate-y-40 opacity-0 pointer-events-none z-50"
    role="alert" aria-live="polite" aria-atomic="true">
    <div class="flex items-start gap-3">
        <span id="toastIcon" class="material-symbols-outlined flex-shrink-0 text-2xl sm:text-xl mt-0.5"></span>
        <div class="flex-1 min-w-0">
            <p id="toastTitle" class="font-semibold text-base sm:text-sm leading-tight"></p>
            <p id="toastMessage" class="text-sm sm:text-xs opacity-90 leading-tight mt-1"></p>
        </div>
    </div>
</div>
`;

/**
 * Função para injetar o toast em qualquer página
 */
export function injectToast() {
    if (!document.getElementById('toast')) {
        document.body.insertAdjacentHTML('beforeend', toastTemplate);
    }
}
