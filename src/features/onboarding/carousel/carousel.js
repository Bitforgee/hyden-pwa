// Import PWA support
import '../../../core/pwa.js';
// Import auth helper
import { authHelper } from '../../../core/utils/auth-helper.js'

// Carousel functionality
let currentSlide = 0;
const totalSlides = 3;
const wrapper = document.getElementById('carouselWrapper');
const dots = document.querySelectorAll('.dot');
const nextBtn = document.getElementById('nextBtn');
const carouselContainer = document.querySelector('.carousel-container');

// Swipe variables
let touchStartX = 0;
let touchEndX = 0;
let isDragging = false;
let startX = 0;
let currentX = 0;

// Autoplay variables
let autoplayInterval;
const AUTOPLAY_DELAY = 5000; // 5 segundos

console.log('Carousel initialized:', { wrapper, dots: dots.length, nextBtn });

function goToSlide(n) {
    currentSlide = n % totalSlides;
    console.log('Going to slide:', currentSlide);
    wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;

    // Update dots
    dots.forEach((dot, index) => {
        if (index === currentSlide) {
            dot.classList.remove('inactive');
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
            dot.classList.add('inactive');
        }
    });
}

function nextSlide() {
    goToSlide(currentSlide + 1);
    updateButtonText();
    resetAutoplay();
}

function prevSlide() {
    goToSlide(currentSlide - 1);
    updateButtonText();
    resetAutoplay();
}

function updateButtonText() {
    if (currentSlide === totalSlides - 1) {
        nextBtn.querySelector('span').textContent = 'Começar';
    } else {
        nextBtn.querySelector('span').textContent = 'Próximo';
    }
}

function startAutoplay() {
    autoplayInterval = setInterval(() => {
        goToSlide(currentSlide + 1);
        updateButtonText();
    }, AUTOPLAY_DELAY);
}

function resetAutoplay() {
    clearInterval(autoplayInterval);
    startAutoplay();
}

// Handle "Começar" button click
function handleBeginClick() {
    if (currentSlide === totalSlides - 1) {
        // Marca primeira visita como completa
        authHelper.markFirstVisit();
        console.log('Onboarding concluído - redirecionando para login');
        // Redireciona para login
        window.location.href = '/src/features/auth/login/index.html';
    }
}

// Touch events (Mobile)
carouselContainer.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, false);

carouselContainer.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, false);

// Mouse events (Desktop)
carouselContainer.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    wrapper.style.cursor = 'grabbing';
});

carouselContainer.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    currentX = e.clientX - startX;
});

carouselContainer.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    wrapper.style.cursor = 'grab';
    handleDrag();
});

carouselContainer.addEventListener('mouseleave', () => {
    if (isDragging) {
        isDragging = false;
        wrapper.style.cursor = 'grab';
        handleDrag();
    }
});

function handleSwipe() {
    const swipeThreshold = 50; // pixels
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - go to next slide
            nextSlide();
        } else {
            // Swipe right - go to previous slide
            prevSlide();
        }
    }
}

function handleDrag() {
    const dragThreshold = 30; // pixels

    if (Math.abs(currentX) > dragThreshold) {
        if (currentX < 0) {
            // Drag left - go to next slide
            nextSlide();
        } else {
            // Drag right - go to previous slide
            prevSlide();
        }
    }
    currentX = 0;
}

// Event listeners
if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        if (currentSlide === totalSlides - 1) {
            // Último slide - vai para login
            handleBeginClick();
        } else {
            // Slides anteriores - próximo slide
            nextSlide();
        }
    });
}

// Dot click navigation
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => goToSlide(index));
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
});

// Initialize first slide
goToSlide(0);
updateButtonText();
startAutoplay();
