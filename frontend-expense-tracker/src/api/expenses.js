import api from "./axios";


export async function getExpenses(params, signal) {
    const response = await api.get("/expense", {
        params,
        paramsSerializer: { indexes: null },
        signal,
    });
    return response.data;
}


export async function getExpenseSummary(month) {
    const params = {};

    if (month) {
        params.month = month;
    }

    const response = await api.get("/expense/summary", { params });
    return response.data;
}


export async function getExpenseCategories(signal) {
    const response = await api.get("/category", { signal });
    return response.data;
}


export async function createExpense(data) {
    const response = await api.post("/expense", data);
    return response.data;
}
