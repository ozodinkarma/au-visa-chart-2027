# Visa chart Úc 2027 + công cụ tự đánh giá sơ bộ

🎓 Đồ án tốt nghiệp của **Liam Nguyen**, sinh viên ngành Luật Di trú và Thạc sĩ Trí tuệ nhân tạo.

App: https://visa-uc-2027-test.streamlit.app

> **Thông tin chung, không phải tư vấn di trú.** Theo Migration Act 1958 (s 276, s 280), chỉ đại lý di trú đã đăng ký (OMARA) hoặc luật sư hành nghề mới được hỗ trợ di trú cho người khác. Khi chưa đăng ký, chỉ dùng công cụ này để học hoặc cung cấp thông tin chung, không đánh giá hồ sơ cụ thể cho khách.

## Các file

| File | Vai trò |
|---|---|
| `visa_data.json` | **Nguồn dữ liệu duy nhất**: 22 nhóm visa, ngưỡng 2026–27, bảng điểm Schedule 6D, nguồn trích dẫn, cờ ⚠ "cần kiểm tra". Sửa luật/phí ở đây. |
| `messages.py` | Câu chữ kết quả đánh giá bằng 3 ngôn ngữ (vi, en, zh). |
| `engine.py` | Bộ luật đánh giá bằng Python thuần (không phụ thuộc web). Dùng lại được cho API, app điện thoại, hay làm "tool" cho AI. |
| `app.py` | Giao diện web Streamlit: biểu mẫu tự đánh giá, bảng visa, bảng điểm, thay đổi hệ thống. |
| `build_chart.py` | Sinh `visa_chart_2027.html` (bảng chart tĩnh) từ JSON. |
| `visa_chart_2027.html` | Bảng visa chart, mở bằng trình duyệt. |

## Đại lý đối tác (thẻ Đại lý MARA)

Sửa file `agents.json`: chỉ thêm đại lý **đã đồng ý** được hiển thị và đã kiểm tra MARN trên OMARA. Mỗi mục gồm `name`, `marn` (7 chữ số), `business`, `phone`, `email`, `website`, `languages`, `services`, `fee_note` (do đại lý cung cấp), `verified_on`. App bỏ qua mục có MARN sai định dạng.

## Nguồn

Chỉ trích dẫn nguồn chính phủ: Federal Register of Legislation, Home Affairs, ART, Study Australia, OMARA, NAATI. Mục nào chưa đối chiếu được với nguồn chính phủ được đánh dấu ⚠.

## Ngôn ngữ

Cả công cụ Streamlit và trang chart đều có nút chuyển **Tiếng Việt / English / 中文** ở đầu trang. Nội dung trong `visa_data.json` có dạng `{"vi": ..., "en": ..., "zh": ...}`; khi sửa một mục, nhớ sửa cả 3 ngôn ngữ. Bản tiếng Trung là chữ giản thể, do máy dịch: nên nhờ người bản ngữ đọc lại trước khi cho khách dùng.

## Chạy trên máy tính (Windows/Mac)

1. Cài Python 3.10+ từ python.org.
2. Mở Terminal/Command Prompt trong thư mục này:
   ```
   pip install -r requirements.txt
   streamlit run app.py
   ```
3. Trình duyệt tự mở `http://localhost:8501`.

Sau khi sửa `visa_data.json`, chạy `python build_chart.py` để cập nhật file chart HTML.

Muốn đưa lên mạng miễn phí để thử: đẩy thư mục lên GitHub rồi deploy bằng Streamlit Community Cloud (share.streamlit.io).

## Những điểm cần kiểm tra (⚠)

- Số Schedule 1 item của 482, 485, 494, 491, 186, 189, 190, 191, 858, 300, 600, 417/462, 155/157, 866, nhóm 103/143/173, 870, 407: lấy theo trí nhớ và chart cũ, chưa đối chiếu với bản Regulations hiện hành.
- Lệ phí 2026 chưa xác nhận: 590, 858, 300, nhóm cha mẹ, 870, 600, 407, 866.
- Mức tài chính du học 29.710 AUD (mức từ 5/2024), tuổi 485 (dưới 35), IELTS của 485 và 482, ngưỡng thu nhập 191.
- Points test sẽ đổi (công bố 17/9/2026) nhưng chưa có văn bản; khi có, sửa mục `points_test_schedule_6D`.

## Ý tưởng app điện thoại + AI: khả thi không?

**Khả thi về kỹ thuật, và kiến trúc hiện tại đã sẵn cho việc đó**: dữ liệu (JSON) và logic (engine.py) tách khỏi giao diện.

Lộ trình gợi ý:
1. **Bây giờ (đang học)**: dùng bản Streamlit để ôn bài và thử nghiệm. Mỗi khi học một visa, cập nhật JSON. Đây cũng là cách học Schedule 2 rất tốt.
2. **API**: bọc `engine.py` bằng FastAPI (khoảng 30 dòng) để app nào cũng gọi được.
3. **App điện thoại nhẹ**: PWA (web app cài lên màn hình) là rẻ nhất; hoặc Flutter/React Native nếu cần lên App Store. Có thể đóng gói luôn JSON vào app để chạy offline.
4. **Lớp AI**: cho mô hình AI (ví dụ Claude API) gọi `assess()` như một tool và trả lời dựa trên văn bản luật đã lưu (RAG trên Migration Act/Regulations, Home Affairs). AI không được tự "chế" luật; mọi câu trả lời phải dẫn nguồn và có ngày cập nhật.

**Rủi ro pháp lý quan trọng nhất**: một app cho khách nhập thông tin cá nhân rồi nói "bạn đủ điều kiện visa X" có thể bị coi là *immigration assistance* (s 276). Khi chưa đăng ký, làm vậy có thể phạm tội (s 280). Cách an toàn:
- Trước khi đăng ký: chỉ phát hành dạng **thông tin chung** (giải thích visa, bảng điểm, checklist), không kết luận cho từng người; hoặc chỉ dùng nội bộ để học.
- Sau khi đăng ký với OMARA: app trở thành công cụ thu hút khách (lead) cho dịch vụ của bạn; kết quả vẫn ghi rõ là sơ bộ và dẫn tới buổi tư vấn chính thức.
- Thêm: chính sách quyền riêng tư (Privacy Act / APPs) vì thu thông tin nhân thân, và cơ chế cập nhật luật định kỳ (luật đổi vài lần mỗi năm, như tháng 7, 10, 11/2026).

## Nguồn chính

Xem mục `sources` trong `visa_data.json` hoặc cuối trang chart. Chart cũ: `visa-chart-final-all-schedule-1-and-2-requirement.pdf` (VU, khoảng 2019–2020).

## Update 3 (Dec 2026): data, stories, culture
- Wide desktop layout (no phone frame); original minimalist SVG icons in `icons.py`.
- Self-check uses sliders and a live points gauge.
- `insights.json`: Australia facts, federal/state migration data (ABS, RBA, Home Affairs) and trilingual articles.
- `jokes.json`: light-hearted Aussie culture-shock stories (vi/en/zh).
- Infographics: `python make_infographics.py` renders `assets/info/<card>-<lang>.png` (1080x1350) from `insights.json`.
  To refresh: update the numbers in `insights.json` from the official release, run the script, commit and push.

## Update 4 (Dec 2026)
- Visa chart: tappable visa tiles, detail view with Home Affairs-style tabs (`visa_extra.json`), animations.
- Articles feed: `content/articles.json` (categories, stats, flow). Every article renders an automatic infographic (SVG, download PNG/SVG).
- Lunar calendar, zodiac, compatibility and 100 Guan Yin fortune sticks (`lunar.py`, `zodiac.json`, `fortunes.json`) — entertainment only.
- Guide + anonymous-friendly feedback form and visit counter via Google Apps Script (`apps_script/gop-y-va-thong-ke.gs`).
  Set Streamlit secrets `FEEDBACK_URL` and `FEEDBACK_TOKEN`. Visits store no IP; feedback stores IP only with consent (APP 5 notice in app).

## Update 5 (2026-12-06)
- App name shown at the top: `APP_NAME` in app.py (now "Southern Compass").
- Driving mode (toggle "🚗"): browser speech recognition (free, no key) listens for section names; `assistant.local_command()` maps them to pages and builds a spoken answer from the app's own data; the reply is read aloud with gTTS. Commands: "visa 482", "đọc bài viết", "chuyện cười", "lịch hôm nay", "xin xăm", "tiếp theo", "đọc tiếp", "nhắc lại", "tắt nghe".
- "💬 Hỏi AI" floating chat + free-form voice questions use Google Gemini Flash-Lite (free tier), grounded only in app content. Needs Streamlit secret `GEMINI_API_KEY` (optional `GEMINI_MODEL`). Without a key, section commands still work.

## Update 6 (2026-12-06)
- Redesign "minimal + curious": paper/ink palette, accent #ff5a36, neutral icon tiles with peeking hint dots, compass hero with a daily "?" teaser, flags-only language switch.
- jokes.json: 30 longer original stories with scene/props; `joke_svg()` draws a line-art illustration. The daily task adds 30 per day until 1000.

## Update 7
- Xin xăm: 100 quẻ có phần dịch thơ thất ngôn tứ tuyệt và thầy giảng bằng lục bát (giữ nguyên câu trích Hán Việt). Giọng đọc nam trầm chung (edge-tts vi-VN-NamMinhNeural, chậm, thấp, ngắt nhịp theo vần), dự phòng gTTS.
- Trò chơi (games.html): rắn săn trái rừng, vẹt mào vỗ cánh, kangaroo vượt đồi. Tự làm, miễn phí, không quảng cáo, kỷ lục lưu trên máy.
