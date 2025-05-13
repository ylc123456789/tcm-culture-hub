// log.js
import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';
/**
 * 获取服务器访问日志与错误日志（管理员查看）
 * 请求方式：POST
 * URL: ${API_BASE_URL}/admin/log
 * 请求参数：无
 * 后端响应示例：
 * {
 *   "status": "success",
 *   "Alogs": "2025-05-13 08:00:00 GET /index.html 200\n...",
 *   "Elogs": "2025-05-13 08:00:05 ERROR Traceback...\n..."
 * }
 *
 * @returns {Promise<{ access: string[], error: string[] } | null>}
 *   成功时返回包含访问日志和错误日志的对象（每项是按行拆分的字符串数组），失败时返回 null
 */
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
