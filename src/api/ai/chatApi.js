import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // 开发环境
    : '/api'; // 生产环境（假设后端部署在同一域名下）

/**
 * 发送用户消息到后端
 * @param {String} username 用户的唯一标识（用户名），作为 user_id 传递给后端
 * @param {String} message 用户输入的消息，将作为 new_message 传递给后端
 * @returns {Promise} axios 请求的 Promise
 */
export const sendUserMessage = (username, message) => {
    return axios.get(`${API_BASE_URL}/chat`, {
        params: {
            user_id: username,
            new_message: message,
        },
    });
};

