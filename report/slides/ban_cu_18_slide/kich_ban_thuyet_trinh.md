# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Lời nói cho 18 slide trong `report/HeartGuard_AI_Nhom11.pptx`, trùng với phần ghi chú của từng slide.

- Chữ trong ngoặc vuông *[như thế này]* là chỉ dẫn, không đọc ra.
- Phần lời dài khoảng 18 phút ở tốc độ 130 từ mỗi phút; khi trình bày thêm thời gian chỉ bảng và biểu đồ. Với buổi 30 phút, phần còn lại dành cho demo (`kich_ban_demo.md`, bản đầy đủ 13 phút) và đổi người nói.

## Hướng dẫn chung cho cả nhóm

1. **Tốc độ:** khoảng 130 từ mỗi phút, chậm hơn lúc nói chuyện bình thường. Đọc tới con số in đậm thì ngừng nửa giây trước khi nói số, để người nghe kịp chú ý.
2. **Nhìn người nghe, không nhìn màn hình.** Chỉ quay lại màn hình khi có chỉ dẫn *[chỉ vào …]*, chỉ xong thì quay lại nhìn thầy cô.
3. **Xưng hô:** gọi "thầy cô", xưng "em" khi nói phần mình làm, xưng "nhóm em" khi nói việc chung.
4. **Mỗi slide đi theo bốn nhịp:** vấn đề là gì → nhóm em làm thế nào → kết quả ra sao → ý nghĩa là gì. Câu "→" ở cuối slide là câu chốt; nói ý đó chậm và rõ nhất.
5. **Chuyển người nói:** người đang nói đọc câu chuyển rồi bước lùi; người sau bước lên và mở đầu bằng "Dạ, em xin trình bày…". Không để khoảng lặng quá 2 giây.
6. **Nếu quên lời:** nhìn câu "→" ở cuối slide, nói lại ý đó bằng lời của mình rồi chuyển tiếp. Không cần thuộc từng chữ; chỉ cần nhớ thứ tự ý và các con số in đậm.
7. **Tập:** mỗi bạn đọc phần của mình to thành tiếng ít nhất ba lần, có bấm giờ. Cả nhóm tập nối một lượt trọn vẹn trước buổi thuyết trình.

## Cách trình bày khối lượng công việc rõ ràng, dễ hiểu

Kịch bản bên dưới đã viết theo năm kỹ thuật sau. Khi tập, mỗi bạn kiểm xem phần của mình đã đủ năm điểm chưa.

1. **Nói "nhóm em đã làm gì", không nói "hệ thống có gì".**
   - Đừng nói: "Hệ thống có cổng kiểm tra chất lượng."
   - Nói: "Em viết cổng kiểm tra chất lượng; cổng này đã từ chối một lần ghi dữ liệu sai."
   - Động từ chủ động như *em viết, em thử, em đo, em phát hiện, em sửa* giúp thầy cô thấy rõ phần việc đã làm.
2. **Kể cả cái khó và cái đã thử nhưng không được.** Ví dụ trong kịch bản:
   - "em đã thử trọng số lớp nhưng Brier tăng 2 đến 4 lần";
   - "AQE gần như không ảnh hưởng".
3. **Giải thích thuật ngữ bằng một câu đời thường ngay khi nhắc tới.** Ví dụ:
   - "hiệu chuẩn, tức là mô hình nói 30% thì thực tế phải khoảng 30%";
   - "drift, tức là bệnh viện thay đổi theo năm tháng";
   - "broadcast, tức là gửi sẵn bảng nhỏ tới mọi executor".
   Người không học chuyên sâu vẫn theo kịp.
4. **Mỗi con số đi kèm một phép so sánh,** để người nghe biết số đó lớn hay nhỏ:
   - "54,9%, so với 10% nếu chọn ngẫu nhiên";
   - "gấp 7 lần đoán ngẫu nhiên";
   - "0,776 so với 0,656 của thang điểm GWTG-HF trên cùng bệnh nhân".
   Số đứng một mình thì không ai nhớ.
5. **Câu "→" cuối mỗi slide là kết luận của slide đó.** Ghép các câu đó lại thành thông điệp của cả dự án: **AUC cao chưa đủ; độ tin cậy cần được kiểm chứng ở cả dữ liệu, mô hình và người duyệt.**

| # | Slide | Người nói | Thời gian |
|---|---|---|---|
| 1 | Trang bìa | Chưởng | 0:40 |
| 2 | Nội dung trình bày | Chưởng | 0:45 |
| 3 | Phát biểu bài toán, mục tiêu và đóng góp chính | Chưởng | 0:45 |
| 4 | Các phần chính của dự án và khối lượng công việc | Chưởng | 1:10 |
| 5 | Đặc trưng của dự án: khung tám lớp kiểm chứng quanh mô hình | Chưởng | 1:10 |
| 6 | Kiến trúc tổng thể: tách xử lý theo lượt khỏi phục vụ trực tuyến | Chưởng | 0:50 |
| 7 | Tổ chức data lake trên S3 theo kiến trúc medallion | Hùng | 0:50 |
| 8 | Xây dựng đặc trưng: luồng xử lý nhánh xét nghiệm của P1 | Hùng | 0:50 |
| 9 | Các lượt chạy và cổng kiểm tra chất lượng | Chưởng | 1:05 |
| 10 | Khối lượng xử lý trên Spark và khả năng mở rộng | Hùng | 1:05 |
| 11 | Thuật toán: mô hình, luật chọn, hiệu chuẩn và ngưỡng | Khoẻ | 0:50 |
| 12 | Kết quả mô hình và hiệu chuẩn | Khoẻ | 1:05 |
| 13 | Kiểm chứng giải thích, nhóm bệnh nhân và thiếu dữ liệu | Chiến | 1:05 |
| 14 | Drift theo thời gian và hàng đợi duyệt ca | Hà | 1:05 |
| 15 | Giám sát sự cố dữ liệu: phát hiện, chẩn đoán, khắc phục | Chưởng | 1:35 |
| 16 | Tích hợp: API dự đoán, luồng xử lý một ca và cơ sở dữ liệu | Chiến | 0:55 |
| 17 | So sánh với các phương án đối chứng | Hà | 1:25 |
| 18 | Kết luận và hướng phát triển | Chưởng | 1:05 |

---

## Slide 1. Trang bìa

**Chưởng, 0:40.** *[Đứng giữa, nhìn thầy cô.]*

> Kính chào thầy cô. Nhóm 11 trình bày đề tài HeartGuard AI. Bài trình bày tập trung vào phần việc chính của nhóm: bài toán, xử lý dữ liệu lớn bằng Spark, mô hình, kiểm chứng độ tin cậy, hệ thống và so sánh với các phương án đối chứng.
>
> Cơ sở lý thuyết, nghiên cứu liên quan và thiết kế thực nghiệm chi tiết có trong báo cáo.

---

## Slide 2. Nội dung trình bày

**Chưởng, 0:45.** *[Chỉ lần lượt bảy phần từ trên xuống, kèm số slide bên phải.]*

> Bài trình bày gồm bảy phần. Phần một nêu bài toán, mục tiêu, các phần việc chính và khung tám lớp kiểm chứng. Phần hai trình bày xử lý dữ liệu lớn bằng Spark trên AWS.
>
> Phần ba là mô hình và kết quả. Phần bốn trình bày các kiểm chứng độ tin cậy. Phần năm là hệ thống phục vụ.
>
> Phần sáu so sánh với các phương án đối chứng, và phần bảy là kết luận.

---

## Slide 3. Phát biểu bài toán, mục tiêu và đóng góp chính

**Chưởng, 0:45.** *[Chỉ bảng P1, P2, P3, rồi bảy mục tiêu bên phải.]*

> Bài toán gồm ba phần: xử lý phân tán không rò rỉ thông tin, dự đoán xác suất đã hiệu chuẩn cho ba kết cục, và cung cấp thông tin về độ tin cậy cho từng dự đoán. Bảy mục tiêu bên phải là yêu cầu của đề; báo cáo có bảng đối chiếu từng mục tiêu với mã nguồn và kết quả. Bốn đóng góp chính được trình bày ở các phần sau.

---

## Slide 4. Các phần chính của dự án và khối lượng công việc

**Chưởng, 1:10.** *[Chỉ bốn ô số, rồi từng dòng của bảng sáu phần.]*

> Dự án gồm sáu phần chính. Thứ nhất là nạp dữ liệu và đo hiệu năng: 606,6 triệu dòng từ 10 bảng được chuyển sang Parquet trong 1.918 giây trên máy 8 lõi, kèm 37 lượt đo. Thứ hai là xây dựng đặc trưng và cổng chất lượng cho ba bảng Gold.
>
> Thứ ba là cohort, nhãn, hiệu chuẩn và quy trình duyệt ca. Thứ tư là mô hình và giải thích: ba bài toán, ba họ mô hình, mỗi họ ba cấu hình. Thứ năm là phân tích nhóm con, drift và ứng dụng web.
>
> Thứ sáu là giám sát sự cố dữ liệu. Cột cuối là thành viên phụ trách; trưởng nhóm phụ trách thêm kiến trúc chung và tổng hợp báo cáo.

---

## Slide 5. Đặc trưng của dự án: khung tám lớp kiểm chứng quanh mô hình

**Chưởng, 1:10.** *[Chỉ cột loại lỗi, cột phương pháp, rồi cột kết quả.]*

> Đây là đặc trưng chính của dự án: độ tin cậy được xem là thuộc tính của cả hệ thống, không chỉ của mô hình. Mỗi lớp bắt đầu từ một loại lỗi mà ROC-AUC không phản ánh, kèm phương pháp kiểm chứng và kết quả đo trên MIMIC-IV. Hai lớp đầu kiểm tra dữ liệu, sáu lớp sau kiểm tra mô hình và cách sử dụng dự đoán.
>
> Năm trong tám loại lỗi đã xuất hiện trong quá trình thực hiện và được phát hiện, gồm đọc sai giá trị xét nghiệm, lineage không khớp, chênh lệch mô hình nhỏ hơn độ dao động, xác suất sai lệch do trọng số lớp và tỷ lệ tử vong thay đổi theo thời gian. Kết quả của từng lớp được trình bày ở các phần sau.

*[Câu chuyển.]* "Em xin mời bạn Hùng trình bày cách nhóm tổ chức dữ liệu."

---

## Slide 6. Kiến trúc tổng thể: tách xử lý theo lượt khỏi phục vụ trực tuyến

**Chưởng, 0:50.** *[Chỉ khung bên trái, khung bên phải, rồi ô S3 ở giữa.]*

> Đây là sơ đồ container theo mô hình C4. Bên trái là phần phục vụ trực tuyến chạy bằng Docker Compose trên EC2. Bên phải là phần xử lý theo lượt chạy Spark local[8] trên cùng EC2 hoặc trên cụm EMR.
>
> Hai phần không gọi trực tiếp nhau mà chỉ trao đổi qua S3: pipeline ghi Gold, phần huấn luyện ghi gói mô hình, API tải gói bằng IAM Role và kiểm SHA256 trước khi dùng. Sáu nguyên tắc bên phải là cơ sở của mọi quyết định thiết kế phía sau.

---

## Slide 7. Tổ chức data lake trên S3 theo kiến trúc medallion

**Hùng, 0:50.** *[Chỉ bảng bảy tầng, rồi phễu chọn bệnh nhân.]*

> Dữ liệu được tổ chức thành bảy tầng trên S3, tầng sau sinh từ tầng trước. Bronze giữ nguyên bản csv.gz và chỉ đọc. Silver chuyển sang Parquet với schema khai báo trước; riêng labevents được phân vùng theo itemid để phục vụ lọc sớm.
>
> Gold chỉ được ghi qua staging khi cổng chất lượng PASSED. Bản chia và gói mô hình cũng nằm trên S3 và có mã băm. Hai bảng lớn nhất là chartevents 433 triệu dòng và labevents 158 triệu dòng.

*[Câu chuyển.]* "Em xin mời anh Chưởng trình bày các cổng chất lượng."

---

## Slide 8. Xây dựng đặc trưng: luồng xử lý nhánh xét nghiệm của P1

**Hùng, 0:50.** *[Chỉ lần lượt các bước 3.1 tới 3.6.]*

> Đây là luồng xử lý nhánh xét nghiệm của P1, kèm số dòng đo được sau từng bước. Hai quyết định giúp giảm khối lượng xử lý: lọc theo itemid trước khi join nhờ phân vùng Parquet, và broadcast bảng cohort nhỏ. Bảng bên trái là năm nhánh đặc trưng cùng cửa sổ thời gian; mọi cửa sổ đều kết thúc trước mốc dự đoán để không rò rỉ thông tin.
>
> Khi tắt broadcast, thời gian chạy tăng từ 198,2 lên 253,4 giây.

*[Câu chuyển.]* "Em xin mời bạn Hùng trình bày hiệu năng xử lý."

---

## Slide 9. Các lượt chạy và cổng kiểm tra chất lượng

**Chưởng, 1:05.** *[Chỉ chuỗi lượt chạy, rồi hai lỗi dữ liệu.]*

> Dữ liệu đi qua các lượt chạy nối tiếp; cuối mỗi lượt, check_results.py kiểm tra và lượt sau chỉ chạy khi lượt trước đạt. Mỗi lượt mất nhiều thời gian nên cách làm này giúp phát hiện lỗi sớm. Có hai lỗi dữ liệu đã được phát hiện.
>
> Thứ nhất, ở lần ghi Gold ngày 29/11, kiểm tra lineage không khớp nên cổng A từ chối ghi. Thứ hai, khi soát tỷ lệ thiếu, nhóm nhận thấy máy xét nghiệm ghi kết quả ngoài ngưỡng đo dưới dạng chuỗi; bản v1.0 ghi nhận các giá trị này là thiếu, chiếm 31,2% phép đo troponin T. Các chỉ số như ROC-AUC không phản ánh được lỗi này.

*[Câu chuyển.]* "Dữ liệu đã sẵn sàng, em xin mời bạn Khoẻ trình bày phần mô hình."

---

## Slide 10. Khối lượng xử lý trên Spark và khả năng mở rộng

**Hùng, 1:05.** *[Chỉ dòng pandas chữ đỏ, rồi hai biểu đồ.]*

> Nhóm thực hiện 37 lượt đo, gồm 33 lượt trên EC2 và 4 lượt trên EMR. Đối chứng pandas đọc bảng labevents 158,4 triệu dòng trên máy 32 GB và hết bộ nhớ sau 245 giây. Với strong scaling, dữ liệu giữ nguyên và số lõi tăng từ 1 lên 8, thời gian giảm từ 678,7 xuống 193,4 giây, tức nhanh hơn 3,51 lần; phần tuần tự ước khoảng 18% theo định luật Amdahl.
>
> Với weak scaling, dữ liệu tăng cùng số lõi, hiệu suất còn 61% ở 8 lõi. Khi tắt broadcast, thời gian tăng 28%, còn AQE gần như không ảnh hưởng. Trên EMR, tăng từ một lên hai node giảm thời gian từ 445,2 xuống 269,3 giây.

---

## Slide 11. Thuật toán: mô hình, luật chọn, hiệu chuẩn và ngưỡng

**Khoẻ, 0:50.** *[Chỉ lưới ứng viên, luật chọn, rồi ba mức nguy cơ.]*

> Mỗi họ mô hình được thử ba cấu hình và so với mốc Dummy cùng các thang điểm lâm sàng. Luật chọn được đặt trước khi xem kết quả: mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy của chênh lệch PR-AUC, tính bằng bootstrap ghép cặp theo bệnh nhân, không chứa 0. Phương pháp hiệu chuẩn được chọn bằng cross-fit để phần đánh giá luôn tách khỏi phần học.
>
> Hai ngưỡng chia ba mức nguy cơ trên xác suất đã hiệu chuẩn.

*[Câu chuyển.]* "Em xin mời bạn Chiến trình bày phần giải thích và nhóm bệnh nhân."

---

## Slide 12. Kết quả mô hình và hiệu chuẩn

**Khoẻ, 1:05.** *[Chỉ bảng kết quả, bảng chênh lệch, rồi đường hiệu chuẩn.]*

> Bảng trên là kết quả trên tập test, chỉ mở sau khi đã chốt mô hình, gồm đủ các chỉ số đề yêu cầu. P1 đạt PR-AUC gấp 7 lần tỷ lệ nền, P3 gấp 3,5 lần. Bảng dưới là chênh lệch PR-AUC bằng bootstrap ghép cặp theo bệnh nhân.
>
> Ở P1 và P3, XGBoost hơn cả LightGBM và hồi quy logistic, khoảng tin cậy không chứa 0. Ở P2, XGBoost và LightGBM tương đương; nhóm chọn LightGBM vì hơn hồi quy logistic có ý nghĩa và huấn luyện nhanh hơn, tuy mức chênh lệch nhỏ. Đường cong hiệu chuẩn của P1 nằm gần đường chéo, O/E trên tập test từ 1,00 đến 1,02.

*[Câu chuyển.]* "Em xin mời bạn Hà trình bày phần drift và hàng đợi duyệt ca."

---

## Slide 13. Kiểm chứng giải thích, nhóm bệnh nhân và thiếu dữ liệu

**Chiến, 1:05.** *[Chỉ bảng SHAP, bảng Holm, rồi bảng thiếu dữ liệu.]*

> Giải thích SHAP được kiểm tra bằng bốn phép trên cả ba bài toán: tính cộng, độ ổn định giữa các fold, ảnh hưởng khi che đặc trưng và sự phù hợp với y văn. Các cột ngược chiều được phân tích theo ba giả thuyết; ràng buộc đơn điệu làm giảm PR-AUC ở P1 và P3. Về nhóm bệnh nhân, sau hiệu chỉnh Holm, 42 chênh lệch ban đầu còn 6, trong đó 5 thuộc P2 và liên quan đến tuổi, nơi xuất viện.
>
> Khi các giá trị xét nghiệm xấu bị thiếu, O/E tăng lên 1,78, tức mô hình đánh giá thấp nguy cơ, nên ca thiếu xét nghiệm then chốt luôn được gắn cờ.

*[Câu chuyển.]* "Em xin mời anh Chưởng trình bày phần giám sát dữ liệu."

---

## Slide 14. Drift theo thời gian và hàng đợi duyệt ca

**Hà, 1:05.** *[Chỉ ba biểu đồ từ trái sang phải.]*

> Tỷ lệ tử vong P1 tăng từ 3,79% ở giai đoạn 2008–2010 lên 8,01% ở giai đoạn 2020–2022. Bộ phân loại miền phân biệt lô đầu và lô cuối với AUC 0,99, trong khi ROC-AUC của P1 ở lô cuối là 0,833, gần như không đổi so với 0,834 ở lô 2014–2016. Phần thay đổi chủ yếu là hiệu chuẩn: hiệu chỉnh intercept đưa O/E của P1 từ 1,26 về 1,16.
>
> Bên phải là hàng đợi theo năng lực: khi duyệt 10% số ca có thứ hạng cao nhất, hàng đợi bao gồm 54,9% số ca tử vong, so với 10% nếu chọn ngẫu nhiên. Dự đoán conformal đạt độ phủ khoảng 90% ở cả hai lớp.

*[Câu chuyển.]* "Em xin mời bạn Chiến trình bày phần tích hợp hệ thống."

---

## Slide 15. Giám sát sự cố dữ liệu: phát hiện, chẩn đoán, khắc phục

**Chưởng, 1:35.** *[Chỉ năm bước, rồi biểu đồ phát hiện.]*

> Module observability giám sát từng lô Gold. Mỗi lô được tóm tắt thành một hồ sơ thống kê không chứa dòng bệnh nhân, rồi kiểm tra theo Data SLO của sáu trụ cột: độ tươi mới, khối lượng, lược đồ, phân phối, nguồn gốc và trạng thái pipeline. Khi có vi phạm, bộ chẩn đoán xếp hạng 18 nguyên nhân, ước tính bài toán và số ca bị ảnh hưởng, rồi đề xuất hướng khắc phục.
>
> Vì MIMIC-IV là dữ liệu tĩnh, nhóm mô phỏng luồng lô mỗi giờ trên Gold giả với 17 kịch bản sự cố, mỗi kịch bản lặp 10 lần. Cổng chất lượng hiện có phát hiện 35,3%, thêm PSI theo ngưỡng quy ước đạt 58,8%, phương pháp đề xuất đạt 99,4% với tỷ lệ báo động giả 0,2%. MTTD trung bình là 12,7 phút, trung vị gần bằng 0 vì 14 trên 17 kịch bản được phát hiện ngay khi lô đến.
>
> Hạn chế là các kịch bản do nhóm tự thiết kế, nên độ chính xác chẩn đoán cần được xem là cận trên.

*[Câu chuyển.]* "Em xin mời bạn Hà trình bày phần so sánh với các phương án đối chứng."

---

## Slide 16. Tích hợp: API dự đoán, luồng xử lý một ca và cơ sở dữ liệu

**Chiến, 0:55.** *[Chỉ sáu bước xử lý một dự đoán, rồi vòng đời ca duyệt.]*

> API gồm sáu router dùng chung các thành phần xác thực, giới hạn tần suất, nạp mô hình và truy cập cơ sở dữ liệu. Mỗi dự đoán đi qua sáu bước: đưa về đúng lược đồ, đánh giá chất lượng đầu vào, tính xác suất đã hiệu chuẩn và độ lệch giữa năm mô hình fold, gắn cờ, xác định tập conformal và tính SHAP. Dự đoán, ca duyệt và nhật ký được ghi trong cùng một giao dịch.
>
> Bảng review_audit chỉ cho phép thêm dòng; trigger trong PostgreSQL từ chối lệnh sửa và xoá.

*[Câu chuyển.]* "Em xin mời anh Chưởng tổng kết."

---

## Slide 17. So sánh với các phương án đối chứng

**Hà, 1:25.** *[Chỉ lần lượt từng dòng của bảng, rồi biểu đồ bên phải.]*

> Bảng bên trái tổng hợp đối chứng cho từng phần của dự án. Về xử lý dữ liệu, pandas hết bộ nhớ khi đọc labevents, còn Spark chuyển toàn bộ bảng sang Parquet trong 562 giây; thời gian tạo đặc trưng giảm khi tăng số lõi và số node. Về mô hình, phép so sánh thực hiện trên cùng bệnh nhân, ngoài fold: P1 đạt ROC-AUC 0,776 so với 0,656 của GWTG-HF đầy đủ, P2 đạt 0,680 so với 0,643 của HOSPITAL.
>
> Biểu đồ bên phải cho thấy PR-AUC cũng cao hơn ở cả bốn phép so sánh. Về vận hành, hiệu chỉnh intercept đưa O/E của P1 gần 1 hơn, hàng đợi 10% bao gồm 54,9% ca tử vong, và giám sát theo SLO phát hiện 99,4% sự cố mô phỏng. Cần lưu ý GWTG-HF đầy đủ chỉ tính được cho 18% lượt có sinh hiệu, HOSPITAL và LACE là bản xấp xỉ, và sự cố dữ liệu do nhóm mô phỏng.

---

## Slide 18. Kết luận và hướng phát triển

**Chưởng, 1:05.** *[Chỉ từng dòng con số, rồi phần hạn chế.]*

> Mỗi dòng bên trái là một kết quả định lượng ứng với một mục tiêu của đề. Đóng góp chính của nhóm là xem độ tin cậy như thuộc tính của cả hệ thống, từ dữ liệu, mô hình tới người duyệt, và bổ sung giám sát sự cố dữ liệu. Các hạn chế gồm dữ liệu từ một bệnh viện, EMR mới đo hai điểm, P2 có khả năng phân biệt thấp, giám sát mới thử trên dữ liệu giả và chưa có bác sĩ tham gia.
>
> Hướng phát triển là mở rộng cụm, kiểm định ngoài và đánh giá cùng bác sĩ. Nhóm xin cảm ơn thầy cô và xin nhận câu hỏi.

---

## Gợi ý trả lời câu hỏi

Nguyên tắc chung khi trả lời:
- Người phụ trách phần đó trả lời.
- Bắt đầu bằng "Dạ, câu hỏi của thầy về …", trả lời trong khoảng 30 giây.
- Không biết thì nói thật: "Dạ phần này nhóm em chưa làm, nhưng hướng xử lý sẽ là …".

| Câu hỏi | Người trả lời | Ý trả lời |
|---|---|---|
| Vì sao không chỉ dùng AUC? | Chưởng | Lỗi troponin ở slide 9 và drift ở slide 14 đều xảy ra trong khi AUC vẫn tốt. |
| Vì sao chia theo bệnh nhân? | Khoẻ | Một người nhập viện nhiều lần sẽ lọt vào cả tập huấn luyện và tập kiểm tra, làm kết quả cao hơn thực tế. |
| Vì sao không dùng trọng số lớp? | Hà | Brier tăng 2 đến 4 lần, xác suất dự đoán cao hơn thực tế. Nhóm xử lý mất cân bằng bằng ngưỡng và PR-AUC. |
| Vì sao cần Spark? | Hùng | Pandas hết bộ nhớ sau 245 giây. Spark cần cho pipeline; phần web thì một máy là đủ. |
| Bài P2 thấp thì sao? | Khoẻ | Tái nhập viện phụ thuộc yếu tố xã hội không có trong dữ liệu, lại cạnh tranh với tử vong. Nhóm ghi rõ đây là hạn chế. |
| Conformal để làm gì? | Hà | Cho biết ca nào mô hình không phân định được, với độ tin cậy bảo đảm 90% ở từng nhóm. |
| Số 54,9% đo trên tập nào? | Hà | Trên tập kiểm tra. Trên tập phát triển là 50,9%; hai số gần nhau chứng tỏ kết quả không bị khớp quá mức. |
| Drift thì xử lý thế nào khi chạy thật? | Chiến | Mỗi 30 ca, hệ thống tự đánh giá và khuyến nghị: hiệu chỉnh nếu chỉ lệch xác suất, huấn luyện lại nếu AUC giảm. |
