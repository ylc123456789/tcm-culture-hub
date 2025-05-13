// ranking.js
import axios from 'axios';
// 药材图片测试（quiz）排名榜
export const fetchRankingData = async () => {
    try {
        const response = await axios.get('/api/tcm/ranking');
        console.log("API 响应数据:", response.data); // 打印 API 返回的完整数据
        return response.data.data; // 确保返回的是 data 数组
    } catch (error) {
        console.error('获取排名数据失败:', error);
        return [];
    }
};
// 药方测试（quiz）排行榜
export const fetchPrescriptionRankingData = async () => {
    try {
        const response = await axios.get('/api/tcm/ranking/prescription');
        return response.data.data;
    } catch (error) {
        console.error('获取药方小测排名数据失败:', error);
        return [];
    }
};
