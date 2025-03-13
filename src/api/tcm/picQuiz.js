// picQuiz.js
import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取药材 id 数组
 * @param {String} lang 语言（默认 'zh'）
 */
export const getHerbIds = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/herb-ids`, {
            params: { lang }
        });
        // 假设返回格式为：{ ids: [1, 2, 3, ...] }
        return response.data.ids;
    } catch (error) {
        console.error('获取药材ID失败：', error);
        return [];
    }
};

/**
 * 根据单个 id 获取药材详情
 * @param {Number} id 药材id
 * @param {String} lang 语言（默认 'zh'）
 */
export const getHerbDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/herb-detail/${id}`, {
            params: { lang }
        });
        // 假设返回格式为：{ imageUrl: '...', name: '...', options: ['药材1', '药材2', '药材3', '药材4'] }
        return response.data;
    } catch (error) {
        console.error(`获取id为${id}的药材详情失败:`, error);
        return null;
    }
};

/**
 * 提交 Quiz 测试结果
 * 只提交 quiz 的正确率和当前用户的 username
 * @param {Number} accuracy 正确率（百分比）
 * @param {String} username 当前用户的用户名
 * @param {String} lang 语言（默认 'zh'）
 */
export const submitQuizScore = async (accuracy, username, lang = 'zh') => {
    try {
        const response = await axios.post(`${API_BASE_URL}/tcm/quiz-result`, {
            accuracy,
            username,
            lang
        });
        return response.data;
    } catch (error) {
        console.error('提交 Quiz 结果失败：', error);
        return { error: error.message };
    }
};

