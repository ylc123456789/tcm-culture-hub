import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // 开发环境
    : '/api'; // 生产环境（假设后端部署在同一域名下）

/**
 * 根据当前月份和用户信息获取养生建议
 * @param {Object} params 参数对象，包含：
 *   - month {Number} 当前月份
 *   - username {String} 用户名，作为用户唯一标识
 *   - age {Number} 用户年龄
 *   - weight {Number} 用户体重
 *   - height {Number} 用户身高
 *   - lang {String} 语言
 * @returns {Promise} axios 请求的 Promise
 */
export const getHealthSuggestion = (params) => {
    // 假设登录时已经把 token 存到 localStorage
    const token = localStorage.getItem('jwt_token');
    return axios.post(
        `${API_BASE_URL}/health-suggestion`,
        params,
        {
            headers: {
                // 后端使用 flask-jwt-extended 默认是 Bearer
                Authorization: `Bearer ${token}`
            }
        }
    );
};