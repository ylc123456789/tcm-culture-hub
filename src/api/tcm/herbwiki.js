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

//获取前二十个药材
export const getUsefulHerbs = async (lang = 'zh') =>{
    try {
        const response = await axios.post(`${API_BASE_URL}/herbs/usefulHerbs`, null, {
            params: { lang }  // 通过 params 传递 lang
        });
        return response.data;
    } catch (error) {
        console.error(`获取常用药材失败: ${error.message}`);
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

// 获取单个药材详情（完整数据）
export const getHerbDetailAdmin = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/getHerbDetails/${id}`, {
            params: { lang }  // 传递语言参数
        });
        return response.data;
    } catch (error) {
        console.error(`获取药材详情失败: ${error.message}`);
        return null;
    }
};


/**
 * 编辑药材详情（管理员版）
 *
 * 请求方式：PUT
 * 请求 URL: `${API_BASE_URL}/herbs/admin/{id}?lang=zh`
 * 请求体格式：
 * {
 *   // id 字段由前端隐式传递，不需要用户输入
 *   "name_zh": "黄芪",
 *   "name_en": "Astragalus",
 *   "image_zh": "http://example.com/huangqi_zh.jpg",
 *   "image_en": "http://example.com/huangqi_en.jpg",
 *   "category_zh": "根茎类",
 *   "category_en": "Root & Rhizome",
 *   "origin_zh": "某地",
 *   "origin_en": "Some Place",
 *   "production_regions_zh": "区域1",
 *   "production_regions_en": "Region 1",
 *   "properties_zh": "性质中文",
 *   "properties_en": "Properties in English",
 *   "functions_zh": "药效中文",
 *   "functions_en": "Functions in English",
 *   "classification_zh": "归经中文",
 *   "classification_en": "Classification in English",
 *   "action": 0  // 0 表示编辑
 * }
 *
 * 响应格式示例：
 * {
 *   "code": 0,
 *   "data": { ...更新后的药材详情数据... },
 *   "message": "更新成功"
 * }
 */
export const updateHerbDetailAdmin = async (herbData, lang = 'zh') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/admin/addHerb`,
            { ...herbData, action: 0 },  // herbData 中包含 id，但不显示在 URL 中
            { params: { lang } }
        );
        return response.data;
    } catch (error) {
        console.error(`更新药材详情失败: ${error.message}`);
        return null;
    }
};

/**
 * 添加新药材（管理员版）
 *
 * 请求方式：PUT
 * 请求 URL: `${API_BASE_URL}/herbs/admin/?lang=zh`
 * 请求体格式：
 * {
 *   // id 字段为空或不传
 *   "name_zh": "新药材中文名",
 *   "name_en": "New Herb Name",
 *   "image_zh": "http://example.com/new_herb_zh.jpg",
 *   "image_en": "http://example.com/new_herb_en.jpg",
 *   "category_zh": "分类中文",
 *   "category_en": "Category in English",
 *   "origin_zh": "产地中文",
 *   "origin_en": "Origin in English",
 *   "production_regions_zh": "生产区域中文",
 *   "production_regions_en": "Production Regions in English",
 *   "properties_zh": "药材性质中文",
 *   "properties_en": "Properties in English",
 *   "functions_zh": "药效中文",
 *   "functions_en": "Functions in English",
 *   "classification_zh": "归经中文",
 *   "classification_en": "Classification in English",
 *   "action": 1  // 1 表示添加
 * }
 *
 * 响应格式示例：
 * {
 *   "code": 0,
 *   "data": { ...新添加的药材详情数据... },
 *   "message": "添加成功"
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
 * 删除药材（管理员版）
 *
 * 请求方式：DELETE
 * 请求 URL: `${API_BASE_URL}/herbs/admin/?lang=zh`
 * 请求体格式（示例）：
 * {
 *   "id": 123
 * }
 *
 * 响应格式示例：
 * {
 *   "code": 0,
 *   "data": null,
 *   "message": "删除成功"
 * }
 */
export const deleteHerbDetailAdmin = async (data, lang = 'zh') => {
    try {
        const response = await axios.delete(
            `${API_BASE_URL}/admin/deleteHerb`,
            { params: { lang }, data }  // axios delete 请求可传递 data
        );
        return response.data;
    } catch (error) {
        console.error(`删除药材失败: ${error.message}`);
        return null;
    }
};