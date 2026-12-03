# 英検 過去問トレーニング（テキスト版）— Web luyện đề Eiken GỘP 7 cấp (5級・4級・3級・準2級・2級・準1級・1級)

Một trang web duy nhất cho cả 7 cấp Eiken: **chọn cấp （級） trước → chọn kỳ thi （回） → làm bài**. Các web text riêng từng cấp (thư mục `eiken-<cấp>-text-web/`) vẫn được giữ nguyên làm bản sao lưu, không bị thay đổi.

Toàn bộ câu hỏi hiển thị dạng text ngay trên trang, phần trả lời nằm ngay dưới từng câu hỏi, Listening có audio riêng trong thẻ của từng câu. Giao diện tiếng Nhật, 1 cột (~900px).

## ⚠️ QUY TẮC NGUỒN GỐC DỮ LIỆU (áp dụng từ 2026-12-02, theo yêu cầu của người dùng)

**Toàn bộ dữ liệu trong web này là đề thi THẬT, có nguồn rõ ràng. Không có bất kỳ câu hỏi, script, audio hay hình nào do AI/người tự bịa ra. Không dùng giọng tổng hợp (TTS) ở bất kỳ đâu.**

Web có **2 nguồn**, luôn ghi nhãn rõ cho từng kỳ:

1. **公式・eiken.or.jp** — 公益財団法人 日本英語検定協会 (Eiken Foundation of Japan), mục 過去問・試験内容 của từng cấp, tải miễn phí công khai. Mỗi cấp có **3 kỳ mới nhất**, đầy đủ Reading + Listening + Writing (bài mẫu chính thức). URL nguồn từng file ghi trong `~/workspace/eiken-official-data/grade-<cấp>/INVENTORY.md` + `manifest.json`.
2. **cloudsemi** (`mb.cloudsemi.com`) — trang đăng lại đề Eiken thật, được người dùng duyệt dùng ngày 2026-12-02. Chỉ gồm **Reading + Listening (không có Writing)**. Trước khi tích hợp, đáp án của cloudsemi đã qua **cổng kiểm chứng**: đối chiếu với PDF đáp án chính thức ở 3 kỳ trùng nhau — chỉ cấp nào đạt **100%** mới được đưa vào (chi tiết: `~/workspace/eiken-mapped-data/cloudsemi/MATRIX.md`).

- Đề mô phỏng tự chế `eiken3_practice1` (do AI tự viết trước đây) đã bị loại bỏ hoàn toàn khỏi mọi web và file zip ngày 2026-12-02; file của nó được lưu cách ly ngoài web tại `~/workspace/eiken-3-practice1-quarantine/` — **không sử dụng**.
- Từ nay: chỉ tích hợp thêm kỳ thi khi có đủ bộ data thật, kiểm chứng được đáp án; thiếu phần nào thì ghi rõ là thiếu chứ **tuyệt đối không tự sinh nội dung để lấp chỗ trống**.

## Các kỳ thi trong web

**Kỳ chính thức (cả 7 cấp đều có 3 kỳ này):**

| Kỳ | Ngày thi |
|---|---|
| 2026年度 第2回 | 2026年10月4日（日） |
| 2026年度 第1回 | 2026年5月31日（日） |
| 2025年度 第3回 | 2026年1月25日（日） |

**Kỳ cloudsemi (chỉ 4級・3級・準2級・2級・準1級）:** thêm **14 kỳ** mỗi cấp, từ 2025年度第2回 lùi về 2021年度第1回， hiển thị sau các kỳ chính thức trong danh sách chọn kỳ, có nhãn 「出典：cloudsemi（Reading・Listeningのみ）」và banner nguồn ở đầu bài thi. Các kỳ trước 2024 theo **format cũ** (số câu Reading khác — xem bảng dưới; web dùng đúng số câu thật của từng kỳ).

**Không tích hợp:** cloudsemi của **1級** (trang đáp án kỳ 2025-3 in sai 6 câu → không đạt cổng 100%; Reading lại thiếu khối từ vựng) và của **5級** (chỉ có 8 kỳ rất cũ 2013–2015, không kỳ nào trùng kỳ chính thức nên **không kiểm chứng được đáp án**, lại thiếu nhiều phần). Hai cấp này trong web chỉ có 3 kỳ chính thức. Chi tiết: MATRIX.md ở trên.

## Số câu và thời gian theo từng cấp

| Cấp | Timer 筆記 | Kỳ chính thức (3 kỳ) | Kỳ cloudsemi (14 kỳ, chỉ 5 cấp giữa) |
|---|---|---|---|
| 5級 | 25 phút | **50** câu (R25 + L25), không Writing | — (không tích hợp) |
| 4級 | 35 phút | **65** câu (R35 + L30), không Writing | **60** câu (R30 + L30) — cloudsemi thiếu câu 11–15 chính thức ở mọi kỳ, web đánh số lại 1–30 và ghi rõ trong banner |
| 3級 | 65 phút | **60** câu (R30 + L30) + Writing 2 bài (Eメール 15–25 từ, 英作文 25–35 từ) | **60** câu (R30 + L30), không Writing |
| 準2級 | 80 phút | **59** câu (R29 + L30) + Writing 2 bài (Eメール返信 40–50 từ, 意見論述 50–60 từ) | Format mới: **59** (R29 + L30); format cũ: **67** (R37 + L30); không Writing |
| 2級 | 85 phút | **61** câu (R31 + L30) + Writing 2 bài （要約 45–55 từ, 意見論述 80–100 từ) | Format mới: **61** (R31 + L30); format cũ: **68** (R38 + L30); không Writing |
| 準1級 | 90 phút | **60** câu (R31 + L29) + Writing 2 bài （要約 60–70 từ, 意見論述 120–150 từ) | Format mới: **56** (R31 + L25); format cũ: **61** (R36 + L25); **Listening chỉ 25/29 câu** (cloudsemi thiếu No.11・12・23・24 ở mọi kỳ), web đánh số lại 1–25 và ghi rõ trong banner |
| 1級 | 100 phút | **62** câu (R35 + L27) + Writing 2 bài （要約 90–110 từ, 課題英作文 200–240 từ) | — (không tích hợp) |

**Tổng toàn web: 7 cấp, 91 kỳ, 5.575 câu trắc nghiệm** (1.251 câu chính thức + 4.324 câu cloudsemi).

- Writing (chỉ ở kỳ chính thức của 3級・準2級・2級・準1級・1級): bài mẫu chính thức trích từ PDF đáp án, **chỉ hiện sau khi nộp bài**; người học tự đối chiếu và đánh ○/×, tính tách riêng khỏi điểm trắc nghiệm. Kỳ cloudsemi **không có Writing** — trang ghi rõ điều này trong banner, không tự chế phần Writing.
- Script Listening và link PDF đáp án/script chỉ hiện **sau khi nộp** (chỉ kỳ chính thức mới có PDF; kỳ cloudsemi ẩn hàng link PDF).
- Lịch sử làm bài chỉ lưu trong phiên đang mở (đóng trang là mất); mỗi dòng ghi rõ **cấp + kỳ + nguồn ［公式］/［cloudsemi］ + điểm**.
- Điểm đỗ Eiken thật tính bằng CSE score, không suy trực tiếp từ số câu đúng.
- Audio kỳ chính thức: MP3 chính thức cắt theo câu (64 kbps mono). Audio kỳ cloudsemi: MP3 theo câu của chính cloudsemi, nén lại 48 kbps mono (nội dung không đổi).
- Đoạn văn Reading của cloudsemi: phần lớn dạng text; riêng 2級 (từ 2022-3) và 準1級 đoạn văn là **ảnh chụp trang đề của cloudsemi**, hiển thị nguyên ảnh trong thẻ đoạn văn.

## Kết quả cổng kiểm chứng đáp án cloudsemi (đối chiếu PDF đáp án chính thức)

| Cấp | Tỉ lệ khớp | Kết luận |
|---|---|---|
| 3級 | 180/180 = **100%** | Tích hợp |
| 2級 | 183/183 = **100%** | Tích hợp |
| 準2級 | 177/177 = **100%** | Tích hợp |
| 4級 | **100%** (theo các câu có mặt, sau khi căn khoảng trống Q11–15) | Tích hợp + ghi chú thiếu câu |
| 準1級 | Reading 93/93, Listening 75/75 câu có mặt = **100%** | Tích hợp + ghi chú Listening thiếu 4 câu |
| 1級 | 2025-3 chỉ 54/60 (trang đáp án của cloudsemi sai 6 câu) | **Không tích hợp** |
| 5級 | Không có kỳ trùng → không kiểm chứng được | **Không tích hợp** |

## Cách xử lý các dạng câu đặc biệt

- **Câu có hình (5級 Listening 第1・第3部, 4級・3級 Listening 第1部, kỳ chính thức):** mỗi câu chỉ có 1 hình, hội thoại + lựa chọn được đọc trong audio. Web crop hình trực tiếp từ PDF đề (200 dpi); lựa chọn dạng text lấy từ script chính thức. Kỳ cloudsemi dùng **hình của chính cloudsemi** cho các câu hình.
- **Câu 整序・並べ替え (5級・4級):** 5級 — đáp án là tổ hợp "từ thứ 1 ─ từ thứ 3", thẻ hiện ảnh crop nguyên câu gốc + text trích xuất + radio đúng tổ hợp in trong đề. 4級 — 語句整序： câu tiếng Nhật + 5 cụm ①–⑤, lựa chọn là tổ hợp "cụm ở vị trí 2 ─ vị trí 4".
- **Audio dùng chung (1級 chính thức, 準1級 chính thức):** Part 2 mỗi đoạn + 2 câu hỏi là 1 clip dùng chung; 1級 Part 4 cả bài phỏng vấn là 1 clip cho No. 26–27. Mỗi thẻ vẫn có player riêng.
- **準2級 Listening Part 1:** đề in không có hình và không in lựa chọn (lựa chọn được đọc trong audio, 3 lựa chọn/câu lấy từ script chính thức).
- **Câu hoàn thành câu (3級 大問3など):** một vài stem trông như cụt (ví dụ "Mr. Chen is a chef who" + 4 lựa chọn nối tiếp) — đúng nguyên bản đề in, không phải lỗi trích xuất.

## Lưu ý trình bày khi trích xuất text

- **1級:** text layer của PDF dùng ký tự gạch nối mềm (soft hyphen); khi trích text, gạch nối mềm bị bỏ nên vài từ ghép hiện liền nhau (ví dụ "citystate" thay vì "city-state"). Nội dung không đổi; đối chiếu PDF gốc trong `pdf/grade-1/` khi cần.
- **2級:** có chuẩn hoá ký tự khi trích xuất (gạch nối mềm → "-", ngoặc cong → ngoặc thẳng) và các đoạn văn được gộp thành 1 khối liền. PDF gốc trong `pdf/grade-2/`.
- **Cloudsemi:** giữ nguyên văn bản như trang đăng (gồm cả 1 lỗi chính tả nhỏ đã biết ở 4級 2022-3: "I think so" thiếu dấu chấm so với bản chính thức).

## Cách mở

Mở file `index.html` bằng Chrome (double-click hoặc kéo thả vào trình duyệt). Dữ liệu nạp qua các file `data-*.js` / `csdata-*.js` (không dùng fetch nên chạy tốt với file://, dùng offline được). Cấu trúc thư mục:

- `index.html` — trang web chung cho cả 7 cấp
- `data-5.js` … `data-1.js`, `data-pre2.js`, `data-pre1.js` — dữ liệu kỳ chính thức từng cấp
- `csdata-4.js`, `csdata-3.js`, `csdata-pre2.js`, `csdata-2.js`, `csdata-pre1.js` — dữ liệu kỳ cloudsemi (gộp vào cùng danh sách kỳ của cấp)
- `audio/grade-<cấp>/<kỳ>/...` — clip nghe theo câu (kỳ cloudsemi nằm trong thư mục con `cs-<kỳ>/`)
- `images/grade-<cấp>/<kỳ>/...` — hình minh họa / ảnh đoạn văn
- `pdf/grade-<cấp>/<kỳ>_mondai.pdf` / `_listening-script.pdf` / `_kaito.pdf` — PDF gốc chính thức để đối chiếu (chỉ kỳ chính thức)

## Kiểm thử bản gộp (sau tích hợp cloudsemi + 準2級・準1級）

- jsdom: đủ **91 tổ hợp cấp × kỳ** — mỗi tổ hợp render đúng số thẻ trắc nghiệm theo data thật của kỳ đó, đúng số audio player (= số câu Listening), đúng số hình, Writing chỉ có ở kỳ chính thức của 3級・準2級・2級・準1級・1級 (2 ô/kỳ), kỳ cloudsemi 0 ô Writing; nộp toàn đúng = điểm tối đa của kỳ, nộp toàn sai = 0. **656/656 kiểm tra đạt.**
- Test chuyển cấp qua lại (準1級 cloudsemi → 5級 → 準2級 chính thức): không sót đáp án đã chọn, tiến độ reset đúng, lịch sử ghi đủ nguồn.
- Quét toàn bộ tham chiếu file (audio/hình/PDF): **0 file thiếu**. `node --check` đạt cho mọi file JS.
- **Kiểm chứng lại độc lập ngày 2026-12-03** (sau khi đợt tích hợp bị ngắt giữa chừng): cổng đáp án cloudsemi được chạy lại từ đầu đối chiếu keys chính thức — 3級 180/180, 2級 183/183, 準2級 177/177, 4級 180/180 (câu có mặt), 準1級 168/168 (câu có mặt), 1級 174/180 (kỳ 2025-3 sai thật 6 câu → giữ quyết định không tích hợp), 5級 không có kỳ trùng → không kiểm chứng được → không tích hợp (chi tiết: `~/workspace/eiken-mapped-data/cloudsemi/VERIFICATION.md`). Đối chiếu trung thực bản tích hợp: đáp án của 4.324/4.324 câu csdata khớp file gốc cloudsemi. Test jsdom độc lập: **91/91 kỳ, 600/600 kiểm tra đạt** (toàn đúng = điểm tối đa, toàn sai = 0; audit 2.686 tham chiếu file, 0 thiếu). File zip được đóng lại từ đúng thư mục đã test và đối chiếu danh sách file khớp 100%.

## Bản quyền

Tài liệu thuộc 日本英語検定協会 (bản đăng lại trên cloudsemi cũng vậy), chỉ dùng cho học tập cá nhân; không đăng tải lại công khai bản có chứa đề/audio gốc.
