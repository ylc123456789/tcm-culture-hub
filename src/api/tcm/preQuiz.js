// preQuiz.js
import axios from 'axios';

/**
 * 获取一道药方题
 * @param {String} lang - 当前语言，如 'zh'、'en'
 * @param {Number} difficulty - 题目难易程度，1（简单） ~ 3（困难）
 * @param {Array<String>} doneQuestionIds - 已完成题目的 id 列表
 * @returns {Promise<Object>} 返回题目对象：{ id, prescriptionName, correctHerbIds, difficulty }
 */
export async function getPrescriptionQuestion(lang, difficulty, doneQuestionIds) {
    try {
        const response = await axios.get('/api/tcm/prescriptionQuiz/question', {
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
 * @param {String} lang - 当前语言
 * @returns {Promise<Object>} 返回后端处理结果
 */
export async function submitPrescriptionQuizScore(accuracy, username, lang) {
    try {
        const response = await axios.post('/api/tcm/score', {
            accuracy,
            username,
            lang
        });
        return response.data;
    } catch (error) {
        console.error('Error submitting prescription quiz score:', error);
        return null;
    }
}

