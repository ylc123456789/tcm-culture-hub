import axios from 'axios';

// 自动适配开发和生产环境的API根路径
const API_BASE_URL = window.location.origin.includes('localhost')
  ? 'http://127.0.0.1:5000/api'
  : '/api';

/**
 * 获取接口文档PDF的URL（用于iframe或a标签）
 * @returns {string}
 */
export function getInterfaceDocumentUrl() {
  return `${API_BASE_URL}/document/interface`;
}

/**
 * 获取接口文档PDF的二进制流（用于下载等场景）
 * @returns {Promise<Blob|null>}
 */
export async function fetchInterfaceDocumentBlob() {
  try {
    const response = await axios.get(`${API_BASE_URL}/document/interface`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (err) {
    console.error('获取接口文档PDF失败:', err);
    return null;
  }
}