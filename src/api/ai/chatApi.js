import axios from 'axios';

// Automatically adapt to the API root path for development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // Development environment
    : '/api'; // Production environment (assuming that the backend is deployed under the same domain name)

/**
 * Request Method: POST
 *
 * Request URL: ${API_BASE_URL}/api/chat/BianQue
 *
 * Request Parameters: {
 *   "lang": "zh", // or "en", depending on the language preference
 *   "question": "User's question here"
 * }
 *
 * Example Backend Response: {
 *   "message": "AI response to the user's question in the requested language"
 * }  */
export const sendUserMessage = (lang, question) => {
    return axios.post('/api/chat/BianQue', {
        lang: lang, // 'zh' or 'en'
        question: question, // Problems with user input
    });
};