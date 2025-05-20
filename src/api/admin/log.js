// log.js
import axios from 'axios';

// Automatically adapt to the API root path for development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';
/**
 * Get server access logs and error logs (viewed by administrators)
 * Request method: POST
 * URL: ${API_BASE_URL}/admin/log
 * Request parameters: None
 * Example of backend response:
 * {
 *   "status": "success",
 *   "Alogs": "2025-05-13 08:00:00 GET /index.html 200\n...",
 *   "Elogs": "2025-05-13 08:00:05 ERROR Traceback...\n..."
 * }
 *
 * @returns {Promise<{ access: string[], error: string[] } | null>}
 * Returns an object containing access logs and error logs (each item is an array of strings split by row) on success and null on failure
 */
export const fetchLogs = async () => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/log`);
        const data = response.data;

        if (data.status !== 'success') {
            console.error(`后端返回错误：${data.message}`);
            return null;
        }

        // Split the two logs into arrays by rows
        return {
            access: data.Alogs.split('\n').filter(line => line.trim() !== ''),
            error: data.Elogs.split('\n').filter(line => line.trim() !== '')
        };
    } catch (err) {
        console.error(`获取日志失败: ${err.message}`);
        return null;
    }
};

/**
 * 分析日志文件中的 <url> 字段并统计每种 URL 的访问次数。
 *
 * 返回值:
 *   - 一个 JSON 对象，其中键是 URL，值是该 URL 的访问次数。
 *   - 数据类型：Dict[str, int]
 *   - 示例返回值：
 *       {
 *         "http://example.com/page1": 5,
 *         "http://example.com/page2": 3
 *       }
 */
export async function fetchLogStats() {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/analyze-logs`);
        return response.data || {};
    } catch (err) {
        console.error('获取日志统计失败:', err);
        return {};
    }
}
