import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export interface InventoryItem {
    _id: string;
    itemName: string;
    currentStock: number;
    threshold: number;
    unit: string;
    leadTime: number;
    storeId: number;
    deptId: number;
    category: string;
    status: string;
    daysLeft: number;
    lastMLRun?: string;
    lastUpdated?: string;
}

export const api = {
    // Inventory
    getInventory: async (): Promise<InventoryItem[]> => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/inventory`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    addInventoryItem: async (data: Partial<InventoryItem>): Promise<InventoryItem> => {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/inventory/add`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    updateInventoryItem: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
        const token = localStorage.getItem('token');
        const response = await axios.put(`${API_BASE_URL}/inventory/${id}`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    // Orders (Supply Chain)
    getOrders: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/orders`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    createOrder: async (orderData: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/orders/create`, orderData, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    dispatchOrder: async (orderId: string, trackingId: string) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/orders/dispatch`, { orderId, trackingId }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    // Dashboard
    getDashboardStats: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/dashboard/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    // Auth / Users
    getSuppliers: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/auth/suppliers`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getShopkeepers: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/auth/shopkeepers`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    // Chat
    getMessages: async (otherUserId: string) => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/chat/${otherUserId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getAllMessages: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/chat`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    sendMessage: async (data: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/chat`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    // Payment Risk AI
    evaluatePaymentRisk: async (data: any) => {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${API_BASE_URL}/payment-delay/risk`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getPaymentAlertsForOrders: async () => {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/payment-delay/orders-analysis`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
};
