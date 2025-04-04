// homeManagement.js
import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取养生图片
 * 请求方式：GET
 * 请求 URL: `${API_BASE_URL}/banner`
 * 请求参数：语言参数（如 ?lang=zh）
 * 前端请求示例：
 * axios.get(`${API_BASE_URL}/banner`, { params: { lang } });
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": { "imageUrl": "/path/to/new/banner.jpg" },
 *   "message": "请求成功"
 * }
 */
export async function getBannerImage(lang = 'zh') {
    try {
        const response = await axios.get(`${API_BASE_URL}/banner`, {
            params: { lang }
        });
        // 判断后端返回的 code 是否为 0，并且 data 中存在 imageUrl
        if (response.data && response.data.code === 0 && response.data.data && response.data.data.imageUrl) {
            return response.data.data.imageUrl;
        }
        return null;
    } catch (error) {
        console.error(`获取养生图片失败: ${error.message}`);
        return null;
    }
}

/**
 * 修改首页图片的URL（供管理员使用）
 * 请求方式：POST
 * 请求 URL: `${API_BASE_URL}/homepage-image`
 * 请求参数：图片URL 和 语言参数（如 { imageUrl, lang }）
 * 前端请求示例：
 * axios.post(`${API_BASE_URL}/homepage-image`, { imageUrl, lang });
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": {},
 *   "message": "修改成功"
 * }
 */
export async function updateHomepageImage(imageUrl, lang = 'zh') {
    try {
        const response = await axios.post(`${API_BASE_URL}/homepage-image`, {
            imageUrl,
            lang
        });
        // 判断后端返回的 code 是否为 0 表示请求成功
        if (response.data && response.data.code === 0) {
            return true;
        }
        return false;
    } catch (error) {
        console.error(`修改首页图片失败: ${error.message}`);
        return false;
    }
}
