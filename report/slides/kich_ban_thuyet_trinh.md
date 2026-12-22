# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Lời nói cho 25 slide trong `report/HeartGuard_AI_HoanThien_Nhom11.pptx`, cũng là bộ slide đang có trên Canva. Ghi chú trong slide chỉ gồm nguồn và chú thích; lời nói nằm trong tài liệu này.

- Chữ trong ngoặc vuông *[như thế này]* là chỉ dẫn, không đọc ra.
- **Dẫn sang** là câu cuối của mỗi slide. Đọc xong câu đó mới bấm sang slide sau.
- Số in **đậm** là số cần nhấn: ngừng nửa giây trước khi nói.
- Tổng thời gian nói khoảng **21 phút rưỡi** ở tốc độ 130 từ mỗi phút, chưa tính demo trực tiếp và hỏi đáp.

## Phân công

| Người nói | Slide | Thời gian nói |
|---|---|---|
| Chưởng | 1–6, 25 | 6:05 |
| Hùng | 7–9 | 2:35 |
| Khoẻ | 10–13, 16 | 4:05 |
| Hà | 14–15, 21–22 | 3:30 |
| Chiến | 17–20, 23–24 | 5:20 |

## Mạch của bài

Mỗi slide kết bằng một câu hỏi, slide sau trả lời câu hỏi đó. Nhớ được bảng này là không bị lạc.

| Slide | Tiêu đề | Người nói | Thời gian |
|---|---|---|---|
| 1 | Bìa | Chưởng | 0:35 |
| 2 | Bố cục bài thuyết trình | Chưởng | 0:35 |
| 3 | Bài toán: ca nào cần ưu tiên, và tin được đến đâu? | Chưởng | 0:55 |
| 4 | Ba bài toán dự đoán trên một cohort suy tim | Chưởng | 0:55 |
| 5 | Các phương pháp hiện có và khoảng trống | Chưởng | 0:45 |
| 6 | Kiến trúc hệ thống | Chưởng | 1:05 |
| 7 | Workload: 606,6 triệu dòng, một máy không kham nổi | Hùng | 0:45 |
| 8 | Xử lý phân tán: lọc trước, join sau | Hùng | 1:00 |
| 9 | Xử lý phân tán: mở rộng theo lõi và theo máy | Hùng | 0:50 |
| 10 | Các mô hình và lý do chọn | Khoẻ | 0:50 |
| 11 | Huấn luyện và so sánh ba họ mô hình | Khoẻ | 0:50 |
| 12 | So với thang điểm lâm sàng đang dùng | Khoẻ | 0:45 |
| 13 | Đánh giá: tập test mở đúng một lần | Khoẻ | 0:45 |
| 14 | Hiệu chuẩn: xác suất có đúng mức không? | Hà | 0:45 |
| 15 | Hiệu chuẩn: cách đo và cách chọn | Hà | 0:55 |
| 16 | Giải thích từng bệnh nhân bằng SHAP | Khoẻ | 0:55 |
| 17 | Phát hiện thay đổi dữ liệu | Chiến | 1:15 |
| 18 | Phát hiện thay đổi mô hình và cách bảo trì | Chiến | 0:55 |
| 19 | Nhất quán giữa các nhóm bệnh nhân | Chiến | 0:45 |
| 20 | Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn" | Chiến | 0:55 |
| 21 | Xem xét thủ công: hàng đợi vừa sức người duyệt | Hà | 0:50 |
| 22 | Xem xét thủ công: ca nào là "tin cậy thấp"? | Hà | 1:00 |
| 23 | Hệ thống demo: màn hình dự đoán cho bác sĩ | Chiến | 0:50 |
| 24 | Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt | Chiến | 0:40 |
| 25 | Kết luận | Chưởng | 1:15 |

## Lưu ý khi nói

1. **Nói với thầy cô, không đọc slide.** Chỉ nhìn màn hình khi có chỉ dẫn, chỉ xong thì quay lại.
2. **Đổi người:** người đang nói đọc câu mời rồi lùi lại, người sau bước lên và nói ngay "Dạ, em xin trình bày…".
3. **Quên lời** thì đọc dòng "Ý nghĩa" ở cuối slide, rồi đọc câu dẫn và đi tiếp.
4. **Mỗi con số đi kèm một phép so sánh:** 54,9% so với 10% nếu chọn ngẫu nhiên. Số đứng một mình thì không ai nhớ.
5. **Tập:** mỗi bạn đọc to phần của mình ít nhất ba lần, có bấm giờ; cả nhóm tập nối trọn một lượt.

## Khi cần rút ngắn

Nếu thầy cô yêu cầu nói nhanh, sáu slide dưới đây chỉ nói một câu rồi đọc luôn câu dẫn. Bài còn khoảng **18 phút** và mạch không bị đứt.

| Slide | Câu nói thay |
|---|---|
| 8 | Lọc sớm giúp 158 triệu dòng còn 2,59 triệu; tắt broadcast thì chậm hơn 28%. |
| 12 | Trên cùng bệnh nhân, mô hình đạt 0,836 so với 0,629 của thang GWTG-HF rút gọn. |
| 15 | Trọng số lớp làm Brier tăng gần 4 lần mà AUC không báo, nên nhóm em không dùng. |
| 19 | Sau hiệu chỉnh Holm, 42 chênh lệch giữa các nhóm chỉ còn 6. |
| 22 | Ở ca mô hình tự báo không chắc, ROC-AUC chỉ 0,62, so với 0,91 ở ca còn lại. |
| 24 | Đầu ngày tải danh sách cả khoa, hệ thống xếp hạng ca cần xem. |

---

## Slide 1. Bìa

**Chưởng, 0:35.** *[Đứng giữa, nhìn thầy cô.]*

> Kính chào thầy cô. Nhóm 11 xin trình bày đề tài HeartGuard AI: dự đoán nguy cơ cho bệnh nhân suy tim trên bộ dữ liệu MIMIC-IV, xử lý bằng Spark.
>
> Chữ quan trọng nhất trong tên đề tài là "đáng tin cậy". Nhóm em không chỉ đưa ra một con số dự đoán, mà còn cho biết con số đó tin được đến đâu.

**Dẫn sang:** "Em xin đi nhanh qua bố cục bài trình bày."

---

## Slide 2. Bố cục bài thuyết trình

**Chưởng, 0:35.** *[Chỉ lướt sáu dòng từ trên xuống, không đọc hết chữ.]*

> Bài có sáu phần, nối với nhau thành một mạch. Đầu tiên là bài toán. Tiếp theo là kiến trúc và cách xử lý dữ liệu lớn. Có dữ liệu rồi mới tới huấn luyện, so sánh mô hình, rồi đánh giá và hiệu chuẩn.
>
> Phần dài nhất là độ tin cậy. Cuối cùng là hệ thống demo.

**Dẫn sang:** "Em bắt đầu từ câu hỏi của bác sĩ: ca nào cần xem trước?"

---

## Slide 3. Bài toán: ca nào cần ưu tiên, và tin được đến đâu?

**Chưởng, 0:55.** *[Chỉ khung câu hỏi, rồi ba cột từ trái sang phải, cuối cùng là ba điểm khó.]*

> Suy tim ảnh hưởng hơn 60 triệu người trên thế giới. Một khoa có nhiều bệnh nhân cùng lúc, và bác sĩ phải quyết định theo dõi sát ai khi thông tin chưa đầy đủ.
>
> Hệ thống nhận những gì bệnh viện đã biết: tiền sử, xét nghiệm, sinh hiệu. Đầu ra gồm xác suất, mức nguy cơ, năm yếu tố giải thích, và cờ báo khi cần người xem lại.
>
> Có ba điểm khó. Dữ liệu lớn tới **606,6 triệu dòng**. Rất dễ dùng nhầm thông tin của tương lai. Và một mô hình có AUC cao vẫn có thể cho xác suất sai.

**Dẫn sang:** "Câu hỏi này được tách thành những bài toán cụ thể nào?"

---

## Slide 4. Ba bài toán dự đoán trên một cohort suy tim

**Chưởng, 0:55.** *[Chỉ vòng tròn trên từng thanh thời gian, rồi cột tỷ lệ dương.]*

> Dạ, nhóm em tách thành ba bài toán, theo hai thời điểm bác sĩ phải quyết định.
>
> Ở giờ thứ 24, P1 dự đoán tử vong trong viện. Lúc ra viện, P2 dự đoán tái nhập viện trong 30 ngày, và P3 dự đoán tử vong trong 90 ngày. Vòng tròn là mốc dự đoán: mô hình chỉ được dùng phần màu xám, tức là thông tin đã có trước mốc đó.
>
> P1 chỉ có **4,86%** ca tử vong. Nếu đoán ngẫu nhiên, PR-AUC chỉ khoảng 0,049. Vì ca dương hiếm như vậy nên nhóm em lấy PR-AUC làm chỉ số chính.

**Dẫn sang:** "Các bài toán này đã có những cách giải nào, và còn thiếu gì?"

---

## Slide 5. Các phương pháp hiện có và khoảng trống

**Chưởng, 0:45.** *[Chỉ cột "Còn thiếu", sau đó cột cuối. Không đọc cả bảng.]*

> Đã có nhiều cách giải, và mỗi cách làm tốt một khâu. Thang điểm lâm sàng dễ tính tại giường, nhưng ROC-AUC chỉ khoảng 0,60 đến 0,75. Các mô hình học máy ít báo cáo hiệu chuẩn và nhóm bệnh nhân. MIMIC-Extract tiền xử lý trên một máy chủ, khó mở rộng.
>
> Nhóm em không tìm một mô hình mạnh hơn hẳn. Khoảng trống nhóm em nhắm tới là nối các khâu này thành một quy trình trọn vẹn, và khâu nào cũng có số đo.

**Dẫn sang:** "Để lấp khoảng trống đó, hệ thống được thiết kế ra sao?"

---

## Slide 6. Kiến trúc hệ thống

**Chưởng, 1:05.** *[Đi theo mũi tên: khung trái từ trên xuống, sang khung phải phía trên, rồi khung phải phía dưới. Dừng ở hai ô viền đỏ.]*

> Hệ thống có ba tầng. Bên trái là tầng dữ liệu, chạy PySpark trên EC2 hoặc EMR và lưu trên S3. Dữ liệu đi từ Bronze là bản gốc, sang Silver là Parquet, rồi tới Gold là bảng đặc trưng.
>
> Hai ô viền đỏ là chốt kiểm soát. Cổng chất lượng kiểm từng lô dữ liệu. Bộ giám sát so lô mới với lô chuẩn trước đó. Nếu lỗi nặng, lô mới bị chặn và bảng Gold cũ giữ nguyên.
>
> Phía trên bên phải là tầng mô hình, chạy theo lượt: chia tập, huấn luyện, kiểm chứng, rồi đóng gói. Phía dưới là ứng dụng chạy liên tục. API chỉ nạp gói mô hình đã kiểm chứng, không chạm vào dữ liệu thô.

**Dẫn sang:** "Tầng đầu tiên là dữ liệu: khối lượng lớn đến mức nào? Em xin mời bạn Hùng."

---

## Slide 7. Workload: 606,6 triệu dòng, một máy không kham nổi

**Hùng, 0:45.** *[Chỉ ô 606,6 triệu, rồi hai thanh dài, cuối cùng là hai ô pandas và Spark.]*

> Dạ, em xin trình bày phần dữ liệu lớn. Em xử lý mười bảng của MIMIC-IV, tổng cộng **606,6 triệu dòng**. Riêng chartevents đã là 433 triệu, labevents 158 triệu.
>
> Em đã thử pandas trước. Trên máy 32 GB, pandas hết bộ nhớ sau **244,9 giây**, khi mới nạp bảng labevents. Trên cùng cỡ máy đó, Spark làm xong cả công việc tạo đặc trưng cho P1 trong **193,4 giây**.
>
> Vì vậy, xử lý phân tán ở đây là bắt buộc, không phải dùng cho có.

**Dẫn sang:** "Với 606,6 triệu dòng, Spark xử lý thế nào cho nhanh?"

---

## Slide 8. Xử lý phân tán: lọc trước, join sau

**Hùng, 1:00.** *[Chỉ biểu đồ phễu từ trên xuống, rồi ô +28% và ô 24.073.]*

> Cách của em là bỏ bớt dữ liệu càng sớm càng tốt. Từ 158 triệu dòng xét nghiệm, em lọc lấy 20 loại cần dùng ngay lúc đọc, còn 62 triệu. Lọc tiếp theo bệnh nhân suy tim và theo khung giờ, chỉ còn **2,59 triệu dòng**, tức 1,6%.
>
> Khi join, em dùng broadcast, tức là gửi sẵn bảng bệnh nhân nhỏ tới từng máy thay vì xáo trộn bảng lớn. Tắt broadcast thì chậm hơn 28%.
>
> Trong lúc làm, em còn phát hiện một lỗi đọc dữ liệu: kết quả troponin ghi dạng "nhỏ hơn 0,01" bị hiểu là thiếu. Sửa lỗi này khôi phục được **24.073 phép đo**, bằng 31,2%.

**Dẫn sang:** "Đã lọc tốt rồi, thêm lõi và thêm máy thì nhanh hơn bao nhiêu?"

---

## Slide 9. Xử lý phân tán: mở rộng theo lõi và theo máy

**Hùng, 0:50.** *[Chỉ cột cao nhất rồi cột thấp nhất của từng biểu đồ, sau đó ô 18%.]*

> Trên một máy, tăng từ 1 lên 8 lõi giảm thời gian từ 678,7 xuống 193,4 giây, nhanh hơn **3,51 lần**.
>
> Vì sao không phải 8 lần? Khoảng 18% công việc phải chạy tuần tự, nên theo định luật Amdahl, thêm lõi sẽ có giới hạn.
>
> Trên cụm EMR, tăng từ một lên hai node nhanh hơn **1,65 lần**, hiệu suất 83%. Em mới đo được hai điểm trên EMR nên chưa kết luận xa hơn. Điều quan trọng là cùng một chương trình chạy được ở cả hai nơi, không phải viết lại.

**Dẫn sang:** "Bảng đặc trưng đã sẵn sàng: nên dùng mô hình nào? Em xin mời bạn Khoẻ."

---

## Slide 10. Các mô hình và lý do chọn

**Khoẻ, 0:50.** *[Chỉ bốn ô số, rồi cột "Vì sao chọn để so sánh" theo từng dòng.]*

> Dạ, em xin trình bày phần mô hình. Em nhìn vào dữ liệu trước rồi mới chọn mô hình. Bảng của P1 có gần 74 nghìn lượt nhập viện, 114 đặc trưng, nhiều giá trị thiếu và rất ít ca dương.
>
> Hồi quy logistic là mốc nền, vì đơn giản và dễ đọc. XGBoost và LightGBM là hai mô hình cây tăng cường, mạnh trên dữ liệu bảng, tự xử lý được giá trị thiếu, và giải thích được bằng SHAP.
>
> Em không chọn mạng nơ-ron sâu, vì với dữ liệu bảng cỡ này, cây tăng cường thường tốt hơn.

**Dẫn sang:** "Ba ứng viên đã có: mô hình nào thực sự tốt hơn?"

---

## Slide 11. Huấn luyện và so sánh ba họ mô hình

**Khoẻ, 0:50.** *[Chỉ nhóm cột P1, rồi cột "Khác" của bảng, dừng ở chữ "không" màu đỏ.]*

> Em huấn luyện 27 cấu hình: ba họ mô hình, mỗi họ ba cấu hình, trên ba bài toán.
>
> Nhìn biểu đồ thì các cột chênh nhau rất ít, nên em không chọn bằng mắt. Em đặt luật trước khi xem kết quả: chỉ chọn mô hình phức tạp hơn khi khoảng tin cậy 95% của chênh lệch không chứa số 0.
>
> Kết quả là P1 và P3 chọn **XGBoost**. Ở P2, hai mô hình cây ngang nhau, em chọn **LightGBM** vì nó hơn hồi quy logistic rõ ràng và huấn luyện nhanh hơn.

**Dẫn sang:** "Đã chọn được mô hình, nó có hơn thang điểm bác sĩ đang dùng không?"

---

## Slide 12. So với thang điểm lâm sàng đang dùng

**Khoẻ, 0:45.** *[Chỉ cặp cột P1, rồi cặp P2. Chỉ dòng chú thích nhỏ dưới biểu đồ khi nói về bản đầy đủ.]*

> Dạ có. Em chấm mô hình và thang điểm trên đúng cùng một nhóm bệnh nhân. Ở P1, thang GWTG-HF rút gọn đạt 0,629, mô hình đạt **0,836**.
>
> Để công bằng, em so cả với bản GWTG-HF đầy đủ. Bản này chỉ tính được cho 18% số ca, và mô hình vẫn hơn: 0,776 so với 0,656.
>
> P2 khó hơn nhiều: 0,680 so với 0,643 của thang HOSPITAL. Tái nhập viện còn phụ thuộc hoàn cảnh gia đình và xã hội, những thứ không có trong bệnh án.

**Dẫn sang:** "Kết quả này có giữ được trên bệnh nhân chưa từng gặp không?"

---

## Slide 13. Đánh giá: tập test mở đúng một lần

**Khoẻ, 0:45.** *[Chỉ cột ROC-AUC, PR-AUC, rồi cột O/E.]*

> Để trả lời, em giữ riêng 15% bệnh nhân làm tập test, và chỉ mở đúng một lần sau khi đã chốt mô hình.
>
> P1 đạt ROC-AUC **0,856** và PR-AUC 0,344, gấp 7 lần đoán ngẫu nhiên. P3 đạt 0,802. P2 thấp nhất, 0,681, và nhóm em ghi rõ đây là hạn chế.
>
> Cột cuối là O/E: số ca thực tế chia cho số ca mô hình dự đoán. Càng gần 1 càng tốt, và cả ba bài đều nằm trong khoảng 1,00 đến 1,02.

**Dẫn sang:** "Xếp hạng tốt, nhưng con số xác suất có đúng mức không? Em xin mời bạn Hà."

---

## Slide 14. Hiệu chuẩn: xác suất có đúng mức không?

**Hà, 0:45.** *[Chỉ đường nét đứt trước, rồi chỉ đường kết quả của từng bài.]*

> Dạ, em xin trình bày phần hiệu chuẩn. Hiệu chuẩn nghĩa là: khi mô hình nói nguy cơ 20%, thì trong 100 người như vậy phải có khoảng 20 người thật sự gặp biến cố.
>
> AUC không cho biết điều này. AUC chỉ cho biết ai nguy cơ cao hơn ai.
>
> Trên biểu đồ, đường nét đứt là khớp hoàn hảo. Cả ba đường của nhóm em đều bám sát, và O/E lần lượt là **1,01, 1,02 và 1,00**. Bác sĩ có thể đọc con số này như một tỷ lệ thật.

**Dẫn sang:** "Mức khớp này được đo và chọn bằng cách nào?"

---

## Slide 15. Hiệu chuẩn: cách đo và cách chọn

**Hà, 0:55.** *[Chỉ nhanh bốn công thức, dừng lâu ở hai thanh đỏ. Không đọc công thức.]*

> Bên trái là bốn thước đo. Em chỉ xin nói ý chính: tất cả đều đo khoảng cách giữa xác suất dự đoán và thực tế.
>
> Em so ba cách: để nguyên, Platt và isotonic. P1 và P2 đã tốt sẵn nên để nguyên, P3 dùng Platt.
>
> Điều đáng nhớ nhất là hai thanh đỏ. Em đã thử trọng số lớp, một cách quen thuộc khi ca dương hiếm. AUC gần như không đổi, nhưng sai số Brier tăng từ **0,040 lên 0,158**, gần 4 lần. Nếu chỉ nhìn AUC thì không thể biết. Vì vậy nhóm em không dùng cách này.

**Dẫn sang:** "Xác suất đã đúng mức: vì sao mô hình đưa ra con số đó? Em xin mời bạn Khoẻ."

---

## Slide 16. Giải thích từng bệnh nhân bằng SHAP

**Khoẻ, 0:55.** *[Chỉ thẻ kết quả: thanh đỏ, thanh xanh. Sau đó chỉ bốn ô bên phải.]*

> Đây là thẻ kết quả của một ca. Đây là ca demo tổng hợp, không phải bệnh nhân thật. Nguy cơ là 29,9%. Thanh đỏ đẩy nguy cơ lên, như lactate và BUN cao; thanh xanh kéo nguy cơ xuống. Cộng các đóng góp lại thì ra đúng dự đoán của mô hình.
>
> Nhưng lời giải thích cũng có thể sai, nên em kiểm bằng bốn phép. Ví dụ, che năm yếu tố hàng đầu thì dự đoán đổi mạnh gấp **6,1 lần** so với che ngẫu nhiên. Và 35 trên 41 yếu tố có chiều tác động khớp với y văn.

**Dẫn sang:** "Lời giải thích đúng hôm nay, còn khi dữ liệu thay đổi thì sao? Em xin mời bạn Chiến."

---

## Slide 17. Phát hiện thay đổi dữ liệu

**Chiến, 1:15.** *[Chỉ đường đi lên bên trái, ô 3,79 → 8,01%, rồi ba thanh góc dưới bên phải.]*

> Dạ, em xin trình bày phần thay đổi theo thời gian, thường gọi là drift. Em huấn luyện một mô hình phụ để phân biệt dữ liệu mới với dữ liệu cũ. Nếu phân biệt được thì dữ liệu đã đổi. AUC của nó tăng tới **0,99**, tức là đổi rất mạnh. Tỷ lệ tử vong P1 cũng tăng từ 3,79% lên 8,01%.
>
> Ngoài thay đổi chậm còn có sự cố đột ngột, như mất cột hay sai đơn vị. Em thử 170 sự cố mô phỏng trên dữ liệu giả. Cổng chất lượng ban đầu bắt được 35,3%, cách của nhóm em bắt được **99,4%**. Vì kịch bản do nhóm tự thiết kế, con số này nên được xem là mức cao nhất có thể đạt.
>
> Bộ giám sát này đã nối vào pipeline: lô lỗi bị chặn trước khi tới mô hình, kèm nguyên nhân và cách khắc phục.

**Dẫn sang:** "Dữ liệu đã đổi: mô hình có còn dùng được không?"

---

## Slide 18. Phát hiện thay đổi mô hình và cách bảo trì

**Chiến, 0:55.** *[Chỉ ba đường từ trên xuống, rồi ba dòng màu góc dưới bên phải.]*

> Dạ, còn dùng được, nhưng cần chỉnh. Em cho mô hình học dữ liệu tới năm 2013 rồi thử trên các năm sau. Khả năng xếp hạng vẫn giữ, ROC-AUC 0,833. Nhưng O/E lên **1,26**: thực tế nhiều ca tử vong hơn dự đoán 26%.
>
> Em so ba cách bảo trì. Chỉ chỉnh lại một hệ số chặn đã đưa O/E về **1,16**, tốt hơn cả huấn luyện lại là 1,20.
>
> Vì vậy nguyên tắc của nhóm em là: xác suất lệch thì hiệu chỉnh trước; chỉ khi xếp hạng cũng giảm, như ở P2, mới bổ sung đặc trưng và học lại.

**Dẫn sang:** "Mô hình ổn trên tổng thể, vậy có ổn với từng nhóm bệnh nhân?"

---

## Slide 19. Nhất quán giữa các nhóm bệnh nhân

**Chiến, 0:45.** *[Chỉ đường nét đứt đỏ, rồi ô 42 → 6, cuối cùng là bảng Trước, Sau.]*

> Em kiểm mô hình trên 13 cách chia nhóm: giới, tuổi, bảo hiểm, có nằm ICU hay không, và các nhóm khác.
>
> So nhiều nhóm như vậy thì thế nào cũng có chênh lệch do ngẫu nhiên. Em dùng hiệu chỉnh Holm để loại chúng, và từ **42 chênh lệch chỉ còn 6**, trong đó 5 thuộc về P2.
>
> Với nhóm lệch nhất ở P1, O/E là 1,48. Hiệu chuẩn riêng cho nhóm đó thì về 1,00. Chủng tộc và bảo hiểm chỉ dùng để kiểm tra, không đưa vào mô hình.

**Dẫn sang:** "Còn những bệnh nhân bị thiếu xét nghiệm thì sao?"

---

## Slide 20. Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn"

**Chiến, 0:55.** *[Chỉ ô 1,78, rồi ô 2,5%, sau đó khung Nguyên nhân.]*

> Đây là phát hiện nhóm em thấy đáng lo nhất. Khi em che đi những giá trị xấu nhất, O/E lên tới **1,78**. Tức là mô hình đánh giá thấp nguy cơ ở chính những ca nặng.
>
> Nguyên nhân nằm ở dữ liệu. Trong bệnh viện, người nhẹ thường không được làm xét nghiệm. Nhóm thiếu xét nghiệm chính chỉ tử vong 2,5%, so với 4,9% chung. Mô hình học được rằng "thiếu xét nghiệm nghĩa là ổn".
>
> AUC không báo lỗi này. Vì vậy, ca thiếu xét nghiệm chính luôn được gắn cờ cho người xem.

**Dẫn sang:** "Ca có cờ phải chuyển cho người: người duyệt xem ca nào trước? Em xin mời bạn Hà."

---

## Slide 21. Xem xét thủ công: hàng đợi vừa sức người duyệt

**Hà, 0:50.** *[Chỉ dãy năm bước phía trên, ô 50,5%, rồi điểm 54,9% trên biểu đồ.]*

> Có bảy lý do để gắn cờ một ca. Nhưng nếu bật hết, **50,5%** số ca bị gắn cờ. Không khoa nào duyệt nổi.
>
> Vì vậy em không đặt ngưỡng cố định, mà xếp hạng theo nguy cơ rồi lấy đúng số ca mà khoa có thể xem. Kết quả trên tập test: chỉ xem 10% số ca đã gặp **54,9%** số ca tử vong, trong khi chọn ngẫu nhiên chỉ gặp 10%.
>
> Hệ thống không tự đóng ca nào. Quyết định cuối cùng luôn là của người duyệt, và mọi lần thay đổi đều được ghi nhật ký.

**Dẫn sang:** "Trong các ca đó, ca nào được coi là tin cậy thấp?"

---

## Slide 22. Xem xét thủ công: ca nào là "tin cậy thấp"?

**Hà, 1:00.** *[Chỉ hai dấu tích xanh, rồi hai ô 0,62 và 0,91.]*

> Nhóm em dùng conformal. Phương pháp này cho mô hình được nói "tôi không chắc" khi không loại được kết cục nào, mà vẫn bao phủ đúng khoảng 90% số ca, kể cả ở lớp tử vong hiếm.
>
> Cờ này có tác dụng thật. Ở ca có cờ, ROC-AUC chỉ **0,62**; ở ca không có cờ là **0,91**. Tức là mô hình biết mình yếu ở đâu.
>
> Em cũng kiểm từng lý do gắn cờ. Hai lý do có tác dụng rõ, bốn lý do còn lại thì chưa, và nhóm em báo cáo đúng như vậy. Riêng cờ thiếu xét nghiệm vẫn được giữ vì an toàn.

**Dẫn sang:** "Tất cả các bước trên hiện ra trước mắt bác sĩ như thế nào? Em xin mời bạn Chiến."

---

## Slide 23. Hệ thống demo: màn hình dự đoán cho bác sĩ

**Chiến, 0:50.** *[Chỉ theo số 1 đến 5 bên phải. Nếu demo trực tiếp thì mở web từ đây, theo kich_ban_demo.md.]*

> Đây là màn hình bác sĩ dùng. Bác sĩ nhập thông tin một ca, hoặc tải phiếu xét nghiệm PDF để hệ thống điền sẵn, rồi bấm Dự đoán.
>
> Những phần các bạn vừa trình bày đều nằm ở đây: xác suất đã hiệu chuẩn, mức tin cậy kèm lý do, năm yếu tố ảnh hưởng nhất, và trạng thái chuyển xem xét thủ công. Ca trong ảnh có mức tin cậy thấp, nên hệ thống tự đưa vào hàng đợi.
>
> Ảnh chụp ứng dụng chạy với mô hình demo và ca tổng hợp.

**Dẫn sang:** "Một ca là vậy, còn cả khoa mỗi ngày thì sao?"

---

## Slide 24. Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt

**Chiến, 0:40.** *[Chỉ màn hình bên trái, rồi màn hình bên phải.]*

> Với cả khoa, đầu ngày chỉ cần tải lên một file danh sách bệnh nhân và chọn số ca có thể xem. Hệ thống xếp hạng và ghi rõ lý do của từng ca.
>
> Bên phải là hàng đợi của người duyệt. Mỗi ca đi từ chờ xem, đang xem, tới đã duyệt, hoặc chuyển lên cấp trên. Mọi thay đổi vào nhật ký và không sửa lại được.

**Dẫn sang:** "Nhìn lại cả hệ thống, dự án đã đạt được gì? Em xin mời bạn Chưởng tổng kết."

---

## Slide 25. Kết luận

**Chưởng, 1:15.** *[Chỉ lần lượt bốn ô số. Khi nói hạn chế thì nhìn thầy cô, nói thẳng.]*

> Quay lại câu hỏi ban đầu: ca nào cần xem trước, và tin được đến đâu? Nhóm em xin trả lời bằng bốn ý.
>
> Một, dữ liệu mà một máy không kham nổi đã được xử lý bằng Spark, nhanh hơn 3,51 lần khi dùng 8 lõi. Hai, xác suất khớp với thực tế, và mô hình hơn các thang điểm lâm sàng đã so. Ba, trong tám loại lỗi nhóm em kiểm, năm loại đã xảy ra thật và đều bị phát hiện, mà AUC không hề báo. Bốn, chỉ xem 10% số ca đã gặp hơn một nửa số ca tử vong.
>
> Hạn chế là dữ liệu từ một bệnh viện, EMR mới đo hai điểm, P2 còn thấp, và chưa có bác sĩ dùng thử. Hướng tiếp theo là kiểm định ở bệnh viện khác, kể cả dữ liệu Việt Nam.

**Kết:** "Nhóm em xin cảm ơn thầy cô đã lắng nghe, và xin nhận câu hỏi."

---

## Gợi ý trả lời câu hỏi

Người phụ trách phần nào thì trả lời phần đó, trong khoảng 30 giây. Mở slide liên quan lên rồi mới trả lời. Không biết thì nói thật: "Dạ, phần này nhóm em chưa làm, hướng xử lý sẽ là…".

| Câu hỏi | Slide | Trả lời | Ý trả lời |
|---|---|---|---|
| Vì sao cần Spark? | 7 | Hùng | pandas hết bộ nhớ sau 244,9 giây khi mới nạp labevents. Spark cần cho pipeline; phần web thì một máy là đủ. |
| Vì sao 8 lõi chỉ nhanh 3,51 lần? | 9 | Hùng | Khoảng 18% công việc chạy tuần tự, theo định luật Amdahl thì có giới hạn. |
| Làm sao biết không rò rỉ dữ liệu? | 4, 6 | Chưởng | Chỉ dùng kết quả đã lưu trước mốc dự đoán; chia tập theo bệnh nhân; cổng chất lượng kiểm nguồn gốc cột trước khi ghi Gold. |
| Vì sao chia theo bệnh nhân? | 13 | Khoẻ | Một người nhập viện nhiều lần sẽ lọt vào cả tập huấn luyện và tập test, làm kết quả cao hơn thực tế. |
| Vì sao không dùng học sâu? | 10 | Khoẻ | Với dữ liệu bảng cỡ này, cây tăng cường thường tốt hơn và giải thích được. Nhóm chưa chạy mạng nơ-ron để so. |
| P2 thấp thì sao? | 12, 13 | Khoẻ | 0,681 nằm trong khoảng 0,60 đến 0,72 mà các nghiên cứu thường đạt. Tái nhập viện phụ thuộc nhiều yếu tố ngoài bệnh án. |
| Vì sao không dùng trọng số lớp? | 15 | Hà | Brier tăng 2 đến 4 lần, xác suất cao hơn thực tế. Nhóm xử lý lớp hiếm bằng PR-AUC và ngưỡng. |
| Mô hình cũ đi thì làm gì? | 18 | Chiến | Chỉ lệch xác suất thì hiệu chỉnh; xếp hạng cũng giảm thì bổ sung đặc trưng và học lại. |
| Gặp lô dữ liệu lỗi thì hệ thống làm gì? | 6, 17 | Chưởng | Chặn lô đó, Gold cũ giữ nguyên, API dùng tiếp mô hình cũ. Trang quản trị Giám sát dữ liệu ghi nguyên nhân, tác động và cách khắc phục. |
| Bộ giám sát đã chạy trên dữ liệu thật chưa? | 17 | Chiến | Chưa. Đã chạy trọn pipeline trên MIMIC giả với lỗi gài sẵn: bốn lần gài đều bị chặn, lô sạch sau đó vẫn qua. Bước tiếp theo là chạy trên MIMIC-IV thật. |
| 99,4% có phải trên dữ liệu thật không? | 17 | Chiến | Không. Đó là 170 sự cố mô phỏng trên dữ liệu giả, do nhóm tự thiết kế, nên xem là cận trên. |
| 54,9% đo trên tập nào? | 21 | Hà | Trên tập test. Trên tập phát triển là 50,9%. |
| Conformal để làm gì? | 22 | Hà | Cho biết ca nào mô hình không phân định được, với độ phủ khoảng 90% ở từng lớp. |
| Đã dùng ở bệnh viện chưa? | 25 | Chưởng | Chưa. Đây là nguyên mẫu nghiên cứu; bước tiếp theo là kiểm định ngoài và thử cùng bác sĩ. |
