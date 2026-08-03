const initializeCategoryList = () => {
    const listComponent = document.querySelector('.list-component');

    if (!listComponent) return;

    const items = [...listComponent.querySelectorAll('.list-component__item')];

    items.forEach((item) => {
        const icon = item.querySelector('.list-component__icon img');

        if (icon) {
            icon.dataset.defaultSrc = icon.getAttribute('src');
        }
    });

    const setActiveItem = (selectedItem) => {
        items.forEach((item) => {
            const isActive = item === selectedItem;
            const link = item.querySelector('.list-component__link');
            const icon = item.querySelector('.list-component__icon img');

            item.dataset.state = isActive ? 'active' : 'default';

            if (link) {
                if (isActive) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            }

            if (icon) {
                icon.src = isActive ? icon.dataset.activeSrc : icon.dataset.defaultSrc;
            }
        });

        listComponent.dataset.variant = selectedItem.dataset.listVariant;
    };

    listComponent.addEventListener('click', (event) => {
        const link = event.target.closest('.list-component__link');

        if (!link || !listComponent.contains(link)) return;

        event.preventDefault();
        setActiveItem(link.closest('.list-component__item'));
    });
};

const initializeHero = () => {
    const swiperElement = document.querySelector('.hero__swiper');
    const hero = document.querySelector('.hero');
    const footer = document.querySelector('#footer');
    const topButton = document.querySelector('.hero__top-button');

    if (swiperElement && typeof Swiper !== 'undefined') {
        new Swiper(swiperElement, {
            slidesPerView: 1,
            speed: 800,
            loop: true,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },
            pagination: {
                el: '.hero__pagination',
                clickable: true,
            },
            navigation: {
                prevEl: '.hero__nav--prev',
                nextEl: '.hero__nav--next',
            },
            a11y: {
                enabled: true,
                prevSlideMessage: '이전 슬라이드',
                nextSlideMessage: '다음 슬라이드',
                paginationBulletMessage: '{{index}}번 슬라이드로 이동',
            },
        });
    }

    if (!topButton) return;

    const updateTopButton = () => {
        if (hero) {
            const heroRect = hero.getBoundingClientRect();
            const isHeroVisible = heroRect.bottom > 0 && heroRect.top < window.innerHeight;

            topButton.classList.toggle('is-hidden', isHeroVisible);
        }

        if (footer) {
            const footerRect = footer.getBoundingClientRect();
            const isFooterVisible =
                footerRect.bottom > 0 && footerRect.top < window.innerHeight;

            topButton.classList.toggle('is-footer', isFooterVisible);
        }
    };

    topButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    });

    window.addEventListener('scroll', updateTopButton, { passive: true });
    window.addEventListener('resize', updateTopButton);
    updateTopButton();
};

const initializeSmoothScroll = () => {
    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) return;

    let currentPosition = window.scrollY;
    let targetPosition = window.scrollY;
    let animationFrame = null;

    const getMaximumScroll = () =>
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopAnimation = () => {
        if (animationFrame !== null) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        currentPosition = window.scrollY;
        targetPosition = window.scrollY;
    };

    const animateScroll = () => {
        currentPosition += (targetPosition - currentPosition) * 0.12;

        if (Math.abs(targetPosition - currentPosition) < 0.5) {
            currentPosition = targetPosition;
            window.scrollTo(0, currentPosition);
            animationFrame = null;
            return;
        }

        window.scrollTo(0, currentPosition);
        animationFrame = window.requestAnimationFrame(animateScroll);
    };

    const handleWheel = (event) => {
        const isHorizontalScroll = Math.abs(event.deltaX) > Math.abs(event.deltaY);

        if (event.ctrlKey || isHorizontalScroll) return;

        event.preventDefault();

        const deltaMultiplier =
            event.deltaMode === WheelEvent.DOM_DELTA_LINE
                ? 16
                : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
                  ? window.innerHeight
                  : 1;

        targetPosition = Math.min(
            getMaximumScroll(),
            Math.max(0, targetPosition + event.deltaY * deltaMultiplier),
        );

        if (animationFrame === null) {
            currentPosition = window.scrollY;
            animationFrame = window.requestAnimationFrame(animateScroll);
        }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', () => {
        targetPosition = Math.min(targetPosition, getMaximumScroll());
    });
    window.addEventListener('keydown', stopAnimation);
    window.addEventListener('pointerdown', stopAnimation);
};

const initializeReviewRolling = () => {
    const columns = document.querySelectorAll(
        '.review-column--left, .review-column--right',
    );

    columns.forEach((column) => {
        if (column.dataset.rollingInitialized === 'true') return;

        const cards = [...column.children];

        cards.forEach((card) => {
            const clone = card.cloneNode(true);

            clone.setAttribute('aria-hidden', 'true');
            column.append(clone);
        });

        column.dataset.rollingInitialized = 'true';
    });
};

(() => {
    initializeCategoryList();
    initializeSmoothScroll();
    initializeHero();
    initializeReviewRolling();
})();
