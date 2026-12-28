# Tài liệu Mô tả & Quy tắc Kỹ thuật Frontend — ViecLamHub

> **Mục đích:** Tài liệu này là nguồn tham chiếu chuẩn cho lập trình viên và AI Agent khi phát triển, mở rộng hoặc review code trong thư mục `frontend/`.

---

## 1. Tổng quan Công nghệ & Giải thích Dependencies (`package.json`)

* **Nuxt 4.7.1 & Vue 3.5.46**: Framework chính hỗ trợ SSR (tối ưu SEO cho trang danh sách việc làm, chi tiết việc làm và hồ sơ công ty) và SPA cho các trang Dashboard.
* **Cấu hình Port & Full JavaScript (`nuxt.config.mjs`)**:
  * Chạy dev server mặc định tại cổng **`5173`** (`devServer: { port: 5173 }`).
  * Sử dụng **100% JavaScript thuần** (`typescript.strict: false`, `typescript.typeCheck: false`).
  * Biến môi trường API Backend đọc qua `runtimeConfig.public.apiBase` (mặc định `http://localhost:8080`).
* **Tailwind CSS v4 (`@tailwindcss/vite`) + daisyUI v5 (`5.8.3`)**: Hệ thống styling chính, cấu hình trong `app/assets/css/main.css` theo phong cách **Warm Stone (`#F9F8F6`) & Bold Orange (`#EA580C`)** đồng bộ với giao diện mẫu tại `ui-static/`.
* **Pinia (`@pinia/nuxt` + `pinia`)**: Quản lý trạng thái toàn cục (phiên đăng nhập, thông tin người dùng, danh sách việc làm đã lưu, bộ lọc).
* **Axios (`1.23.0`)**: HTTP client gọi REST API từ Spring Boot Backend thông qua `plugins/axios.js`.
* **@lucide/vue**: Bộ icon SVG nét mảnh đồng bộ thay thế hoàn toàn emoji trong giao diện.

---

## 2. Cấu trúc Thư mục Dự án (`frontend/app/`)

```text
frontend/
├── nuxt.config.mjs          # Cấu hình Nuxt 4 (port 5173, Pinia, Tailwind v4, apiBase)
└── app/
    ├── assets/css/main.css  # Import Tailwind v4, daisyUI v5 & theme ViecLamHub
    ├── components/
    │   ├── ui/              # Component dùng chung nhỏ, không chứa nghiệp vụ (AppModal, AppPagination, Toast, Badge...)
    │   ├── layout/          # Navbar, Footer, Sidebar (Candidate / Employer / Admin)
    │   └── features/        # Component nghiệp vụ (JobCard, AiMatchCard, PdfViewerModal, RepeatableListInput...)
    ├── composables/         # Logic tái sử dụng dạng Composition API (useToast.js, useAuth.js...)
    ├── layouts/             # default.vue (Public), auth.vue (Split-screen), dashboard.vue (Sidebar tối)
    ├── middleware/          # auth.js (bắt buộc đăng nhập), role.js (kiểm tra CANDIDATE / EMPLOYER / ADMIN)
    ├── pages/               # File-based routing (khớp 1-1 với các trang trong ui-static/)
    ├── plugins/             # axios.js (interceptors gắn JWT, refresh token, xử lý ApiResponse)
    ├── services/            # Tầng gọi API tách biệt theo module (*.service.js)
    ├── stores/              # Pinia stores (auth.store.js, savedJobs.store.js...)
    ├── utils/               # Hàm tiện ích thuần JS (formatSalary.js, formatDate.js...)
    └── app.vue
```

---

## 3. Quy tắc Code & Đồng bộ với Backend (Bắt buộc tuân thủ)

### 3.1. Quy tắc Ngôn ngữ (Full JavaScript)
* **Không dùng TypeScript**: Mọi file logic trong `plugins/`, `services/`, `composables/`, `middleware/`, `stores/`, `utils/` **bắt buộc** dùng đuôi `.js`.
* Trong tất cả file `.vue`, chỉ viết `<script setup>` (tuyệt đối **không** thêm `lang="ts"`).

### 3.2. Quy tắc Gọi API & Xử lý `ApiResponse<T>` (`services/` + `plugins/axios.js`)
* **Không gọi trực tiếp `axios`, `$fetch` hay `fetch` trong `.vue`**: Mọi lời gọi API phải đi qua tầng `app/services/*.service.js` (ví dụ: `auth.service.js`, `job.service.js`, `candidate.service.js`, `employer.service.js`, `admin.service.js`).
* **Interceptor chuẩn trong `plugins/axios.js`**:
  * Tự động gắn header `Authorization: Bearer <accessToken>` từ cookie.
  * Tự động **bóc tách** lớp vỏ `ApiResponse` của Spring Boot (`{ success, code, message, data, timestamp }`) để service nhận về dữ liệu sạch.
  * Khi gặp HTTP `401`: Tự động gọi `POST /api/auth/refresh` bằng `refreshToken`; nếu refresh thất bại thì xóa phiên và điều hướng về `/login`.
  * Khi gặp HTTP `429` (Bucket4j Rate Limit) hoặc lỗi `4xx/5xx`: Tự động hiển thị thông báo toast tiếng Việt rõ ràng từ `error.response.data.message`.

### 3.3. Quản lý Phiên đăng nhập (SSR-Safe) & Bảo vệ Route
* **Lưu Token bằng `useCookie`**: Lưu `access_token` và `refresh_token` bằng `useCookie` của Nuxt (không dùng `localStorage` để tránh mất trạng thái đăng nhập khi F5 với Nuxt SSR).
* **Pinia Store (`stores/auth.store.js`)**: Lưu `user`, `role` (`CANDIDATE` | `EMPLOYER` | `ADMIN`), hành động `login()`, `loginWithGoogle()`, `logout()`, `fetchMe()`.
* **Route Middleware (`middleware/`)**:
  * `auth.js`: Chặn người dùng chưa đăng nhập truy cập các route nội bộ.
  * `role.js`: Kết hợp `definePageMeta({ middleware: ['auth', 'role'], roles: ['EMPLOYER'] })` để bảo vệ chặt chẽ các khu vực `/candidate/**`, `/employer/**`, `/admin/**`.

### 3.4. Quy tắc UI, Theme & Component
* **Tham chiếu giao diện mẫu**: Mọi trang trong `app/pages/` phải bám sát bố cục, khoảng cách, màu sắc và trải nghiệm tương tác đã chốt trong thư mục `ui-static/`:
  * Nền chính **Warm Stone (`#F9F8F6`)**, card trắng viền mảnh (`#E7E5E4`), chữ **Charcoal Ink (`#18181B`)**, điểm nhấn **Bold Orange (`#EA580C`)**, Sidebar khu vực quản trị nền tối `#18181B`.
* **Phân loại Component đúng chỗ**:
  * `components/ui/`: Component giao diện thuần, nhận props/emit, không gọi service.
  * `components/layout/`: Khung điều hướng (Navbar, Footer, Sidebar).
  * `components/features/`: Khối nghiệp vụ gắn với dữ liệu ViecLamHub (ví dụ `PdfViewerModal.vue` nhúng `<iframe>` xem PDF inline, `RepeatableListInput.vue` với nút `↑`/`↓`/`✕` cho form đăng tin và phúc lợi công ty).
* **Icon**: Sử dụng `@lucide/vue` (không dùng emoji làm icon giao diện).

### 3.5. Quy tắc Tối ưu hóa SEO (SSR & Metadata)
Vì dự án dùng Nuxt 4 (SSR), cần phân tách rõ nhóm trang **công khai (tối ưu SEO)** và nhóm trang **nội bộ (chặn index)**:

* **Các trang Public cần tối ưu SEO (`index.vue`, `jobs/index.vue`, `jobs/[id].vue`, `companies/[id].vue`)**:
  * **Fetch dữ liệu phía Server**: Bắt buộc dùng `useAsyncData` (hoặc `useFetch` gọi qua `services/`) để dữ liệu JD/Công ty có sẵn trong HTML trả về từ SSR, giúp bot tìm kiếm đọc được ngay.
  * **Metadata động bằng `useSeoMeta`**: Cập nhật đầy đủ `title`, `description`, `ogTitle`, `ogDescription`, `ogImage`, `ogType: 'website'` theo từng việc làm/công ty (ví dụ: *"Senior Java Spring Boot Developer tại FPT Software | ViecLamHub"*).
  * **Structured Data (JSON-LD)** cho Google Jobs & Doanh nghiệp qua `useHead`:
    * Trang `jobs/[id].vue`: Gắn schema `@type: "JobPosting"` (tiêu đề, mô tả, ngày đăng, hạn nộp, công ty, địa điểm, khoảng lương).
    * Trang `companies/[id].vue`: Gắn schema `@type: "Organization"` (tên công ty, website, logo).
  * **Semantic HTML**: Mỗi trang chỉ có **1 thẻ `<h1>`**, dùng đúng `<main>`, `<article>`, `<section>`, và luôn có thuộc tính `alt` rõ nghĩa cho ảnh logo công ty.
* **Các trang Nội bộ & Xác thực (`/login`, `/register`, `/candidate/**`, `/employer/**`, `/admin/**`)**:
  * Gắn `useSeoMeta({ robots: 'noindex, nofollow' })` để tránh Google index các trang cá nhân/quản trị.
* **Cấu hình chung**: Thiết lập `<html lang="vi">`, `titleTemplate` trong `nuxt.config.mjs` và file `public/robots.txt`.

### 3.6. Kiểm tra trước khi Tạo Pull Request
* Chạy kiểm tra build production trước khi commit/push:
  ```powershell
  cd frontend
  npm run build
  ```
* Đảm bảo không còn lỗi import thiếu, lỗi cú pháp JS hoặc cảnh báo build nghiêm trọng.
