// log.js
import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取服务器日志
 * 请求方式：POST
 * 请求 URL: `${API_BASE_URL}/admin/log`
 * 请求参数：无
 * 后端响应示例：
 * {
 *   "logs": [
 *     "2025-05-06 10:12:34 INFO User login: user1",
 *     "2025-05-06 10:15:42 ERROR Something went wrong"
 *   ]
 * }
 *
 * @returns {Promise<string[]|null>}
 *    成功时返回字符串数组（每项是一行日志），失败时返回 null
 */
export const fetchLogs = async () => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/log`);
        const data = response.data;

        if (data.error) {
            console.error(`后端返回错误：${data.error}`);
            return null;
        }

        // 返回日志行数组
        return data.logs;
    } catch (err) {
        console.error(`获取日志失败: ${err.message}`);
        return null;
    }
};

