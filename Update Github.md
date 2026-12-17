# Hướng dẫn đẩy `D:\Project` lên GitHub (Xóa & ghi đè 2 file cũ)

* **Repository:** `https://github.com/chaunhattang/FinalExam.git` (Public)
* **Username:** `chaunhattang`
* **Email:** `tang.chaunhat.cit22@eiu.edu.vn`

## Cách 1: Xóa 2 file cũ và ghi đè bằng `D:\Project` (Khuyên dùng)

Lệnh `--force` sẽ xóa sạch `.gitignore` và `README.md` cũ trên GitHub và thay bằng toàn bộ nội dung trong `D:\Project`.

### Bước 1: Mở `cmd` và vào thư mục dự án
Nhấn phím Windows, gõ `cmd` rồi nhấn **Enter**. Sau đó chạy:
```cmd
cd /d D:\Project
```

### Bước 2: Kiểm tra file `.gitignore` và bảo mật trước khi đẩy
* Nếu `D:\Project` là dự án React Native và có sẵn file `.gitignore`, hãy **giữ nguyên** file đó để không đẩy thư mục `node_modules/` nặng lên GitHub.
* Nếu bài cần nộp `google-services.json`, mở `.gitignore` và đảm bảo **không** có dòng nào chặn file này.
* Vì repo `FinalExam` đang để **Public**, kiểm tra đảm bảo **không** có file khóa admin (như `service-account-key.json`) trong `D:\Project`.

### Bước 3: Khởi tạo Git, commit và đẩy đè lên GitHub
Chạy lần lượt từng lệnh sau:
```cmd
git init
git config user.name "chaunhattang"
git config user.email "tang.chaunhat.cit22@eiu.edu.vn"
git add .
git commit -m "Add Project"
git branch -M main
git remote add origin https://github.com/chaunhattang/FinalExam.git
git push -u origin main --force
```

### Bước 4: Đăng nhập GitHub
* Khi cửa sổ đăng nhập bật lên, chọn **Sign in with your browser**.
* Đăng nhập tài khoản GitHub (`tang.chaunhat.cit22@eiu.edu.vn`) trên trình duyệt rồi bấm cho phép.

### Bước 5: Kiểm tra lại
Mở trình duyệt vào `https://github.com/chaunhattang/FinalExam` và nhấn **F5** để kiểm tra đã xóa 2 file cũ và lên đủ các file mới nhất (`App.tsx`, `src/`, các file `.kt`, `google-services.json` nếu có).

---

## Cách 2: Xóa 2 file cũ trực tiếp trên web (nếu chưa muốn push ngay)

1. Mở `https://github.com/chaunhattang/FinalExam`.
2. Bấm vào file `.gitignore` -> bấm biểu tượng **`...`** góc phải trên -> chọn **Delete file**.
3. Bấm nút xanh **Commit changes...** -> xác nhận **Commit changes**.
4. Lặp lại bước 2–3 cho file `README.md`.

*(Lưu ý: Do lịch sử commit cũ vẫn còn trên GitHub, khi push từ `D:\Project` lên sau đó bạn vẫn dùng `git push -u origin main --force` để không bị lỗi `fetch first`.)*

---

## Lưu ý nhanh

* **Nếu báo `remote origin already exists`:**
  ```cmd
  git remote set-url origin https://github.com/chaunhattang/FinalExam.git
  git push -u origin main --force
  ```
* **Cập nhật code ở các lần sau (không dùng `--force` nữa):**
  ```cmd
  git add .
  git commit -m "Update project"
  git push
  ```
* **Dọn đăng nhập sau khi xong (nếu dùng máy phòng thi / máy mượn):**
  1. Đăng xuất GitHub trên trình duyệt.
  2. Mở Start Menu -> gõ **Credential Manager** -> chọn **Windows Credentials** -> tìm `git:https://github.com` -> bấm **Remove**.