// prewiki.js
import axios from 'axios';

// Automatically adapt to development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// Get all prescriptions (ID and Name only)
export const getPrescriptions = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data.map(p => ({
            id: p.id,
            name: p.name  // The API returns names in different languages
        }));
    } catch (error) {
        console.error(`获取药方列表失败: ${error.message}`);
        return [];
    }
};

// Get individual prescription details (full data)
export const getPrescriptionDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions/${id}`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data;
    } catch (error) {
        console.error(`获取药方详情失败: ${error.message}`);
        return null;
    }
};
// Used by administrators to obtain the details of a single prescription (complete data in English and Chinese)
export const getPrescriptionDetailAdmin = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/getPrescriptionDetails/${id}`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data;
    } catch (error) {
        console.error(`获取药方详情失败: ${error.message}`);
        return null;
    }
};

export const searchPrescriptionsByName = async (query, lang) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions/search`, {
            params: { name: query, lang }
        });
        return response.data;
    } catch (error) {
        console.error(`搜索方剂失败: ${error.message}`);
        return [];
    }
};
// Add the prescription
export const addPrescription = async (data, lang = 'zh') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/admin/addPrescription`,
            {...data, action: 1},
            {params: { lang }
        });
        return response.data;
    } catch (error) {
        console.error(`添加药方失败: ${error.message}`);
        return null;
    }
};

// Update the prescription
export const updatePrescription = async (data, lang = 'zh') => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/addPrescription`,
            {...data, action: 0},
            {params: { lang }
        });
        return response.data;
    } catch (error) {
        console.error(`更新药方失败: ${error.message}`);
        return { code: -1, message: '更新失败' };
    }
};

// Delete the prescription
export const deletePrescription = async (id, lang = 'zh') => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/admin/deletePrescription`, {
            data: { id, lang }
        });
        return response.data;
    } catch (error) {
        console.error(`删除药方失败: ${error.message}`);
        return { code: -1, message: '删除失败' };
    }
};