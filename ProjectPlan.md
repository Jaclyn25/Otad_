# مشروع تحويل موقع أوتاد للمقاولات إلى نظام ديناميكي
# OTADA Contractors - Dynamic CMS Project Plan

---

## 1. ملخص المشروع | Project Overview

تحويل الموقع الحالي من محتوى ثابت (Static) إلى نظام مقاولات ديناميكي كامل يُدار من لوحة تحكم إدارية. سيتمكن المسؤول من إضافة وتعديل وحذف جميع البيانات دون الحاجة لتعديل الكود.

**Current State:** Static HTML/CSS/JS frontend with ASP.NET Core 8.0 backend (minimal API setup)
**Target State:** Fully dynamic CMS with Admin Dashboard, REST APIs, and database-driven content

---

## 2. تحليل الواجهة الحالية | Current Frontend Analysis

### 2.1 الأقسام الموجودة في index.html

| Section | Arabic Name | Lines | Current Content |
|---------|-------------|-------|-----------------|
| Header | الرأس | 17-41 | Logo, Navigation |
| Hero | الصفحة الرئيسية | 42-68 | Video background, CTA buttons |
| About | من نحن | 72-89 | Company description, team image |
| Why Us | لماذا نحن | 91-123 | 4 feature boxes (static) |
| **Services** | **خدماتنا** | 127-178 | **6 services - ADMIN CONTROLLED** |
| Statistics | إحصائيات | 181-204 | 4 counters (can be admin controlled) |
| **Steps** | **خطواتنا** | 206-236 | **4 steps - ADMIN CONTROLLED** |
| **Projects** | **أعمالنا** | 240-297 | **5 projects with dual images - ADMIN CONTROLLED** |
| **Reviews** | **آراء العملاء** | 300-340 | **3 testimonials - ADMIN CONTROLLED** |
| **Contact Form** | **تواصل معنا** | 343-370 | **Form submission - ADMIN CONTROLLED (Messages)** |
| Footer | التذييل | 373-401 | Company info, quick links |

---

## 3. الوحدات المطلوب إدارتها | Admin-Controlled Modules

### 3.1 Services (الخدمات)

**Database Table: `Services`**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Id | int (PK) | ✅ | Auto-increment |
| Icon | string | ✅ | FontAwesome class (e.g., "fas fa-hard-hat") |
| Title | string (100) | ✅ | Arabic title |
| Description | string (500) | ✅ | Arabic description |
| IsActive | bool | ✅ | Default: true |
| DisplayOrder | int | ✅ | Sorting order |
| CreatedAt | DateTime | ✅ | Auto-set |
| UpdatedAt | DateTime | ❌ | Auto-update |

**Current Static Data (6 services):**
1. بناء عظم وتشطيب (fas fa-hard-hat)
2. تصميم وإشراف هندسي (fas fa-drafting-compass)
3. دهانات وديكورات داخلية (fas fa-paint-roller)
4. ترميم وصيانة المباني (fas fa-tools)
5. تأسيس كهرباء وسباكة (fas fa-bolt)
6. تنسيق الحدائق (fas fa-tree)

---

### 3.2 Steps (خطوات التنفيذ)

**Database Table: `Steps`**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Id | int (PK) | ✅ | Auto-increment |
| StepOrder | int | ✅ | 1, 2, 3, 4... |
| Title | string (100) | ✅ | Arabic title |
| Description | string (300) | ✅ | Arabic description |
| IsActive | bool | ✅ | Default: true |
| CreatedAt | DateTime | ✅ | Auto-set |
| UpdatedAt | DateTime | ❌ | Auto-update |

**Current Static Data (4 steps):**
1. المعاينة والتواصل - فهم متطلبات المشروع ومعاينة الموقع بدقة
2. التخطيط والتسعير - إعداد المخططات وتقديم عرض سعر واضح
3. التنفيذ والإشراف - تنفيذ الأعمال مع متابعة هندسية مستمرة
4. التسليم والضمان - تسليم المشروع مع ضمان الجودة

---

### 3.3 Projects (المشاريع/الأعمال)

**Database Table: `Projects`**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Id | int (PK) | ✅ | Auto-increment |
| ImagePath | string (255) | ✅ | Primary image URL/path |
| SecondImagePath | string (255) | ❌ | Secondary image for slider |
| Title | string (100) | ✅ | Arabic title |
| Subtitle | string (200) | ✅ | Arabic subtitle/description |
| IsActive | bool | ✅ | Default: true |
| DisplayOrder | int | ✅ | Sorting order |
| CreatedAt | DateTime | ✅ | Auto-set |
| UpdatedAt | DateTime | ❌ | Auto-update |

**Current Static Data (5 projects):**
1. فيلا مودرن - الرياض (villa.JPG, villa2.JPG)
2. تأسيس كهرباء وسباكة (سباكة.png, سباكة1.png)
3. ترميم منازل (ترميم.png, ترميم1.png)
4. عزل أحواض الزراعة (عزل.JPG, عزل1.JPG)
5. تصميم داخلي فاخر (داخل2.png, داخل.png)

---

### 3.4 Opinions/Reviews (آراء العملاء)

**Database Table: `Opinions`**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Id | int (PK) | ✅ | Auto-increment |
| ReviewText | string (500) | ✅ | Arabic testimonial text |
| ImageUrl | string (255) | ❌ | Client photo URL (default placeholder if null) |
| ClientName | string (100) | ✅ | Arabic client name |
| ClientRole | string (100) | ✅ | Arabic role/title |
| IsActive | bool | ✅ | Default: true |
| DisplayOrder | int | ✅ | Sorting order |
| CreatedAt | DateTime | ✅ | Auto-set |
| UpdatedAt | DateTime | ❌ | Auto-update |

**Current Static Data (3 testimonials):**
1. فهد الحربي - مالك فيلا
2. سلطان الدوسري - مستثمر عقاري
3. خالد العنزي - مالك مشروع

---

### 3.5 Messages (رسائل التواصل)

**Database Table: `Messages`**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Id | int (PK) | ✅ | Auto-increment |
| FullName | string (100) | ✅ | Sender name |
| Email | string (150) | ✅ | Sender email |
| Phone | string (20) | ✅ | Sender phone |
| Message | string (2000) | ✅ | Message content |
| IsRead | bool | ✅ | Default: false (for notifications) |
| CreatedAt | DateTime | ✅ | Auto-set (submission date) |

---

## 4. خطة التنفيذ المرحلية | Phased Implementation Plan

### ✅ Phase 1: Backend Foundation (الأساسيات) - COMPLETED
**Duration: 2-3 days** ✓ Completed

#### 1.1 Database Setup
- [x] Choose database: **SQLite** (lightweight, free, perfect for Monster hosting)
- [x] Install Entity Framework Core packages:
  - `Microsoft.EntityFrameworkCore.Sqlite`
  - `Microsoft.EntityFrameworkCore.Tools`
- [x] Create `Data/ApplicationDbContext.cs`
- [x] Create entity models in `Models/` folder:
  - `Service.cs`
  - `Step.cs`
  - `Project.cs`
  - `Opinion.cs`
  - `Message.cs`
  - `AdminUser.cs`

#### 1.2 Initial Migration
- [x] Database auto-created with `EnsureCreated()`
- [x] Seed initial data from current static content (DbSeeder.cs)

---

### ✅ Phase 2: API Development (واجهات البرمجة) - COMPLETED
**Duration: 2-3 days** ✓ Completed

#### 2.1 API Controllers
Created REST API endpoints for each module:

**✅ ServicesController.cs**
```
GET    /api/services          → Get all active services (ordered)
GET    /api/services/all      → Get all services (admin)
GET    /api/services/{id}     → Get single service
POST   /api/services          → Create service (admin)
PUT    /api/services/{id}     → Update service (admin)
DELETE /api/services/{id}     → Delete service (admin)
```

**✅ StepsController.cs**
```
GET    /api/steps             → Get all active steps (ordered)
GET    /api/steps/all         → Get all steps (admin)
GET    /api/steps/{id}        → Get single step
POST   /api/steps             → Create step (admin)
PUT    /api/steps/{id}        → Update step (admin)
DELETE /api/steps/{id}        → Delete step (admin)
```

**✅ ProjectsController.cs**
```
GET    /api/projects          → Get all active projects (ordered)
GET    /api/projects/all      → Get all projects (admin)
GET    /api/projects/{id}     → Get single project
POST   /api/projects          → Create project (admin)
PUT    /api/projects/{id}     → Update project (admin)
DELETE /api/projects/{id}     → Delete project (admin)
```

**✅ OpinionsController.cs**
```
GET    /api/opinions          → Get all active opinions (ordered)
GET    /api/opinions/all      → Get all opinions (admin)
GET    /api/opinions/{id}     → Get single opinion
POST   /api/opinions          → Create opinion (admin)
PUT    /api/opinions/{id}     → Update opinion (admin)
DELETE /api/opinions/{id}     → Delete opinion (admin)
```

**✅ MessagesController.cs**
```
GET    /api/messages          → Get all messages (admin)
GET    /api/messages/unread   → Get unread count (admin)
GET    /api/messages/{id}     → Get single message
POST   /api/messages          → Submit new message (public)
PUT    /api/messages/{id}/read → Mark as read (admin)
DELETE /api/messages/{id}     → Delete message (admin)
```

#### 2.2 File Upload Controller
**✅ UploadsController.cs**
```
GET    /api/uploads           → List all uploaded files
POST   /api/uploads/image     → Upload image, return path
DELETE /api/uploads/{filename} → Delete image file
```

---

### ✅ Phase 3: Frontend Integration (تكامل الواجهة) - COMPLETED
**Duration: 2-3 days** ✓ Completed

#### 3.1 Dynamic Content Loading
Modified `api.js` to fetch data from APIs and render dynamically:

- [x] Create `api.js` - API helper functions
- [x] Update Services section to load from `/api/services`
- [x] Update Steps section to load from `/api/steps`
- [x] Update Projects section to load from `/api/projects`
- [x] Update Reviews section to load from `/api/opinions`
- [x] Update Contact form to POST to `/api/messages`

#### 3.2 Template Structure
Converted static HTML sections to JavaScript templates with render functions for each module.

---

### ✅ Phase 4: Admin Authentication (نظام الصلاحيات) - COMPLETED
**Duration: 1-2 days** ✓ Completed

#### 4.1 Admin User Management
**Database Table: `AdminUsers`** - Already created in Phase 1

#### 4.2 JWT Authentication
- [x] Configure JWT in `appsettings.json`
- [x] Configure JWT middleware in `Program.cs`
- [x] Create `AuthController.cs` with login/change-password/validate/me endpoints
- [x] Add `[Authorize]` attribute to admin endpoints on all 6 controllers
- [x] Configure Swagger for JWT Bearer authentication

---

### ✅ Phase 5: Admin Dashboard (لوحة التحكم) - COMPLETED
**Duration: 3-4 days** ✓ Completed

#### 5.1 Dashboard Structure
Created single-page admin dashboard at `wwwroot/admin.html` with `admin.js`:
- Login page with JWT authentication
- Responsive RTL Arabic design
- Sidebar navigation
- Dynamic content loading

#### 5.2 Dashboard Features
- [x] **Login Page**: Username/password authentication with JWT
- [x] **Dashboard Home**: Statistics overview (Services, Projects, Opinions, Messages counts)
- [x] **Services Page**: Table with Add/Edit/Delete + FontAwesome icon input
- [x] **Steps Page**: Table with step order and CRUD operations
- [x] **Projects Page**: Dual image path support + CRUD
- [x] **Opinions Page**: Client info + review text + CRUD
- [x] **Messages Page**: List view with read/unread status + delete

---

### 📦 Phase 6: Testing & Deployment (اختبار ونشر)
**Duration: 1-2 days**

#### 6.1 Testing
- [ ] Test all API endpoints with Swagger
- [ ] Test frontend dynamic loading
- [ ] Test admin dashboard CRUD operations
- [ ] Test message submission and notifications
- [ ] Test file uploads
- [ ] Mobile responsiveness testing

#### 6.2 Monster Deployment
- [ ] Configure for production environment
- [ ] Update connection strings
- [ ] Set up SQLite database file location
- [ ] Configure static file serving
- [ ] Deploy to Monster hosting

---

## 5. هيكل المشروع النهائي | Final Project Structure

```
otada/
├── Controllers/
│   ├── ServicesController.cs
│   ├── StepsController.cs
│   ├── ProjectsController.cs
│   ├── OpinionsController.cs
│   ├── MessagesController.cs
│   ├── UploadsController.cs
│   └── AuthController.cs
│
├── Models/
│   ├── Service.cs
│   ├── Step.cs
│   ├── Project.cs
│   ├── Opinion.cs
│   ├── Message.cs
│   ├── AdminUser.cs
│   └── DTOs/
│       ├── LoginDto.cs
│       ├── ServiceDto.cs
│       └── ...
│
├── Data/
│   ├── ApplicationDbContext.cs
│   └── DbSeeder.cs
│
├── Services/
│   ├── AuthService.cs
│   └── FileUploadService.cs
│
├── wwwroot/
│   ├── index.html          → Main website (unchanged design)
│   ├── style.css           → Unchanged
│   ├── script.js           → Updated for dynamic loading
│   ├── api.js              → NEW: API helper
│   ├── images/
│   │   └── uploads/        → NEW: Uploaded images folder
│   └── admin/              → NEW: Admin dashboard
│       ├── index.html
│       ├── services.html
│       ├── steps.html
│       ├── projects.html
│       ├── opinions.html
│       ├── messages.html
│       ├── css/
│       └── js/
│
├── Properties/
│   └── launchSettings.json
│
├── appsettings.json        → Updated with JWT config
├── appsettings.Development.json
├── Program.cs              → Updated with all services
├── otada.csproj            → Updated with packages
└── otada.db                → SQLite database file
```

---

## 6. الاعتماديات المطلوبة | Required NuGet Packages

```xml
<ItemGroup>
  <!-- Existing -->
  <PackageReference Include="Swashbuckle.AspNetCore" Version="6.6.2" />
  
  <!-- Database -->
  <PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="8.0.0" />
  <PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="8.0.0" />
  <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="8.0.0" />
  
  <!-- Authentication -->
  <PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />
  <PackageReference Include="BCrypt.Net-Next" Version="4.0.3" />
</ItemGroup>
```

---

## 7. ملاحظات مهمة | Important Notes

> [!IMPORTANT]
> - التصميم الحالي للواجهة الأمامية سيبقى **كما هو تماماً** - فقط البيانات ستصبح ديناميكية
> - The current frontend design will remain **exactly the same** - only data becomes dynamic

> [!TIP]
> - يُفضل استخدام SQLite لأنه مجاني ومدعوم على Monster hosting
> - SQLite is recommended as it's free and supported on Monster hosting

> [!WARNING]
> - تأكد من حفظ نسخة احتياطية قبل البدء بالتنفيذ
> - Make sure to backup the current project before starting implementation

---

## 8. الجدول الزمني المقترح | Suggested Timeline

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| Phase 1: Backend Foundation | 2-3 days | None |
| Phase 2: API Development | 2-3 days | Phase 1 |
| Phase 3: Frontend Integration | 2-3 days | Phase 2 |
| Phase 4: Admin Authentication | 1-2 days | Phase 2 |
| Phase 5: Admin Dashboard | 3-4 days | Phase 3, 4 |
| Phase 6: Testing & Deployment | 1-2 days | All phases |

**Total Estimated Time: 12-17 days**

---

## 9. خطوات البدء | Getting Started

1. **Review this plan** and confirm modules/fields
2. **Start Phase 1** by setting up database and models
3. **Follow each phase** sequentially
4. **Test after each phase** before moving to next
5. **Deploy to Monster** after all phases complete

---

*Document Created: January 8, 2026*
*Project: OTADA Contractors Website - Dynamic CMS*
