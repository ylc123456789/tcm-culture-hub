// herbwiki.js
import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// 获取所有药材分类
export const getHerbCategories = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/categories`, {
            params: { lang }  // 传递语言参数
        });
        return response.data; // 例: ["根茎类", "叶类", "花类"]
    } catch (error) {
        console.error(`获取药材分类失败: ${error.message}`);
        return [];
    }
};

// 获取所有药材性味分类
export const getHerbClassifications = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/classifications`, {
            params: { lang }  // 传递语言参数
        });
        return response.data; // 例: ["解表药", "解热药", "泻下药"]
    } catch (error) {
        console.error(`获取药材性味分类失败: ${error.message}`);
        return [];
    }
};

// 获取某个分类下的药材（获取 id, name, image）
export const getHerbsByCategory = async (category, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${category}`, {
            params: { lang }  // 传递语言参数
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // API 返回不同语言的 name
            image: h.image
        }));
    } catch (error) {
        console.error(`获取药材列表失败: ${error.message}`);
        return [];
    }
};

// 获取某个分类下的药材（获取 id, name, image）
export const getHerbsByClassification = async (classification, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/classification/${classification}`, {
            params: { lang }  // 传递语言参数
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // API 返回不同语言的 name
            image: h.image
        }));
    } catch (error) {
        console.error(`获取药材列表失败: ${error.message}`);
        return [];
    }
};

// 获取单个药材详情（完整数据）
export const getHerbDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${id}`, {
            params: { lang }  // 传递语言参数
        });
        return response.data;
    } catch (error) {
        console.error(`获取药材详情失败: ${error.message}`);
        return null;
    }
};

// 搜索药材（根据名称模糊匹配）
export const searchHerbsByName = async (query, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/search`, {
            params: { name: query, lang }  // 传递语言参数
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // API 返回不同语言的 name
            image: h.image
        }));
    } catch (error) {
        console.error(`搜索药材失败: ${error.message}`);
        return [];
    }
};
