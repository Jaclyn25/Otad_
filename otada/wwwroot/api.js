// API Helper Functions for OTADA Website
// Base URL for API calls (empty for same-origin requests)
const API_BASE_URL = '';

// Generic fetch wrapper with error handling
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Handle empty responses (204 No Content)
        if (response.status === 204) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
}

// ==================== Services API ====================
async function getServices() {
    return await apiRequest('/api/services');
}

async function getServiceById(id) {
    return await apiRequest(`/api/services/${id}`);
}

// ==================== Steps API ====================
async function getSteps() {
    return await apiRequest('/api/steps');
}

async function getStepById(id) {
    return await apiRequest(`/api/steps/${id}`);
}

// ==================== Projects API ====================
async function getProjects() {
    return await apiRequest('/api/projects');
}

async function getProjectById(id) {
    return await apiRequest(`/api/projects/${id}`);
}

// ==================== Opinions API ====================
async function getOpinions() {
    return await apiRequest('/api/opinions');
}

async function getOpinionById(id) {
    return await apiRequest(`/api/opinions/${id}`);
}

// ==================== Partners API ====================
async function getPartners() {
    return await apiRequest('/api/partners');
}

// ==================== Articles API ====================
async function getArticles() {
    return await apiRequest('/api/articles');
}

async function getArticleById(id) {
    return await apiRequest(`/api/articles/${id}`);
}

// ==================== Messages API ====================
async function submitMessage(messageData) {
    return await apiRequest('/api/messages', {
        method: 'POST',
        body: JSON.stringify(messageData)
    });
}

// ==================== Render Functions ====================

// Render a single service box
function renderService(service) {
    return `
        <div class="box reveal">
            <div class="icon-bg"><i class="${service.icon}"></i></div>
            <h3>${service.title}</h3>
            <p>${service.description}</p>
            <a href="https://wa.me/966550212900?text=السلام%20عليكم%20،%20أرغب%20في%20طلب%20خدمة" target="_blank" class="read-more">اطلب الخدمة <i class="fas fa-arrow-left"></i></a>
        </div>
    `;
}

// Render a single step in timeline
function renderStep(step) {
    return `
        <div class="timeline-step step-${step.stepOrder}">
            <span class="circle">${step.stepOrder}</span>
            <h3>${step.title}</h3>
            <p>${step.description}</p>
        </div>
    `;
}

// Render a single project box
function renderProject(project) {
    const secondImage = project.secondImagePath
        ? `<img src="${project.secondImagePath}" alt="${project.title}">`
        : '';

    return `
        <div class="box">
            <div class="image slider">
                <img src="${project.imagePath}" alt="${project.title}">
                ${secondImage}
                <div class="overlay">
                    <h3>${project.title}</h3>
                    <p>${project.subtitle}</p>
                </div>
            </div>
        </div>
    `;
}

// Render a single opinion/review box
function renderOpinion(opinion) {
    const imageUrl = opinion.imageUrl || `https://placehold.co/100x100/333/FFF?text=${opinion.clientName.charAt(0)}`;

    return `
        <div class="box reveal">
            <i class="fas fa-quote-right quote"></i>
            <p>${opinion.reviewText}</p>
            <div class="user">
                <img src="${imageUrl}" alt="${opinion.clientName}">
                <div class="info">
                    <h3>${opinion.clientName}</h3>
                    <span>${opinion.clientRole}</span>
                </div>
            </div>
        </div>
    `;
}

// ==================== Load and Render All Sections ====================

// Load and render services section
async function loadServices() {
    try {
        const services = await getServices();
        const container = document.querySelector('#services .box-container');
        if (container && services.length > 0) {
            container.innerHTML = services.map(renderService).join('');
            // Re-apply reveal animation
            reveal();
        }
    } catch (error) {
        console.error('Failed to load services:', error);
    }
}

// Load and render steps section
async function loadSteps() {
    try {
        const steps = await getSteps();
        const container = document.querySelector('#steps .timeline');
        if (container && steps.length > 0) {
            container.innerHTML = steps.map(renderStep).join('');
        }
    } catch (error) {
        console.error('Failed to load steps:', error);
    }
}

// Load and render projects section
async function loadProjects() {
    try {
        const projects = await getProjects();
        const container = document.querySelector('#projects .box-container');
        if (container && projects.length > 0) {
            container.innerHTML = projects.map(renderProject).join('');
            // Projects now use CSS animation directly, no reveal needed
        }
    } catch (error) {
        console.error('Failed to load projects:', error);
    }
}

// Load and render opinions/reviews section
async function loadOpinions() {
    try {
        const opinions = await getOpinions();
        const container = document.querySelector('#reviews .box-container');
        if (container && opinions.length > 0) {
            container.innerHTML = opinions.map(renderOpinion).join('');
            // Re-apply reveal animation
            reveal();
        }
    } catch (error) {
        console.error('Failed to load opinions:', error);
    }
}

// ==================== Partners Render and Load ====================

// Render a single partner logo item
function renderPartner(partner) {
    return `
        <div class="partner-logo-item">
            <img src="${partner.imagePath}" alt="${partner.name}" title="${partner.name}">
        </div>
    `;
}

// Load and render partners section
async function loadPartners() {
    try {
        const partners = await getPartners();
        const container = document.querySelector('#partners .partners-grid');

        if (container && partners.length > 0) {
            container.innerHTML = partners.map(renderPartner).join('');
        } else if (container) {
            container.innerHTML = '<p style="color: #666; text-align: center; grid-column: 1 / -1;">لا يوجد شركاء حالياً</p>';
        }
    } catch (error) {
        console.error('Failed to load partners:', error);
    }
}

// ==================== Articles Render and Load ====================

// Render a single article card
function renderArticle(article, index, totalArticles) {
    const isFeatured = article.isFeatured || (index === 0 && totalArticles > 1);

    return `
        <div class="article-card ${isFeatured ? 'featured' : ''}" onclick="openArticleModal(${article.id})" style="cursor: pointer;">
            <div class="article-image">
                <img src="${article.imagePath}" alt="${article.title}">
            </div>
            <div class="article-overlay">
                <h3>${article.title}</h3>
                <p>${article.description}</p>
                <span style="color: var(--secondary); font-size: 1.4rem; font-weight: bold; margin-top: 1rem; display: inline-block;">اقرأ المزيد <i class="fas fa-arrow-left"></i></span>
            </div>
        </div>
    `;
}

// Open Article Modal
async function openArticleModal(id) {
    const modal = document.getElementById('articleReaderModal');
    if (!modal) return;

    // Show loading state or utilize cached if available? Fetch fresh to be sure.
    // We can also find it in the already loaded list if we want instant open.
    // Let's try to find it in the DOM or re-fetch. Since we don't store the global list, fetching by id is safe.

    try {
        const article = await getArticleById(id);
        if (!article) return;

        document.getElementById('modalArticleImage').src = article.imagePath;
        document.getElementById('modalArticleTitle').textContent = article.title;
        document.getElementById('modalArticleDate').textContent = new Date(article.createdAt).toLocaleDateString('ar-SA', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        // Use content if available, otherwise description
        document.getElementById('modalArticleContent').textContent = article.content || article.description;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    } catch (error) {
        console.error('Failed to open article:', error);
    }
}

// Close Article Modal
function closeArticleModal() {
    const modal = document.getElementById('articleReaderModal');
    if (modal) {
        const content = modal.querySelector('.article-modal-content');
        if (content) {
            content.style.transform = 'translateY(100%)';
            content.style.opacity = '0';
        }

        setTimeout(() => {
            modal.classList.remove('active');
            document.body.style.overflow = '';

            // Reset transform for next open
            if (content) {
                content.style.transform = '';
                content.style.opacity = '';
            }

            // Clear content
            document.getElementById('modalArticleImage').src = '';
            document.getElementById('modalArticleTitle').textContent = '';
            document.getElementById('modalArticleContent').textContent = '';
        }, 300);
    }
}

// Close modal when clicking outside (on the overlay)
document.addEventListener('click', (e) => {
    const modal = document.getElementById('articleReaderModal');
    if (e.target === modal) {
        closeArticleModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('articleReaderModal');
        if (modal && modal.classList.contains('active')) {
            closeArticleModal();
        }
    }
});

// ==================== Swipe Down to Close ====================
(function initArticleModalSwipe() {
    let startY = 0;
    let currentY = 0;
    let isDragging = false;
    let modalContent = null;

    document.addEventListener('touchstart', (e) => {
        const modal = document.getElementById('articleReaderModal');
        if (!modal || !modal.classList.contains('active')) return;

        modalContent = modal.querySelector('.article-modal-content');
        if (!modalContent) return;

        // Check if touch is on the drag handle or top area of modal
        const dragHandle = modal.querySelector('.article-modal-drag-handle');
        const touch = e.touches[0];
        const modalRect = modalContent.getBoundingClientRect();

        // Allow swipe from drag handle or if scrolled to top
        const isOnDragHandle = dragHandle && dragHandle.contains(e.target);
        const isAtScrollTop = modalContent.scrollTop <= 5;
        const isInTopArea = touch.clientY < modalRect.top + 100;

        if (isOnDragHandle || (isAtScrollTop && isInTopArea)) {
            startY = touch.clientY;
            isDragging = true;
        }
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (!isDragging || !modalContent) return;

        currentY = e.touches[0].clientY;
        const deltaY = currentY - startY;

        // Only allow dragging down
        if (deltaY > 0) {
            // Apply resistance to make it feel natural
            const resistance = 0.6;
            const translate = deltaY * resistance;
            modalContent.style.transform = `translateY(${translate}px)`;
            modalContent.style.transition = 'none';

            // Fade out as user drags
            const opacity = Math.max(0.3, 1 - (deltaY / 400));
            modalContent.style.opacity = opacity;
        }
    }, { passive: true });

    document.addEventListener('touchend', () => {
        if (!isDragging || !modalContent) return;

        const deltaY = currentY - startY;
        const swipeThreshold = 100; // Pixels needed to trigger close

        modalContent.style.transition = 'transform 0.3s ease, opacity 0.3s ease';

        if (deltaY > swipeThreshold) {
            // Close the modal
            closeArticleModal();
        } else {
            // Snap back to original position
            modalContent.style.transform = '';
            modalContent.style.opacity = '';
        }

        isDragging = false;
        startY = 0;
        currentY = 0;
        modalContent = null;
    });
})();

// Load and render articles section
async function loadArticles() {
    try {
        const articles = await getArticles();
        const container = document.querySelector('#articles .articles-container');

        if (container && articles.length > 0) {
            // Show max 4 articles (1 featured + 3 secondary)
            const displayArticles = articles.slice(0, 4);
            container.innerHTML = displayArticles.map((article, index) =>
                renderArticle(article, index, displayArticles.length)
            ).join('');
        } else if (container) {
            container.innerHTML = '<p style="color: #666; text-align: center; grid-column: 1 / -1;">لا توجد مقالات حالياً</p>';
        }
    } catch (error) {
        console.error('Failed to load articles:', error);
    }
}

// Handle contact form submission
function setupContactForm() {
    const form = document.querySelector('#contact form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const inputs = form.querySelectorAll('input, textarea');
        const messageData = {
            fullName: inputs[0].value,
            email: inputs[1].value,
            phone: inputs[2].value,
            messageText: inputs[3].value
        };

        // Validate
        if (!messageData.fullName || !messageData.email || !messageData.phone || !messageData.messageText) {
            showValidationError();
            return;
        }

        // Disable submit button
        const submitBtn = form.querySelector('input[type="submit"]');
        const originalText = submitBtn.value;
        submitBtn.value = 'جاري الإرسال...';
        submitBtn.disabled = true;

        try {
            await submitMessage(messageData);
            showSuccessModal();
            form.reset();
        } catch (error) {
            showErrorMessage();
        } finally {
            submitBtn.value = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Show success modal
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Close success modal
function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Show validation error (styled notification)
function showValidationError() {
    showNotification('يرجى ملء جميع الحقول المطلوبة', 'warning');
}

// Show error message (styled notification)
function showErrorMessage() {
    showNotification('حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.', 'error');
}

// Generic notification function
function showNotification(message, type = 'info') {
    // Remove any existing notification
    const existing = document.querySelector('.notification-toast');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification - toast notification - ${type} `;
    notification.innerHTML = `
        < i class="fas ${type === 'warning' ? 'fa-exclamation-triangle' : 'fa-times-circle'}" ></i >
            <span>${message}</span>
    `;

    // Add styles dynamically if not exists
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
        .notification - toast {
        position: fixed;
        top: 100px;
        left: 50 %;
        transform: translateX(-50 %) translateY(-20px);
        background: #fff;
        padding: 1.5rem 2.5rem;
        border - radius: 1rem;
        box - shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        display: flex;
        align - items: center;
        gap: 1rem;
        z - index: 9999;
        animation: slideIn 0.4s ease forwards;
        font - size: 1.6rem;
    }
            .notification - warning {
        border - right: 4px solid #f39c12;
    }
            .notification - warning i {
        color: #f39c12;
        font - size: 2rem;
    }
            .notification - error {
        border - right: 4px solid #e74c3c;
    }
            .notification - error i {
        color: #e74c3c;
        font - size: 2rem;
    }
    @keyframes slideIn {
                to {
            transform: translateX(-50 %) translateY(0);
            opacity: 1;
        }
    }
    `;
        document.head.appendChild(styles);
    }

    document.body.appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ==================== Initialize All Dynamic Content ====================
async function initDynamicContent() {
    // Load all sections in parallel
    await Promise.all([
        loadServices(),
        loadSteps(),
        loadProjects(),
        loadOpinions(),
        loadPartners(),
        loadArticles()
    ]);

    // Setup contact form
    setupContactForm();

    console.log('Dynamic content loaded successfully');
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initDynamicContent);
