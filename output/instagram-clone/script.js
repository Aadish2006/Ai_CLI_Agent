document.addEventListener('DOMContentLoaded', () => {
    /**
     * Follow Button Interaction
     * Toggles the state of the profile follow button
     */
    const followBtn = document.querySelector('.follow-btn');
    if (followBtn) {
        followBtn.addEventListener('click', () => {
            const isFollowing = followBtn.classList.toggle('following');
            followBtn.textContent = isFollowing ? 'Following' : 'Follow';
            
            // Optional: Add subtle scale animation on click
            followBtn.style.transform = 'scale(0.95)';
            setTimeout(() => followBtn.style.transform = 'scale(1)', 100);
        });
    }

    /**
     * Post Like Functionality
     * Uses event delegation to handle clicks on grid items efficiently
     */
    const postGrid = document.querySelector('.post-grid');
    if (postGrid) {
        postGrid.addEventListener('click', (e) => {
            const likeBtn = e.target.closest('.like-interaction');
            if (likeBtn) {
                likeBtn.classList.toggle('active');
                const heartIcon = likeBtn.querySelector('i');
                if (heartIcon) {
                    heartIcon.classList.toggle('fas');
                    heartIcon.classList.toggle('far');
                    heartIcon.style.color = likeBtn.classList.contains('active') ? '#ed4956' : '';
                }
            }
        });
    }

    /**
     * Mobile Navigation Toggle
     * Handles the visibility of the mobile menu
     */
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', !isExpanded);
            navMenu.classList.toggle('nav-active');
        });
    }

    /**
     * Header Scroll Effect
     * Adds a subtle shadow to the header when scrolling
     */
    const header = document.querySelector('.top-nav');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 10) {
                header.style.borderBottom = '1px solid #dbdbdb';
                header.style.boxShadow = '0 1px 10px rgba(0,0,0,0.05)';
            } else {
                header.style.borderBottom = '1px solid #dbdbdb';
                header.style.boxShadow = 'none';
            }
        }, { passive: true });
    }
});