import axios from 'axios';

// Automatically adapt to the API root path for development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // Development environment
    : '/api'; // Production environment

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

// Get complete information about users, including height, weight, age, and more
export const getUserInfo = (token) => {
    return axios.get(`${API_BASE_URL}/user/info`, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

// New: Update user information (height, weight, age)
export const updateUserInfo = (data, token) => {
    return axios.put(`${API_BASE_URL}/user/info`, data, {
        headers: { Authorization: `Bearer ${token}` },
    });
};

/**
 * Upload a user avatar
 * Request method: POST
 * Request URL: '${API_BASE_URL}/user/avatar'
 * Request header: Authorization: <token>Bearer
 * Content type: multipart/form-data
 * Request body: FormData, field name avatar
 * Example of backend response:
 * {
 * "message": "File uploaded successfully"
 * }
 */
export const uploadAvatar = async (file, token) => {
    try {
        const formData = new FormData();
        formData.append('avatar', file);

        const response = await axios.post(
            `${API_BASE_URL}/user/avatar`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            }
        );
        return response.data; // { message: 'File uploaded successfully' }
    } catch (error) {
        console.error(`上传头像失败: ${error.message}`);
        throw error;
    }
};
