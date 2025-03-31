import { defineStore } from 'pinia';
import { register, login, getProfile, getUserInfo, updateUserInfo } from '/src/api/auth/auth.js';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token') || '',
    }),
    actions: {
        async registerUser(username, password) {
            try {
                await register(username, password);
                alert('注册成功，请登录！');
            } catch (error) {
                alert(error.response.data.msg || '注册失败');
            }
        },
        async loginUser(username, password) {
            try {
                const { data } = await login(username, password);
                this.token = data.access_token;
                localStorage.setItem('token', data.access_token);
            } catch (error) {
                alert(error.response.data.msg || '登录失败');
            }
        },
        async fetchProfile() {
            if (!this.token) return;
            try {
                const { data } = await getProfile(this.token);
                this.user = data.msg;
            } catch (error) {
                console.error('获取用户信息失败');
            }
        },
        // 修改 fetchUserInfo 方法，适配后端返回的新格式，包括身高、体重、年龄等数据
        async fetchUserInfo() {
            if (!this.token) return;
            try {
                const response = await getUserInfo(this.token);
                if (response.data.code === 0) {
                    this.user = response.data.data;
                } else {
                    console.error('获取用户详细信息失败:', response.data.message);
                    // token无效，清空数据
                    this.logout();
                }
            } catch (error) {
                console.error('获取用户详细信息失败:', error);
                // 请求失败也清空 token 和用户数据
                this.logout();
            }
        },
        // 新增 updateUserInfo 方法，用于更新用户的身高、体重、年龄等数据
        async updateUserInfo(updatedData) {
            if (!this.token) return;
            try {
                const response = await updateUserInfo(updatedData, this.token);
                // 假设返回格式为 { code: 0, data: { id, username, height, weight, age }, message: 'Profile updated successfully!' }
                if (response.data.code === 0) {
                    this.user = response.data.data;
                    return response.data;
                } else {
                    throw new Error(response.data.message);
                }
            } catch (error) {
                console.error('更新用户详细信息失败:', error);
                throw error;
            }
        },
        logout() {
            this.token = '';
            this.user = null;
            localStorage.removeItem('token');
        },
    },
});
