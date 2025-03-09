import polyline from 'polyline';

// 自动适配开发和生产环境
const API_BASE_URL = window.location.origin.includes('localhost')
    ? 'http://127.0.0.1:5000'
    : '';

export async function fetchHerbArea(herbId, lang = 'zh') {
    try {
        const response = await fetch(`${API_BASE_URL}/api/areas/herb/${herbId}?lang=${lang}`);
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        const data = await response.json();
        console.log("获取的产区数据：", data);  // 打印返回的产区数据
        return data;
    } catch (error) {
        console.error(`获取药材产区数据失败: ${error.message}`);
        return null;
    }
}

// **获取数据库中的标记**
export async function fetchMarkers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/markers`);
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`获取数据库标记失败: ${error.message}`);
        return { markers: [] };
    }
}

// **获取数据库中的员工位置**
export async function fetchWorkers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/workers`);
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`获取员工位置失败: ${error.message}`);
        return { workers: [] };
    }
}


// **获取数据库中的区域**
export async function fetchAreas() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/areas`);
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`获取区域数据失败: ${error.message}`);
        return { areas: [] };
    }
}

// **获取路径数据**
export async function getRoute(start, end) {
    try {
        const url = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&steps=true`;
        const response = await fetch(url);
        if (!response.ok) return [];

        const data = await response.json();
        return data.routes && data.routes.length > 0 ? polyline.decode(data.routes[0].geometry) : [];
    } catch (error) {
        console.error(`获取路径失败: ${error.message}`);
        return [];
    }
}

// **获取数据库中的多条路径**
export async function fetchRoutes() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/dispatch`);
        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`获取路径数据失败: ${error.message}`);
        return { routes: [] };
    }
}



