// herbwiki.js
import axios from 'axios';

// Automatically adapt to development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// Get all herb categories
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

//Get the first twenty herbs
export const getUsefulHerbs = async (lang = 'zh') =>{
    try {
        const response = await axios.post(`${API_BASE_URL}/herbs/usefulHerbs`, null, {
            params: { lang }  // Pass params By lang
        });
        return response.data;
    } catch (error) {
        console.error(`获取常用药材失败: ${error.message}`);
        return [];
    }
};

// Get all herbal flavor classifications
export const getHerbClassifications = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/classifications`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data;
    } catch (error) {
        console.error(`获取药材性味分类失败: ${error.message}`);
        return [];
    }
};

// Get herbs in a category (get ID, Name, IMAGE)
export const getHerbsByCategory = async (category, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${category}`, {
            params: { lang }  // 传递语言参数
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // The API returns names in different languages
            image: h.image
        }));
    } catch (error) {
        console.error(`获取药材列表失败: ${error.message}`);
        return [];
    }
};

// Get herbs in a category (get ID, Name, IMAGE)
export const getHerbsByClassification = async (classification, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/classification/${classification}`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // The API returns names in different languages
            image: h.image
        }));
    } catch (error) {
        console.error(`获取药材列表失败: ${error.message}`);
        return [];
    }
};

// Get details of individual herbs (full data)
export const getHerbDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/${id}`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data;
    } catch (error) {
        console.error(`获取药材详情失败: ${error.message}`);
        return null;
    }
};

// Search for herbs (vague matching based on name)
export const searchHerbsByName = async (query, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/herbs/search`, {
            params: { name: query, lang }  // Pass the language parameters
        });
        return response.data.map(h => ({
            id: h.id,
            name: h.name,  // The API returns names in different languages
            image: h.image
        }));
    } catch (error) {
        console.error(`搜索药材失败: ${error.message}`);
        return [];
    }
};

//Get details of individual herbs (full data)
export const getHerbDetailAdmin = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/getHerbDetails/${id}`, {
            params: { lang }  // Pass the language parameters
        });
        return response.data;
    } catch (error) {
        console.error(`获取药材详情失败: ${error.message}`);
        return null;
    }
};


/**
 * Edit Herb Details (Admin Version)
 *
 * Request method: PUT
 * Request URL: '${API_BASE_URL}/herbs/admin/{id}? lang=zh'
 * Request Body Format:
 * {
 The * // id field is implicitly passed by the frontend and does not require user input
 * "name_zh": "Astragalus",
 * "name_en": "Astragalus",
 * “image_zh”： “http://example.com/huangqi_zh.jpg”，
 * “image_en”： “http://example.com/huangqi_en.jpg”，
 * "category_zh": "rhizomes",
 * "category_en": "roots and rhizomes",
 * "origin_zh": "somewhere",
 * "origin_en": "somewhere",
 * "production_regions_zh": "Zone 1",
 * "production_regions_en": "Zone 1",
 * "properties_zh": "nature Chinese",
 * "properties_en": "English Attributes",
 * "functions_zh": "Chinese of efficacy",
 * "functions_en": "function in English",
 * "classification_zh": "return to the Chinese",
 * "classification_en": "English classification",
 * "action": 0 // 0 for editing
 * }
 *
 * Example of response format:
 * {
 * “code”： 0，
 * "data": { ... Updated Medicinal Herb Detail Data... },
 * "message": "Update successful"
 * }
 */
export const updateHerbDetailAdmin = async (herbData, lang = 'zh') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/admin/addHerb`,
            { ...herbData, action: 0 },  // The id is included in the herbData, but it is not displayed in the URL
            { params: { lang } }
        );
        return response.data;
    } catch (error) {
        console.error(`更新药材详情失败: ${error.message}`);
        return null;
    }
};

/**
 * Add new herbs (Admin Version)
 *
 * Request method: PUT
 * Request URL: '${API_BASE_URL}/herbs/admin/? lang=zh'
 * Request Body Format:
 * {
 * // id field is blank or not passed
 * "name_zh": "New Herb Chinese Name",
 * "name_en": "name of the new herb",
 * “image_zh”： “http://example.com/new_herb_zh.jpg”，
 * “image_en”： “http://example.com/new_herb_en.jpg”，
 * "category_zh": "Classification Chinese",
 * "category_en": "English classification",
 * "origin_zh": "Origin Chinese",
 * "origin_en": "English Origin",
 * "production_regions_zh": "Production area Chinese",
 * "production_regions_en": "English production area",
 * "properties_zh": "Medicinal herbs Chinese properties",
 * "properties_en": "English Attributes",
 * "functions_zh": "Chinese of efficacy",
 * "functions_en": "function in English",
 * "classification_zh": "return to the Chinese",
 * "classification_en": "English classification",
 * "action": 1 // 1 indicates addition
 * }
 *
 * Example of response format:
 * {
 * “code”： 0，
 * "data": { ... Newly added medicinal herb details... },
 * "message": "Added successfully"
 * }
 */
export const addHerbDetailAdmin = async (herbData, lang = 'zh') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/admin/addHerb`,
            { ...herbData, action: 1 },
            { params: { lang } }
        );
        return response.data;
    } catch (error) {
        console.error(`添加药材失败: ${error.message}`);
        return null;
    }
};

/**
 * Delete herbs (Admin version)
 *
 * Request: DELETE
 * Request URL: '${API_BASE_URL}/herbs/admin/?lang=en'
 * Request body format (example):
 * {
 *   "id": 123
 * }
 *
 * Example of response format:
 * {
 *   "code": 0,
 *   "data": null,
 * "message": "Deleted successfully"
 * }
 */
export const deleteHerbDetailAdmin = async (data, lang = 'zh') => {
    try {
        const response = await axios.delete(
            `${API_BASE_URL}/admin/deleteHerb`,
            { params: { lang }, data }
        );
        return response.data;
    } catch (error) {
        console.error(`删除药材失败: ${error.message}`);
        return null;
    }
};