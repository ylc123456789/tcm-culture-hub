import { defineStore } from 'pinia';
import { register, login, getProfile } from '/src/api/auth/auth.js';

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
        logout() {
            this.token = '';
            this.user = null;
            localStorage.removeItem('token');
        },
    },
});
