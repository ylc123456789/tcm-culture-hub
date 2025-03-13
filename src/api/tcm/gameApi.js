// gameApi.js
import axios from 'axios';

const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 根据用户选择的药材模糊匹配药方
 * @param {Array} herbs 用户选择的药材 id 数组
 * @param {String} lang 语言（默认 'zh'）
 */
export const getFuzzyPrescription = async (herbs, lang = 'zh') => {
    try {
        const response = await axios.post(`${API_BASE_URL}/tcm/getFuzzyPrescription`, { herbs, lang });
        return response.data;
    } catch (error) {
        console.error('获取模糊药方失败：', error);
        return { error: error.message };
    }
};

/**
 * 检查用户选择的药材是否符合指定药方的要求
 * @param {String} prescriptionId 药方 id
 * @param {Array} selectedHerbs 用户选择的药材 id 数组
 * @param {String} lang 语言（默认 'zh'）
 */
export const checkHerbSelection = async (prescriptionId, selectedHerbs, lang = 'zh') => {
    try {
        const response = await axios.post(`${API_BASE_URL}/tcm/checkHerbSelection`, { prescriptionId, selectedHerbs, lang });
        return response.data;
    } catch (error) {
        console.error('检查药材选择失败：', error);
        return { error: error.message };
    }
};
