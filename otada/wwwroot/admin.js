// ==================== Admin Dashboard JavaScript ====================

// API Configuration
const API_BASE = '/api';
let authToken = localStorage.getItem('adminToken');

// ==================== Auth Functions ====================

async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });

        if (response.status === 401) {
            logout();
            return null;
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'خطأ في الخادم' }));
            throw new Error(error.error || 'حدث خطأ');
        }

        if (response.status === 204) return null;
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

async function login(username, password) {
    const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'خطأ في المصادقة' }));
        throw new Error(error.error || 'فشل تسجيل الدخول');
    }

    return await response.json();
}

function logout() {
    authToken = null;
    localStorage.removeItem('adminToken');
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('dashboard').style.display = 'none';
}

function checkAuth() {
    if (authToken) {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        loadDashboardData();
        loadUnreadCount();
    }
}

// ==================== Navigation ====================

function navigateTo(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    // Show selected section
    document.getElementById(section).classList.add('active');
    // Update nav menu
    document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Load section data
    switch (section) {
        case 'services': loadServices(); break;
        case 'steps': loadSteps(); break;
        case 'projects': loadProjects(); break;
        case 'opinions': loadOpinions(); break;
        case 'partners': loadPartners(); break;
        case 'articles': loadArticles(); break;
        case 'messages': loadMessages(); break;
        case 'images': loadImages(); break;
        case 'dashboard-home': loadDashboardData(); break;
    }
}

// ==================== Dashboard Home ====================

async function loadDashboardData() {
    try {
        const [services, steps, projects, opinions, partners, articles] = await Promise.all([
            apiRequest('/services/all'),
            apiRequest('/steps/all'),
            apiRequest('/projects/all'),
            apiRequest('/opinions/all'),
            apiRequest('/partners/all'),
            apiRequest('/articles/all')
        ]);

        document.getElementById('servicesCount').textContent = services?.length || 0;
        document.getElementById('projectsCount').textContent = projects?.length || 0;
        document.getElementById('opinionsCount').textContent = opinions?.length || 0;
        document.getElementById('partnersCount').textContent = partners?.length || 0;
        document.getElementById('articlesCount').textContent = articles?.length || 0;

        // Load messages count
        const messages = await apiRequest('/messages');
        document.getElementById('messagesCount').textContent = messages?.length || 0;

        // Load images count
        const images = await apiRequest('/uploads');
        document.getElementById('imagesCount').textContent = images?.length || 0;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadUnreadCount() {
    try {
        const data = await apiRequest('/messages/unread');
        const badge = document.getElementById('unreadBadge');
        badge.textContent = data?.unreadCount || 0;
        badge.style.display = data?.unreadCount > 0 ? 'inline' : 'none';
    } catch (error) {
        console.error('Error loading unread count:', error);
    }
}

// ==================== Services CRUD ====================

async function loadServices() {
    const tbody = document.querySelector('#servicesTable tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const services = await apiRequest('/services/all');
        tbody.innerHTML = services.map(s => `
            <tr>
                <td><i class="${s.icon}" style="font-size: 1.5rem; color: var(--primary);"></i></td>
                <td>${s.title}</td>
                <td>${s.description.substring(0, 50)}...</td>
                <td>${s.displayOrder}</td>
                <td class="${s.isActive ? 'status-active' : 'status-inactive'}">
                    ${s.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editService(${s.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteService(${s.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editService(id) {
    try {
        const service = await apiRequest(`/services/${id}`);
        document.getElementById('serviceId').value = service.id;
        document.getElementById('serviceIcon').value = service.icon;
        document.getElementById('serviceTitle').value = service.title;
        document.getElementById('serviceDescription').value = service.description;
        document.getElementById('serviceOrder').value = service.displayOrder;
        document.getElementById('serviceActive').checked = service.isActive;
        document.getElementById('serviceModalTitle').textContent = 'تعديل الخدمة';
        openModal('serviceModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function saveService(formData) {
    const id = formData.id;
    const endpoint = id ? `/services/${id}` : '/services';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('serviceModal');
    loadServices();
    loadDashboardData();
}

async function deleteService(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الخدمة؟')) return;

    try {
        await apiRequest(`/services/${id}`, { method: 'DELETE' });
        loadServices();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Steps CRUD ====================

async function loadSteps() {
    const tbody = document.querySelector('#stepsTable tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const steps = await apiRequest('/steps/all');
        tbody.innerHTML = steps.map(s => `
            <tr>
                <td><span class="circle" style="background: var(--primary); color: var(--dark); padding: 0.5rem 0.75rem; border-radius: 50%;">${s.stepOrder}</span></td>
                <td>${s.title}</td>
                <td>${s.description}</td>
                <td class="${s.isActive ? 'status-active' : 'status-inactive'}">
                    ${s.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editStep(${s.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStep(${s.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editStep(id) {
    try {
        const step = await apiRequest(`/steps/${id}`);
        document.getElementById('stepId').value = step.id;
        document.getElementById('stepOrder').value = step.stepOrder;
        document.getElementById('stepTitle').value = step.title;
        document.getElementById('stepDescription').value = step.description;
        document.getElementById('stepActive').checked = step.isActive;
        document.getElementById('stepModalTitle').textContent = 'تعديل الخطوة';
        openModal('stepModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function saveStep(formData) {
    const id = formData.id;
    const endpoint = id ? `/steps/${id}` : '/steps';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('stepModal');
    loadSteps();
}

async function deleteStep(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الخطوة؟')) return;

    try {
        await apiRequest(`/steps/${id}`, { method: 'DELETE' });
        loadSteps();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Projects CRUD ====================

async function loadProjects() {
    const tbody = document.querySelector('#projectsTable tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const projects = await apiRequest('/projects/all');
        tbody.innerHTML = projects.map(p => `
            <tr>
                <td><img src="${p.imagePath}" alt="${p.title}" style="width: 60px; height: 40px; object-fit: cover; border-radius: 4px;"></td>
                <td>${p.title}</td>
                <td>${p.subtitle}</td>
                <td>${p.displayOrder}</td>
                <td class="${p.isActive ? 'status-active' : 'status-inactive'}">
                    ${p.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editProject(${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProject(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editProject(id) {
    try {
        const project = await apiRequest(`/projects/${id}`);
        document.getElementById('projectId').value = project.id;
        document.getElementById('projectImage').value = project.imagePath;
        document.getElementById('projectImage2').value = project.secondImagePath || '';
        document.getElementById('projectTitle').value = project.title;
        document.getElementById('projectSubtitle').value = project.subtitle;
        document.getElementById('projectOrder').value = project.displayOrder;
        document.getElementById('projectActive').checked = project.isActive;
        document.getElementById('projectModalTitle').textContent = 'تعديل المشروع';

        // Update image previews
        updateImagePreview('projectImage');
        updateImagePreview('projectImage2');

        openModal('projectModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function saveProject(formData) {
    const id = formData.id;
    const endpoint = id ? `/projects/${id}` : '/projects';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('projectModal');
    loadProjects();
    loadDashboardData();
}

async function deleteProject(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المشروع؟')) return;

    try {
        await apiRequest(`/projects/${id}`, { method: 'DELETE' });
        loadProjects();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Opinions CRUD ====================

async function loadOpinions() {
    const tbody = document.querySelector('#opinionsTable tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const opinions = await apiRequest('/opinions/all');
        tbody.innerHTML = opinions.map(o => `
            <tr>
                <td><img src="${o.imageUrl || 'https://placehold.co/50x50/333/FFF?text=' + o.clientName.charAt(0)}" alt="${o.clientName}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;"></td>
                <td>${o.clientName}</td>
                <td>${o.clientRole}</td>
                <td>${o.reviewText.substring(0, 50)}...</td>
                <td class="${o.isActive ? 'status-active' : 'status-inactive'}">
                    ${o.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editOpinion(${o.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteOpinion(${o.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="6">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editOpinion(id) {
    try {
        const opinion = await apiRequest(`/opinions/${id}`);
        document.getElementById('opinionId').value = opinion.id;
        document.getElementById('opinionClientName').value = opinion.clientName;
        document.getElementById('opinionClientRole').value = opinion.clientRole;
        document.getElementById('opinionReview').value = opinion.reviewText;
        document.getElementById('opinionImage').value = opinion.imageUrl || '';
        document.getElementById('opinionOrder').value = opinion.displayOrder;
        document.getElementById('opinionActive').checked = opinion.isActive;
        document.getElementById('opinionModalTitle').textContent = 'تعديل رأي العميل';

        // Update image preview
        updateImagePreview('opinionImage');

        openModal('opinionModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function saveOpinion(formData) {
    const id = formData.id;
    const endpoint = id ? `/opinions/${id}` : '/opinions';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('opinionModal');
    loadOpinions();
    loadDashboardData();
}

async function deleteOpinion(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الرأي؟')) return;

    try {
        await apiRequest(`/opinions/${id}`, { method: 'DELETE' });
        loadOpinions();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Partners CRUD ====================

async function loadPartners() {
    const tbody = document.querySelector('#partnersTable tbody');
    tbody.innerHTML = '<tr><td colspan="5" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const partners = await apiRequest('/partners/all');
        tbody.innerHTML = partners.map(p => `
            <tr>
                <td><img src="${p.imagePath}" alt="${p.name}" style="width: 80px; height: 40px; object-fit: contain; background: #f5f5f5; padding: 5px; border-radius: 4px;"></td>
                <td>${p.name}</td>
                <td>${p.displayOrder}</td>
                <td class="${p.isActive ? 'status-active' : 'status-inactive'}">
                    ${p.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editPartner(${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deletePartner(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editPartner(id) {
    try {
        const partner = await apiRequest(`/partners/${id}`);
        document.getElementById('partnerId').value = partner.id;
        document.getElementById('partnerImage').value = partner.imagePath;
        document.getElementById('partnerName').value = partner.name;
        document.getElementById('partnerOrder').value = partner.displayOrder;
        document.getElementById('partnerActive').checked = partner.isActive;
        document.getElementById('partnerModalTitle').textContent = 'تعديل الشريك';

        updateImagePreview('partnerImage');
        openModal('partnerModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function savePartner(formData) {
    const id = formData.id;
    const endpoint = id ? `/partners/${id}` : '/partners';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('partnerModal');
    loadPartners();
    loadDashboardData();
}

async function deletePartner(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الشريك؟')) return;

    try {
        await apiRequest(`/partners/${id}`, { method: 'DELETE' });
        loadPartners();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Articles CRUD ====================

async function loadArticles() {
    const tbody = document.querySelector('#articlesTable tbody');
    tbody.innerHTML = '<tr><td colspan="7" class="loading"><i class="fas fa-spinner fa-spin"></i></td></tr>';

    try {
        const articles = await apiRequest('/articles/all');
        tbody.innerHTML = articles.map(a => `
            <tr>
                <td><img src="${a.imagePath}" alt="${a.title}" style="width: 60px; height: 40px; object-fit: cover; border-radius: 4px;"></td>
                <td>${a.title}</td>
                <td>${a.description.substring(0, 40)}...</td>
                <td class="${a.isFeatured ? 'status-active' : ''}">
                    ${a.isFeatured ? '<i class="fas fa-star" style="color: var(--primary);"></i>' : '-'}
                </td>
                <td>${a.displayOrder}</td>
                <td class="${a.isActive ? 'status-active' : 'status-inactive'}">
                    ${a.isActive ? 'نشط' : 'معطل'}
                </td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="editArticle(${a.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteArticle(${a.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="7">خطأ في تحميل البيانات</td></tr>';
    }
}

async function editArticle(id) {
    try {
        const article = await apiRequest(`/articles/${id}`);
        document.getElementById('articleId').value = article.id;
        document.getElementById('articleImage').value = article.imagePath;
        document.getElementById('articleTitle').value = article.title;
        document.getElementById('articleDescription').value = article.description;
        document.getElementById('articleContent').value = article.content || '';
        document.getElementById('articleFeatured').checked = article.isFeatured;
        document.getElementById('articleOrder').value = article.displayOrder;
        document.getElementById('articleActive').checked = article.isActive;
        document.getElementById('articleModalTitle').textContent = 'تعديل المقال';

        updateImagePreview('articleImage');
        openModal('articleModal');
    } catch (error) {
        alert('خطأ في تحميل البيانات');
    }
}

async function saveArticle(formData) {
    const id = formData.id;
    const endpoint = id ? `/articles/${id}` : '/articles';
    const method = id ? 'PUT' : 'POST';

    await apiRequest(endpoint, {
        method,
        body: JSON.stringify(formData)
    });

    closeModal('articleModal');
    loadArticles();
    loadDashboardData();
}

async function deleteArticle(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المقال؟')) return;

    try {
        await apiRequest(`/articles/${id}`, { method: 'DELETE' });
        loadArticles();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Messages ====================

async function loadMessages() {
    const container = document.getElementById('messagesList');
    container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i></div>';

    try {
        const messages = await apiRequest('/messages');

        if (messages.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem;">لا توجد رسائل</p>';
            return;
        }

        container.innerHTML = messages.map(m => `
            <div class="message-card ${m.isRead ? '' : 'unread'}">
                <div class="message-header">
                    <div>
                        <h3>${m.fullName}</h3>
                        <small>${m.email} | ${m.phone}</small>
                    </div>
                    <small>${new Date(m.createdAt).toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })}</small>
                </div>
                <div class="message-content">${m.messageText}</div>
                <div class="message-actions">
                    ${m.isRead ?
                `<button class="btn btn-sm" onclick="markUnread(${m.id})"><i class="fas fa-envelope"></i> تحديد كغير مقروء</button>` :
                `<button class="btn btn-sm btn-success" onclick="markRead(${m.id})"><i class="fas fa-check"></i> تحديد كمقروء</button>`
            }
                    <button class="btn btn-sm btn-danger" onclick="deleteMessage(${m.id})">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `).join('');

        loadUnreadCount();
    } catch (error) {
        container.innerHTML = '<p style="text-align: center; color: var(--danger); padding: 2rem;">خطأ في تحميل الرسائل</p>';
    }
}

async function markRead(id) {
    try {
        await apiRequest(`/messages/${id}/read`, { method: 'PUT' });
        loadMessages();
    } catch (error) {
        alert('خطأ');
    }
}

async function markUnread(id) {
    try {
        await apiRequest(`/messages/${id}/unread`, { method: 'PUT' });
        loadMessages();
    } catch (error) {
        alert('خطأ');
    }
}

async function deleteMessage(id) {
    if (!confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return;

    try {
        await apiRequest(`/messages/${id}`, { method: 'DELETE' });
        loadMessages();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في الحذف');
    }
}

// ==================== Images Gallery ====================

let allImages = [];
let imagePickerTargetId = null;
let selectedPickerImage = null;

async function loadImages() {
    const grid = document.getElementById('imagesGrid');
    grid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i></div>';

    try {
        allImages = await apiRequest('/uploads');

        if (allImages.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem; grid-column: 1/-1;">لا توجد صور مرفوعة</p>';
            return;
        }

        grid.innerHTML = allImages.map(img => `
            <div class="image-card">
                <img src="${img.path}" alt="${img.fileName}" loading="lazy">
                <div class="image-info">
                    <small>${img.fileName}</small>
                    <small>${formatFileSize(img.size)}</small>
                </div>
                <div class="image-actions">
                    <button class="btn btn-sm" onclick="copyImagePath('${img.path}')" title="نسخ المسار">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteImage('${img.fileName}')" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = '<p style="text-align: center; color: var(--danger); padding: 2rem;">خطأ في تحميل الصور</p>';
    }
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

async function uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/uploads/image`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        body: formData
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'خطأ في الرفع' }));
        throw new Error(error.error || 'فشل رفع الصورة');
    }

    return await response.json();
}

async function deleteImage(filename) {
    if (!confirm('هل أنت متأكد من حذف هذه الصورة؟')) return;

    try {
        await apiRequest(`/uploads/${filename}`, { method: 'DELETE' });
        loadImages();
        loadDashboardData();
    } catch (error) {
        alert('خطأ في حذف الصورة');
    }
}

function copyImagePath(path) {
    navigator.clipboard.writeText(path).then(() => {
        alert('تم نسخ المسار!');
    }).catch(() => {
        alert('فشل نسخ المسار');
    });
}

// ==================== Image Picker ====================

async function openImagePicker(targetInputId) {
    imagePickerTargetId = targetInputId;
    selectedPickerImage = null;

    const grid = document.getElementById('imagePickerGrid');
    grid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i></div>';

    openModal('imagePickerModal');

    try {
        const images = await apiRequest('/uploads');

        if (images.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: #888; padding: 2rem; grid-column: 1/-1;">لا توجد صور مرفوعة. يرجى رفع صور أولاً من معرض الصور.</p>';
            return;
        }

        grid.innerHTML = images.map(img => `
            <div class="image-picker-item" data-path="${img.path}" onclick="selectPickerImage(this, '${img.path}')">
                <img src="${img.path}" alt="${img.fileName}" loading="lazy">
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = '<p style="color: var(--danger);">خطأ في تحميل الصور</p>';
    }
}

function selectPickerImage(element, path) {
    // Remove selection from all
    document.querySelectorAll('.image-picker-item').forEach(el => el.classList.remove('selected'));
    // Select this one
    element.classList.add('selected');
    selectedPickerImage = path;
}

function confirmImagePick() {
    if (!selectedPickerImage) {
        alert('يرجى اختيار صورة');
        return;
    }

    if (imagePickerTargetId) {
        document.getElementById(imagePickerTargetId).value = selectedPickerImage;
        updateImagePreview(imagePickerTargetId);
    }

    closeModal('imagePickerModal');
}

// ==================== Image Upload for Modals ====================

let currentUploadTargetId = null;

function openImageUploader(targetInputId) {
    currentUploadTargetId = targetInputId;
    document.getElementById('modalImageUpload').click();
}

function updateImagePreview(inputId) {
    const input = document.getElementById(inputId);
    const previewId = inputId + 'Preview';
    const preview = document.getElementById(previewId);

    if (preview && input.value) {
        preview.classList.remove('empty');
        preview.innerHTML = `<img src="${input.value}" alt="Preview">`;
    } else if (preview) {
        preview.classList.add('empty');
        preview.innerHTML = '';
    }
}

// ==================== Modal Functions ====================

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Reset form
    const form = document.querySelector(`#${modalId} form`);
    if (form) form.reset();
    // Reset hidden ID
    const hiddenId = document.querySelector(`#${modalId} input[type="hidden"]`);
    if (hiddenId) hiddenId.value = '';
}

// ==================== Event Listeners ====================

document.addEventListener('DOMContentLoaded', () => {
    // Check auth on load
    checkAuth();

    // Login form
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('loginBtn');
        const errorDiv = document.getElementById('loginError');

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
        errorDiv.style.display = 'none';

        try {
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const result = await login(username, password);

            authToken = result.token;
            localStorage.setItem('adminToken', authToken);

            document.getElementById('loginPage').style.display = 'none';
            document.getElementById('dashboard').style.display = 'block';
            loadDashboardData();
            loadUnreadCount();
        } catch (error) {
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل الدخول';
        }
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Navigation
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(link.dataset.section);
        });
    });

    // Service Form
    document.getElementById('serviceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await saveService({
                id: document.getElementById('serviceId').value || undefined,
                icon: document.getElementById('serviceIcon').value,
                title: document.getElementById('serviceTitle').value,
                description: document.getElementById('serviceDescription').value,
                displayOrder: parseInt(document.getElementById('serviceOrder').value),
                isActive: document.getElementById('serviceActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Step Form
    document.getElementById('stepForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await saveStep({
                id: document.getElementById('stepId').value || undefined,
                stepOrder: parseInt(document.getElementById('stepOrder').value),
                title: document.getElementById('stepTitle').value,
                description: document.getElementById('stepDescription').value,
                isActive: document.getElementById('stepActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Project Form
    document.getElementById('projectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await saveProject({
                id: document.getElementById('projectId').value || undefined,
                imagePath: document.getElementById('projectImage').value,
                secondImagePath: document.getElementById('projectImage2').value || null,
                title: document.getElementById('projectTitle').value,
                subtitle: document.getElementById('projectSubtitle').value,
                displayOrder: parseInt(document.getElementById('projectOrder').value),
                isActive: document.getElementById('projectActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Opinion Form
    document.getElementById('opinionForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await saveOpinion({
                id: document.getElementById('opinionId').value || undefined,
                clientName: document.getElementById('opinionClientName').value,
                clientRole: document.getElementById('opinionClientRole').value,
                reviewText: document.getElementById('opinionReview').value,
                imageUrl: document.getElementById('opinionImage').value || null,
                displayOrder: parseInt(document.getElementById('opinionOrder').value),
                isActive: document.getElementById('opinionActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Partner Form
    document.getElementById('partnerForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await savePartner({
                id: document.getElementById('partnerId').value || undefined,
                imagePath: document.getElementById('partnerImage').value,
                name: document.getElementById('partnerName').value,
                description: '',  // Simplified - not used in frontend display
                websiteUrl: null,
                displayOrder: parseInt(document.getElementById('partnerOrder').value),
                isActive: document.getElementById('partnerActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Article Form
    document.getElementById('articleForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await saveArticle({
                id: document.getElementById('articleId').value || undefined,
                imagePath: document.getElementById('articleImage').value,
                title: document.getElementById('articleTitle').value,
                description: document.getElementById('articleDescription').value,
                content: document.getElementById('articleContent').value,
                isFeatured: document.getElementById('articleFeatured').checked,
                displayOrder: parseInt(document.getElementById('articleOrder').value),
                isActive: document.getElementById('articleActive').checked
            });
        } catch (error) {
            alert('خطأ في الحفظ: ' + error.message);
        }
    });

    // Change Password Form
    document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const errorDiv = document.getElementById('passwordError');
        const successDiv = document.getElementById('passwordSuccess');

        // Reset messages
        errorDiv.style.display = 'none';
        successDiv.style.display = 'none';

        // Client-side validation
        if (newPassword !== confirmPassword) {
            errorDiv.textContent = 'كلمة المرور الجديدة غير متطابقة';
            errorDiv.style.display = 'block';
            return;
        }

        if (newPassword.length < 4) {
            errorDiv.textContent = 'كلمة المرور الجديدة يجب أن تكون 4 أحرف على الأقل';
            errorDiv.style.display = 'block';
            return;
        }

        try {
            await apiRequest('/auth/change-password', {
                method: 'POST',
                body: JSON.stringify({
                    currentPassword: currentPassword,
                    newPassword: newPassword,
                    confirmPassword: confirmPassword
                })
            });

            successDiv.textContent = 'تم تغيير كلمة المرور بنجاح';
            successDiv.style.display = 'block';

            // Clear form
            document.getElementById('changePasswordForm').reset();
        } catch (error) {
            errorDiv.textContent = error.message || 'خطأ في تغيير كلمة المرور';
            errorDiv.style.display = 'block';
        }
    });

    // Close modals on outside click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });

    // ==================== Image Upload Zone ====================
    const uploadZone = document.getElementById('uploadZone');
    const imageUploadInput = document.getElementById('imageUploadInput');

    if (uploadZone && imageUploadInput) {
        // Click to upload
        uploadZone.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') {
                imageUploadInput.click();
            }
        });

        // File input change
        imageUploadInput.addEventListener('change', async (e) => {
            const files = e.target.files;
            if (files.length > 0) {
                await handleFileUpload(files);
                imageUploadInput.value = '';
            }
        });

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });

        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });

        uploadZone.addEventListener('drop', async (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                await handleFileUpload(files);
            }
        });
    }

    // Modal image upload handler
    const modalImageUpload = document.getElementById('modalImageUpload');
    if (modalImageUpload) {
        modalImageUpload.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file && currentUploadTargetId) {
                try {
                    const result = await uploadImage(file);
                    document.getElementById(currentUploadTargetId).value = result.path;
                    updateImagePreview(currentUploadTargetId);
                } catch (error) {
                    alert('خطأ في رفع الصورة: ' + error.message);
                }
            }
            modalImageUpload.value = '';
        });
    }
});

async function handleFileUpload(files) {
    const uploadZone = document.getElementById('uploadZone');
    const originalContent = uploadZone.innerHTML;

    uploadZone.innerHTML = '<i class="fas fa-spinner fa-spin"></i><p>جاري الرفع...</p>';

    let successCount = 0;
    let errorCount = 0;

    for (const file of files) {
        try {
            await uploadImage(file);
            successCount++;
        } catch (error) {
            console.error('Upload error:', error);
            errorCount++;
        }
    }

    uploadZone.innerHTML = originalContent;

    if (successCount > 0) {
        loadImages();
        loadDashboardData();
    }

    if (errorCount > 0) {
        alert(`تم رفع ${successCount} صورة بنجاح. فشل ${errorCount} صورة.`);
    }
}
