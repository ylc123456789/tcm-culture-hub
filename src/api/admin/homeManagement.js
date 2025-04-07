import axios from 'axios';

// 自动适配开发和生产环境的 API 根路径
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取首页图片（//供管理员使用）
 * 请求方式：GET
 * 请求 URL: `${API_BASE_URL}/banner`
 * 请求参数：语言参数（如 ?lang=zh）
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": [
 *       { "imageUrl": "http://.../zh.jpg", "id": 1 },
 *       { "imageUrl": "http://.../zh2.jpg", "id": 2 },
 *       ...
 *   ],
 *   "message": "Success"
 * }
 *
 * 为便于前端显示，返回时会为每个图片对象添加一个 lang 字段。
 */
export async function getHomepageImages(lang = 'zh') {
    try {
        const response = await axios.get(`${API_BASE_URL}/mainImage/banner`, {
            params: { lang }
        });
        if (response.data && response.data.code === 0 && response.data.data) {
            // 为每个对象增加 lang 字段，便于前端显示
            return response.data.data.map(image => ({ ...image, lang }));
        }
        return [];
    } catch (error) {
        console.error(`获取首页图片失败: ${error.message}`);
        return [];
    }
}

/**
 * 修改首页图片的 URL（供管理员使用）
 * 现在管理员不支持更新操作，如果需要更换图片，
 * 只需删除原图，再添加一组新的中英文图片 URL 即可。
 * （本方法不再提供）
 */

/**
 * 添加首页图片（供管理员使用）
 * 请求方式：POST
 * 请求 URL: `${API_BASE_URL}/admin/addMainImages`
 * 请求参数：{ imageUrlZh, imageUrlEn }
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "data": {},
 *   "message": "添加成功"
 * }
 */
export async function addHomepageImages(imageUrlZh, imageUrlEn) {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/addMainImage`, {
            imageUrl_en: imageUrlEn,   // 后端接收的英文图片 URL
            imageUrl_zh: imageUrlZh    // 后端接收的中文图片 URL
        });
        // 这里根据后端返回的 message 判断成功
        if (response.data && response.data.message === 'Image added successfully!') {
            return true;
        }
        return false;
    } catch (error) {
        console.error(`添加首页图片失败: ${error.message}`);
        return false;
    }
}

/**
 * 删除首页图片（供管理员使用，根据图片 id 删除）
 * 请求方式：DELETE
 * 请求 URL: `${API_BASE_URL}/admin/deleteMainImage`
 * 请求参数：{ imageId } （通过请求体传递）
 * 后端响应示例：
 * {
 *   "code": 0,
 *   "image_id": {},
 *   "message": "删除成功"
 * }
 */
export async function deleteHomepageImage(imageId) {
    try {
        // 将 imageId 转为数字
        const id = Number(imageId);
        const response = await axios.post(`${API_BASE_URL}/admin/deleteMainImage`, {
            image_id: id
        });
        return response.data && response.data.message === 'Image deleted successfully!';
    } catch (error) {
        console.error(`删除首页图片失败: ${error.message}`);
        return false;
    }
}

/**
 * 上传图片（供管理员使用，通过文件上传方式添加图片）
 * 请求方式：POST
 * URL: ${API_BASE_URL}/admin/uploadImages
 * 请求参数：FormData 格式，包含两个文件：
 *   - 'image_zh'：中文图片
 *   - 'image_en'：英文图片
 */
export async function uploadHomepageImages(fileZh, fileEn) {
    try {
        const formData = new FormData();
        formData.append('image_zh', fileZh);
        formData.append('image_en', fileEn);
        const response = await axios.post(`${API_BASE_URL}/admin/uploadImages`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data && response.data.message === 'Images uploaded successfully!';
    } catch (error) {
        console.error(`上传图片失败: ${error.message}`);
        return false;
    }
}