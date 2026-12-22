# Kịch bản demo hệ thống HeartGuard AI, Nhóm 11

**Thời lượng:** bản đầy đủ khoảng 13 phút, bản rút gọn 5 phút.

**Người demo:** Chưởng một mình vừa thao tác vừa nói toàn bộ.
- Các bạn khác ngồi dưới, sẵn sàng trả lời khi thầy hỏi sâu vào phần mình phụ trách: Hùng về Spark, Khoẻ về mô hình và SHAP, Hà về hiệu chuẩn, cờ và hàng đợi, Chiến về drift, API và nhật ký.
- Khi thầy hỏi sâu, Chưởng trả lời ngắn rồi mời: "Dạ, phần này bạn … phụ trách, em xin mời bạn bổ sung."

**Cách đọc kịch bản:**
- Mỗi bước có ba phần:
  - **Thao tác:** bấm gì.
  - **Lời nói:** nói gì.
  - **Chỉ vào:** chỉ cho thầy nhìn vào đâu.
- Chữ **in đậm** là chỗ nhấn giọng.

## Ý tưởng chính của buổi demo

**Kể theo hành trình của một bệnh nhân, không đi lần lượt từng trang.** Một ca nhập viện được dự đoán, giải thích, rồi được đưa vào danh sách ưu tiên. Sau đó bác sĩ duyệt và ghi nhật ký, cuối cùng ca đó được giám sát theo thời gian. Đi như vậy thầy thấy các phần nối với nhau thành một hệ thống, không phải mười trang rời rạc.

**Mở đầu bằng thứ chạy lâu nhất.** Job Spark mất 3–4 phút nên khởi động nó ngay phút đầu, demo web trong lúc chờ, rồi quay lại xem kết quả. Vừa đỡ mất thời gian chờ, vừa cho thầy thấy pipeline chạy thật chứ không phải ảnh chụp.

---

## Chuẩn bị

### Hôm trước

- [ ] Bật EC2. Kiểm tra web mở được ở `http://<ip-ec2>:8080`.
- [ ] Chạy thử toàn bộ kịch bản một lượt, có bấm giờ.
- [ ] Chạy lệnh kiểm tra trên EC2 và xác nhận **17/17 đạt**:
  `set -a && . ./.env && set +a && python3 tools/verify_deploy.py --url http://localhost:8080`
- [ ] Tải sẵn file `sample_data/phieu_xet_nghiem_demo.pdf` và CSV mẫu của trang Danh sách ưu tiên về máy trình chiếu.
- [ ] Chụp màn hình từng bước làm **phương án dự phòng** nếu mất mạng (xem phần cuối).
- [ ] Tắt EC2 nếu không dùng tiếp, để không tốn tiền.

### 30 phút trước khi demo

- [ ] Bật EC2. Chờ web lên, mở thử trang chủ.
- [ ] Mở sẵn hai cửa sổ terminal SSH vào EC2:
  - **Cửa sổ 1:** đứng ở thư mục `~/HeartGuard-AI`, gõ sẵn lệnh, **chưa bấm Enter**:
    `HG_BUCKET=<bucket> bash tools/demo_bigdata.sh 8`
  - **Cửa sổ 2:** đường hầm tới Spark UI:
    `ssh -L 4040:localhost:4040 ubuntu@<ip-ec2>`
- [ ] Mở trình duyệt với các tab theo thứ tự:
  1. Trang chủ
  2. `/app/predict`
  3. `/app/explain`
  4. `/app/worklist`
  5. `/admin/reviews`
  6. `/admin/audit`
  7. `/admin/drift`
  8. `/admin/data`
  9. `http://localhost:4040`
- [ ] Đăng nhập cổng quản trị trước. Lấy khoá trên EC2 bằng `grep ADMIN_TOKEN ~/hgweb/.env`.
  **Không chiếu khoá này lên màn hình**: đăng nhập khi chưa bật máy chiếu.
- [ ] Phóng to trình duyệt lên 125% để cuối phòng đọc được chữ.
- [ ] Tắt thông báo Zalo, Messenger, email trên máy trình chiếu.

**Lưu ý dữ liệu:** web chỉ hiển thị **ca demo dựng tay và số liệu tổng hợp**, không hiện dòng dữ liệu bệnh nhân MIMIC-IV thật. Thoả thuận sử dụng dữ liệu của PhysioNet cấm chiếu dữ liệu thật.

---

## Bản đầy đủ (khoảng 13 phút)

### Bước 0. Khởi động job Spark (30 giây)

**Thao tác:** chuyển sang terminal cửa sổ 1, bấm Enter.

**Mẹo khi demo một mình:** nói trong lúc chờ trang tải, không đứng im chờ. Thao tác chậm, mỗi lần bấm nói trước "bây giờ em bấm…" để thầy nhìn theo kịp.

**Lời nói:**
> Dạ, em xin bắt đầu demo. Trước tiên em chạy thật pipeline Spark trên toàn bộ dữ liệu MIMIC-IV, **hơn 600 triệu dòng**, trên máy EC2 với 8 lõi. Job này mất khoảng 3 đến 4 phút, nên trong lúc chờ em xin demo trang web, rồi quay lại xem kết quả.

**Chỉ vào:** dòng đầu tiên script in ra: 10 bảng, 606.612.735 dòng.

### Bước 1. Tổng quan hai cổng (30 giây)

**Thao tác:** chuyển sang tab trang chủ.

**Lời nói:**
> Hệ thống có hai cổng.
> - **Cổng người dùng** cho nhân viên y tế: nhập ca, xem nguy cơ, xem giải thích.
> - **Cổng quản trị** cho nhóm vận hành và người duyệt: dữ liệu, mô hình, đánh giá, giám sát và nhật ký.
>
> Web chạy trên EC2 và dùng **ba gói mô hình thật** huấn luyện từ MIMIC-IV, nạp từ S3 sau khi kiểm mã băm.

### Bước 2. Dự đoán một ca nguy cơ cao (2 phút)

**Thao tác:**
1. Chuyển sang tab `/app/predict`.
2. Chọn bài **P1, tử vong trong viện**.
3. Ở ô "Ca demo" chọn **"Nguy cơ cao"**: bệnh nhân 86 tuổi, sốc tim, toan lactic, nằm ICU.
4. Bấm Dự đoán.

**Lời nói:**
> Đây là một ca dựng tay để demo, không phải bệnh nhân thật. Khi bấm dự đoán, API chạy sáu bước:
> 1. chuẩn hoá đầu vào;
> 2. kiểm chất lượng;
> 3. tính xác suất;
> 4. gắn cờ;
> 5. tính tập conformal;
> 6. giải thích.
>
> Kết quả không phải một con số, mà là **thẻ tin cậy**.

**Chỉ vào từng phần của thẻ, mỗi phần nói một câu:**
- **Xác suất và vạch ngưỡng:** "Đây là xác suất đã hiệu chuẩn, nên nói bao nhiêu phần trăm thì thực tế xấp xỉ bấy nhiêu. Hai vạch là ngưỡng trung bình và cao, học từ tập phát triển."
- **Độ lệch giữa 5 mô hình:** "Năm mô hình huấn luyện trên năm phần dữ liệu khác nhau. Nếu chúng bất đồng nhiều thì đây là ca khó."
- **Mức tin cậy và lý do:** "Hệ thống nói rõ vì sao nó tin hoặc không tin dự đoán này."
- **5 yếu tố SHAP:** "Năm yếu tố đẩy nguy cơ lên hoặc xuống, viết bằng tiếng Việt."
- **Cờ chuyển duyệt:** "Ca này bị gắn cờ, nên **tự động vào hàng đợi cho người duyệt**. Mô hình không tự kết luận."

### Bước 3. Ca thiếu dữ liệu (1 phút)

**Thao tác:** ở ô "Ca demo" chọn **"Thiếu dữ liệu"**: bệnh nhân chỉ có 2 xét nghiệm. Bấm Dự đoán.

**Lời nói:**
> Ca này chỉ có creatinine và natri. Một mô hình thông thường vẫn trả về một con số như không có chuyện gì. Còn hệ thống của nhóm em thì **tự nói ra là nó không chắc**.
>
> Lý do là thí nghiệm của nhóm em cho thấy ca thiếu xét nghiệm thường là ca nhẹ. Nên khi một ca nặng lại bị thiếu xét nghiệm, mô hình dễ đánh giá thấp nguy cơ. Vì vậy những ca này luôn bị gắn cờ để người duyệt xem.

**Chỉ vào:** mức tin cậy thấp, cờ thiếu xét nghiệm then chốt, cảnh báo dữ liệu đầu vào.

### Bước 4. Đọc phiếu xét nghiệm PDF (1 phút)

**Thao tác:** trong trang Dự đoán, tải file `phieu_xet_nghiem_demo.pdf` lên.

**Lời nói:**
> Trong thực tế, bác sĩ không gõ tay từng chỉ số. Hệ thống đọc phiếu xét nghiệm PDF và tự điền form. **Mỗi giá trị đều kèm dòng gốc trong PDF**, để bác sĩ đối chiếu.
>
> Hệ thống còn tự quy đổi đơn vị: phiếu ở Việt Nam ghi creatinine theo micromol trên lít, còn mô hình học theo miligam trên decilit.

**Chỉ vào:** cột "Dòng gốc trong PDF", và dòng creatinine đã quy đổi đơn vị.

### Bước 5. Giải thích có kiểm chứng (1 phút)

**Thao tác:** chuyển sang tab `/app/explain`.

**Lời nói:**
> Trang này cho biết mô hình dựa vào đâu, cho ca hiện tại và cho toàn bộ mô hình. Điểm khác của nhóm em là lời giải thích **được kiểm chứng bằng bốn phép thử, hiển thị ngay trên trang**:
> - đúng về toán;
> - ổn định giữa 5 fold;
> - trung thực;
> - hợp lý lâm sàng.

**Chỉ vào:** các ô kiểm chứng "Đúng về toán", "Ổn định giữa 5 fold", "Trung thực".

### Bước 6. Danh sách ưu tiên hằng ngày (1 phút 30)

**Thao tác:**
1. Chuyển sang tab `/app/worklist`.
2. Bấm "Tải CSV mẫu", rồi tải file đó lên lại.
3. Chọn năng lực duyệt **20%**.

**Lời nói:**
> Đây là cách hệ thống được dùng hằng ngày. Đầu ca trực, khoa tải lên danh sách bệnh nhân. Hệ thống xếp hạng theo mức ưu tiên và kèm lý do.
>
> Bệnh viện không xem hết được mọi ca, nên **bệnh viện chọn năng lực**, ví dụ mỗi ngày xem được 20% số ca. Trang hiện luôn bằng chứng đo trên tập test: với P1, xem 20% số ca thì bắt được **69,6% số ca tử vong**. Nếu chọn ngẫu nhiên thì chỉ được 20%.

**Chỉ vào:** cột Hạng và cột Lý do, ô bằng chứng 69,6%, nút "Xuất danh sách (CSV)".

### Bước 7. Người duyệt ra quyết định (2 phút)

**Thao tác:**
1. Chuyển sang tab `/admin/reviews`.
2. Mở ca nguy cơ cao vừa tạo ở bước 2.
3. Điền người duyệt.
4. Chọn **"Đồng ý với mô hình"** hoặc **"Cần thêm thông tin"**, gõ một dòng ghi chú, bấm lưu.

**Lời nói:**
> Ca bị gắn cờ ở bước 2 đã nằm ở đây. Người duyệt thấy lý do gắn cờ, cảnh báo dữ liệu và lời giải thích, rồi ra quyết định.
>
> Mỗi ca có vòng đời: chờ duyệt, đang duyệt, đã duyệt hoặc chuyển cấp. **Không ca nào được đóng nếu không có người duyệt.**

**Thao tác tiếp:** chuyển sang tab `/admin/audit`.

**Lời nói:**
> Quyết định vừa rồi đã nằm trong nhật ký kiểm toán: ai duyệt, lúc nào, dựa trên dự đoán nào, phiên bản mô hình nào.
>
> Bảng này **chỉ được thêm, không được sửa hay xoá**. Nhóm em chặn bằng trigger ngay trong PostgreSQL, nên kể cả người vào thẳng cơ sở dữ liệu cũng không xoá được dấu vết.

**Chỉ vào:** dòng nhật ký mới nhất, có tên người duyệt vừa nhập.

### Bước 8. Giám sát drift (1 phút 30)

**Thao tác:**
1. Chuyển sang tab `/admin/drift`.
2. Bấm **"Chạy lô demo bị lệch"**.

**Lời nói:**
> Sau khi triển khai, dữ liệu bệnh viện thay đổi theo thời gian. Em gửi lên một lô ca đã bị làm lệch so với lúc huấn luyện. Hệ thống phát hiện đặc trưng nào bị lệch, và **khuyến nghị việc cần làm**: hiệu chỉnh lại, huấn luyện lại, hay thu thập thêm kết cục.
>
> Khuyến nghị này dựa trên thí nghiệm của nhóm em: với dữ liệu giai đoạn 2020–2022, chỉ hiệu chỉnh lại đưa sai lệch từ **1,26 về 1,16**, tốt hơn cả huấn luyện lại.

**Chỉ vào:** các đặc trưng bị cảnh báo drift, ô khuyến nghị.

### Bước 9. Quay lại job Spark (2 phút)

**Thao tác:** chuyển sang tab `http://localhost:4040` (Spark UI).

**Lời nói:**
> Trong lúc demo web, job Spark đã chạy xong.
> - **Tab Jobs và Stages:** số tác vụ chạy song song trên 8 lõi.
> - **Tab SQL:** đây là sơ đồ thực thi. Thầy thấy chỗ này là **BroadcastHashJoin**: Spark gửi sẵn bảng nhỏ tới mọi luồng thay vì xáo trộn cả bảng lớn. Tắt tối ưu này thì job chậm đi 28%.

**Thao tác:** chuyển về terminal cửa sổ 1.

**Lời nói:**
> Script in ra phễu lọc: bảng xét nghiệm từ **158 triệu dòng còn 2,59 triệu**, tức 1,6%, nhờ lọc sớm theo đúng 20 xét nghiệm cần dùng. Cổng chất lượng báo **PASSED**, với **73.768 dòng** Gold và **3.588 ca dương**, khớp đúng số liệu trong báo cáo. Nghĩa là pipeline **tái lập được**: chạy lại cho ra đúng kết quả cũ.

**Chỉ vào:** dòng PASSED và hai con số 73.768, 3.588.

### Bước 10. Kết thúc (30 giây)

**Thao tác:** chuyển sang tab `/admin/data` (nếu còn thời gian, lướt qua các tầng Bronze, Silver, Gold và bảng speedup).

**Lời nói:**
> Dạ, vừa rồi thầy đã thấy trọn một vòng:
> 1. dữ liệu thô hơn 600 triệu dòng được Spark xử lý;
> 2. mô hình trả về thẻ tin cậy;
> 3. ca kém tin cậy được chuyển cho người duyệt;
> 4. quyết định được ghi lại không xoá được;
> 5. hệ thống tự giám sát khi dữ liệu thay đổi.
>
> Toàn bộ ứng dụng được kiểm bằng **17 bài kiểm tra tự động** trên bản đang chạy, và mã nguồn có **228 test** chạy mỗi lần đẩy mã. Nhóm em xin hết phần demo.

---

## Bản rút gọn (5 phút, khi thầy bảo "demo nhanh thôi")

Bỏ Spark, chỉ đi bốn bước cốt lõi:

| Bước | Trang | Nói một câu | Thời gian |
|---|---|---|---|
| 1 | Dự đoán, ca nguy cơ cao | Kết quả là thẻ tin cậy sáu phần, không chỉ một con số; ca bị gắn cờ thì vào hàng đợi. | 1:30 |
| 2 | Dự đoán, ca thiếu dữ liệu | Hệ thống tự nói ra là nó không chắc. | 0:45 |
| 3 | Hàng đợi duyệt ca, rồi Nhật ký | Người duyệt quyết định; nhật ký không xoá được. | 1:30 |
| 4 | Danh sách ưu tiên, chọn 20% | Xem 20% số ca bắt được 69,6% ca tử vong. | 1:15 |

Nếu thầy hỏi về Big Data, mở trang `/admin/data` để thầy xem các tầng dữ liệu và bảng speedup đã đo.

---

## Khi có sự cố

| Sự cố | Cách xử lý | Câu nói để giữ bình tĩnh |
|---|---|---|
| Web không mở được | Kiểm tra EC2 đã bật chưa. Nếu không kịp, chuyển sang ảnh chụp đã chuẩn bị. | "Dạ, mạng phòng đang chậm, em xin trình bày qua ảnh chụp từ lần chạy thử hôm qua." |
| Job Spark chạy lâu hơn dự kiến | Cứ demo web tiếp, cuối buổi mới quay lại. | "Job vẫn đang chạy, em xin quay lại ở cuối." |
| Job Spark lỗi | Mở trang `/admin/data` để xem kết quả đã đo. | "Dạ, kết quả lần chạy chính thức được lưu ở đây." |
| Không có mạng hoặc không có AWS | Chạy bản dự phòng trên laptop bằng gói mô hình DEMO (giao diện có nhãn DEMO): `make demo-models`, `make api`, `make web`, `make simulate-drift`. | "Dạ, hệ thống chạy được cả trên máy cá nhân với dữ liệu giả, đây cũng là cách nhóm em phát triển hằng ngày." |
| Thầy hỏi giữa chừng | Trả lời ngắn rồi nói "em xin tiếp tục". Nếu câu hỏi dài, ghi lại và trả lời cuối buổi. | |

## Câu hỏi thầy hay hỏi khi đang demo

- **"Đây là dữ liệu thật à?"**
  - Ca trên web là ca dựng tay, vì thoả thuận dữ liệu không cho chiếu bệnh nhân thật.
  - Còn mô hình, số liệu đánh giá và job Spark đều chạy trên dữ liệu MIMIC-IV thật trên S3.
- **"Bấm dự đoán mất bao lâu?"**
  - Rất nhanh, vì mô hình cây chạy trên một dòng.
  - Thời gian chủ yếu là tính giải thích và ghi cơ sở dữ liệu.
- **"Nếu nhập sai, ví dụ tuổi âm, thì sao?"**
  - Mở trang Kiểm tra đầu vào và chọn "Ca nhập sai" để thầy xem.
  - Hệ thống báo trường thiếu, giá trị ngoài khoảng sinh lý; dữ liệu hỏng thì trả lỗi 422.
- **"Đổi mô hình mới thì làm thế nào?"**
  - Tải gói mới lên S3, đổi biến MODEL_VERSION; API kiểm mã băm rồi mới nạp.
  - Gói cũ vẫn giữ nên quay lại được ngay.
  - Có thể mở trang `/admin/models` để thầy xem danh mục mô hình.

## Sau khi demo

- [ ] **Tắt EC2**, và kiểm tra không còn cụm EMR nào đang chạy, để không phát sinh chi phí.
