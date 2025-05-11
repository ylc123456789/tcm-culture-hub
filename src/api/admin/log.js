// log.js
import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

export const fetchLogs = async () => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/log`);
        const data = response.data;

        if (data.status !== 'success') {
            console.error(`后端返回错误：${data.message}`);
            return null;
        }

        // 将两个日志分别按行拆分为数组
        return {
            access: data.Alogs.split('\n').filter(line => line.trim() !== ''),
            error: data.Elogs.split('\n').filter(line => line.trim() !== '')
        };
    } catch (err) {
        console.error(`获取日志失败: ${err.message}`);
        return null;
    }
};


