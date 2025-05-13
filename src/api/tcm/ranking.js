// ranking.js
import axios from 'axios';
// Medicinal Herb Image Test (QUIZ) ranking list
export const fetchRankingData = async () => {
    try {
        const response = await axios.get('/api/tcm/ranking');
        console.log("API 响应数据:", response.data); // Print the full data returned by the API
        return response.data.data; // Make sure that you're returning a data array
    } catch (error) {
        console.error('获取排名数据失败:', error);
        return [];
    }
};
// Prescription Test (quiz) leaderboard
export const fetchPrescriptionRankingData = async () => {
    try {
        const response = await axios.get('/api/tcm/ranking/prescription');
        return response.data.data;
    } catch (error) {
        console.error('获取药方小测排名数据失败:', error);
        return [];
    }
};
