export default {
    mounted(el, binding) {
        const className = binding.value || 'fade-in'; // 默认动画类
        el.classList.add('before-enter'); // 初始隐藏
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                el.classList.add(className);
                el.classList.remove('before-enter');
                observer.unobserve(el);
            }
        }, { threshold: 0.1 });
        observer.observe(el);
    }
}