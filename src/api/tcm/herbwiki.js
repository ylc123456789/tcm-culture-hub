import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// 获取所有药材分类
export const getHerbCategories = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/categories`);
        return response.data; // 例: ["根茎类", "叶类", "花类"]
    } catch (error) {
        console.error(`获取药材分类失败: ${error.message}`);
        return [];
    }
};

// 获取某个分类下的药材（只获取 id 和 name）
export const getHerbsByCategory = async (category) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${category}`); // 直接请求 /api/herbs/<category>
        return response.data.map(h => ({ id: h.id, name: h.name })); // 仅返回 id 和 name
    } catch (error) {
        console.error(`获取药材列表失败: ${error.message}`);
        return [];
    }
};

// 获取单个药材详情（完整数据）
export const getHerbDetail = async (id) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${id}`);
        return response.data;
    } catch (error) {
        console.error(`获取药材详情失败: ${error.message}`);
        return null;
    }
};
