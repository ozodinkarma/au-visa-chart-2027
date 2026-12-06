# Đưa Southern Compass lên Google Play và App Store

Phần kỹ thuật đã có sẵn trong repo (Dockerfile, thư mục `deploy/`, trang `?page=privacy`). Dưới đây là những việc **bạn** cần làm, theo thứ tự.

## 1. Tên miền (khoảng 20–30 AUD/năm)
- Mua `southerncompass.com.au` (hoặc tên tương tự) ở nhà đăng ký .au như VentraIP hay Crazy Domains, dùng ABN của bạn.

## 2. Hosting riêng: Render.com (khoảng 7–25 USD/tháng)
1. Tạo tài khoản render.com và đăng nhập bằng GitHub.
2. Chọn **New → Web Service**, chọn repo `au-visa-chart-2027`. Render tự nhận Dockerfile.
3. Chọn gói **Starter** trở lên (gói Free tự ngủ khi không ai dùng, không hợp để lên cửa hàng).
4. Vào **Environment**, thêm các biến giống Streamlit Secrets: `GEMINI_API_KEY`, `FEEDBACK_URL`, `FEEDBACK_TOKEN`, và thêm:
   - `OPERATOR_NAME` = tên kinh doanh của bạn
   - `OPERATOR_ABN` = ABN của bạn
   - `CONTACT_EMAIL` = email hỗ trợ (nên dùng email riêng cho app)
5. Vào **Settings → Custom Domains**, thêm tên miền, rồi tạo bản ghi DNS theo hướng dẫn của Render.
6. Mở `https://tên-miền/?page=privacy`: đây là link Privacy Policy để khai báo với cửa hàng.

Cách dễ nhất thay cho bước 4: vào **Environment → Secret Files**, tạo file tên `secrets.toml`, dán nguyên nội dung Secrets trên Streamlit Cloud và thêm 3 dòng OPERATOR_NAME, OPERATOR_ABN, CONTACT_EMAIL. App tự đọc file này khi khởi động.

## 3. Google Play (25 USD một lần)
1. Đăng ký tài khoản tại play.google.com/console, loại **cá nhân** (hoặc tổ chức nếu sau này lập Pty Ltd và có số D-U-N-S).
2. Vào pwabuilder.com, nhập tên miền, chọn **Package for Android**, package id `au.com.southerncompass.app`, rồi tải file `.aab` về.
3. Tạo app trong Play Console, upload file `.aab` vào **Closed testing**.
4. Copy mã **SHA-256** trong Play Console (mục App signing) vào `deploy/static/.well-known/assetlinks.json` thay cho chữ REPLACE..., hoặc gửi mã đó cho Claude để làm hộ.
5. Mời ít nhất **12 người thử** (từ Google Form của bạn) và chạy liên tục **14 ngày**, sau đó mới xin phát hành công khai.
6. Điền Data safety (theo trang Privacy), xếp hạng nội dung, mô tả 3 thứ tiếng, ảnh chụp màn hình.

## 4. App Store (99 USD/năm, khoảng 149 AUD)
1. Đăng ký Apple Developer Program dạng **Individual**.
2. Cần máy Mac (hoặc dịch vụ build trên mây như Codemagic). Đóng gói bằng Capacitor, có thêm tính năng chạy trên máy (thông báo đẩy khi luật thay đổi, đọc offline) để không bị từ chối theo mục 4.2 "chức năng tối thiểu".
3. Nên làm sau khi bản Google Play đã ổn định.

## Lời mô tả trên cửa hàng (bắt buộc giữ)
- "Không liên kết với Chính phủ Úc."
- "Chỉ là thông tin chung, không phải tư vấn di trú. Hãy hỏi đại diện di trú đã đăng ký OMARA hoặc luật sư."
