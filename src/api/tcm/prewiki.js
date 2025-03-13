// prewiki.js
import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// 获取所有药方（只获取 id 和 name）
export const getPrescriptions = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions`, {
            params: { lang }  // 传递语言参数
        });
        return response.data.map(p => ({
            id: p.id,
            name: p.name  // API 返回不同语言的 name
        }));
    } catch (error) {
        console.error(`获取药方列表失败: ${error.message}`);
        return [];
    }
};

// 获取单个药方详情（完整数据）
export const getPrescriptionDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions/${id}`, {
            params: { lang }  // 传递语言参数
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
