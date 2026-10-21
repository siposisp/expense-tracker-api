export function formatCurrency(amount) {
    return Number(amount).toLocaleString('es-CL', {
        style: 'currency',
        currency: 'CLP',
    });
}

export function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('es-CL', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });
}