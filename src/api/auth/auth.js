import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // 开发环境
    : '/api'; // 生产环境

export const register = (username, password) => {
    return axios.post(`${API_BASE_URL}/register`, { username, password });
};

export const login = (username, password) => {
    return axios.post(`${API_BASE_URL}/login`, { username, password });
};

export const getProfile = (token) => {
    return axios.get(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

// 获取用户完整信息，包括身高、体重、年龄等
export const getUserInfo = (token) => {
    return axios.get(`${API_BASE_URL}/user/info`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

// 新增：更新用户信息（身高、体重、年龄）
export const updateUserInfo = (data, token) => {
    return axios.put(`${API_BASE_URL}/user/info`, data, {
        headers: { Authorization: `Bearer ${token}` },
    });
};
