document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // MOBILE NAVIGATION DRAWER
    // ==========================================================================
    const mobileToggle = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-menu-drawer');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    function toggleMenu() {
        if (mobileToggle && mobileDrawer) {
            mobileToggle.classList.toggle('active');
            mobileDrawer.classList.toggle('open');
        }
    }

    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMenu);
    }

    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileDrawer && mobileDrawer.classList.contains('open')) {
                toggleMenu();
            }
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (mobileDrawer && mobileDrawer.classList.contains('open')) {
            if (!mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
                toggleMenu();
            }
        }
    });


    // ==========================================================================
    // SCROLL REVEAL & NAVIGATION HIGHLIGHT
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    // Reveal on scroll options
    const revealOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, revealOptions);

    const revealElements = document.querySelectorAll('.scroll-reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    // Active Section Tracking
    const activeOptions = {
        threshold: 0.25,
        rootMargin: '-70px 0px -25% 0px'
    };

    const activeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, activeOptions);

    sections.forEach(sec => activeObserver.observe(sec));


    // ==========================================================================
    // DYNAMIC PROJECTS LOADER
    // ==========================================================================
    const projectsGrid = document.getElementById('projects-grid');

    async function loadProjects() {
        if (!projectsGrid) return;

        try {
            // Fetch from backend API
            const response = await fetch('/api/projects');
            if (!response.ok) throw new Error('Network response was not ok');
            
            const projects = await response.json();
            
            // Only update DOM if we got data back
            if (projects && projects.length > 0) {
                projectsGrid.innerHTML = projects.map(project => {
                    const overlayContent = project.liveLink 
                        ? `<div class="project-overlay-buttons">
                               <a href="${project.liveLink}" target="_blank" class="btn btn-sm btn-primary"><i class="fa-solid fa-arrow-up-right-from-square"></i> Visit Site</a>
                           </div>`
                        : `<span class="overlay-text">${project.overlayText || 'Academic Project'}</span>`;

                    const liveLinkContainer = project.liveLink
                        ? `<div class="project-links-container">
                               <a href="${project.liveLink}" target="_blank" class="project-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Visit Live Website</a>
                           </div>`
                        : '';

                    const techTags = project.techStack.map(tech => `<span>${tech}</span>`).join('');

                    return `
                        <div class="project-card editorial-card scroll-reveal">
                            <div class="project-media">
                                <div class="project-overlay">
                                    ${overlayContent}
                                </div>
                                <div class="project-graphic ${project.graphicClass}">
                                    <i class="${project.iconClass}"></i>
                                </div>
                            </div>
                            <div class="project-info">
                                <span class="project-tech-badge">${project.category}</span>
                                <h3 class="project-name">${project.name}</h3>
                                <p class="project-desc">${project.desc}</p>
                                ${liveLinkContainer}
                                <div class="project-tags">
                                    ${techTags}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');

                // Connect the new project cards to the scroll observer
                const newReveals = projectsGrid.querySelectorAll('.scroll-reveal');
                newReveals.forEach(el => revealObserver.observe(el));
            }
        } catch (err) {
            console.warn('Backend server offline or error loading dynamic projects. Using static fallbacks.', err);
            // We do not replace innerHTML so that hardcoded HTML fallbacks remain visible
        }
    }

    // Initialize projects fetch
    loadProjects();


    // ==========================================================================
    // CONTACT FORM INTERACTION
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const message = document.getElementById('form-message').value;

            // Simulate form submission animation
            const submitBtn = document.getElementById('btn-submit');
            const originalContent = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, message })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    contactForm.classList.add('hidden');
                    if (formSuccess) {
                        formSuccess.classList.remove('hidden');
                    }
                    contactForm.reset();
                } else {
                    throw new Error(data.error || 'Failed to submit form');
                }
            } catch (err) {
                console.error('Submission error:', err);
                alert(`Could not send message: ${err.message}. Please try again later.`);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalContent;
            }
        });
    }

    // Window global helper to reset form
    window.resetContactForm = function() {
        if (formSuccess && contactForm) {
            formSuccess.classList.add('hidden');
            contactForm.classList.remove('hidden');
        }
    };


    // ==========================================================================
    // FOOTER DYNAMIC YEAR
    // ==========================================================================
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
