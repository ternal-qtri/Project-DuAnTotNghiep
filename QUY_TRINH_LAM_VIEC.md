# Quy trình Làm việc Nhóm với Git — Dự án ViecLamHub

Tài liệu này hướng dẫn quy trình làm việc với Git **theo từng phiên làm việc** dành cho tất cả thành viên trong nhóm phát triển **ViecLamHub** (`backend/` Spring Boot, `frontend/` Nuxt 4, `ui-static/`).

---

## 1. Nguyên tắc chung & Mô hình nhánh (GitHub Flow)

* **Nhánh `main`**: Là nhánh chính, **luôn trong trạng thái biên dịch và chạy được**.
* **Cấm push trực tiếp lên `main`**: Mọi thay đổi bắt buộc phải làm trên nhánh riêng và đưa lên qua **Pull Request (PR)**.
* **Quyền duyệt & Merge**: Chỉ **Nhóm trưởng** chịu trách nhiệm review, kiểm tra xung đột và merge PR vào `main`.
* **Bảo mật**: Tuyệt đối không commit file `.env`, API Key (`GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`), mật khẩu database, hay các thư mục build (`target/`, `node_modules/`, `.nuxt/`, `.output/`).

---

## 2. Quy ước đặt tên nhánh & Commit

### Đặt tên nhánh (chuẩn hóa theo loại & mảng)
Định dạng: `<loại>/<mảng>-<mô-tả-ngắn>` (viết thường, nối bằng dấu `-`, không dấu tiếng Việt).

* `feat/be-...`: Tính năng mới ở Backend (VD: `feat/be-auth-jwt`, `feat/be-ai-cv-parse`)
* `feat/fe-...`: Tính năng mới ở Frontend (VD: `feat/fe-login-google`, `feat/fe-job-detail`)
* `fix/be-...` hoặc `fix/fe-...`: Sửa lỗi (VD: `fix/be-cors-minio`, `fix/fe-filter-salary`)
* `docs/...` hoặc `chore/...`: Tài liệu, cấu hình Docker/CI (VD: `docs/readme-setup`, `chore/docker-compose`)

### Viết Commit Message (tiếng Việt có prefix ngắn)
Định dạng: `<prefix>: <mô tả ngắn gọn việc đã làm>`

* `feat: thêm API đăng nhập Google OAuth2`
* `fix: sửa lỗi không hiển thị PDF inline trên Chrome`
* `refactor: tách service xử lý AI matching`
* `chore: cấu hình Redis và Bucket4j trong pom.xml`
* `docs: cập nhật hướng dẫn chạy Docker Compose`

---

## 3. Quy trình chi tiết theo từng phiên làm việc

### Bước 1: Đầu phiên làm việc (Đồng bộ code mới nhất)
Trước khi viết code mới, luôn đảm bảo máy bạn đang có code mới nhất từ `main`:

```bash
# 1. Chuyển về nhánh main và kéo code mới nhất
git checkout main
git pull origin main
```

* **Nếu bắt đầu làm tính năng mới:**
  ```bash
  git checkout -b feat/be-ten-tinh-nang
  ```
* **Nếu làm tiếp trên nhánh cũ từ phiên trước:**
  ```bash
  git checkout feat/be-ten-tinh-nang
  git merge main
  ```
  *(Việc merge `main` vào nhánh cá nhân ngay đầu phiên giúp phát hiện và xử lý xung đột sớm, tránh dồn conflict vào cuối tuần).*

---

### Bước 2: Trong phiên làm việc (Code & Commit nhỏ)
* Chỉ chỉnh sửa các file thuộc phạm vi task của mình; tránh sửa lan sang cấu hình chung nếu không thống nhất trước với nhóm.
* Chia nhỏ công việc thành các **commit rõ nghĩa** khi hoàn thành từng phần (ví dụ: xong Entity/Repository → commit 1; xong Service/Controller → commit 2).

```bash
git status
git add <ten-file-da-sua>
git commit -m "feat: thêm API tìm kiếm và lọc việc làm"
```

---

### Bước 3: Cuối phiên làm việc (Kiểm tra, Push & Tạo Pull Request)
Trước khi đẩy code lên GitHub, **bắt buộc tự kiểm tra build** ở mảng mình phụ trách:

* **Với Backend (`backend/`):**
  ```powershell
  cd backend
  .\mvnw.cmd compile
  ```
* **Với Frontend (`frontend/`):**
  ```powershell
  cd frontend
  npm run build
  ```

Sau khi build xanh và kiểm tra `git status` không bị lọt file thừa/file bí mật:

```bash
# Đẩy nhánh lên GitHub
git push -u origin feat/be-ten-tinh-nang
```

1. Truy cập GitHub của dự án → bấm **Compare & pull request** (base: `main` ← compare: `feat/be-ten-tinh-nang`).
2. Điền mô tả ngắn:
   * Đã làm được những gì?
   * Đã test/build thành công chưa?
   * Có cần thêm biến môi trường hoặc chạy lại Docker/Flyway không?
3. Gắn **Nhóm trưởng** làm Reviewer và gửi link PR lên nhóm chat để duyệt.

---

### Bước 4: Sau khi Nhóm trưởng đã Merge PR
Khi PR của bạn đã được Nhóm trưởng merge vào `main`:

```bash
git checkout main
git pull origin main
git branch -d feat/be-ten-tinh-nang   # Xóa nhánh cũ ở máy để gọn gàng
```

---

## 4. Hướng dẫn xử lý khi gặp xung đột (Merge Conflict)

Nếu GitHub báo PR bị **Conflict** với `main`, bạn tự giải quyết trên nhánh của mình theo các bước sau:

```bash
# 1. Lấy trạng thái mới nhất từ remote
git fetch origin

# 2. Merge nhánh main mới nhất vào nhánh của bạn
git checkout feat/be-ten-tinh-nang
git merge origin/main
```

3. Mở các file bị đánh dấu conflict (`<<<<<<< HEAD` ... `=======` ... `>>>>>>> origin/main`), chọn giữ lại phần code đúng (hoặc trao đổi nhanh với người sửa cùng file).
4. Chạy lại lệnh kiểm tra build (`.\mvnw.cmd compile` hoặc `npm run build`) để chắc chắn không lỗi cú pháp.
5. Commit và push lại (PR trên GitHub sẽ tự động cập nhật hết conflict):
   ```bash
   git add .
   git commit -m "chore: xử lý xung đột với nhánh main"
   git push
   ```
