# えいごポータル — Trang cổng gộp Lesson + Exam (Phương án A)

Trang cổng duy nhất nối hai web học Eiken vào một gói:

```
eiken-portal/
├── index.html        ← PORTAL (trang này): chọn học Lesson hay làm Exam
├── README.md         ← file này
├── lessons/          ← Web lesson hằng ngày (bản sao của eiken-lessons-web,
│                        không gồm work/ và assets-src/)
│   ├── index.html        (đã thêm nút pill 「← ポータルへ」 về ../index.html)
│   └── parent.html       (trang tổng kết cho phụ huynh, tiếng Việt)
└── exam/             ← Web luyện đề thi thật (bản sao của eiken-text-web,
                        đã thêm nút pill 「← ポータルへ」 về ../index.html)
```

## Portal hoạt động thế nào

- Giao diện tiếng Nhật, thân thiện với trẻ, đúng mockup Phương án A đã duyệt:
  header 🌈 英語ポータル + nút sang trang phụ huynh, câu chào
  「今日は どっちに する？」, hàng chip tiến độ, **hai cánh cửa lớn**
  （毎日レッスン màu cam → `lessons/index.html` ・ 本番・過去問
  màu xanh → `exam/index.html`), và dải chọn cấp ở dưới.
- **Chữ Hán （漢字かな交じり）:** toàn bộ chữ giao diện (portal, web exam,
  web lesson) đã đổi từ hiragana sang dạng kanji chuẩn （今日・毎日・本番・
  過去問・試験・受験・星・始める・受ける・探す・単語・力・詳しい・解答・
  問題・採点…). Riêng trẻ nhỏ vẫn đọc được nhờ **furigana (ruby)**: portal
  gắn ruby ở tiêu đề/cửa chính, web exam tầng Kids và web lesson Stage 0–2
  gắn ruby ở các nhãn chính. Nội dung đề thi thật và từ vựng **không đổi**
  một ký tự.
- **Dải chọn cấp （級から探す）:** mỗi thẻ cấp là một liên kết tách đôi —
  phần chính (tên cấp + số lesson) mở web lesson, dòng 「試験N →」 mở web exam.
  Cả hai app đều mở ở trang chủ của chúng, người học tự chọn cấp bên trong
  (app không nhận tham số cấp từ URL). Riêng 準2級プラス： web exam **không có
  cấp này** (chỉ có đề mẫu Obunsha dạng PDF thô, chưa tích hợp), nên dòng thi
  của thẻ này ghi 「試験サンプルのみ」 và không có link.
- Số bộ đề trên portal đã đối chiếu với dữ liệu thật trong `eiken-text-web`:
  mỗi cấp 3 kỳ chính thức + 14 kỳ cloudsemi cho 5 cấp đạt cổng kiểm chứng
  （4級・3級・準2級・2級・準1級 = 17), riêng 5級 và 1級 chỉ có 3 kỳ chính thức
  (cloudsemi không đạt cổng) — tổng 91 kỳ toàn web exam.

## Chip tiến độ (số liệu thật, đọc từ localStorage khi mở trang)

Portal đọc trực tiếp dữ liệu hai app ghi trong **cùng trình duyệt** (cùng thư
mục gốc khi mở bằng file:// trong Chrome):

| Chip | Nguồn | Cách tính |
|---|---|---|
| レッスン **X / 1,044** クリア | key `eikenKidsProgress.v1` (app lesson ghi) | số lesson có `done = true` |
| ⭐ 星 **X** 個 | cùng key trên | tổng trường `stars` của mọi lesson |
| 試験 **X回** 受験 | key `eikenExamHistory.v1` (app exam ghi — xem dưới) | số phần tử trong mảng |

Chưa có dữ liệu (lần đầu mở) thì chip hiện 0. Đổi trình duyệt/máy thì số liệu
không đi theo — dữ liệu chỉ nằm trong localStorage của trình duyệt đó.

## Lưu lịch sử thi bền vững (mới thêm vào web exam)

Trước đây web exam chỉ giữ lịch sử trong phiên đang mở. Nay, mỗi lần bấm
「提出して採点する」, app exam **ghi thêm** một bản ghi vào localStorage key
`eikenExamHistory.v1`:

```json
{ "grade": "5級", "session": "2026年度 第2回", "score": 50, "total": 50,
  "date": "2026-12-03T04:20:00.000Z" }
```

- Giữ tối đa **200 bản ghi gần nhất** (cũ hơn tự rơi ra).
- Toàn bộ thao tác lưu nằm trong `try/catch`: nếu localStorage lỗi/không dùng
  được, việc chấm điểm vẫn diễn ra bình thường.
- Logic chấm điểm, câu hỏi và phần hiển thị lịch sử trong phiên **không thay
  đổi gì**.

## Web exam: theme 3 tầng theo cấp (chỉ lớp trình bày)

Web exam tự đổi giao diện theo cấp đang chọn — dữ liệu đề, đáp án, logic
chấm, đồng hồ và quy trình Writing tự kiểm tra **không thay đổi**:

- **Kids （5級・4級）:** nền kem ấm, font tròn, cú mèo SVG + bong bóng thoại
  theo từng phần thi, thanh tiến độ kèm lời động viên, lưới chấm số câu
  (bấm để nhảy tới câu), nút nghe tròn lớn có đếm số lần nghe, thẻ đáp án
  lớn, furigana trên chữ giao diện, màn hình kết quả ăn mừng (vòng điểm,
  sao, nhận xét từng phần + nút sang lesson của phần yếu nhất).
- **Junior （3級・準2級・準2級プラス）:** font tròn, màu nhẹ, mỗi phần thi
  một màu, thanh tiến độ + lưới chấm, nút nghe lớn, kết quả thân thiện có
  biểu đồ từng phần (cú mèo chỉ ở màn hình kết quả). Không furigana.
- **Standard （2級・準1級・1級）:** giữ vẻ sạch chuyên nghiệp, chỉ thêm các
  nâng cấp chức năng: thanh tiến độ, lưới chấm số câu, thẻ chọn kỳ thi,
  biểu đồ điểm từng phần.
- **Cả 3 tầng:** bộ chọn kỳ thi là **thẻ (card)** — hiện tên kỳ, huy hiệu
  nguồn （公式 eiken.or.jp / 出典：cloudsemi kèm ghi chú
  "Reading・Listeningのみ" khi đúng), số câu + thời gian, và dấu ✓ kèm
  điểm cao nhất nếu đã thi kỳ đó (đọc từ `eikenExamHistory.v1`).

## Responsive (điện thoại / máy tính bảng / PC)

Cả 4 trang (portal, exam, lesson, phụ huynh) đều có viewport meta và
media query cho ≤600px và 601–1024px: cửa portal xếp dọc trên điện thoại,
dải cấp thành lưới 2 cột, thẻ câu hỏi/đáp án về 1 cột, cú mèo thu nhỏ,
bảng trang phụ huynh cuộn ngang trong khung riêng — không tràn ngang,
không chồng lấp ở ~390px / ~834px / ~1280px.

## Cách đóng gói lại (assemble)

```bash
bash ~/workspace/portal-build/assemble.sh
```

Script idempotent: xoá `~/workspace/eiken-portal/` cũ, dựng lại từ
`portal-build/index.html` + bản sao mới nhất của hai app, rồi nén thành
`~/workspace/eiken-portal.zip` và in kích thước zip + số file.

**Lưu ý:** tại thời điểm dựng bản xem trước này, audio TTS của lesson
Stage 3–8 vẫn đang được sinh ở nền (thư mục `eiken-lessons-web/audio/` chưa
đủ file) nên zip hiện tại là **bản preview dùng được** (portal + exam đầy đủ,
lesson chạy nhưng một số clip Stage 3–8 chưa có tiếng). Khi audio sinh xong,
chỉ cần chạy lại `assemble.sh` một lần là có zip đầy đủ cuối cùng — không cần
sửa gì thêm.
