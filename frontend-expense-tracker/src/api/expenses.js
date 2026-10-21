import api from "./axios";

export async function getExpenses() {
    const response = await api.get("/expense");
    return response.data;
}

export async function getExpenseSummary() {
    const response = await api.get("/expense/summary");
    return response.data;
}