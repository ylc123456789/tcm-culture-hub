import axios from 'axios';

// 获取当前剧情数据
export const fetchStoryData = async (storyId) => {
    try {
        const response = await axios.get(`/api/story/${storyId}`);
        console.log("当前剧情数据:", response.data); // 打印当前剧情数据
        return response.data; // 返回当前剧情的完整数据
    } catch (error) {
        console.error('获取剧情数据失败:', error);
        return null; // 如果失败，返回 null
    }
};

// 获取下一步剧情数据
export const fetchNextStoryData = async (storyId) => {
    try {
        const response = await axios.get(`/api/story/next/${storyId}`);
        console.log("下一步剧情数据:", response.data); // 打印下一步剧情数据
        return response.data; // 返回下一步剧情的数组数据
    } catch (error) {
        console.error('获取下一步剧情数据失败:', error);
        return []; // 如果失败，返回空数组
    }
};

// 处理玩家选择后的剧情跳转
export const handlePlayerChoice = async (currentStoryId, optionIndex) => {
    try {
        const nextStoryData = await fetchNextStoryData(currentStoryId);
        const nextStoryId = nextStoryData[optionIndex]?.id; // 根据选项索引选择下一个剧情的 ID
        if (nextStoryId) {
            return await fetchStoryData(nextStoryId); // 获取下一个剧情的详细数据
        } else {
            console.error('无效的选项');
            return null;
        }
    } catch (error) {
        console.error('处理玩家选择失败:', error);
        return null; // 如果失败，返回 null
    }
};
