export default {
    mounted(el, binding) {
        const className = binding.value || 'fade-in'; // Default animation class
        el.classList.add('before-enter'); // Initial hiding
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