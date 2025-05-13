import axios from 'axios';

// Automatically adapt to the API root path for development and production environments
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000/api'  // Development environment
    : '/api'; // Production environment (assuming that the backend is deployed under the same domain name)


export const sendUserMessage = (lang, question) => {
    return axios.post('/api/chat/BianQue', {
        lang: lang, // 'zh' or 'en'
        question: question, // Problems with user input
    });
};