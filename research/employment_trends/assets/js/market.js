(() => {
    const english = document.documentElement.lang === 'en';
    const root = document.querySelector('.market');
    const slides = root.querySelectorAll('.market-slide');
    const play = root.querySelector('[data-play]');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motion.matches;
    let current = 0;
    let timer;
    let visible = !('IntersectionObserver' in window);
    const zoom = document.querySelector('#zoom');

    function schedule() {
        clearTimeout(timer);
        play.textContent = english ? (paused ? 'Resume' : 'Pause') : (paused ? 'Reanudar' : 'Pausar');
        if (visible && !paused && !document.hidden && !zoom.open && !root.querySelector('.magnify:focus')) {
            timer = setTimeout(change, 10000);
        }
    }

    function change() {
        current = (current + 1) % slides.length;
        render();
    }

    function render() {
        slides.forEach((slide, index) => { slide.hidden = index !== current; });
        root.querySelector('.market-count').textContent = (current + 1) + ' / ' + slides.length;
        schedule();
    }

    // Con dos vistas, ambas direcciones llevan a la otra vista.
    root.querySelector('[data-prev]').addEventListener('click', change);
    root.querySelector('[data-next]').addEventListener('click', change);
    play.addEventListener('click', () => {
        paused = !paused;
        schedule();
    });
    root.addEventListener('focusin', schedule);
    root.addEventListener('focusout', schedule);
    document.addEventListener('visibilitychange', schedule);
    zoom.addEventListener('close', schedule);
    root.addEventListener('click', event => {
        if (event.target.closest('.magnify')) schedule();
    });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= 0.25;
            schedule();
        }, {threshold: 0.25}).observe(root);
    }
    root.classList.add('ready');
    render();
})();
