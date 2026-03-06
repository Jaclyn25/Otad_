// DOM Elements
const menuBtn = document.querySelector('#menu-btn');
const navbar = document.querySelector('.navbar');
const header = document.querySelector('.header');
const progressBar = document.getElementById('progressBar');
const sectionDots = document.querySelectorAll('.section-dot');
const pageEndIndicator = document.getElementById('pageEndIndicator');
const navLinks = document.querySelectorAll('.header .navbar a');

// Mobile Menu Toggle
menuBtn.onclick = () => {
    menuBtn.classList.toggle('fa-times');
    navbar.classList.toggle('active');
}

// Scroll Event Handler
window.onscroll = () => {
    menuBtn.classList.remove('fa-times');
    navbar.classList.remove('active');

    updateProgressBar();
    updateHeaderStyle();
    updateActiveSection();
    updatePageEndIndicator();
    reveal();
}

// Update Page Progress Bar
function updateProgressBar() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (scrollTop / scrollHeight) * 100;

    if (progressBar) {
        progressBar.style.width = scrollPercent + '%';
    }
}

// Update Header Style on Scroll
function updateHeaderStyle() {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// Update Active Section (for section dots and nav links)
function updateActiveSection() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY + 150;

    let currentSection = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });

    // Update section dots
    sectionDots.forEach(dot => {
        dot.classList.remove('active');
        if (dot.dataset.target === currentSection) {
            dot.classList.add('active');
        }
    });

    // Update nav links
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + currentSection) {
            link.classList.add('active');
        }
    });
}

// Update Page End Indicator
function updatePageEndIndicator() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (scrollTop / scrollHeight) * 100;

    if (pageEndIndicator) {
        if (scrollPercent >= 95) {
            pageEndIndicator.classList.add('visible');
        } else {
            pageEndIndicator.classList.remove('visible');
        }
    }
}

// Section Dot Click Handler
sectionDots.forEach(dot => {
    dot.addEventListener('click', () => {
        const targetId = dot.dataset.target;
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Reveal Animation on Scroll
function reveal() {
    const reveals = document.querySelectorAll(".reveal");

    for (let i = 0; i < reveals.length; i++) {
        const windowHeight = window.innerHeight;
        const elementTop = reveals[i].getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add("active");
        } else {
            reveals[i].classList.remove("active");
        }
    }
}

// Stats Counter Animation
const counters = document.querySelectorAll('.counter');
const rangeCounters = document.querySelectorAll('.counter-range');
let hasCounted = false;

window.addEventListener('scroll', () => {
    const statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    const sectionPos = statsSection.getBoundingClientRect().top;
    const screenPos = window.innerHeight;

    if (sectionPos < screenPos && !hasCounted) {
        // Animate regular counters
        counters.forEach(counter => {
            counter.innerText = '0';
            const updateCounter = () => {
                const target = +counter.getAttribute('data-target');
                const c = +counter.innerText;
                const increment = target / 200;

                if (c < target) {
                    counter.innerText = `${Math.ceil(c + increment)}`;
                    setTimeout(updateCounter, 20);
                } else {
                    counter.innerText = target + '+';
                }
            };
            updateCounter();
        });

        // Animate range counters (e.g., 60 – 120)
        rangeCounters.forEach(counter => {
            const minTarget = +counter.getAttribute('data-target-min');
            const maxTarget = +counter.getAttribute('data-target-max');
            let current = 0;
            const increment = maxTarget / 200;

            const updateRangeCounter = () => {
                if (current < maxTarget) {
                    current = Math.ceil(current + increment);
                    if (current <= minTarget) {
                        counter.innerText = current;
                    } else {
                        counter.innerText = `${minTarget} – ${Math.min(current, maxTarget)}`;
                    }
                    setTimeout(updateRangeCounter, 20);
                } else {
                    counter.innerText = `${minTarget} – ${maxTarget}`;
                }
            };
            updateRangeCounter();
        });

        hasCounted = true;
    }
});

// Force scroll to top on page load (fixes iOS/Safari issues)
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

// Initial Function Calls
document.addEventListener('DOMContentLoaded', () => {
    // Scroll to top immediately on DOM ready
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    updateProgressBar();
    updateActiveSection();
    reveal();
});

// Additional scroll to top on full page load (for iOS Safari)
window.addEventListener('load', () => {
    setTimeout(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 0);
});
