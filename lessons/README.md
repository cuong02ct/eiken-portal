# まいにち えいご レッスン — Eiken Lessons (BẢN HOÀN CHỈNH: 1.044 lesson, Stage 0–8 — đủ 8 cấp Eiken)

Web bài học tiếng Anh mỗi ngày ~25 phút, xây theo bản đồ curriculum
`~/workspace/eiken-lessons/CURRICULUM.md` (Phụ lục 2 + Phụ lục 3):

- Giao diện học: **tiếng Nhật**; trang phụ huynh: **tiếng Việt**.
- Lộ trình **đủ 8 cấp Eiken, không bỏ cấp nào**: **Stage 0 Foundation (70 lesson)
  → Stage 1 = 5級 (40) → Stage 2 = 4級 (100) → Stage 3 = 3級 (115)
  → Stage 4 = 準2級 (152) → Stage 5 = 準2級プラス (15) → Stage 6 = 2級 (267)
  → Stage 7 = 準1級 (62) → Stage 8 = 1級 (223) = 1.044 lesson,
  9.506 từ vựng duy nhất toàn web (0 trùng lặp)**.
- Audio viết mới: **Kokoro TTS ~150 wpm** theo pipeline `~/workspace/eiken-lessons/VOICE.md`
  (af_heart 0.68 / am_michael 0.78 / bf_lily 0.75, loudnorm −16 LUFS + EQ + limiter, MP3 96k mono).
- Mọi asset đều mang nhãn nguồn trong dữ liệu: `exam-real` (đề thật, ghi cấp/kỳ/Part/số câu)
  hoặc `lesson-material` (nội dung luyện tập của lesson) — không bao giờ trình bày
  tài liệu lesson như đề Eiken.

> ⚠️ **TRẠNG THÁI AUDIO (đọc kỹ):** tại thời điểm bản này được đóng gói kiểm thử,
> phần audio TTS của các stage mới (3–8) **vẫn đang được tạo ở chế độ nền**
> (9.351 / 11.816 clip toàn web chưa xong; các stage 0–2 đã đủ 2.272 clip).
> Script tạo audio là resumable (`production2/gen_audio_full.py`, 3 shard) — chạy tiếp
> sẽ tự bỏ qua file đã có. File zip `eiken-lessons-web.zip` sẽ chỉ được cập nhật khi
> audit tham chiếu file đạt **0 thiếu**; cho tới lúc đó zip hiện tại vẫn là bản
> 210 lesson (Stage 0–2) hoàn chỉnh. Nội dung/cấu trúc của cả 1.044 lesson đã qua
> kiểm thử đầy đủ (10.058 lượt kiểm tra jsdom, 0 lỗi) — chỉ còn thiếu file âm thanh.

## Cách mở
- **Trang học:** mở `index.html` (Chrome, dùng offline được). Chọn stage bằng 9 tab
  trên cùng → chọn lesson trong danh sách theo tuần.
- **Trang phụ huynh:** mở `parent.html` — tổng kết theo từng stage (đủ 9 stage),
  lọc theo stage, chi tiết từng lesson.
- Tiến độ lưu trong **localStorage của chính trình duyệt đang dùng** (khoá
  `eikenKidsProgress.v1`, khoá theo lesson dạng `s<stage>-<num>`) — không gửi lên
  máy chủ. Dữ liệu từ các bản trước được giữ nguyên và đọc tiếp được.
- Lưu ý: một số trình duyệt chặn localStorage khi mở bằng `file://` — nếu tiến độ
  không lưu, hãy mở qua một static server đơn giản (ví dụ `python3 -m http.server`
  trong thư mục này rồi vào `http://localhost:8000`).

## Cách mở khoá hoạt động
- Trong một stage: lesson sau mở khi lesson trước hoàn thành; stage sau mở khi xong
  toàn bộ stage trước (thứ tự tuyến tính toàn cục Stage 0 → 8).
- Cổng stage chính thức (stage gate) vẫn là làm nguyên 1 kỳ thi thật của cấp tương ứng
  trên web luyện đề Eiken riêng, đạt benchmark nội bộ ghi trong `parent.html`
  (Stage 1 ≥ 80%/50 câu; Stage 2 ≥ 75%/65; Stage 3 ≥ 70%/60; Stage 4 ≥ 70%/59;
  Stage 5 ≥ 70%/61; Stage 6 ≥ 70%/61; Stage 7 ≥ 70%/60; Stage 8 ≥ 65%/62 —
  từ Stage 3 trở đi cộng Writing tự đối chiếu theo bài mẫu chính thức).

## Cấu trúc 1 lesson (5 phần, ~25 phút)
1. Warm-up & ôn tập giãn cách (+1/+3/+7/+14, chạy xuyên qua ranh giới stage).
2. Từ vựng mới + câu mẫu (có audio TTS; hình sticker ở Stage 0–5, thẻ typographic ở Stage 6–8).
3. Listening: **2 câu đề thật** của cấp (Stage 3–8), ghi rõ nguồn; riêng Stage 5 xem lưu ý bên dưới.
4. Reading & mẫu câu: Stage 3 dùng bài đọc viết cho lesson theo format thật của 大問3;
   Stage 4–8 dùng **câu Reading thật** (điền từ / bài đọc), ghi nhãn nguồn.
5. Luân phiên: lesson lẻ = luyện nói/hội thoại (tài liệu lesson);
   lesson chẵn = **Writing với đề thật + bài mẫu chính thức** để tự đối chiếu sau khi viết
   (không chấm tự động) + fun check 3 câu và sao tiến độ.

## Phạm vi từ vựng từng stage (toàn bộ có nguồn, số học rõ ràng)
| Stage | Cấp | Lesson | Từ mới | Lũy kế | Nguồn phạm vi |
|---|---|---|---|---|---|
| 0 | Foundation | 70 | 420 | 420 | Cambridge Starters |
| 1 | 5級 | 40 | 240 | 660 | CEFR-J A1 / đề 5級 |
| 2 | 4級 | 100 | 700 | 1.360 | CEFR-J A1–A2 / đề 4級 |
| 3 | 3級 | 115 ×7 | 805 | 2.165 | 383 từ đã ra đề 3級 chưa dạy + 422 CEFR-J A2 |
| 4 | 準2級 | 152 ×7 | 1.065 | 3.230 | CEFR-J A1 sót 253 + A2 sót 259 + 612 từ đã ra đề 準2級 (trừ trùng) |
| 5 | 準2級プラス | 15 ×9 | 135 | 3.365 | 131 headword đã ra trong 3 kỳ chính thức + bộ mẫu + 4 từ CEFR-J sót |
| 6 | 2級 | 267 ×10 | 2.670 | 6.035 | 256 từ ra đề 2級 ∩ B1 + 592 từ ra đề ngoài list + 1.822 B1 còn lại |
| 7 | 準1級 | 62 ×13 | 806 | 6.841 | 815 từ đã ra đề 準1級 chưa dạy − 9 từ đã lấy sang Stage 4 |
| 8 | 1級 | 223 ×12 | 2.665 | 9.506 | 260 từ đã ra đề 1級 + 2.405 CEFR-J B2 còn lại |

- Mốc tham khảo đã xuất bản (Obunsha/Alc, chỉ để đối chiếu, không phải list chính thức):
  準2級 ~3.600, 2級 ~5.100, 準1級 ~7.500–9.000, 1級 ~10.000–15.000 từ lũy kế.
  Lũy kế của web thấp hơn ở hai đầu thang: cuối Stage 4 là 3.230 (phần B1 được dạy ở
  Stage 6 trong thứ tự xây dựng này) và cuối Stage 8 là 9.506 — vì **CEFR-J chỉ có tới
  B2 (không tồn tại list C1)** và nguồn hợp pháp miễn phí chỉ có 3 kỳ chính thức mỗi cấp.
  Mỗi stage phủ 100% kho nguồn đã kiểm chứng được; không bịa từ ngoài nguồn.
- 6 cặp từ khác nhau trùng slug file ("out of date"/"out-of-date", "up to date"/"up-to-date",
  "first floor"/"first-floor", "face to face"/"face-to-face", "next door"/"next-door",
  "last minute"/"last-minute") được tách bằng `SLUG_OVERRIDES` (hậu tố `-b`) — slug hiệu dụng
  duy nhất toàn web.

## Template theo nhóm tuổi
- **Stage 0–2 (tiểu học):** template gốc — phonics, hình sticker, sao kẹo.
- **Stage 3–5 (cấp 2):** bỏ phonics; giữ hình sticker; thêm Writing đề thật luân phiên với
  luyện nói kiểu phỏng vấn; Stage 3 giữ bài đọc viết cho lesson theo format 大問3 thật.
- **Stage 6–8 (cấp 3 / người lớn):** bỏ phonics và sticker — từ vựng dùng **thẻ typographic**
  sạch (Stage 6: sans teal "EIKEN GRADE 2 · B1"; Stage 7: sans slate "EIKEN GRADE PRE-1 · B2";
  Stage 8: serif navy "EIKEN GRADE 1 · C1"); nạp từ cao hơn (10/13/12 từ mỗi lesson);
  Reading là câu đề thật, **không gắn audio TTS vào văn bản đề thi**.
  Cơ chế sao/tiến độ giữ nguyên trong dữ liệu để trang phụ huynh đọc được như cũ.

## Stage 5 （準2級プラス） — nguồn đề thật, nói thẳng
- Eiken Foundation **có đăng chính thức** 3 kỳ gần nhất (2026年度第2回・第1回, 2025年度第3回)
  + bộ mẫu chính thức （旺文社）: đã tải đủ mondai/script/kaito/MP3 theo Phần, kiểm chứng đáp án
  hai chiều (mỗi bộ đúng Reading 31 + Listening 30). Cloudsemi không có cấp này trong kho
  kiểm chứng được nên không dùng.
- **Listening:** Eiken chỉ phát hành MP3 theo Phần; cắt tự động theo khoảng lặng không sạch
  (hướng dẫn dính liền câu 1, Phần 2 thừa đoạn kết) nên không có audio đề thật theo câu.
  Lesson dùng **đúng câu hỏi + script thật**, đọc bằng TTS Kokoro để luyện tập, ghi nhãn rõ
  trong bài "※ 音声は練習用TTS" và cờ `audioTts` trong dữ liệu — không trình bày như audio đề thi.
- Writing: 8 đề thật (4 tóm tắt 25–35 từ + 4 ý kiến 50–60 từ) kèm bài mẫu chính thức.

## Câu đề thật được tái sử dụng (Stage 3–8)
- Listening: 2 câu/lesson từ kho đã kiểm chứng đáp án 100% (3 kỳ chính thức + 14 kỳ cloudsemi
  cho 3級・準2級・2級・準1級; riêng 1級 và 準2級プラス chỉ dùng kỳ chính thức/bộ mẫu).
  Mức tái sử dụng tối đa: Listening 1–6 lần/câu, Reading 2–7 lần/câu (chi tiết ở
  `production2/ASSETS-ADDENDUM.md`).
- Writing: 6 đề thật/cấp (3 kỳ × 2 bài) xoay vòng ở các lesson chẵn; 準2級プラス 8 đề.
  Bài mẫu là đáp án mẫu chính thức, hiện sau khi học sinh viết để tự đối chiếu.

## Những điểm còn yếu (ghi rõ)
1. **Audio TTS của Stage 3–8 chưa tạo xong** (xem cảnh báo ở đầu file) — đang chạy nền,
   resumable; zip chưa cập nhật cho tới khi audit đạt 0 file thiếu.
2. **Độ phủ 1級** thấp hơn mốc tham khảo đã xuất bản (lý do ở trên — giới hạn nguồn hợp pháp).
3. Pool từ của 準2級/準1級 chứa một số **cụm từ là đáp án trắc nghiệm** (ví dụ "get off my back")
   vì phạm vi được trích từ chính các phương án đã ra trong đề — đã nhóm theo ngữ pháp/chủ đề
   khi không nhóm được theo chủ đề; một số câu mẫu ở Stage 7 dùng mẫu câu chung.
4. Khoảng **14/1.330 hình minh hoạ** của đợt Stage 0–2 và một số ô hình Stage 4 (đặc biệt các từ
   chỉ số lượng — quy tắc "không chữ số" khiến số vật thể trong hình không khớp chính xác con số)
   có lệch nghĩa nhẹ; danh sách ở `production2/ASSETS.md` / `ASSETS-ADDENDUM.md`.
5. Giọng Kokoro vẫn nhận ra là giọng tổng hợp; không tồn tại giọng trẻ em thật trong pipeline.
6. Mini-test thứ Bảy / thử thách tháng và cổng stage tự động trong web lesson **chưa tích hợp** —
   cổng stage chính thức vẫn là đề thi thật trên web luyện đề riêng.
