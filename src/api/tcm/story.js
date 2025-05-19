import axios from 'axios';

// Get the current plot data
export const fetchStoryData = async (storyId) => {
    try {
        const response = await axios.get(`/api/story/${storyId}`);
        console.log("当前剧情数据:", response.data); // Prints the current plot data
        return response.data; // Returns the full data of the current episode
    } catch (error) {
        console.error('获取剧情数据失败:', error);
        return null; // If it fails, null is returned
    }
};

// Get the next plot data
export const fetchNextStoryData = async (storyId) => {
    try {
        const response = await axios.get(`/api/story/next/${storyId}`);
        console.log("下一步剧情数据:", response.data); //Print the next plot data
        return response.data; // Returns the array data for the next episode
    } catch (error) {
        console.error('获取下一步剧情数据失败:', error);
        return []; // If it fails, an empty array is returned
    }
};

// Handles plot jumps after player selection
export const handlePlayerChoice = async (currentStoryId, optionIndex) => {
    try {
        const nextStoryData = await fetchNextStoryData(currentStoryId);
        const nextStoryId = nextStoryData[optionIndex]?.id; // Select the ID of the next episode based on the options index
        if (nextStoryId) {
            return await fetchStoryData(nextStoryId); // Get detailed data for the next episode
        } else {
            console.error('无效的选项');
            return null;
        }
    } catch (error) {
        console.error('处理玩家选择失败:', error);
        return null; // If it fails, null is returned
    }
};
