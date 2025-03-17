// quiz.js
import axios from 'axios';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * 获取一道药方题
 * @param {String} lang - 当前语言，如 'zh'、'en'
 * @param {Number} difficulty - 题目难易程度，1（简单） ~ 3（困难）
 * @param {Array<String>} doneQuestionIds - 已完成题目的 id 列表
 * @returns {Promise<Object>} 返回题目对象：{ id, prescriptionName, correctHerbIds, difficulty }
 */
export async function getPrescriptionQuestion(lang, difficulty, doneQuestionIds) {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/prescriptionQuiz/question`, {
            params: {
                lang,
                difficulty,
                // 以逗号分隔的字符串形式传递
                doneQuestionIds: doneQuestionIds.join(',')
            }
        });
        // 假设后端返回的数据结构为 { data: { id, prescriptionName, correctHerbIds, difficulty } }
        return response.data;
    } catch (error) {
        console.error('Error fetching prescription question:', error);
        return null;
    }
}

/**
 * 提交药方小测得分
 * @param {Number} accuracy - 正确率，百分比数字
 * @param {String} username - 当前用户名（未登录可为空字符串）
 * @param {Number} totalTime - 完成测试所花费的总时间（秒）
 * @param {String} lang - 当前语言
 * @returns {Promise<Object>} 返回后端处理结果
 */
export async function submitPrescriptionQuizScore(accuracy, username, totalTime, lang) {
    try {
        const response = await axios.post(`${API_BASE_URL}/tcm/score`, {
            accuracy,
            username,
            totalTime,
            lang
        });
        return response.data;
    } catch (error) {
        console.error('Error submitting prescription quiz score:', error);
        return null;
    }
}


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
 * 提交的内容包括 quiz 的正确率、总耗时和当前用户的用户名
 * @param {Number} accuracy 正确率（百分比）
 * @param {String} username 当前用户的用户名
 * @param {Number} totalTime 完成测试所花费的总时间（单位：秒）
 * @param {String} lang 语言（默认 'zh'）
 */
export const submitQuizScore = async (accuracy, username, totalTime, lang = 'zh') => {
    try {
        const response = await axios.post(`${API_BASE_URL}/tcm/quiz-result`, {
            accuracy,
            username,
            totalTime,
            lang
        });
        return response.data;
    } catch (error) {
        console.error('提交 Quiz 结果失败：', error);
        return { error: error.message };
    }
};
