document.addEventListener('DOMContentLoaded', () => {
    /**
     * Initialization log for terminal aesthetic
     */
    console.log('%c[SYSTEM]: Terminal interface ready. Status: 200 OK', 'color: #32CD32; font-family: monospace; font-weight: bold;');

    /**
     * Mobile Navigation Toggle
     * Handles the interaction for the flexbox-based header on smaller viewports
     */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
            menuToggle.setAttribute('aria-expanded', !expanded);
            navLinks.classList.toggle('is-active');
        });
    }

    /**
     * Smooth scrolling for anchor links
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

                // Close mobile menu if an item is clicked
                if (navLinks && navLinks.classList.contains('is-active')) {
                    navLinks.classList.remove('is-active');
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });

    /**
     * Hero Section Interaction
     * Optional: Simple visual feedback for "code execution" elements
     */
    const runButtons = document.querySelectorAll('.btn-execute');
    runButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.innerText = '> Executing...';
            setTimeout(() => {
                btn.innerText = '> Success';
                setTimeout(() => { btn.innerText = '> Run Code'; }, 2000);
            }, 800);
        });
    });
});