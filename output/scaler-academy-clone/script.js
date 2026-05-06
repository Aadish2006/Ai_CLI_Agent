document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    /**
     * Mobile Menu Toggle Logic
     */
    const toggleMenu = () => {
        navLinks.classList.toggle('active');
        mobileMenuBtn.classList.toggle('is-active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    };

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMenu);
    }

    /**
     * Close menu when a link is clicked (Mobile)
     */
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    /**
     * Sticky Header Interaction
     * Adds a class to header on scroll for visual depth
     */
    const handleScroll = () => {
        if (window.scrollY > 20) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);

    /**
     * Smooth Scroll for CTA buttons and Nav items
     */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Initialize scroll state on load
    handleScroll();
});