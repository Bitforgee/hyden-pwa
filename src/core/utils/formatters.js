export const DateUtils = {
    formatDateTime: (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },

    formatTime: (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
};

export const StatusUtils = {
    getStatusLabel: (status) => {
        const labels = {
            'healthy': 'Saudável',
            'warning': 'Atenção',
            'critical': 'Crítico'
        };
        return labels[status] || status;
    },

    getStatusColor: (status) => {
        const colors = {
            'healthy': 'status-ok',
            'warning': 'status-warning',
            'critical': 'status-critical'
        };
        return colors[status] || 'gray-500';
    }
};
