// gameApi.js
import axios from 'axios';

const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * Fuzzy matching of prescriptions based on the herbs selected by the user
 * @param {Array} herbs user-selected herb ID array
 * @param {String} lang language (default 'zh')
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
 * Check whether the herbs selected by the user meet the requirements of the specified prescription
 * @param {String} prescriptionId prescription id
 * @param {Array} selectedHerbs Array of herb ids selected by the user
 * @param {String} lang language (default 'zh')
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
