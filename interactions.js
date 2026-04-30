// interactions.js - Enhanced UI interactions, animations, and form handling
document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle & click-outside to close
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.querySelector('nav ul');
    const navLinks = document.querySelectorAll('nav ul li a');

    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            navMenu.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !menuBtn.contains(e.target)) {
                navMenu.classList.remove('active');
            }
        });
    }

    // Smooth scroll & close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
            }
            const targetId = link.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    // Active nav link update on scroll
    const sections = document.querySelectorAll('section');
    const observerOptions = { threshold: 0.2, rootMargin: "-50px 0px -50px 0px" };
    const scrollObserver = new IntersectionObserver((entries) => {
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
    }, observerOptions);
    sections.forEach(section => scrollObserver.observe(section));

    // Smooth reveal animations for elements
    const revealElements = document.querySelectorAll('.menu-card, .gallery-item, .feature');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.25, 0.8, 0.25, 1), transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)';
        revealObserver.observe(el);
    });

    // Animate Stats Counters
    const statElements = document.querySelectorAll('.stat');
    const animateValue = (obj, start, end, duration, suffix = '') => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeProgress = progress * (2 - progress); // Ease out quad
            let currentVal = progress === 1 ? end : (start + (end - start) * easeProgress);
            
            if (Number.isInteger(end)) {
                obj.innerHTML = Math.floor(currentVal) + suffix;
            } else {
                obj.innerHTML = currentVal.toFixed(1) + suffix;
            }
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const h3 = entry.target.querySelector('h3');
                const text = h3.innerText;
                if (text.includes('15')) animateValue(h3, 0, 15, 2000, '+');
                if (text.includes('4.9')) animateValue(h3, 0, 4.9, 2000);
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statElements.forEach(stat => statsObserver.observe(stat));

    // Coverflow Carousel Logic
    const carouselItems = document.querySelectorAll('.carousel-item');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const track = document.getElementById('reviewTrack');
    
    if (carouselItems.length > 0) {
        let currentIndex = 0;
        const totalItems = carouselItems.length;

        const updateCarousel = () => {
            carouselItems.forEach(item => {
                item.className = 'review-card carousel-item'; 
            });

            const prev1 = (currentIndex - 1 + totalItems) % totalItems;
            const next1 = (currentIndex + 1) % totalItems;
            const prev2 = (currentIndex - 2 + totalItems) % totalItems;
            const next2 = (currentIndex + 2) % totalItems;

            carouselItems[currentIndex].classList.add('active');
            carouselItems[prev1].classList.add('prev-1');
            carouselItems[next1].classList.add('next-1');
            carouselItems[prev2].classList.add('prev-2');
            carouselItems[next2].classList.add('next-2');
        };

        updateCarousel();

        if (prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                currentIndex = (currentIndex - 1 + totalItems) % totalItems;
                updateCarousel();
            });

            nextBtn.addEventListener('click', () => {
                currentIndex = (currentIndex + 1) % totalItems;
                updateCarousel();
            });
        }

        let autoplayInterval = setInterval(() => {
            currentIndex = (currentIndex + 1) % totalItems;
            updateCarousel();
        }, 5000);

        if (track) {
            track.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
            track.addEventListener('mouseleave', () => {
                autoplayInterval = setInterval(() => {
                    currentIndex = (currentIndex + 1) % totalItems;
                    updateCarousel();
                }, 5000);
            });
        }
    }

    // Reservation Form Handling
    const reserveForm = document.getElementById('reserveForm');
    if (reserveForm) {
        reserveForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('guest-name').value.trim();
            const email = document.getElementById('guest-email').value.trim();
            const guests = document.getElementById('guest-count').value;
            const date = document.getElementById('reserve-date').value;
            const time = document.getElementById('reserve-time').value;
            
            if (name && email) {
                const reserveBtn = reserveForm.querySelector('button[type="submit"]');
                const originalText = reserveBtn.innerHTML;
                reserveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Confirming...';
                reserveBtn.style.opacity = '0.8';
                
                setTimeout(() => {
                    alert(`✨ Reservation Confirmed, ${name}! ✨\n\nWe have reserved a table for ${guests || 'your party'} on ${date || 'your requested date'} at ${time || 'your requested time'}.\nA confirmation email will be sent to ${email}.`);
                    reserveForm.reset();
                    reserveBtn.innerHTML = originalText;
                    reserveBtn.style.opacity = '1';
                }, 1500);
            }
        });
    }

    // Newsletter Form Handling
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('newsletter-email');
            const email = emailInput.value.trim();
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (emailRegex.test(email)) {
                const btn = newsletterForm.querySelector('button');
                btn.innerHTML = '<i class="fas fa-check"></i>';
                btn.style.background = '#4a2c1a'; 
                
                setTimeout(() => {
                    alert(`📧 Thank you! ${email} has been added to our exclusive mailing list.`);
                    newsletterForm.reset();
                    btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                    btn.style.background = '';
                }, 500);
            } else {
                alert('Please enter a valid email address.');
                emailInput.focus();
            }
        });
    }
});