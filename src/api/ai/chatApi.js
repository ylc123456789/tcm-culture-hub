import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // 开发环境
    : '/api'; // 生产环境（假设后端部署在同一域名下）


export const sendUserMessage = (lang, question) => {
    return axios.post('/api/chat/BianQue', {
        lang: lang, // 'zh' 或 'en' 等
        question: question, // 用户输入的问题
    });
};