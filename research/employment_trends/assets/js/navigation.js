(() => {
    const nav = document.querySelector('.navin');
    const button = nav.querySelector('.menu-toggle');
    const language = nav.querySelector('.language');
    const compact = matchMedia('(max-width: 1100px)');

    function setOpen(open) {
        button.setAttribute('aria-expanded', String(open));
        nav.classList.toggle('menu-open', open);
    }

    function syncLayout() {
        button.hidden = !compact.matches;
        setOpen(false);
    }

    function syncAnchor() {
        language.hash = location.hash;
    }

    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (!nav.contains(event.target) || event.target.closest('a')) setOpen(false);
    });
    nav.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('menu-open')) {
            setOpen(false);
            button.focus();
        }
    });
    addEventListener('hashchange', syncAnchor);
    compact.addEventListener('change', syncLayout);
    syncAnchor();
    syncLayout();
    nav.classList.add('enhanced');
})();
