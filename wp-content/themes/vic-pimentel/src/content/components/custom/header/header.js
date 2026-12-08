import isFrontend from '../../../../scripts/global/is-frontend';

/**
 * Hide the nav pill while scrolling down, show it again on scroll up (adidas.it pattern).
 * Always visible near the top of the page and while it has keyboard focus.
 * Below 1280 (bottom pill) it also stays hidden while the footer is on screen — the footer
 * repeats the Work/About links and the pill would cover them.
 */
window.theme.component('header', el => {
    if (!isFrontend()) return;

    const nav = el.querySelector('.js-header-nav');
    if (!nav) return;

    const THRESHOLD = 8;
    const TOP_ZONE = 120;
    let last = window.scrollY;
    let ticking = false;
    let overFooter = false;

    const bottomNav = window.matchMedia('(max-width: 1279.98px)');
    const footer = document.querySelector('.component-footer');

    const update = () => {
        ticking = false;
        const y = window.scrollY;
        const delta = y - last;

        if (overFooter && bottomNav.matches) {
            nav.classList.add('is-hidden');
        } else if (y < TOP_ZONE || nav.contains(document.activeElement)) {
            nav.classList.remove('is-hidden');
        } else if (Math.abs(delta) > THRESHOLD) {
            nav.classList.toggle('is-hidden', delta > 0);
        } else {
            return;
        }

        last = y;
    };

    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }, {passive: true});

    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

    if (footer) {
        new IntersectionObserver(([entry]) => {
            overFooter = entry.isIntersecting;
            if (overFooter && bottomNav.matches) {
                nav.classList.add('is-hidden');
            } else if (!overFooter) {
                // Leaving the footer means scrolling back up: bring the pill back.
                nav.classList.remove('is-hidden');
                last = window.scrollY;
            }
        }, {rootMargin: '0px 0px -80px 0px'}).observe(footer);

        bottomNav.addEventListener('change', () => {
            if (!bottomNav.matches) nav.classList.remove('is-hidden');
            else if (overFooter) nav.classList.add('is-hidden');
        });
    }
});
