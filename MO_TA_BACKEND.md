# Tài liệu Mô tả & Quy tắc Kỹ thuật Backend — ViecLamHub

> **Mục đích:** Tài liệu này là nguồn tham chiếu chuẩn cho lập trình viên và AI Agent khi phát triển, mở rộng hoặc review code trong thư mục `backend/`.

---

## 1. Tổng quan Công nghệ & Giải thích Dependencies (`pom.xml`)

* **Java 17 & Spring Boot 4.0.11**: Nền tảng chính xây dựng RESTful API (`spring-boot-starter-webmvc`).
* **Spring Data JPA + Microsoft SQL Server (`mssql-jdbc`)**: Giao tiếp CSDL quan hệ SQL Server; hỗ trợ `JpaSpecificationExecutor` cho tìm kiếm/lọc động nhiều điều kiện.
* **Flyway (`spring-boot-starter-flyway` + `flyway-sqlserver`)**: Quản lý phiên bản schema SQL Server theo từng file migration trong `src/main/resources/db/migration/` (ví dụ `V1__init_schema.sql`). Không dùng `ddl-auto=update` trên môi trường chính.
* **Spring Security 6 + JJWT (`0.12.6`) + Google API Client (`2.7.2`)**:
  * Xác thực stateless bằng **JWT Access Token / Refresh Token**.
  * Phân quyền RBAC cho 3 vai trò: `CANDIDATE`, `EMPLOYER`, `ADMIN`.
  * Hỗ trợ xác thực **Google ID Token** gửi từ Nuxt Frontend (`POST /api/auth/google`).
* **MapStruct (`1.6.3`) + Lombok (`lombok-mapstruct-binding`)**: Tự động sinh code ánh xạ `Entity ↔ DTO` tại thời điểm biên dịch, tránh viết tay getter/setter dài dòng.
* **Redis (`spring-boot-starter-data-redis`)**: Lưu cache dữ liệu đọc nhiều ít đổi (ngành nghề, kỹ năng, địa điểm, chi tiết tin tuyển dụng, kết quả gợi ý AI).
* **Bucket4j (`bucket4j_jdk17-core:8.14.0`)**: Giới hạn tần suất gọi API (Rate Limiting) theo IP/User, đặc biệt bảo vệ `/api/auth/**` và các endpoint AI.
* **MinIO (`io.minio:minio:8.5.17`)**: Lưu trữ file CV (PDF) và ảnh logo công ty tương thích S3; hỗ trợ stream PDF inline (`Content-Disposition: inline`) để Nhà tuyển dụng xem trực tiếp không cần tải về.
* **Apache PDFBox (`3.0.4`)**: Đọc và trích xuất văn bản thuần từ file CV PDF trước khi gửi qua Gemini API phân tích.
* **SpringDoc OpenAPI (`3.0.3`)**: Tự động sinh tài liệu Swagger UI tại `/swagger-ui.html`.
* **Spring Boot Starter Mail (`spring-boot-starter-mail`)**: Gửi email thông báo (xác thực, mời phỏng vấn, kết quả duyệt).

---

## 2. Cấu trúc Thư mục Dự án (`com.vieclamhub`)

Dự án tổ chức theo kiến trúc **Layered Architecture** (chia theo tầng):

```text
backend/src/main/java/com/vieclamhub/
├── config/          # Cấu hình chung: RedisCacheConfig, MinioConfig, OpenApiConfig, CorsConfig, RateLimitFilter (Bucket4j)
├── controller/      # Tiếp nhận HTTP Request, validate @Valid DTO, trả về ResponseEntity<ApiResponse<T>>
├── dto/
│   ├── common/      # ApiResponse<T>, PageResponse<T>
│   └── <module>/    # Request/Response DTO theo từng nghiệp vụ (auth, job, company, cv, application, ai, admin...)
├── entity/          # JPA Entities ánh xạ bảng SQL Server
├── exception/       # Custom exceptions & GlobalExceptionHandler (@RestControllerAdvice)
├── mapper/          # Interface MapStruct (@Mapper(componentModel = "spring"))
├── repository/      # Spring Data JPA Repositories & Specifications
├── security/
│   ├── handle/      # AuthenticationEntryPoint (401) & AccessDeniedHandler (403)
│   ├── jwt/         # JwtTokenProvider, JwtAuthenticationFilter
│   ├── oauth2/      # Xử lý xác thực Google OAuth2 / ID Token
│   ├── user/        # CustomUserDetails, CustomUserDetailsService
│   └── SecurityConfig.java
├── service/         # Interface định nghĩa nghiệp vụ
│   └── impl/        # Triển khai logic nghiệp vụ, gọi Repository, Mapper, MinIO, Redis, Gemini AI
└── util/            # Các hàm tiện ích dùng chung (SlugUtil, FileUtil, JsonUtil...)
```

---

## 3. Quy tắc Code & Đồng bộ Đầu ra (Bắt buộc tuân thủ)

### 3.1. Chuẩn hóa đầu ra API (`ApiResponse<T>` & `PageResponse<T>`)
Mọi endpoint REST API (trừ endpoint stream file nhị phân/PDF `/view`) **bắt buộc** trả về `ResponseEntity<ApiResponse<T>>` với `code` trùng với HTTP Status Code (`200`, `201`, `400`, `401`, `403`, `404`, `429`, `500`):

```java
// Thành công:
return ResponseEntity.ok(ApiResponse.success(200, "Lấy danh sách thành công", data));

// Tạo mới (201):
return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.success(201, "Tạo tin tuyển dụng thành công", createdDto));

// Lỗi (xử lý tập trung tại GlobalExceptionHandler):
return ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .body(ApiResponse.error(400, "Dữ liệu đầu vào không hợp lệ", fieldErrors));
```

Với các API trả về danh sách có phân trang, bọc trong `PageResponse<T>` gồm các trường chuẩn:
`items` (`List<T>`), `page` (0-indexed hoặc thống nhất 1-indexed với FE), `size`, `totalElements`, `totalPages`.

### 3.2. Quy tắc Phân tầng & MapStruct
* **Controller**: Chỉ nhận DTO (`@Valid`), gọi `Service` và trả về `ResponseEntity<ApiResponse<...>>`. Không gọi trực tiếp `Repository` hay viết logic nghiệp vụ trong Controller.
* **Service (`service/` + `service/impl/`)**:
  * Dùng **Constructor Injection** thông qua `@RequiredArgsConstructor` của Lombok (không dùng `@Autowired` trên field).
  * Các nghiệp vụ chính (`User`, `Company`, `Job`, `CandidateCv`, `Application`, `Auth`) **bắt buộc** dùng DTO và ánh xạ qua MapStruct (`@Mapper(componentModel = "spring")`).
  * **Linh hoạt**: Các bảng danh mục đơn giản (`Category`, `Skill`, `Location`) được phép trả thẳng Entity ở Controller/Service nếu không có trường nhạy cảm.

### 3.3. Logging, Exception, Cache & Rate Limit
* **Logging**: Luôn dùng `@Slf4j` của Lombok (`log.info(...)`, `log.error(...)`). **Tuyệt đối không** dùng `System.out.println` hoặc `e.printStackTrace()`.
* **Exception**: Ném custom exception (`ResourceNotFoundException`, `BadRequestException`, `UnauthorizedException`) để `GlobalExceptionHandler` bắt và trả về `ApiResponse.error(...)` đồng bộ.
* **Redis Cache**:
  * Dùng `@Cacheable` cho dữ liệu ít thay đổi (danh mục ngành nghề/kỹ năng/địa điểm, chi tiết tin tuyển dụng công khai, gợi ý AI theo `cvId`).
  * Luôn gắn `@CacheEvict` tương ứng khi Admin/Employer thêm, sửa, xóa hoặc duyệt dữ liệu.
* **Bucket4j Rate Limiting**:
  * Áp dụng filter giới hạn tần suất nghiêm ngặt cho `/api/auth/**` (chống brute-force) và `/api/candidate/ai-recommendations` / `/api/candidate/cvs` (bảo vệ quota Gemini API). Khi vượt ngưỡng, trả HTTP `429 Too Many Requests` theo chuẩn `ApiResponse.error(429, ...)`.

### 3.4. Tài liệu hóa & Kiểm tra
* Thêm annotation `@Tag`, `@Operation` (SpringDoc) cho các Controller mới để Swagger UI hiển thị rõ ràng.
* Trước khi kết thúc phiên làm việc và tạo PR, luôn chạy `.\mvnw.cmd compile` (hoặc `.\mvnw.cmd test`) để đảm bảo MapStruct sinh mapper thành công và không lỗi biên dịch.
