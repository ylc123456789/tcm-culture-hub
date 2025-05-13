// quiz.js
import axios from 'axios';

// Automatically adapt to development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'
    : '/api';

/**
 * Get a prescription question
 * @param {String} lang - Current language, e.g. 'zh', 'en'
 * @param {Number} Difficulty - Difficulty of the question, 1 (easy) ~ 3 (hard)
 * @param {Array<String>} doneQuestionIds - A list of IDs for completed questions
 * @returns {Promise<Object>} Returns the subject object：{ id， prescriptionName， correctHerbIds， difficulty }
 */
export async function getPrescriptionQuestion(lang, difficulty, doneQuestionIds) {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/prescriptionQuiz/question`, {
            params: {
                lang,
                difficulty,
                // Passed as a comma-separated string
                doneQuestionIds: doneQuestionIds.join(',')
            }
        });

        return response.data;
    } catch (error) {
        console.error('Error fetching prescription question:', error);
        return null;
    }
}

/**
 * Submit a prescription quiz score
 * @param {Number} accuracy - Percentage number
 * @param {String} username - current username (empty string if not logged in)
 * @param {Number} totalTime - The total time taken to complete the test in seconds
 * @param {String} lang - Current language
 * @returns {Promise<Object>} returns the result of the backend processing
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
 * Get an array of herb IDs
 * @param {String} lang language (default 'zh')
 */
export const getHerbIds = async (lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/herb-ids`, {
            params: { lang }
        });

        return response.data.ids;
    } catch (error) {
        console.error('获取药材ID失败：', error);
        return [];
    }
};

/**
 * Get herb details based on individual IDs
 * @param {Number} id Herb ID
 * @param {String} lang language (default 'zh')
 */
export const getHerbDetail = async (id, lang = 'zh') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/tcm/herb-detail/${id}`, {
            params: { lang }
        });

        return response.data;
    } catch (error) {
        console.error(`获取id为${id}的药材详情失败:`, error);
        return null;
    }
};

/**
 * Submit Quiz test results
 * Submissions include quiz's correctness, total time spent, and current user's username
 * @param {Number} accuracy (percentage)
 * @param {String} username The username of the current user
 * @param {Number} totalTime The total time taken to complete the test in seconds
 * @param {String} lang language (default 'zh')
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
