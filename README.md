# ViecLamHub — Nền tảng Tuyển dụng Đa ngành Tích hợp AI

**ViecLamHub** là hệ thống website tuyển dụng việc làm đa ngành (đồ án tốt nghiệp) kết nối **Ứng viên**, **Nhà tuyển dụng** và **Quản trị viên**, tích hợp trí tuệ nhân tạo hỗ trợ trích xuất CV, gợi ý việc làm phù hợp và chấm điểm độ tương thích giữa hồ sơ và mô tả công việc (CV–JD Matching).

---

## Tính năng nổi bật

* **Ứng viên (Candidate):**
  * Tìm kiếm và lọc việc làm nâng cao theo từ khóa, ngành nghề, kỹ năng, mức lương, địa điểm, kinh nghiệm và hình thức làm việc.
  * Tải lên CV định dạng PDF để AI tự động trích xuất kỹ năng, kinh nghiệm và vị trí mục tiêu.
  * Nhận danh sách **AI Gợi ý việc làm theo CV** kèm tỷ lệ phù hợp (%) và phân tích kỹ năng khớp/thiếu.
  * Lưu tin tuyển dụng, nộp đơn nhanh và theo dõi lịch sử ứng tuyển.
* **Nhà tuyển dụng (Employer):**
  * Quản lý hồ sơ doanh nghiệp (logo, thông tin, công nghệ trọng tâm, phúc lợi).
  * Đăng và quản lý tin tuyển dụng với danh sách mô tả, yêu cầu, quyền lợi có cấu trúc.
  * Sàng lọc ứng viên tự động theo điểm **AI Match**, xem trực tiếp CV PDF ngay trên trình duyệt không cần tải xuống, cập nhật trạng thái hồ sơ và ghi chú nội bộ.
  * Dashboard thống kê trực quan (KPI, phễu chuyển đổi tuyển dụng, lượt ứng tuyển theo ngày).
* **Quản trị viên (Admin):**
  * Kiểm duyệt tin tuyển dụng và xác thực hồ sơ doanh nghiệp.
  * Quản lý tài khoản người dùng (tìm kiếm, lọc vai trò, khóa/mở khóa).
  * Quản lý danh mục hệ thống (Ngành nghề, Kỹ năng, Địa điểm) và theo dõi biểu đồ tăng trưởng.

---

## Công nghệ sử dụng

| Mảng | Công nghệ |
| :--- | :--- |
| **Frontend** | Nuxt 4 (SSR/SEO), Vue 3, JavaScript, Tailwind CSS v4, daisyUI v5, Pinia, Axios, `@lucide/vue` |
| **Backend** | Spring Boot 4 (Java 17), Spring Security (JWT & Google OAuth2), MapStruct, Bucket4j (Rate Limiting), Apache PDFBox, Gemini AI |
| **Cơ sở dữ liệu & Hạ tầng** | Microsoft SQL Server (Flyway Migration), Redis (Caching), MinIO (Lưu trữ PDF & Ảnh), Docker Compose |

---

## Cấu trúc Thư mục

```text
Project-DuAnTotNghiep/
├── backend/                # Mã nguồn API Spring Boot 4
├── frontend/               # Mã nguồn Web Nuxt 4 (chạy cổng 5173)
├── ui-static/              # Bộ giao diện mẫu HTML + Tailwind + daisyUI
├── MO_TA_BACKEND.md        # Tài liệu kiến trúc & quy tắc code Backend
├── MO_TA_FRONTEND.md       # Tài liệu kiến trúc, SEO & quy tắc code Frontend
├── QUY_TRINH_LAM_VIEC.md   # Quy trình làm việc nhóm với Git theo từng phiên
└── README.md               # Giới thiệu tổng quan dự án
```

---

## Hướng dẫn chạy nhanh (Cơ bản)

### 1. Xem giao diện tĩnh mẫu (`ui-static/`)
Mở trực tiếp file `ui-static/index.html` bằng trình duyệt bất kỳ.

### 2. Chạy Backend (`backend/`)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
* Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Chạy Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
* Truy cập ứng dụng tại: `http://localhost:5173`

---

## Tài liệu dành cho Thành viên Nhóm
* [Quy trình làm việc nhóm với Git](./QUY_TRINH_LAM_VIEC.md)
* [Mô tả & Quy tắc code Backend](./MO_TA_BACKEND.md)
* [Mô tả & Quy tắc code Frontend](./MO_TA_FRONTEND.md)
