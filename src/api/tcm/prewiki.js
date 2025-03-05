import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

// 获取所有药方（只获取 id 和 name）
export const getPrescriptions = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions`);
        return response.data.map(p => ({ id: p.id, name: p.name })); // 仅返回 id 和 name
    } catch (error) {
        console.error(`获取药方列表失败: ${error.message}`);
        return [];
    }
};

// 获取单个药方详情（完整数据）
export const getPrescriptionDetail = async (id) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/prescriptions/${id}`);
        return response.data;
    } catch (error) {
        console.error(`获取药方详情失败: ${error.message}`);
        return null;
    }
};


// // 搜索药方（可选）
// export const searchPrescriptions = async (query) => {
//     try {
//         const response = await axios.get(`${API_BASE_URL}/prescriptions`, { params: { search: query } });
//         return response.data;
//     } catch (error) {
//         console.error(`搜索药方失败: ${error.message}`);
//         return [];
//     }
// };
