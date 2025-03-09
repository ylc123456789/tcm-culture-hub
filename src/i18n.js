import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import zh from './locales/zh.json'

// 获取浏览器默认语言（如果没有则默认中文）
const savedLanguage = localStorage.getItem('lang') || navigator.language.split('-')[0] || 'zh'

const i18n = createI18n({
    legacy: false, // Vue 3 组合式 API 需要设置为 false
    locale: savedLanguage, // 默认语言
    fallbackLocale: 'en', // 备用语言
    messages: { en, zh } // 语言数据
})

export default i18n
