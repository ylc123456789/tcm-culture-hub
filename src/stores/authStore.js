// src/stores/auth.js
import { defineStore } from 'pinia';
import { register, login, getProfile, getUserInfo, updateUserInfo } from '/src/api/auth/auth.js';
import i18n from '@/i18n';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: localStorage.getItem('token') || '',
    }),
    actions: {
        async registerUser(username, password) {
            try {
                await register(username, password);
                // Notification of successful registration
                alert(i18n.global.t('auth.registerSuccess'));
            } catch (error) {
                // The msg returned by the backend takes precedence, otherwise generic failure copy is used
                const msg = error.response?.data?.msg;
                alert(msg || i18n.global.t('auth.registerFail'));
            }
        },
        async loginUser(username, password) {
            try {
                const { data } = await login(username, password);
                this.token = data.access_token;
                localStorage.setItem('token', data.access_token);
            } catch (error) {
                const msg = error.response?.data?.msg;
                alert(msg || i18n.global.t('auth.loginFail'));
            }
        },
        async fetchProfile() {
            if (!this.token) return;
            try {
                const { data } = await getProfile(this.token);
                this.user = data.msg;
            } catch (error) {
                console.error(i18n.global.t('auth.fetchProfileFail'));
            }
        },
        async fetchUserInfo() {
            if (!this.token) return;
            try {
                const response = await getUserInfo(this.token);
                if (response.data.code === 0) {
                    this.user = response.data.data;
                } else {
                    console.error(i18n.global.t('auth.fetchUserInfoFail'), response.data.message);
                    this.logout();
                }
            } catch (error) {
                console.error(i18n.global.t('auth.fetchUserInfoFail'), error);
                this.logout();
            }
        },
        async updateUserInfo(updatedData) {
            if (!this.token) return;
            try {
                const response = await updateUserInfo(updatedData, this.token);
                if (response.data.code === 0) {
                    this.user = response.data.data;
                    return response.data;
                } else {
                    throw new Error(response.data.message);
                }
            } catch (error) {
                console.error(i18n.global.t('auth.updateUserInfoFail'), error);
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

