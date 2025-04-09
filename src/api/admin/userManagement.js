// userManagement.js
import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取所有用户信息
 * 请求方式：GET
 * 请求 URL: `${API_BASE_URL}/users`
 * 请求参数：可选的语言参数，例如 ?lang=zh
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": [
 *     { "id": 1, "username": "user1", "role": "user", ... },
 *     { "id": 2, "username": "admin", "role": "admin", ... }
 *   ],
 *   "message": "查询成功"
 * }
 */
export const getAllUsers = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/getAllUsers`, {
            params: { lang }
        });
        return response.data;
    } catch (error) {
        console.error(`获取所有用户信息失败: ${error.message}`);
        return null;
    }
};

/**
 * 更新用户信息
 * 请求方式：PUT
 * 请求 URL: `${API_BASE_URL}/users/`   // id 不再拼接在 URL 中，而是通过请求体隐式传递
 * 请求参数：语言参数（如 ?lang=zh）
 * 请求体格式（示例）：
 * {
 *   "id": 1,                        // 隐式传递
 *   "username": "newUsername",
 *   "role": "user"
 *   // 其他需要更新的字段
 * }
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": { "id": 1, "username": "newUsername", "role": "user", ... },
 *   "message": "更新成功"
 * }
 */
export const updateUser = async (userData, lang = 'zh') => {
    try {
        const response = await axios.put(
            `${API_BASE_URL}/admin/updateUser`,
            userData, // userData 中必须包含 id 字段
            { params: { lang } }
        );
        return response.data;
    } catch (error) {
        console.error(`更新用户信息失败: ${error.message}`);
        return null;
    }
};

/**
 * 删除用户信息
 * 请求方式：DELETE
 * 请求 URL: `${API_BASE_URL}/users/`   // id 不再拼接在 URL 中
 * 请求参数：语言参数（如 ?lang=zh）
 * 请求体格式（示例）：
 * {
 *   "id": 1
 * }
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": null,
 *   "message": "删除成功"
 * }
 */
export const deleteUser = async (id, lang = 'zh') => {
    try {
        const response = await axios.delete(
            `${API_BASE_URL}/admin/deleteUser`,
            { params: { lang }, data: { id } } // 使用 axios.delete 的 data 选项隐式传递 id
        );
        return response.data;
    } catch (error) {
        console.error(`删除用户失败: ${error.message}`);
        return null;
    }
};

/**
 * 创建新用户（管理员版）
 * 请求方式：POST
 * 请求 URL: `${API_BASE_URL}/admin/createUser`
 * 请求参数：语言参数（如 ?lang=zh）
 * 请求体格式（示例）：
 * {
 *   "username": "newUser",
 *   "role": "user",  // "admin" 或 "client"
 *   "height": 170,
 *   "weight": 60,
 *   "age": 25,
 *   "password": "newPassword"
 * }
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": { "id": 123, "username": "newUser", "role": "user", ... },
 *   "message": "创建成功"
 * }
 */
export const createUser = async (userData, lang = 'zh') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/admin/addUser`,
            userData,
            { params: { lang } }
        );
        return response.data;
    } catch (error) {
        console.error(`创建用户失败: ${error.message}`);
        return null;
    }
};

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

/**
 * 上传用户头像
 * 请求方式：POST
 * 请求 URL: `${API_BASE_URL}/user/avatar`
 * 请求头：Authorization: Bearer <token>
 * Content-Type: multipart/form-data
 * 请求体：FormData，字段名为 avatar
 * 后端响应示例：
 * {
 *   "message": "File uploaded successfully"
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

/**
 * 获取当前登录用户头像
 * 请求方式：GET
 * 请求 URL: `${API_BASE_URL}/user/getAvatar`
 * 请求头：Authorization: Bearer <token>
 * 返回：{ avatar: string }
 */
export const getAvatar = async (token) => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/user/getAvatar`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        // 假设后端直接返回 { avatar: '/path/to/avatar.jpg' }
        return response.data.avatar || null;
    } catch (error) {
        console.error(`获取头像失败: ${error.message}`);
        return null;
    }
};