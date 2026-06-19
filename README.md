# Playwright Sample cho Manual Tester

Đây là dự án tự chứa để luyện:

- UI automation bằng Playwright và TypeScript
- API automation
- Page Object Model
- Locator và web-first assertion
- HTML report, screenshot, video và trace
- Chạy test tự động bằng GitHub Actions

## 1. Chuẩn bị

Cài Node.js LTS, sau đó kiểm tra:

```powershell
node --version
npm --version
npx --version
```

## 2. Cài đặt

```powershell
cd playwright-sample
npm install
npx playwright install chromium
```

## 3. Chạy test

```powershell
# Chạy tất cả test
npm test

# Chỉ chạy UI test
npm run test:web

# Chỉ chạy API test
npm run test:api

# Nhìn thấy trình duyệt
npm run test:headed

# Mở giao diện chạy test
npm run test:ui

# Kiểm tra TypeScript
npm run typecheck
```

Ứng dụng Todo sẽ tự khởi động trước test và tự dừng sau khi test hoàn tất.

## 4. Xem báo cáo

```powershell
npm run report
```

Khi test thất bại, Playwright lưu screenshot, video hoặc trace trong `test-results`.

## 5. Cấu trúc dự án

```text
playwright-sample/
├── app/                    # Ứng dụng Todo và API dùng để thực hành
├── pages/                  # Page Object
├── tests/
│   ├── ui/                 # UI test
│   └── api/                # API test
│   └── global-setup.mjs    # Khởi động và dừng ứng dụng mẫu
├── .github/workflows/      # CI pipeline
├── playwright.config.ts    # Cấu hình Playwright
└── tsconfig.json           # Cấu hình TypeScript
```

## 6. Thứ tự nên đọc

1. `tests/ui/todo.spec.ts`
2. `pages/todo.page.ts`
3. `tests/api/tasks.api.spec.ts`
4. `playwright.config.ts`
5. `.github/workflows/playwright.yml`

## 7. Bài tập mở rộng

1. Thêm test đổi tên công việc.
2. Thêm bộ lọc `Tất cả / Chưa xong / Đã xong`.
3. Kiểm tra API trả về `404` khi ID không tồn tại.
4. Thêm project Firefox vào cấu hình.
5. Tách API helper ra khỏi file test.
6. Dùng test data để chạy nhiều trường hợp tên không hợp lệ.

## Nguyên tắc trong dự án

- Ưu tiên locator theo role và label.
- Không dùng `waitForTimeout`.
- Mỗi test tự đặt lại dữ liệu.
- Assertion tập trung ở test; Page Object chủ yếu chứa thao tác.
- Test chạy với một worker để dữ liệu demo không bị các test tranh chấp.
