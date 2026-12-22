# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Kịch bản cho 25 slide trong `HeartGuard_AI_Nhom11.pptx`. Mỗi slide có ba phần tách riêng:

- **1. Phân tích kĩ:** trên slide có gì, nhóm làm từng bước thế nào, ý nghĩa và vì sao. Đọc để hiểu phần mình, không đọc ra.
- **2. Lời thuyết trình:** lời nói nguyên văn. Chữ in **đậm** là số cần nhấn; chữ trong ngoặc *[như thế này]* là chỉ dẫn. Nói xong câu **Dẫn sang** mới bấm slide sau.
- **3. Câu hỏi thầy có thể hỏi:** câu trả lời ngắn, có số liệu và có nêu giới hạn.

Tổng thời gian nói khoảng **37 phút** ở tốc độ 130 từ mỗi phút, chưa tính demo trực tiếp và hỏi đáp.

## Phân công

| Người nói | Slide | Thời gian nói |
|---|---|---|
| Chưởng | 1–6, 25 | 9:15 |
| Hùng | 7–9 | 4:45 |
| Khoẻ | 10–13, 16 | 7:40 |
| Hà | 14–15, 21–22 | 6:05 |
| Chiến | 17–20, 23–24 | 8:55 |

## Mạch của bài

| Slide | Tiêu đề | Người nói | Thời gian |
|---|---|---|---|
| 1 | Bìa | Chưởng | 0:50 |
| 2 | Bố cục bài thuyết trình | Chưởng | 0:50 |
| 3 | Bài toán: ca nào cần ưu tiên, và tin được đến đâu? | Chưởng | 1:25 |
| 4 | Ba bài toán dự đoán trên một cohort suy tim | Chưởng | 1:35 |
| 5 | Các phương pháp hiện có và khoảng trống | Chưởng | 1:05 |
| 6 | Kiến trúc hệ thống | Chưởng | 1:40 |
| 7 | Workload: 606,6 triệu dòng, một máy không kham nổi | Hùng | 1:30 |
| 8 | Xử lý phân tán: lọc trước, join sau | Hùng | 1:45 |
| 9 | Xử lý phân tán: mở rộng theo lõi và theo máy | Hùng | 1:30 |
| 10 | Các mô hình và lý do chọn | Khoẻ | 1:45 |
| 11 | Huấn luyện và so sánh ba họ mô hình | Khoẻ | 1:35 |
| 12 | So với thang điểm lâm sàng đang dùng | Khoẻ | 1:20 |
| 13 | Đánh giá: tập test mở đúng một lần | Khoẻ | 1:20 |
| 14 | Hiệu chuẩn: xác suất có đúng mức không? | Hà | 1:15 |
| 15 | Hiệu chuẩn: cách đo và cách chọn | Hà | 1:40 |
| 16 | Giải thích từng bệnh nhân bằng SHAP | Khoẻ | 1:40 |
| 17 | Phát hiện thay đổi dữ liệu | Chiến | 2:00 |
| 18 | Phát hiện thay đổi mô hình và cách bảo trì | Chiến | 1:25 |
| 19 | Nhất quán giữa các nhóm bệnh nhân | Chiến | 1:25 |
| 20 | Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn" | Chiến | 1:35 |
| 21 | Xem xét thủ công: hàng đợi vừa sức người duyệt | Hà | 1:30 |
| 22 | Xem xét thủ công: ca nào là "tin cậy thấp"? | Hà | 1:40 |
| 23 | Hệ thống demo: màn hình dự đoán cho bác sĩ | Chiến | 1:20 |
| 24 | Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt | Chiến | 1:10 |
| 25 | Kết luận | Chưởng | 1:50 |

## Cách dùng kịch bản

1. **Đọc phần Phân tích kĩ trước.** Hiểu cách làm rồi thì quên lời vẫn tự nói tiếp được. Sau đó che lại, thử giải thích bằng lời của mình.
2. **Nói với thầy cô, không đọc slide.** Chỉ vào màn hình khi có chỉ dẫn, chỉ xong thì quay lại.
3. **Mỗi con số đi kèm một phép so sánh:** 54,9% so với khoảng 10% nếu chọn ngẫu nhiên.
4. **Khi bị hỏi về cách làm,** nêu theo thứ tự: vấn đề, cách làm, con số kiểm chứng, giới hạn. Không biết thì nói thật là nhóm chưa làm.
5. **Khi cần rút ngắn,** ở slide 5, 6, 10, 12, 16, 17, 23, 24 chỉ nói đoạn đầu, các đoạn có số in đậm và câu dẫn. Làm vậy còn khoảng 30 phút.

## Những điểm đặc trưng của dự án

Đây là phần cả nhóm cần thuộc. Khi thầy hỏi "dự án này có gì riêng", chọn một trong tám điểm dưới đây rồi nói theo thứ tự: cách thường làm, cách của nhóm, con số chứng minh.

| Điểm đặc trưng | Cách thường làm | Cách của nhóm | Bằng chứng | Slide |
|---|---|---|---|---|
| Đúng thời điểm | Lọc theo giờ lấy mẫu | Lọc theo cả giờ lấy mẫu và giờ kết quả vào hệ thống, rồi lần ngược từng giá trị để kiểm | Còn giá trị từ tương lai thì không ghi Gold | 3, 6, 8 |
| Không mất dữ liệu trong im lặng | Giá trị không phải số thì coi là thiếu | Đọc được "<0.01" và gắn cờ | Khôi phục 24.073 phép đo troponin T | 8 |
| Tối ưu Spark có đo | Bật tối ưu rồi tin là nhanh | Tắt từng tối ưu, đo lại ba lần, báo cả cái không có ích | Broadcast 28%; AQE không giúp | 8, 9 |
| Chọn mô hình bằng luật | Lấy mô hình điểm cao nhất | Luật đặt trước, bootstrap ghép cặp theo bệnh nhân | P2: hai mô hình hoà, nhóm nói là hoà | 11 |
| Xác suất dùng được | Báo cáo AUC | Đo và chọn cách hiệu chuẩn | O/E 1,00–1,02 | 13–15 |
| Tám lớp kiểm chứng | Đánh giá một lần ở cuối | Mỗi loại lỗi có một phép đo riêng | 5 trên 8 loại lỗi đã gặp thật và bị bắt | 14–22, 25 |
| Máy biết nói "không chắc" | Ca nào cũng trả lời như nhau | Cờ conformal, đo lại từng lý do | ROC-AUC 0,62 ở ca có cờ, 0,91 ở ca không cờ | 22 |
| Vừa sức người duyệt | Gắn cờ mọi ca vượt ngưỡng | Xếp hàng theo số ca khoa xem được | Xem 10% gặp 54,9% ca tử vong | 21, 24 |

**Sợi chỉ xuyên suốt:** ở mỗi khâu, nhóm hỏi "nếu khâu này sai thì có gì báo cho mình biết không?". Nếu không có gì báo, nhóm làm thêm một phép đo. Vì vậy đề tài không dừng ở mô hình dự đoán, mà là một hệ thống tự kiểm tra mình.

## Dữ liệu nói gì về một bệnh nhân

114 đặc trưng của P1 gồm bốn nhóm. Mỗi nhóm trả lời một câu hỏi mà bác sĩ cũng hỏi khi nhận bệnh.

| Nhóm | Số cột | Gồm những gì | Ý nghĩa |
|---|---|---|---|
| Nhân khẩu, nhập viện | 6 | Tuổi, giới, kiểu nhập viện, nơi chuyển đến, qua cấp cứu, vào ICU trong 24 giờ | Người này là ai, vào viện gấp đến mức nào? |
| Tiền sử | 16 | Số lần nhập viện 365 ngày, số lần vì suy tim, số ngày từ lần ra viện trước, tám bệnh nền, bốn chỉ số ngoại trú | Bệnh đã kéo dài và nặng đến đâu? |
| Xét nghiệm | 81 | 20 loại × (đầu, thấp nhất, cao nhất, cờ thiếu), cộng tổng số lần xét nghiệm | Các cơ quan đang hoạt động ra sao? |
| Sinh hiệu ICU | 11 | Nhịp tim, huyết áp, nhịp thở, SpO2, nhiệt độ, cờ thiếu | Lúc này có ổn định không? |

**Vì sao mỗi xét nghiệm lấy ba giá trị?** Giá trị đầu cho biết tình trạng lúc vào. Thấp nhất và cao nhất cho biết đã có lúc nào nguy hiểm chưa. Hai người có cùng giá trị đầu vẫn có thể diễn biến rất khác nhau.

**Vài xét nghiệm nên nhớ:** NT-proBNP phản ánh mức căng của tim; troponin T là dấu hiệu tổn thương cơ tim; creatinine và BUN cho biết thận, cơ quan dễ bị kéo theo khi tim yếu; lactate tăng khi mô thiếu oxy; natri và albumin thấp thường đi cùng bệnh nặng.

**P2 và P3 có 146 đặc trưng** vì dự đoán lúc ra viện, khi đã biết thêm: số ngày nằm viện, nơi ra viện, bệnh kèm của lần này và xét nghiệm cuối trước khi về.

**Mô hình P1 dựa nhiều nhất vào đâu?** Theo SHAP là tuổi, số lần xét nghiệm trong 24 giờ, có sinh hiệu ICU hay không, vào ICU sớm, rồi tới bạch cầu, RDW, albumin. Hai yếu tố đứng thứ hai và thứ ba không phải chỉ số cơ thể, mà là dấu vết của việc bác sĩ đã lo cho ca đó tới mức nào. Đây là gốc của lỗi "thiếu = ổn" ở slide 20.

## Slide 1. Bìa

**Chưởng, 0:50.** *[Đứng giữa, nhìn thầy cô, chưa chỉ màn hình.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm gì, vì sao |
|---|---|
| "Nguy cơ đáng tin cậy" | Đây là chữ khoá của đề tài. Mỗi dự đoán đi kèm xác suất đã kiểm hiệu chuẩn, lý do và cờ báo khi không chắc. |
| "Pipeline Spark phân tán" | Toàn bộ xử lý dữ liệu viết bằng PySpark, thư mục `data_spark/`. Cùng một mã chạy trên máy cá nhân, EC2 và cụm EMR. |
| MIMIC-IV v3.1 | Bệnh án thật đã khử định danh của một bệnh viện ở Boston, truy cập theo thoả thuận PhysioNet. Nhóm không đưa dữ liệu bệnh nhân lên GitHub hay lên web. |

**Ý nghĩa, và vì sao làm như vậy**

- **"Nguy cơ" khác "chẩn đoán".** Hệ thống không nói bệnh nhân bị gì. Nó ước lượng khả năng xảy ra một biến cố trong khoảng thời gian định trước.
- **"Đáng tin cậy" có ba nghĩa đo được:** xác suất đúng mức, lý do kiểm chứng được, và biết báo khi không chắc. Ba nghĩa này ứng với slide 14, 16 và 22.
- **Tên đề tài nối hai lĩnh vực.** Dữ liệu lớn quyết định có làm được hay không; độ tin cậy quyết định có nên dùng hay không.

### 2. Lời thuyết trình

> Kính chào thầy cô. Nhóm 11 xin trình bày đề tài HeartGuard AI: hệ thống dự đoán nguy cơ cho bệnh nhân suy tim, xây dựng trên bộ bệnh án MIMIC-IV và xử lý bằng Apache Spark trên AWS.
>
> Chữ quan trọng nhất trong tên đề tài là "đáng tin cậy". Nhiều mô hình cho ra được một con số. Phần khó hơn, cũng là phần nhóm em dành nhiều công sức nhất, là chứng minh con số đó tin được đến đâu, và báo cho bác sĩ biết khi nào không nên tin.

**Dẫn sang:** "Em xin đi nhanh qua bố cục bài trình bày."

### 3. Câu hỏi thầy có thể hỏi

- **Đề tài khác gì các bài dự đoán suy tim khác?** Phần khác không nằm ở thuật toán. Nhóm xây một quy trình từ dữ liệu thô tới người duyệt, và ở mỗi khâu có một phép đo để biết khâu đó có sai không.
- **Vì sao chọn suy tim?** Bệnh phổ biến, hay tái phát, tỷ lệ tử vong và tái nhập viện cao. MIMIC-IV có hơn 80 nghìn lượt nhập viện suy tim, đủ để học và đánh giá.
- **MIMIC-IV là gì, có hợp pháp không?** Bộ bệnh án đã khử định danh của một bệnh viện ở Boston, dùng theo thoả thuận PhysioNet. Dữ liệu chỉ nằm trên S3 riêng của nhóm, kho mã chỉ có số liệu tổng hợp.

## Slide 2. Bố cục bài thuyết trình

**Chưởng, 0:50.** *[Lướt tay từ mục 1 xuống mục 6, không đọc dòng chữ nhỏ.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Ý nghĩa |
|---|---|
| Mục 1 đến 3 | Từ câu hỏi lâm sàng, tới dữ liệu, tới mô hình: đúng thứ tự nhóm đã làm. |
| Mục 4 và 5 | Phần kiểm chứng, chiếm 10 trên 25 slide, vì đây là trọng tâm đề tài. |
| Mục 6 | Mọi kết quả ở trên được đưa vào một ứng dụng chạy được. |

**Ý nghĩa, và vì sao làm như vậy**

- **Thứ tự các phần là một chuỗi phụ thuộc.** Dữ liệu sai thì mô hình sai, mô hình chưa hiệu chuẩn thì xác suất vô nghĩa, và chưa có người duyệt thì chưa dùng được.
- **Phần kiểm chứng dài hơn phần mô hình.** Đánh giá và độ tin cậy chiếm 10 slide, mô hình chỉ 3. Tỷ lệ này phản ánh đúng quan điểm của nhóm: huấn luyện là phần ngắn, chứng minh là phần dài.

### 2. Lời thuyết trình

> Bài có sáu phần, đi đúng theo đường đi của dữ liệu. Nhóm em bắt đầu từ câu hỏi của bác sĩ, sau đó là kiến trúc và cách xử lý hơn sáu trăm triệu dòng dữ liệu, rồi tới huấn luyện và so sánh mô hình.
>
> Phần dài nhất là đánh giá, hiệu chuẩn và độ tin cậy, vì đó là nơi nhóm em tìm ra những lỗi mà điểm số thông thường không báo. Cuối cùng là hệ thống demo, nơi các kết quả này tới tay người dùng.

**Dẫn sang:** "Em bắt đầu từ câu hỏi của bác sĩ: ca nào cần xem trước?"

### 3. Câu hỏi thầy có thể hỏi

- **Phần nào là khó nhất?** Phần độ tin cậy. Huấn luyện thì có thư viện sẵn, còn tìm ra chỗ một con số đẹp mà không đáng tin thì phải tự nghĩ phép đo, như lỗi troponin ở slide 8 hay lỗi "thiếu = ổn" ở slide 20.
- **Năm người chia việc thế nào?** Chưởng: kiến trúc, pipeline tạo Gold, cổng chất lượng, giám sát dữ liệu, AWS. Hùng: nạp dữ liệu và đo hiệu năng Spark. Khoẻ: mô hình và SHAP. Hà: cohort, nhãn, thang điểm, hiệu chuẩn, duyệt ca. Chiến: nhóm bệnh nhân, thay đổi theo thời gian, API và web.

## Slide 3. Bài toán: ca nào cần ưu tiên, và tin được đến đâu?

**Chưởng, 1:25.** *[Chỉ khung câu hỏi, rồi ba cột từ trái sang phải, cuối cùng là ba điểm khó.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Đầu vào: 114–146 đặc trưng | P1 có 114, P2 và P3 có 146 đặc trưng. Danh sách cột được khoá trong `contracts/gold_schema_p1.json`, `p2`, `p3`. Thừa hoặc thiếu một cột là pipeline dừng. |
| Chỉ dữ liệu có trước mốc | Mỗi phép đo có hai mốc giờ: `charttime` là lúc lấy mẫu, `storetime` là lúc kết quả vào hệ thống. Nhóm lọc theo cả hai, vì mẫu lấy lúc 23 giờ mà 2 giờ sáng hôm sau mới có kết quả thì bác sĩ chưa biết. |
| Tối đa PR-AUC | Ca dương hiếm. ROC-AUC vẫn cao dù mô hình báo nhầm nhiều, còn PR-AUC tụt ngay. |
| Ràng buộc O/E gần 1 | O/E là số ca thực tế chia cho số ca dự đoán. Ràng buộc này giữ cho xác suất dùng được, không chỉ để xếp hạng. |
| Đầu ra bốn phần | API trả đủ trong một lần gọi: xác suất, mức nguy cơ, yếu tố giải thích và cờ kèm lý do. |

**Cách làm từng bước**

1. Đổi câu hỏi của bác sĩ thành bài toán phân loại: một lượt nhập viện, một mốc dự đoán, một nhãn 0 hoặc 1.
2. Chốt mốc dự đoán trước, rồi mới xét cột nào được phép dùng. Làm ngược lại rất dễ rò rỉ.
3. Chọn chỉ số theo đặc điểm dữ liệu: lớp hiếm thì dùng PR-AUC, cần xác suất thì ràng buộc O/E.
4. Xác định đầu ra theo việc bác sĩ cần làm, không theo thứ mô hình trả ra được.

**Ý nghĩa, và vì sao làm như vậy**

- **Ba câu hỏi trong khung trên cùng là khung của cả đề tài.** "Bao nhiêu" được trả lời bằng xác suất đã hiệu chuẩn, "vì sao" bằng SHAP, "có cần xem lại không" bằng cờ và hàng đợi.
- **Vì sao tối đa PR-AUC mà vẫn ràng buộc O/E?** PR-AUC lo thứ hạng: ca nặng có đứng trên không. O/E lo độ lớn: con số có đúng mức không. Đạt một mà hỏng cái còn lại thì bác sĩ vẫn quyết định sai.
- **Rò rỉ nguy hiểm vì nó làm kết quả đẹp lên.** Lỗi thông thường làm điểm giảm nên dễ thấy. Rò rỉ làm điểm tăng, và chỉ lộ ra khi đem dùng thật.
- **Bốn đầu ra là bốn hành động.** Xác suất để so sánh, mức nguy cơ để phân luồng, yếu tố để kiểm tra lại bệnh nhân, cờ để gọi người xem.

### 2. Lời thuyết trình

> Suy tim ảnh hưởng hơn 60 triệu người trên thế giới. Trong một khoa có nhiều bệnh nhân cùng lúc, bác sĩ phải chọn theo dõi sát ai. Vì vậy nhóm em đặt câu hỏi: nguy cơ của người này là bao nhiêu, vì sao, và có cần người xem lại không?
>
> Đầu vào là những gì bệnh viện đã biết: tiền sử, xét nghiệm, sinh hiệu, gồm 114 đến 146 đặc trưng cho mỗi lượt nhập viện. Đầu ra không phải một con số, mà gồm bốn thứ: xác suất, mức nguy cơ, năm yếu tố giải thích, và cờ chuyển cho người.
>
> Bài toán khó ở ba điểm. Thứ nhất là quy mô: **606,6 triệu dòng**. Thứ hai là rò rỉ thời gian: một xét nghiệm lấy mẫu trước giờ dự đoán nhưng trả kết quả sau đó thì mô hình không được dùng, vì lúc ấy bác sĩ cũng chưa biết. Thứ ba, một mô hình xếp hạng rất tốt vẫn có thể nói sai mức xác suất.

**Dẫn sang:** "Câu hỏi này được tách thành những bài toán cụ thể nào?"

### 3. Câu hỏi thầy có thể hỏi

- **Làm sao chắc chắn không rò rỉ?** Có ba lớp. Một là lọc theo `charttime` và `storetime` khi tạo đặc trưng. Hai là danh sách cột cấm trong hợp đồng, như ngày ra viện hay ngày mất. Ba là kiểm tra nguồn gốc: `quality.py` lần ngược từng giá trị về sự kiện gốc và đếm số dòng đến từ tương lai; khác 0 là không cho qua.
- **Vì sao phân loại nhị phân mà không dự đoán thời gian sống?** Bác sĩ quyết định tại mốc cố định: trong viện, 30 ngày, 90 ngày. Phân loại trả lời thẳng câu đó và dễ hiệu chuẩn. Phân tích sống còn là hướng mở rộng hợp lý.
- **Vì sao không dùng độ chính xác (accuracy)?** Ở P1, đoán "không ai tử vong" đã đúng hơn 95% nhưng vô dụng. Vì vậy nhóm không dùng accuracy.

## Slide 4. Ba bài toán dự đoán trên một cohort suy tim

**Chưởng, 1:35.** *[Chỉ vòng tròn trên từng thanh thời gian, rồi cột tỷ lệ dương, cuối cùng là ba ô phía dưới.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 80.746 lượt, 31.423 bệnh nhân | `cohort.py` lọc qua bốn bước: 546.028 lượt, giữ lượt có mã suy tim ICD-9 hoặc ICD-10 còn 80.767, bỏ 21 lượt sai giờ ra vào, kiểm tuổi từ 18. |
| P1: 73.768 lượt, mốc giờ 24 | Bỏ thêm 6.978 lượt đã ra viện hoặc tử vong trước giờ 24. Giữ lại là đoán chuyện đã xảy ra. |
| P2: 72.666 lượt, mốc ra viện | Tái nhập viện chỉ tính lượt không có kế hoạch. Bỏ ca chuyển viện, tự ý ra viện, về chăm sóc cuối đời, và ca mất trong 30 ngày mà chưa kịp nhập lại. |
| P3: 75.285 lượt, mốc ra viện | Tử vong từ ngày 1 tới ngày 90 sau ra viện, theo ngày mất trong bảng `patients`. |
| 70/15/15, khoá SHA256 | `ml/common/split.py` chia theo người, seed 42, cân bằng tỷ lệ ca dương. Danh sách được băm; ai sửa một mã bệnh nhân thì chương trình báo lỗi. |

**Cách làm từng bước**

1. Đọc bảng nhập viện, bệnh nhân và chẩn đoán từ Silver.
2. Giữ lượt có mã suy tim ở bất kỳ vị trí chẩn đoán nào, vì suy tim thường là bệnh kèm. Có 15.105 lượt suy tim là chẩn đoán chính.
3. Loại lượt sai giờ, kiểm tuổi, và dừng chương trình nếu một mã nhập viện xuất hiện hai lần.
4. Với từng bài, tính mốc dự đoán, loại ca không còn nguy cơ, rồi gán nhãn.
5. Chia bệnh nhân 70/15/15, cân bằng theo việc họ có ca dương hay không, băm danh sách và lưu vào cấu hình.

**Ý nghĩa, và vì sao làm như vậy**

- **Hai mốc thời gian là hai quyết định thật.** Ở giờ 24, bác sĩ quyết định theo dõi sát hay chuyển ICU. Lúc ra viện, bác sĩ quyết định cho về hay hẹn khám sớm.
- **Ba tỷ lệ dương nói lên ba độ khó khác nhau.** P1 4,86% là bài toán lớp hiếm. P2 24,49% nhiều ca dương hơn hẳn nhưng lại khó nhất. Nhiều ca dương không có nghĩa là dễ đoán: tín hiệu của việc tái nhập viện phần lớn nằm ngoài bệnh án.
- **0,049 là mốc số không của PR-AUC.** ROC-AUC có mốc ngẫu nhiên cố định là 0,5; PR-AUC thì mốc bằng tỷ lệ ca dương. Vì vậy PR-AUC 0,344 ở P1 tốt hơn 0,415 ở P2, dù con số nhỏ hơn.
- **Chia theo bệnh nhân là chống học thuộc.** Trung bình mỗi người có khoảng 2,6 lượt nhập viện. Nếu chia theo lượt, mô hình có thể nhận ra người quen thay vì học dấu hiệu bệnh.
- **Khoá SHA256 là cam kết.** Không ai, kể cả nhóm, có thể đổi tập test cho đẹp mà không để lại dấu vết.

### 2. Lời thuyết trình

> Từ hơn 546 nghìn lượt nhập viện, nhóm em lọc theo mã bệnh ICD, được **80.746 lượt** của 31.423 bệnh nhân suy tim. Trên nhóm này, nhóm em đặt ba bài toán, theo hai thời điểm bác sĩ thật sự phải quyết định.
>
> Ở giờ thứ 24, P1 dự đoán tử vong trong viện. Lúc ra viện, P2 dự đoán tái nhập viện trong 30 ngày, và P3 dự đoán tử vong trong 90 ngày. Vòng tròn là mốc dự đoán. Mô hình chỉ được thấy phần màu xám bên trái vòng tròn.
>
> Khi định nghĩa nhãn, nhóm em loại những ca làm sai câu hỏi. Ví dụ ở P1, 6.978 lượt đã kết thúc trước giờ 24 phải bỏ, vì khi đó không còn gì để dự đoán. Ở P2, nhập viện theo lịch hẹn không bị tính là tái nhập viện.
>
> Dữ liệu được chia 70/15/15 theo bệnh nhân, không theo lượt. Một người nhập viện năm lần thì cả năm lần nằm cùng một phía. P1 chỉ có **4,86%** ca tử vong, nên đoán ngẫu nhiên chỉ đạt PR-AUC 0,049. Đó là mốc để thầy cô so với các kết quả phía sau.

**Dẫn sang:** "Các bài toán này đã có những cách giải nào, và còn thiếu gì?"

### 3. Câu hỏi thầy có thể hỏi

- **Chọn cohort bằng mã ICD lúc ra viện có phải nhìn trước tương lai không?** Đây là một hạn chế nhóm đã kiểm. Chỉ xét người đã có chẩn đoán suy tim từ lần trước, ROC-AUC của P1 là 0,841, so với 0,842 trên toàn bộ. Kết luận không đổi.
- **Vì sao lấy mốc 24 giờ?** Đủ thời gian để có xét nghiệm đầu tiên, mà vẫn đủ sớm để can thiệp.
- **Bệnh nhân mất sau ra viện ở P2 thì sao?** Mất trong 30 ngày mà chưa nhập lại thì bị loại, vì không thể gọi là "không tái nhập". Nhóm nêu rõ đây là rủi ro cạnh tranh và đề xuất nhãn kết hợp "tái nhập hoặc tử vong".
- **Tái nhập ở bệnh viện khác có thấy không?** Không. MIMIC-IV chỉ có một bệnh viện, nên nhãn P2 có thể thấp hơn thực tế. Đây là giả định ghi trong báo cáo.

## Slide 5. Các phương pháp hiện có và khoảng trống

**Chưởng, 1:05.** *[Chỉ cột "Còn thiếu", sau đó cột cuối. Không đọc cả bảng.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm gì để lấp chỗ thiếu |
|---|---|
| Thang điểm lâm sàng | Không chỉ trích dẫn. Nhóm viết lại GWTG-HF, HOSPITAL và LACE trong `ml/baselines.py` theo bảng điểm bài gốc và chấm trên cùng bệnh nhân (slide 12). |
| Học máy trên bệnh án | Phần thường bị bỏ qua là hiệu chuẩn, nhóm con và drift. Nhóm viết riêng gói `trustworthy_ai/` cho các phần này. |
| MIMIC-Extract | Chạy trên một máy. Nhóm viết lại bằng Spark, và mỗi giá trị lần được về sự kiện gốc. |
| TRIPOD+AI | Là danh sách khuyến nghị. Nhóm biến thành bước chạy tự động trong `ml/trust/run.py`. |
| Giám sát drift | Ngưỡng cố định 0,25 không xét cỡ lô. Nhóm tính ngưỡng riêng cho từng cột và cỡ lô (slide 17). |

**Cách làm từng bước**

1. Liệt kê các nhóm giải pháp đang có và một đại diện cho mỗi nhóm.
2. Với mỗi nhóm hỏi: đã làm được gì, còn thiếu gì khi đem dùng thật?
3. Chuyển mỗi chỗ thiếu thành một phần việc có số đo.

**Ý nghĩa, và vì sao làm như vậy**

- **Đọc bảng theo cột "Còn thiếu".** Năm chỗ thiếu này trở thành năm phần việc của nhóm. Bảng vừa là tổng quan, vừa là bản thiết kế.
- **Thang điểm yếu vì được thiết kế để tính bằng tay.** Ít biến, điểm tròn, không có tương tác. Đó là lựa chọn hợp lý vào thời điểm đó, không phải lỗi.
- **Khoảng trống nằm ở chỗ nối giữa các khâu.** Từng phần như PSI, conformal hay SHAP đều đã có trong tài liệu. Điều ít thấy là chúng nằm chung một hệ thống, và kết quả phần này quyết định cách làm phần kia. Ví dụ: lỗi "thiếu = ổn" tìm ra ở phần độ bền đã trở thành một luật gắn cờ ở phần duyệt ca.

### 2. Lời thuyết trình

> Đã có nhiều hướng giải bài toán này, và mỗi hướng làm tốt một khâu. Thang điểm lâm sàng tính được ngay tại giường, nhưng ROC-AUC chỉ khoảng 0,60 đến 0,75. Nghiên cứu học máy đạt điểm cao hơn, nhưng ít báo cáo xác suất có đúng mức không, và mô hình có kém ở nhóm bệnh nhân nào không. Công cụ tiền xử lý MIMIC-Extract thì chạy trên một máy, khó mở rộng.
>
> Nhóm em không tuyên bố có một mô hình mạnh hơn hẳn. Khoảng trống nhóm em nhắm tới nằm ở chỗ nối: từ dữ liệu thô, tới mô hình, tới kiểm chứng, tới người duyệt, thành một quy trình trọn vẹn. Ở mỗi khâu đều có một phép đo để biết khâu đó đang đúng hay sai.

**Dẫn sang:** "Để lấp khoảng trống đó, hệ thống được thiết kế ra sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Sao không dùng luôn MIMIC-Extract?** Công cụ đó hướng tới ICU và chạy trên một máy. Nhóm cần cả bệnh nhân nằm khoa thường, cần kiểm giờ kết quả vào hệ thống, và cần mở rộng bằng Spark.
- **Vì sao cần chấm lại thang điểm thay vì trích số trong bài báo?** Số trong bài báo đo trên bệnh nhân khác. So hai số từ hai nhóm người khác nhau thì không biết chênh lệch do phương pháp hay do bệnh nhân.
- **Tám lớp kiểm chứng là những lớp nào?** Dữ liệu, rò rỉ, so sánh mô hình, hiệu chuẩn, giải thích, nhóm con, thay đổi theo thời gian, và xem xét thủ công.

## Slide 6. Kiến trúc hệ thống

**Chưởng, 1:40.** *[Đi theo mũi tên: khung trái từ trên xuống, dừng ở hai ô viền đỏ, sang khung phải phía trên, rồi khung phải phía dưới.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bronze | Tệp csv.gz gốc trên S3, chỉ đọc. Hỏng ở đâu cũng dựng lại được từ đây. |
| Silver | `bronze_to_silver.py` ép kiểu theo lược đồ khai báo sẵn, không để Spark tự đoán, rồi ghi Parquet. |
| Processed | `cohort.py` và `labels.py`: danh sách bệnh nhân và nhãn của P1, P2, P3. |
| Cổng chất lượng (viền đỏ) | `quality.py` kiểm hợp đồng cột, khoảng giá trị và nguồn gốc. Đặc trưng P1 ghi vào bản tạm trước; đạt mới được chuyển thành Gold chính thức. |
| Quan sát dữ liệu (viền đỏ) | `observability/gate.py` so lô mới với lô chuẩn theo sáu trụ cột: độ tươi, khối lượng, lược đồ, phân phối, nguồn gốc, pipeline. Lỗi nặng thì chặn, Gold cũ giữ nguyên. |
| Gói mô hình | Chứa mô hình, bộ hiệu chuẩn, năm mô hình fold, ngưỡng và luật gắn cờ, kèm `SHA256SUMS`. |
| API, PostgreSQL, Web | FastAPI nạp gói một lần khi khởi động và kiểm mã băm. API không bao giờ huấn luyện. |

**Cách làm từng bước**

1. Tệp gốc vào Bronze, không sửa.
2. `bronze_to_silver.py` ép kiểu, ghi Parquet vào Silver.
3. `pipeline_runner.py` chạy bốn bước: cohort, nhãn, đặc trưng, kiểm tra. Mỗi bước là một tiến trình riêng, hỏng bước nào dừng ở bước đó.
4. Kiểm tra đạt thì đổi tên bản tạm thành Gold và ghi `_manifest.json`: phiên bản mã, nguồn dữ liệu, thời gian.
5. Huấn luyện, kiểm chứng, đóng gói mô hình kèm mã băm, đưa lên S3.
6. API tải gói, kiểm mã băm, nạp một lần, phục vụ web.

**Ý nghĩa, và vì sao làm như vậy**

- **Ba lớp dữ liệu là ba mức tin cậy.** Bronze: nguyên trạng, chưa tin. Silver: đúng kiểu. Gold: đã qua kiểm tra, được phép cho mô hình học.
- **Hai chốt chặn bắt hai loại lỗi khác nhau.** Cổng chất lượng xét từng giá trị: có đúng cột, đúng khoảng, đúng thời gian không. Quan sát dữ liệu xét cả lô: từng dòng đều hợp lệ nhưng cả lô thiếu mất một nửa thì chỉ chốt này thấy.
- **Thà cũ mà đúng.** Lô mới lỗi thì Gold cũ vẫn được giữ. Trong y tế, dữ liệu chậm một ngày ít hại hơn dữ liệu sai.
- **Gói mô hình bất biến giúp truy vết.** Mỗi dự đoán lưu kèm phiên bản mô hình. Sau này có tranh cãi về một ca, nhóm dựng lại được đúng mô hình đã chấm ca đó.
- **Tách ba tầng vì ba nhịp khác nhau.** Dữ liệu chạy theo lô, huấn luyện chạy khi cần, ứng dụng chạy liên tục. Gộp lại thì phần nặng nhất sẽ kéo sập phần quan trọng nhất.

### 2. Lời thuyết trình

> Hệ thống có ba tầng. Bên trái là tầng dữ liệu, chạy bằng PySpark và lưu trên S3. Dữ liệu đi qua ba lớp. Bronze là bản gốc, chỉ đọc. Silver là Parquet đã ép đúng kiểu. Gold là bảng đặc trưng, mỗi dòng là một lượt nhập viện.
>
> Hai ô viền đỏ là hai chốt chặn. Với P1, bảng đặc trưng được ghi vào chỗ tạm trước. Chốt thứ nhất kiểm cột, khoảng giá trị và nguồn gốc thời gian. Chốt thứ hai so cả lô với lô chuẩn trước đó. Đạt cả hai thì bản tạm mới trở thành Gold chính thức. Không đạt thì Gold cũ được giữ nguyên.
>
> Phía trên bên phải là tầng mô hình, chạy theo lượt: chia tập, huấn luyện, kiểm chứng, rồi đóng gói. Mỗi gói có mã băm cho từng tệp.
>
> Phía dưới là ứng dụng chạy liên tục. Khi khởi động, API kiểm mã băm rồi mới nạp mô hình; tệp bị sửa thì từ chối nạp. API không huấn luyện và không chạm vào dữ liệu thô. Tách như vậy nên sự cố ở tầng dữ liệu không làm hỏng dự đoán đang phục vụ bác sĩ.

**Dẫn sang:** "Tầng đầu tiên là dữ liệu: khối lượng lớn đến mức nào? Em xin mời bạn Hùng."

### 3. Câu hỏi thầy có thể hỏi

- **Vì sao tách Bronze, Silver, Gold?** Đọc csv.gz chỉ dùng được một lõi cho mỗi tệp. Chuyển sang Parquet một lần thì mọi job sau đều đọc song song. Khi sửa công thức đặc trưng, nhóm chạy lại từ Silver, không phải từ đầu.
- **Bộ giám sát đã chạy trên dữ liệu thật chưa?** Chưa. Nhóm đã chạy trọn pipeline trên MIMIC giả với bốn lần gài lỗi: cả bốn đều bị chặn, lô sạch sau đó vẫn qua. Bản web đang triển khai trên EC2 cũng chưa có trang này.
- **Web chỉ chạy một máy, vậy Spark có thừa không?** Hai nửa có tải khác nhau. Nửa dữ liệu đọc hàng trăm triệu dòng nên cần Spark. Nửa phục vụ chấm từng ca nên một máy là đủ, và nhóm cố ý không dùng Spark ở đó.
- **Vì sao hai phần chỉ trao đổi qua S3?** Để chạy và cập nhật độc lập. Phần huấn luyện tắt hẳn thì web vẫn chạy. Muốn quay về mô hình cũ chỉ cần đổi biến phiên bản.

## Slide 7. Workload: 606,6 triệu dòng, một máy không kham nổi

**Hùng, 1:30.** *[Chỉ ô 606,6 triệu, hai thanh dài nhất, bảng nạp dữ liệu, cuối cùng là hai ô pandas và Spark.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 606,6 triệu dòng, 10 bảng | Đếm thật bằng `scaling.py sizes`. Chọn 10 trong 31 bảng vì chỉ các bảng này chứa thông tin mà ba bài toán cần. |
| 6,2 → 3,5 GB | csv.gz nén cả tệp, không chia nhỏ được nên mỗi tệp chỉ một tác vụ đọc. Parquet lưu theo cột, nhỏ hơn và chia được. |
| 1.918,5 giây | Bước nạp chỉ làm một lần. Bảng lớn được cắt thành nhiều tệp: 1 triệu dòng mỗi tệp với `labevents`, 2 triệu với `chartevents`, để bước sau đọc song song. |
| pandas hết bộ nhớ, 244,9 giây | Chạy thật trên cùng máy 32 GB. Hệ điều hành dừng tiến trình với mã −9 khi đang nạp `labevents`. |
| Spark 193,4 giây | Trung vị của ba lần chạy job đặc trưng P1 trên 8 lõi, đọc thẳng từ S3. |

**Cách làm từng bước**

1. Khai báo trước lược đồ từng bảng, không để Spark đoán kiểu, vì đoán phải đọc dữ liệu thêm một lượt và có thể đoán sai.
2. Đọc từng tệp csv.gz, ép kiểu.
3. Ghi Parquet, giới hạn số dòng mỗi tệp để bước sau chia đều việc.
4. Đếm số dòng và ghi thời gian từng bảng làm bằng chứng.
5. Chạy pandas trên cùng cỡ máy để đối chứng.

**Ý nghĩa, và vì sao làm như vậy**

- **606,6 triệu dòng là số phép đo, không phải số bệnh nhân.** Riêng sinh hiệu ICU chiếm 71%. Khó khăn là tìm vài triệu dòng liên quan trong hàng trăm triệu dòng.
- **Nén nhỏ không có nghĩa là nhẹ.** 6,2 GB trên đĩa, nhưng mở ra trong pandas thì một bảng đã vượt 32 GB. Kích thước tệp không cho biết có cần xử lý phân tán hay không; bộ nhớ khi tính mới cho biết.
- **Vì sao Parquet nhanh hơn?** Dữ liệu lưu theo cột, nên cần 5 cột thì chỉ đọc 5 cột. Mỗi khối ghi sẵn giá trị nhỏ nhất và lớn nhất, nên khối không liên quan được bỏ qua.
- **32 phút nạp là một khoản đầu tư.** Trả một lần, sau đó mỗi lần tạo đặc trưng chỉ mất khoảng 3 phút. Nhờ vậy nhóm mới chạy lại được nhiều thí nghiệm.
- **Thí nghiệm pandas có giá trị vì nó thất bại.** Nó chứng minh nhu cầu dùng Spark bằng phép đo, không bằng lời khẳng định.

### 2. Lời thuyết trình

> Dạ, em xin trình bày phần dữ liệu lớn. Nhóm em dùng mười bảng của MIMIC-IV, tổng cộng **606,6 triệu dòng**. Riêng sinh hiệu ICU là 433 triệu dòng, xét nghiệm là 158 triệu.
>
> Khó khăn đầu tiên nằm ở định dạng. Tệp gốc nén csv.gz không cắt nhỏ được, nên máy có tám lõi thì một tệp vẫn chỉ một lõi đọc. Vì vậy em nạp một lần sang Parquet, mất khoảng 32 phút, và chủ động cắt hai bảng lớn thành nhiều tệp nhỏ. Từ đó mọi bước sau đều đọc song song, và dung lượng giảm từ 6,2 xuống 3,5 GB.
>
> Em cũng kiểm chứng câu hỏi: có thật sự cần Spark không? Trên máy 32 GB, em cho pandas nạp riêng bảng xét nghiệm. Sau **244,9 giây**, hệ điều hành phải dừng chương trình vì hết bộ nhớ, trong khi chưa tính được gì. Cũng cỡ máy đó, Spark hoàn thành cả công việc tạo đặc trưng cho P1 trong **193,4 giây**, vì Spark xử lý từng phần chứ không giữ tất cả trong bộ nhớ.

**Dẫn sang:** "Với 606,6 triệu dòng, Spark xử lý thế nào cho nhanh?"

### 3. Câu hỏi thầy có thể hỏi

- **6 GB đã phải là dữ liệu lớn chưa?** 6,2 GB là dung lượng nén. Khi mở ra trong bộ nhớ, chỉ một bảng đã vượt 32 GB. Cái khó là số dòng và phép nối theo thời gian, không phải số GB trên đĩa.
- **So pandas với Spark có công bằng không?** pandas chỉ phải làm phần việc nhỏ hơn, là nạp một bảng, mà vẫn không xong. Đọc pandas theo từng khối là có thể, nhưng khi đó phải tự viết lại phần chia việc và nối bảng mà Spark đã có.
- **Vì sao không dùng máy to hơn cho xong?** Có thể, nhưng đó là mở rộng theo chiều dọc: có trần và đắt dần. Dữ liệu tăng gấp đôi lại phải đổi máy. Với Spark thì thêm máy cùng loại.
- **Vì sao không dùng cơ sở dữ liệu như PostgreSQL?** Làm được, và cộng đồng MIMIC vẫn dùng. Nhưng nó chạy trên một máy chủ. Đề tài cần xử lý phân tán và đo được khả năng mở rộng.

## Slide 8. Xử lý phân tán: lọc trước, join sau

**Hùng, 1:45.** *[Chỉ phễu từ trên xuống, rồi công thức, ô +28% và ô 24.073.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Phễu 158,4 → 61,9 → 20,3 → 2,59 triệu | Ba bộ lọc liên tiếp trong `features.py`: 20 loại xét nghiệm, bệnh nhân suy tim, cửa sổ từ 6 giờ trước nhập viện tới giờ 24. |
| Công thức cửa sổ, s(e) | `lab_window()` nối theo bệnh nhân rồi lọc theo `charttime` và `storetime`. Lùi 6 giờ vì xét nghiệm ở phòng cấp cứu được lấy trước giờ nhập viện. |
| +28% nếu tắt broadcast | Bảng bệnh nhân nhỏ được gửi tới mọi executor. Kế hoạch chạy đổi từ SortMergeJoin sang BroadcastHashJoin, số lần xáo trộn giảm từ 4 xuống 2. |
| 24.073 phép đo troponin | Máy xét nghiệm ghi "<0.01", cột số bị trống. `parse_censored()` đọc lại đúng ngưỡng và gắn cờ. |
| 33,3 giây | Thời gian chạy cả phễu trên EC2 8 lõi. |

**Cách làm từng bước**

1. Đọc `labevents`, giữ 20 mã xét nghiệm. Parquet đẩy bộ lọc này xuống ngay lúc đọc.
2. Broadcast danh sách bệnh nhân suy tim, nối theo mã bệnh nhân.
3. Lọc theo cửa sổ thời gian với cả giờ lấy mẫu và giờ lưu kết quả.
4. Đọc giá trị dạng "<0.01", chọn đơn vị chủ đạo, bỏ giá trị ngoài khoảng.
5. Gom theo lượt nhập viện: giá trị đầu, thấp nhất, cao nhất, cờ thiếu.
6. Ghi lineage để bước kiểm tra lần ngược về sự kiện gốc.

**Ý nghĩa, và vì sao làm như vậy**

- **Phễu cho thấy 98,4% dữ liệu là thừa với câu hỏi này.** Phép nối tốn kém nhất trong Spark, nên nối 2,59 triệu dòng hay 158 triệu dòng là hai bài toán khác nhau.
- **Mỗi bậc phễu có một lý do riêng.** Bậc 1 là lý do y khoa: xét nghiệm nào liên quan. Bậc 2 là phạm vi nghiên cứu: bệnh nhân nào. Bậc 3 là lý do trung thực: lúc đó đã biết chưa.
- **s(e) là điểm riêng của nhóm.** Nhiều cách làm chỉ xét giờ lấy mẫu. Nhóm xét thêm giờ kết quả được lưu, vì đó mới là lúc bác sĩ nhìn thấy.
- **Shuffle là gì và vì sao phải tránh?** Đó là lúc các máy trao đổi dữ liệu qua mạng để gom những dòng cùng bệnh nhân. Broadcast gửi bảng nhỏ đi một lần, bảng lớn đứng yên.
- **"Nhỏ hơn 0,01" là tin tốt, không phải là thiếu.** Nó có nghĩa là đã đo và tim không tổn thương đáng kể. Đọc thành thiếu là xoá mất thông tin "bình thường" của gần một phần ba số phép đo.

### 2. Lời thuyết trình

> Nguyên tắc của em là bỏ dữ liệu thừa càng sớm càng tốt. Từ 158 triệu dòng xét nghiệm, em giữ 20 loại có ý nghĩa với suy tim, còn 62 triệu. Giữ tiếp bệnh nhân suy tim, còn 20 triệu. Cuối cùng chỉ giữ kết quả trong cửa sổ từ 6 giờ trước nhập viện tới giờ 24, còn **2,59 triệu**, tức 1,6%. Chỉ phần này mới đi vào bước tổng hợp tốn kém.
>
> Tối ưu thứ hai là phép nối. Bảng bệnh nhân chỉ vài chục nghìn dòng, còn bảng xét nghiệm hàng trăm triệu. Thay vì xáo trộn cả hai qua mạng, em gửi sẵn bảng nhỏ tới từng executor. Kế hoạch thực thi của Spark cho thấy số lần xáo trộn giảm từ bốn xuống hai. Tắt cách này đi, job chậm hơn **28%**.
>
> Khi rà dữ liệu, em phát hiện một lỗi rất dễ bỏ qua. Troponin T, chỉ dấu tổn thương cơ tim, có nhiều kết quả ghi là "nhỏ hơn 0,01". Chuỗi này không phải số nên bị đọc thành thiếu. Em viết lại bước đọc, khôi phục được **24.073 phép đo**, bằng 31,2%. Lỗi này không làm chương trình báo lỗi, cũng không làm AUC tụt rõ, nên nếu không kiểm từng cột thì sẽ không ai biết.

**Dẫn sang:** "Đã lọc tốt rồi, thêm lõi và thêm máy thì nhanh hơn bao nhiêu?"

### 3. Câu hỏi thầy có thể hỏi

- **Sao biết broadcast giúp 28% mà không phải nhiễu?** Mỗi cấu hình chạy ba lần, lấy trung vị: 198,2 so với 253,4 giây. Lần đo đầu ra 0% vì chưa tắt được lệnh `F.broadcast` viết trong mã; nhóm sửa thí nghiệm rồi đo lại.
- **AQE có giúp không?** Ở job này thì không: tắt AQE còn nhanh hơn 2%, coi như không đổi.
- **20 xét nghiệm được xử lý thế nào?** Bỏ giá trị sai đơn vị và ngoài khoảng sinh lý, rồi lấy giá trị đầu, thấp nhất, cao nhất. P2, P3 thêm giá trị cuối trong 48 giờ trước ra viện.
- **Vì sao nối theo mã bệnh nhân mà không theo mã lượt?** Xét nghiệm ở phòng cấp cứu làm trước khi nhập viện nên có thể chưa có mã lượt. Nối theo mã lượt sẽ mất các xét nghiệm sớm nhất.
- **Thiếu giờ lưu kết quả thì sao?** Nhóm giữ lại, rồi chạy thêm một bản bỏ hết các dòng đó. Kết quả không đổi, nên giả định này không ảnh hưởng kết luận.

## Slide 9. Xử lý phân tán: mở rộng theo lõi và theo máy

**Hùng, 1:30.** *[Chỉ cột cao nhất rồi cột thấp nhất của từng biểu đồ, sau đó ô 18%.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 3,51×, từ 1 lên 8 lõi | Cùng dữ liệu, cùng job đặc trưng P1. 1, 2, 4, 8 lõi mất 678,7; 391,3; 250,2; 193,4 giây. Mỗi mức ba lần, lấy trung vị. |
| Hiệu suất 44% | Bằng 3,51 chia 8. Tám lõi vẫn dùng chung ổ đĩa và đường mạng tới S3. |
| 18% tuần tự | Suy ra từ định luật Amdahl: phần đọc tệp, lập kế hoạch và ghi kết quả không chia được. |
| 1,65×, từ 1 lên 2 node EMR | Amazon EMR 7.14, YARN, node m4.large, mỗi node một executor 2 lõi 4 GB. Trung bình 445,2 xuống 269,3 giây, mỗi mức chạy hai lần. |

**Cách làm từng bước**

1. Giữ nguyên dữ liệu, chỉ đổi số lõi: 1, 2, 4, 8.
2. Mỗi mức chạy ba lần, lấy trung vị để tránh một lần chạy bất thường.
3. Tính speedup, hiệu suất, và ước lượng phần tuần tự theo Amdahl.
4. Đo thêm weak scaling: dữ liệu tăng cùng số lõi.
5. Đưa đúng mã đó lên cụm EMR, chạy với một rồi hai node.

**Ý nghĩa, và vì sao làm như vậy**

- **Speedup và hiệu suất trả lời hai câu khác nhau.** Speedup: nhanh hơn bao nhiêu. Hiệu suất: mỗi lõi thêm vào có đáng tiền không. Ở 8 lõi, nhanh nhất nhưng mỗi lõi chỉ được dùng 44%.
- **18% tuần tự đặt trần khoảng 5,6 lần.** Theo Amdahl, dù có vô hạn lõi, job cũng chỉ nhanh hơn được 1 chia 0,18. Muốn vượt trần phải giảm phần tuần tự, không phải thêm lõi.
- **Thêm máy hiệu quả hơn thêm lõi.** Hai node đạt 83%, trong khi trên một máy, bước từ 2 lên 4 lõi chỉ đạt 78%. Máy mới mang theo cả mạng, ổ đĩa và bộ nhớ riêng.
- **Hàm ý khi vận hành.** Bốn lõi, hiệu suất 68%, là điểm cân bằng giữa thời gian và chi phí. Tám lõi chỉ đáng dùng khi cần gấp.

### 2. Lời thuyết trình

> Để đo khả năng mở rộng, em giữ nguyên dữ liệu và chỉ đổi số lõi. Từ 1 lên 8 lõi, thời gian giảm từ 678,7 xuống 193,4 giây, nhanh hơn **3,51 lần**.
>
> Câu hỏi tự nhiên là vì sao không phải 8 lần. Có hai lý do. Khoảng 18% công việc, gồm đọc tệp, lập kế hoạch và ghi kết quả, phải làm tuần tự; theo định luật Amdahl thì phần này đặt trần cho tốc độ. Ngoài ra, tám lõi trên một máy vẫn phải chia nhau một đường mạng tới S3.
>
> Thêm máy thì có thêm cả mạng và bộ nhớ. Trên cụm EMR, tăng từ một lên hai node nhanh hơn **1,65 lần**, hiệu suất 83%. Em mới đo được hai mức trên EMR nên chưa kết luận xa hơn.
>
> Điều em muốn nhấn mạnh là mã nguồn không đổi. Từ máy cá nhân, tới EC2, tới cụm EMR, chỉ khác biến môi trường khai báo master. Khi dữ liệu lớn lên, bệnh viện thêm máy chứ không phải viết lại chương trình.

**Dẫn sang:** "Bảng đặc trưng đã sẵn sàng: nên dùng mô hình nào? Em xin mời bạn Khoẻ."

### 3. Câu hỏi thầy có thể hỏi

- **Dữ liệu tăng cùng số lõi thì sao?** Nhóm có đo weak scaling: 2 lõi với 25% bệnh nhân mất 116,3 giây, 8 lõi với 100% mất 192,1 giây, tức hiệu suất 61%. Chưa lý tưởng vì vẫn chung đường mạng.
- **Vì sao EMR chỉ hai node?** Tài khoản AWS có hạn mức 16 vCPU nên cụm tối đa hai node core. Nhóm ghi rõ đây là hạn chế.
- **Làm sao để nhanh hơn nữa?** Giảm phần tuần tự và số lần xáo trộn, ví dụ phân vùng sẵn theo mã bệnh nhân. Thêm lõi trên cùng một máy sẽ ngày càng ít tác dụng.
- **Vì sao EMR chậm hơn EC2 dù cùng mã?** Hai cỡ máy khác nhau: node EMR chỉ có một executor 2 lõi 4 GB. Nhóm chỉ so tỷ lệ tăng tốc trong từng môi trường, không so thời gian giữa hai bên.

## Slide 10. Các mô hình và lý do chọn

**Khoẻ, 1:45.** *[Chỉ bốn ô số phía trên, rồi cột "Vì sao chọn để so sánh" theo từng dòng.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 73.768 lượt, 114 đặc trưng | Bảng Gold P1: nhân khẩu, tiền sử, 20 xét nghiệm × (đầu, thấp nhất, cao nhất), sinh hiệu và cờ thiếu. |
| 77% thiếu sinh hiệu | Sinh hiệu lấy từ bảng ICU, người không nằm ICU thì không có. Nhóm giữ cờ `vitals_missing` để mô hình phân biệt "không đo" với "bình thường". |
| Tiền xử lý chung | Cột số điền trung vị, cột chữ mã hoá one-hot, hồi quy có thêm chuẩn hoá. Tất cả nằm trong pipeline scikit-learn nên chỉ học từ tập huấn luyện. |
| Hồi quy logistic | Mốc nền. Phức tạp hơn mà không thắng được nó thì không đáng dùng. |
| XGBoost, LightGBM | Ghép hàng trăm cây nhỏ, cây sau sửa lỗi cây trước. Bắt được ngưỡng và tương tác giữa các xét nghiệm. |
| Dò Optuna: 0,229 → 0,322 | PR-AUC trên tập kiểm định của XGBoost trước và sau 50 lượt dò. |

**Cách làm từng bước**

1. Xem dữ liệu: cỡ, tỷ lệ thiếu, tỷ lệ ca dương.
2. Chọn ứng viên hợp với các đặc điểm đó, kèm một mốc nền đơn giản.
3. Dựng một pipeline tiền xử lý chung, chỉ học thông số từ tập huấn luyện.
4. Chạy ba cấu hình cho mỗi họ trên P1, ghi lại PR-AUC trên tập kiểm định.

**Ý nghĩa, và vì sao làm như vậy**

- **Bốn ô số là bốn ràng buộc khi chọn mô hình.** Cỡ vừa: chưa đủ lớn để mạng sâu có lợi thế. Dạng bảng: hợp với cây. Thiếu 77% sinh hiệu: cần cách xử lý giá trị thiếu. Lớp hiếm: phải đo bằng PR-AUC.
- **77% thiếu không phải dữ liệu bẩn.** Đó là những người không nằm ICU. Việc thiếu tự nó mang thông tin, nên nhóm giữ cờ thiếu.
- **Hồi quy logistic là phép thử tính cần thiết.** Nó cho biết phần nào của kết quả đến từ dữ liệu tốt, phần nào đến từ mô hình phức tạp. Ở P1, hồi quy đã đạt PR-AUC 0,294, còn XGBoost đạt 0,309: phần lớn sức mạnh nằm ở đặc trưng.
- **Tham số quan trọng ngang với chọn họ mô hình.** XGBoost mặc định chỉ đạt 0,229, thua cả hồi quy. Nếu không dò tham số, nhóm đã kết luận sai rằng cây kém hơn.

### 2. Lời thuyết trình

> Dạ, em xin trình bày phần mô hình. Em xem dữ liệu trước rồi mới chọn mô hình. Bảng P1 có gần 74 nghìn lượt và 114 đặc trưng, là dữ liệu bảng cỡ vừa. 77% lượt không có sinh hiệu vì không nằm ICU, và chỉ 4,86% là ca dương. Ba đặc điểm đó quyết định cách chọn.
>
> Hồi quy logistic là mốc nền: đơn giản, đọc được hệ số. Một mô hình phức tạp mà không hơn được nó thì không có lý do để dùng. Hai ứng viên còn lại là XGBoost và LightGBM. Chúng ghép nhiều cây quyết định nhỏ, cây sau sửa sai cho cây trước, nên bắt được những quan hệ có ngưỡng, như natri thấp chỉ nguy hiểm khi xuống dưới một mức nào đó.
>
> Cả ba đi qua cùng một khung tiền xử lý. Giá trị thiếu được điền trung vị kèm một cột đánh dấu là thiếu. Trung vị chỉ tính từ tập huấn luyện, để thông tin của tập kiểm định không lọt vào.
>
> Em không chọn mạng nơ-ron sâu, vì theo nghiên cứu của Grinsztajn năm 2022, với dữ liệu bảng cỡ này thì cây tăng cường thường tốt hơn, và cây còn cho phép tính giải thích SHAP chính xác.

**Dẫn sang:** "Ba ứng viên đã có: mô hình nào thực sự tốt hơn?"

### 3. Câu hỏi thầy có thể hỏi

- **Cây tự xử lý được giá trị thiếu, sao vẫn điền trung vị?** Để ba mô hình nhận cùng đầu vào, so sánh mới công bằng. Nhóm đã so bốn cách ở P1: trung vị có cờ 0,307; trung vị không cờ 0,308; để cây tự xử lý 0,309; MICE 0,306. Khác nhau rất ít.
- **Đã thử mạng nơ-ron chưa?** Chưa. Lý do là dựa trên tài liệu, không phải thí nghiệm của nhóm.
- **XGBoost và LightGBM khác nhau thế nào?** Cùng ý tưởng cây tăng cường. XGBoost thường phát triển cây theo từng tầng, LightGBM phát triển lá có lợi nhất trước nên nhanh hơn. Ở P1, một lượt kiểm định chéo mất 10,7 giây so với 18,4 giây.
- **Vì sao không chọn Random Forest?** Nhóm có thử ở giai đoạn đầu trên phiên bản dữ liệu cũ. Bản so sánh cuối giữ hồi quy và hai mô hình cây tăng cường, là các họ thường mạnh hơn trên dữ liệu bảng.
- **Có dùng SMOTE để cân bằng dữ liệu không?** Không. Thêm ca tử vong giả cũng làm mô hình học sai tỷ lệ nền, cùng cơ chế với trọng số lớp mà nhóm đã đo ở slide 15. Riêng SMOTE thì nhóm chưa thử.

## Slide 11. Huấn luyện và so sánh ba họ mô hình

**Khoẻ, 1:35.** *[Chỉ nhóm cột P1, rồi cột "Khác" của bảng, dừng ở chữ "không" màu đỏ.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 9 cấu hình dò trên P1 | Ba họ, mỗi họ ba cấu hình: mặc định, có trọng số lớp, và dò bằng Optuna TPE 50 lượt, tối đa PR-AUC. Bộ tốt nhất của mỗi họ được dùng cho cả ba bài. |
| Kiểm định chéo 5 fold | `ml/trust/run.py`: chia fold theo bệnh nhân, giữ tỷ lệ ca dương. Mỗi ca được chấm bởi mô hình chưa từng thấy bệnh nhân đó. |
| Δ và CI 95% | `paired_bootstrap_diff()`: rút lại bệnh nhân 1.000 lần, mỗi lần tính chênh lệch PR-AUC của hai mô hình trên cùng một mẫu. |
| Luật chọn đặt trước | Chỉ chọn mô hình phức tạp hơn khi CI của chênh lệch không chứa 0. |
| P1, P3 XGBoost; P2 LightGBM | P2 hai cây hoà nhau, −0,0002. LightGBM hơn hồi quy có ý nghĩa và huấn luyện nhanh hơn: 13,2 so với 24,9 giây. |

**Cách làm từng bước**

1. Dò 9 cấu hình trên P1, chọn bộ tốt nhất của mỗi họ.
2. Chia tập phát triển thành 5 phần theo bệnh nhân, giữ đều tỷ lệ ca dương.
3. Với từng bài, học trên 4 phần, dự đoán phần còn lại, xoay đủ 5 lượt để mỗi ca có một dự đoán.
4. Rút lại bệnh nhân 1.000 lần, mỗi lần tính chênh lệch PR-AUC của từng cặp mô hình.
5. Áp luật đã đặt trước để chọn.

**Ý nghĩa, và vì sao làm như vậy**

- **Hai câu hỏi, hai phép thử.** "Cấu hình nào tốt nhất?" trả lời bằng Optuna trên tập kiểm định. "Họ nào thật sự tốt hơn?" trả lời bằng kiểm định chéo và bootstrap.
- **Đọc cột CI thế nào?** [0,0038; 0,0117] nghĩa là khi rút lại bệnh nhân, XGBoost hầu như luôn hơn, ít nhất khoảng 0,004. Ở P2, [−0,0016; 0,0014] nằm hai bên số 0: khi mô hình này hơn, khi mô hình kia hơn.
- **Vì sao phải ghép cặp?** Hai mô hình được chấm trên cùng một mẫu bệnh nhân. Mẫu khó thì khó cho cả hai, nên phần chênh lệch còn lại là do mô hình.
- **Chữ "không" màu đỏ là một kết quả.** Nhóm không cố tìm người thắng khi dữ liệu chưa cho phép. Khi hoà, tiêu chí phụ là tốc độ và sự đơn giản.
- **Chênh lệch giữa ba họ nhỏ.** Điều này nói rằng ở bài toán này, chất lượng đặc trưng quan trọng hơn thuật toán. Đó cũng là lý do nhóm dành nhiều công cho dữ liệu.

### 2. Lời thuyết trình

> Mỗi họ mô hình em thử ba cấu hình trên P1: mặc định, có trọng số lớp, và dò tự động bằng Optuna với 50 lượt thử. Dò tham số rất đáng công: riêng XGBoost tăng PR-AUC từ 0,229 lên **0,322**.
>
> Tuy nhiên, điểm này được đo trên chính tập dùng để dò nên có thể lạc quan. Vì vậy, em lấy bộ tham số tốt nhất của mỗi họ, chạy lại kiểm định chéo năm fold theo bệnh nhân trên cả ba bài toán. Mỗi bệnh nhân luôn được chấm bởi mô hình chưa từng gặp họ.
>
> Nhìn biểu đồ, các cột chênh nhau rất ít, nên em không chọn bằng mắt. Em rút mẫu lại 1.000 lần theo bệnh nhân và tính khoảng tin cậy của chênh lệch. Luật đặt trước là: khoảng này chứa số 0 thì coi như chưa phân thắng bại.
>
> Kết quả, P1 và P3 chọn **XGBoost**, vì hơn cả hai đối thủ một cách rõ ràng. Ở P2, hai mô hình cây hoà nhau, nên em chọn **LightGBM**: vẫn hơn hồi quy logistic, và huấn luyện nhanh gần gấp đôi.

**Dẫn sang:** "Đã chọn được mô hình, nó có hơn thang điểm bác sĩ đang dùng không?"

### 3. Câu hỏi thầy có thể hỏi

- **P2 và P3 có dò tham số riêng không?** Không. P2 và P3 dùng lại bộ tham số tốt nhất của P1. Dò riêng có thể tăng thêm một chút; đây là việc nên làm tiếp.
- **Vì sao bootstrap theo bệnh nhân, không theo lượt?** Các lượt của cùng một người giống nhau. Rút theo lượt sẽ làm khoảng tin cậy hẹp giả tạo.
- **Hơn 0,0137 PR-AUC so với hồi quy có đáng không?** Khác biệt nhỏ nhưng có thật. Nhóm ghi rõ hồi quy logistic là đối thủ rất mạnh, đúng như tổng quan của Christodoulou năm 2019.
- **Optuna dò kiểu gì?** Dùng TPE: dựa vào các lượt trước để đoán vùng tham số có triển vọng, rồi thử tiếp ở đó. 50 lượt, hạt giống cố định 42 để chạy lại ra cùng kết quả.
- **50 lượt có đủ không?** Đủ để thấy cải thiện lớn, từ 0,229 lên 0,322. Nhóm không khẳng định đây là tối ưu tuyệt đối.

## Slide 12. So với thang điểm lâm sàng đang dùng

**Khoẻ, 1:20.** *[Chỉ cặp cột P1, rồi cặp P2. Chỉ dòng chú thích dưới biểu đồ khi nói về bản đầy đủ.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| GWTG-HF ở P1 | `ml/baselines.py` cộng điểm theo bảng của Peterson 2010: tuổi, BUN, natri, COPD, chủng tộc, huyết áp, nhịp tim. |
| Bản rút gọn, 92% ca | Huyết áp và nhịp tim chỉ có ở ca ICU. Bỏ hai biến này thì chấm được 57.934 ca. |
| Bản đầy đủ, 18% ca | Đủ bảy biến, chỉ chấm được 11.579 ca. Mô hình 0,776 so với 0,656. |
| HOSPITAL, LACE ở P2 | HOSPITAL có 5 trên 7 biến, LACE là bản xấp xỉ. Nhóm ghi rõ, không gọi là bản gốc. |
| Cùng bệnh nhân | Ca nào thang điểm không tính được thì bỏ ca đó ở cả hai phía. Không đoán thay giá trị thiếu. |

**Cách làm từng bước**

1. Lấy bảng điểm từ bài báo gốc, viết thành hàm cộng điểm.
2. Tìm biến tương ứng trong bảng Gold, ghi rõ biến nào không có.
3. Ca thiếu biến thì để trống, không đoán.
4. Chấm mô hình và thang điểm trên đúng những ca thang điểm tính được.

**Ý nghĩa, và vì sao làm như vậy**

- **ROC-AUC 0,836 nghĩa là gì?** Lấy ngẫu nhiên một ca tử vong và một ca sống, mô hình xếp ca tử vong cao hơn trong khoảng 84% số lần. Thang điểm rút gọn: khoảng 63%.
- **Vì sao hơn nhiều như vậy?** Thang điểm dùng vài biến với trọng số cố định từ dữ liệu cũ. Mô hình dùng 114 biến, có giá trị thấp nhất và cao nhất, và học được tương tác giữa chúng.
- **Độ phủ cũng là một kết quả.** Bản đầy đủ của GWTG-HF chỉ chấm được 18% số ca vì thiếu huyết áp, nhịp tim. Một thang điểm tốt mà không tính được cho đa số bệnh nhân thì khó dùng hằng ngày.
- **So sánh này không nói thang điểm là dở.** Nó dựng từ hồ sơ có sẵn, thiếu biến, trên một bệnh viện. Kết luận đúng là: với dữ liệu có sẵn trong hồ sơ này, mô hình xếp hạng tốt hơn.

### 2. Lời thuyết trình

> Dạ có, nhưng để nói được chữ "có" thì phải so cho công bằng. Em lập trình lại ba thang điểm theo đúng bảng điểm trong bài báo gốc, rồi chấm trên cùng những bệnh nhân mà mô hình chấm.
>
> Ở P1, thang GWTG-HF rút gọn đạt ROC-AUC 0,629, mô hình đạt **0,836**. Bản rút gọn bỏ huyết áp và nhịp tim, vì người không nằm ICU không có hai số này trong dữ liệu.
>
> Thầy cô có thể hỏi: bỏ biến như vậy có làm thang điểm yếu đi không? Em đã kiểm. Với 18% số ca đủ cả bảy biến, bản đầy đủ đạt 0,656, còn mô hình đạt 0,776, vẫn hơn rõ.
>
> P2 thì khoảng cách nhỏ hơn: 0,680 so với 0,643 của thang HOSPITAL. Đây là bài khó nhất, vì việc quay lại viện còn phụ thuộc người chăm sóc, thuốc men và điều kiện sống, là những thứ bệnh án không ghi.

**Dẫn sang:** "Kết quả này có giữ được trên bệnh nhân chưa từng gặp không?"

### 3. Câu hỏi thầy có thể hỏi

- **P3 sao không có thang điểm?** Nhóm chưa đưa vào thang nào cho tử vong 90 ngày sau ra viện, nên P3 chỉ so với tỷ lệ nền và hồi quy logistic.
- **So mô hình 114 biến với thang điểm vài biến có công bằng không?** Công bằng về bệnh nhân, không ngang nhau về thông tin. Mục đích là xem dữ liệu sẵn có trong hồ sơ có giúp hơn cách đang dùng không.
- **Thang điểm có ưu điểm gì mô hình không có?** Tính bằng tay, không cần máy, đã được kiểm định ở nhiều bệnh viện. Mô hình của nhóm mới kiểm trên một nơi.
- **Trong bài gốc GWTG-HF đạt cao hơn, sao ở đây chỉ 0,63–0,66?** Bệnh nhân khác, thời kỳ khác, và nhóm phải dựng lại từ dữ liệu sẵn có. Vì vậy nhóm gọi là bản tái tạo.

## Slide 13. Đánh giá: tập test mở đúng một lần

**Khoẻ, 1:20.** *[Chỉ cột ROC-AUC, PR-AUC, rồi cột O/E, cuối cùng ô "1 lần".]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Tập test | P1: 11.008 lượt của 4.544 bệnh nhân, 539 ca tử vong. Hàm `apply_split()` mặc định không trả tập test, phải có cờ `--open-test` mới mở. |
| Mở 1 lần, `test_lock.json` | Mỗi lần mở ghi lại thời gian, phiên bản mã và mã băm của tập chia. Ngày 3/12 mở để chấm. Ngày 12/12 chạy bổ sung phân tích với cùng mô hình; PR-AUC trùng khớp, sai khác 0. |
| [0,840; 0,871] | Khoảng tin cậy 95% của ROC-AUC P1, bootstrap 1.000 lần theo bệnh nhân. |
| F1 | Ngưỡng mức CAO của P1 là 16,3%, chọn trên tập phát triển để F1 lớn nhất, sau đó giữ nguyên cho test. |
| Lift | PR-AUC chia cho tỷ lệ nền: 0,344 chia 0,049, khoảng 7 lần. |

**Cách làm từng bước**

1. Chốt mô hình, cách hiệu chuẩn và ngưỡng bằng tập phát triển.
2. Mở tập test bằng lệnh riêng, ghi vào `test_lock.json`.
3. Học lại trên toàn bộ tập phát triển, chấm tập test, tính khoảng tin cậy bằng bootstrap theo bệnh nhân.
4. Báo cáo nguyên kết quả, kể cả P2 thấp.

**Ý nghĩa, và vì sao làm như vậy**

- **Đọc bảng theo ba tầng.** ROC-AUC và PR-AUC: xếp hạng. F1: chất lượng khi phải chốt một ngưỡng. Brier và O/E: xác suất có đúng mức không.
- **PR-AUC 0,344 gấp 7 lần ngẫu nhiên.** Cụ thể hơn: trên test, nhóm mức CAO có 32,4% tử vong, nhóm mức THẤP chỉ 1,3%, chênh nhau khoảng 25 lần.
- **Brier P1 0,0382 có tốt không?** Nếu gán cho mọi người cùng xác suất bằng tỷ lệ nền thì Brier khoảng 0,0466. Mô hình giảm được khoảng 18%. Không thể so Brier giữa P1 và P2 vì tỷ lệ nền khác nhau.
- **P2 thấp vì sao?** Việc quay lại viện phụ thuộc người chăm sóc, thuốc và điều kiện sống, những thứ bệnh án không ghi. Thang HOSPITAL chuyên cho việc này cũng chỉ đạt 0,643 trên cùng bệnh nhân.
- **Tập test khoá là bằng chứng trung thực.** Con số trên slide này là con số nhóm phải chấp nhận, dù tốt hay xấu.

### 2. Lời thuyết trình

> Để trả lời, ngay từ đầu em cất riêng 15% bệnh nhân làm tập test. Trong mã nguồn, tập này mặc định bị khoá. Muốn mở phải ra lệnh riêng, và mỗi lần mở đều bị ghi lại.
>
> Nhóm em chỉ mở để chấm điểm một lần, sau khi đã chốt mô hình, bộ hiệu chuẩn và ngưỡng. Về sau có thêm một lượt chạy bổ sung phân tích trên cùng mô hình đó, kết quả trùng khớp và cũng nằm trong nhật ký.
>
> P1 đạt ROC-AUC **0,856**, khoảng tin cậy từ 0,840 đến 0,871, và PR-AUC 0,344, gấp 7 lần đoán ngẫu nhiên. P3 đạt 0,802. P2 thấp nhất, 0,681, và nhóm em ghi rõ đây là hạn chế.
>
> Điểm trên test không thấp hơn điểm kiểm định chéo, nên chưa thấy dấu hiệu quá khớp. Cột cuối là O/E, số ca thực tế chia cho số ca dự đoán: cả ba bài nằm trong khoảng **1,00 đến 1,02**.

**Dẫn sang:** "Xếp hạng tốt, nhưng con số xác suất có đúng mức không? Em xin mời bạn Hà."

### 3. Câu hỏi thầy có thể hỏi

- **Nói mở một lần, sao nhật ký có hai dòng?** Dòng thứ hai là lượt bổ sung ngày 12/12, thêm conformal, hiệu chỉnh Holm và thí nghiệm che dữ liệu. Chương trình bắt buộc dùng đúng mô hình đã chốt, và kiểm PR-AUC phải bằng lần đầu. Không có lựa chọn mô hình nào dựa trên lượt này.
- **0,344 có thấp không?** PR-AUC phải so với tỷ lệ nền 0,049. Trên test, nhóm mức CAO có 32,4% tử vong, nhóm mức THẤP chỉ 1,3%.
- **Vì sao điểm test P1 cao hơn cả kiểm định chéo?** Mô hình cuối học trên toàn bộ tập phát triển, nhiều dữ liệu hơn từng fold. Ngoài ra còn dao động do mẫu: khoảng tin cậy PR-AUC trên test là 0,304 đến 0,388.
- **Ngưỡng CAO bắt được bao nhiêu ca?** Ở ngưỡng 16,3%, mô hình bắt 248 trên 539 ca tử vong, tức 46%, và 32,4% ca được báo là đúng. Phần còn lại do mức TRUNG BÌNH và hàng đợi duyệt đảm nhận.

## Slide 14. Hiệu chuẩn: xác suất có đúng mức không?

**Hà, 1:15.** *[Chỉ đường nét đứt trước, rồi lần lượt ba đường kết quả, cuối cùng là ô O/E.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Biểu đồ độ tin cậy | `reliability_bins()` xếp bệnh nhân theo xác suất, chia 10 nhóm đều nhau. Trục ngang là xác suất trung bình, trục dọc là tỷ lệ biến cố thật. |
| Chia theo phân vị | Đa số ca có xác suất rất thấp. Chia đều theo giá trị thì các nhóm cao gần như trống. |
| O/E 1,01 · 1,02 · 1,00 | Đo trên tập test. Lớn hơn 1 là mô hình đánh giá thấp nguy cơ. |
| ECE 0,003–0,005 | Độ lệch trung bình giữa hai trục, có trọng số theo số ca. Đo ngoài fold trên tập phát triển. |

**Cách làm từng bước**

1. Lấy xác suất của mô hình trên tập test.
2. Xếp từ thấp tới cao, chia mười nhóm cùng số người.
3. Mỗi nhóm tính hai số: xác suất trung bình và tỷ lệ biến cố thật.
4. Vẽ từng cặp số thành điểm, so với đường chéo.

**Ý nghĩa, và vì sao làm như vậy**

- **Phân biệt và hiệu chuẩn là hai năng lực độc lập.** Mô hình có thể xếp đúng thứ tự mà nói sai mức, hoặc nói đúng mức trung bình mà không phân biệt được ai với ai.
- **Vì sao bác sĩ cần đúng mức?** Quyết định gắn với ngưỡng, ví dụ trên 16% thì theo dõi sát. Xác suất bị thổi lên gấp đôi thì phòng theo dõi đầy ca nhẹ; bị ép xuống một nửa thì bỏ sót ca nặng.
- **O/E 1,02 đọc là:** mô hình dự đoán 100 ca thì thực tế có 102 ca.
- **Hai mặt của O/E.** Lớn hơn 1 là đánh giá thấp nguy cơ, dễ bỏ sót người nặng, thường nguy hiểm hơn. Nhỏ hơn 1 là đánh giá cao, gây báo động thừa.

### 2. Lời thuyết trình

> Dạ, em xin trình bày phần hiệu chuẩn. Hiệu chuẩn nghĩa là: khi mô hình nói nguy cơ 20%, thì trong 100 người như vậy phải có khoảng 20 người thật sự gặp biến cố.
>
> AUC không cho biết điều này. Em lấy ví dụ: nếu chia đôi mọi xác suất, thứ tự bệnh nhân không đổi nên AUC giữ nguyên, nhưng bác sĩ sẽ thấy nguy cơ chỉ bằng một nửa sự thật.
>
> Để kiểm tra, em xếp bệnh nhân theo xác suất và chia thành mười nhóm bằng nhau. Ở mỗi nhóm, em so xác suất trung bình với tỷ lệ biến cố thật. Khớp hoàn hảo thì điểm nằm trên đường nét đứt.
>
> Cả ba đường của nhóm em đều bám sát. Trên tập test, O/E lần lượt là **1,01, 1,02 và 1,00**. Vì vậy, bác sĩ có thể đọc con số trên màn hình như một tỷ lệ thật.

**Dẫn sang:** "Mức khớp này được đo và chọn bằng cách nào?"

### 3. Câu hỏi thầy có thể hỏi

- **O/E bằng 1 đã đủ chưa?** Chưa, vì chỗ cao chỗ thấp có thể bù nhau. Vì vậy nhóm xem thêm ECE và độ dốc hiệu chuẩn; độ dốc nằm từ 1,00 đến 1,02.
- **Vì sao AUC không thấy lỗi hiệu chuẩn?** AUC chỉ so thứ tự từng cặp bệnh nhân. Nhân đôi hay chia đôi mọi xác suất, thứ tự vẫn vậy nên AUC không đổi.
- **ECE có nhược điểm gì?** Phụ thuộc cách chia nhóm, và có thể nhỏ khi phần lớn ca đều có xác suất thấp. Vì vậy nhóm không dùng riêng ECE mà xem cùng Brier, O/E, độ dốc và biểu đồ.

## Slide 15. Hiệu chuẩn: cách đo và cách chọn

**Hà, 1:40.** *[Chỉ nhanh bốn công thức, sang bảng giữa, dừng lâu ở hai thanh đỏ. Không đọc công thức.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Brier | Trung bình bình phương khoảng cách giữa xác suất và kết cục 0 hoặc 1. Phạt cả xếp hạng sai lẫn sai mức. |
| ECE, O/E | ECE đo lệch theo từng nhóm, O/E đo lệch tổng thể. |
| Platt | Chỉnh xác suất bằng hai tham số a và b trên thang log-odds. |
| Cross-fit | `select_calibrator()`: học cách chỉnh trên bốn fold, đo trên fold còn lại, xoay vòng. Chọn cách có Brier nhỏ nhất, bằng nhau thì xét ECE. |
| P1, P2 để nguyên; P3 Platt | P1: để nguyên 0,0392; Platt 0,0393; isotonic 0,0393. Chỉnh thêm không có lợi. |
| Trọng số lớp | Thử với hồi quy và LightGBM trên tập kiểm định P1. ROC-AUC của hồi quy 0,8334 và 0,8326, gần như không đổi. |

**Cách làm từng bước**

1. Lấy dự đoán ngoài fold của tập phát triển, để không ca nào được chấm bởi mô hình đã học nó.
2. Với mỗi cách hiệu chuẩn, học trên bốn phần, đo trên phần thứ năm, xoay vòng.
3. Chọn cách có Brier thấp nhất, bằng nhau thì xét ECE.
4. Học lại cách được chọn trên toàn bộ dự đoán ngoài fold, cho vào gói mô hình.

**Ý nghĩa, và vì sao làm như vậy**

- **"Không cần hiệu chuẩn" là một kết luận có kiểm chứng.** Nhóm đã thử cả ba cách, và cách để nguyên có Brier thấp nhất ở P1, P2. Lý do: hai mô hình cây tối ưu hàm log-loss và không dùng trọng số, nên xác suất vốn đã đúng mức.
- **Độ dốc nói lên sự tự tin.** Bằng 1 là vừa phải. Lớn hơn 1 là mô hình rụt rè, dưới 1 là nói quá. P3 được Platt đưa từ 1,04 về 1,00.
- **Vì sao trọng số lớp làm hỏng xác suất?** Trọng số khoảng 20 lần khiến mô hình học trong một thế giới giả, nơi người chết và người sống nhiều ngang nhau. Thứ hạng vẫn đúng, nhưng mức xác suất thuộc về thế giới giả đó.
- **Đây là ví dụ mạnh nhất cho luận điểm của đề tài.** Cùng dữ liệu, cùng thuật toán, AUC giống nhau, mà một bên dùng được, một bên không. Chỉ có đo hiệu chuẩn mới phân biệt được hai bên.

### 2. Lời thuyết trình

> Bên trái là bốn công thức. Brier đo sai số tổng hợp của từng ca, ECE đo độ lệch theo từng nhóm nguy cơ, O/E đo độ lệch tổng thể. Công thức thứ tư, Platt, là cách sửa: kéo lại xác suất bằng hai tham số.
>
> Em so ba cách: để nguyên, Platt và isotonic. Để không tự chấm bài mình, em dùng cross-fit: học cách chỉnh trên bốn phần dữ liệu, rồi đo trên phần thứ năm. Kết quả là P1 và P2 đã tốt sẵn nên để nguyên, P3 dùng Platt. Em không chỉnh chỉ để cho có.
>
> Điều đáng nhớ nhất là hai thanh đỏ. Khi ca dương hiếm, nhiều người dùng trọng số lớp để mô hình chú ý tới ca hiếm hơn. Em đã thử. AUC gần như không đổi, nhưng Brier của hồi quy logistic tăng từ **0,040 lên 0,158**, gần bốn lần.
>
> Lý do là trọng số làm mô hình tin rằng tử vong phổ biến hơn thực tế, nên đẩy mọi xác suất lên cao. Nếu chỉ báo cáo AUC, nhóm em đã giao cho bác sĩ một mô hình báo động quá mức mà không hề biết.

**Dẫn sang:** "Xác suất đã đúng mức: vì sao mô hình đưa ra con số đó? Em xin mời bạn Khoẻ."

### 3. Câu hỏi thầy có thể hỏi

- **Không dùng trọng số lớp thì xử lý mất cân bằng thế nào?** Bằng chỉ số và ngưỡng: tối ưu PR-AUC, rồi chọn ngưỡng theo F1. Optuna được phép chọn trọng số, và bộ tốt nhất cũng chọn không dùng.
- **Vì sao không chọn isotonic dù ECE thấp hơn?** Isotonic tạo bậc thang, nhiều ca bị gán cùng xác suất. PR-AUC của P1 giảm từ 0,307 xuống 0,300.
- **Platt và isotonic khác nhau thế nào?** Platt chỉ có hai tham số nên ổn định khi ít dữ liệu. Isotonic linh hoạt hơn nhưng tạo bậc thang và dễ học theo nhiễu.
- **Hiệu chuẩn có làm thay đổi thứ hạng không?** Platt thì không, vì chỉ kéo giãn thang đo. Isotonic có thể làm nhiều ca bằng điểm nhau, nên PR-AUC giảm nhẹ.

## Slide 16. Giải thích từng bệnh nhân bằng SHAP

**Khoẻ, 1:40.** *[Chỉ thẻ kết quả: thanh đỏ, thanh xanh. Sau đó chỉ lần lượt bốn ô bên phải.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Thẻ kết quả | Ảnh chụp ứng dụng với ca tổng hợp. Thanh đỏ tăng nguy cơ, thanh xanh giảm nguy cơ. |
| Công thức cộng φ | `trustworthy_ai/explain.py` gọi TreeSHAP có sẵn trong XGBoost và LightGBM, tính chính xác, không xấp xỉ. Cột one-hot được cộng gộp về cột gốc cho dễ đọc. |
| Tính cộng < 10⁻⁵ | Cộng các đóng góp với giá trị nền rồi so với log-odds của mô hình, trên 5.000 ca. |
| Ổn định 0,97 | So thứ hạng yếu tố giữa mô hình cuối và 5 mô hình fold. Đổi dữ liệu huấn luyện mà lý do không đổi. |
| 6,1× | Che 5 yếu tố SHAP xếp đầu của từng ca, đo dự đoán đổi bao nhiêu, so với che 5 yếu tố ngẫu nhiên. |
| 35/41 | Đối chiếu chiều tác động với bảng chiều y văn, ví dụ BUN tăng thì nguy cơ tăng. |

**Cách làm từng bước**

1. Tính TreeSHAP cho từng ca bằng hàm có sẵn của thư viện mô hình.
2. Gộp các cột mã hoá về đặc trưng gốc.
3. Lấy năm yếu tố có tác động lớn nhất, gắn tên tiếng Việt và giá trị của bệnh nhân.
4. Kiểm lời giải thích bằng bốn phép: cộng, ổn định, che, chiều y văn.

**Ý nghĩa, và vì sao làm như vậy**

- **Giải thích có hai người dùng.** Bác sĩ dùng để kiểm tra lại: BUN cao thật không, có lỗi nhập liệu không. Nhóm dùng để bắt lỗi mô hình: nó có dựa vào thứ không nên dựa không.
- **Bốn ô bên phải trả lời bốn nghi ngờ.** Cộng có đúng không: sai số dưới 10⁻⁵. Có thất thường không: 0,97. Có chỉ đúng chỗ không: 6,1 lần. Có hợp y khoa không: 35 trên 41.
- **Vì sao phép che quan trọng nhất?** Ba phép kia xét bản thân lời giải thích. Phép che tác động vào mô hình: nếu SHAP chỉ sai chỗ, che đi dự đoán sẽ không đổi nhiều.
- **Sáu yếu tố ngược chiều không bị giấu.** Với bạch cầu, lý do là điểm bị chia giữa giá trị đầu, thấp nhất và cao nhất; tính gộp cả họ thì đúng chiều. Với creatinine thì chưa giải thích được, nên nhóm ghi là việc cần bác sĩ xem.

### 2. Lời thuyết trình

> Đây là thẻ kết quả của một ca. Đây là ca demo tổng hợp, không phải bệnh nhân thật. Nguy cơ là 29,9%. Thanh đỏ đẩy nguy cơ lên, như lactate và BUN cao; thanh xanh kéo nguy cơ xuống.
>
> Phương pháp là TreeSHAP. Nó chia dự đoán thành phần đóng góp của từng yếu tố, và cộng tất cả lại thì ra đúng con số của mô hình. Em đã kiểm trên 5.000 ca, sai số lớn nhất dưới một phần trăm nghìn.
>
> Nhưng một lời giải thích nghe hợp lý chưa chắc đã đúng, nên em kiểm thêm ba phép. Phép thứ nhất, đổi dữ liệu huấn luyện xem lý do có đổi không: tương quan thứ hạng là 0,97. Phép thứ hai, che năm yếu tố mà SHAP cho là quan trọng nhất: dự đoán đổi mạnh gấp **6,1 lần** so với che ngẫu nhiên, tức là SHAP chỉ đúng chỗ mô hình dựa vào.
>
> Phép thứ ba, so chiều tác động với y văn: 35 trên 41 yếu tố khớp. Sáu yếu tố còn lại không khớp, như creatinine ở P1. Nhóm em giữ kết quả này trong báo cáo, và ghi rõ rằng cần bác sĩ xem.

**Dẫn sang:** "Lời giải thích đúng hôm nay, còn khi dữ liệu thay đổi thì sao? Em xin mời bạn Chiến."

### 3. Câu hỏi thầy có thể hỏi

- **Sao không ép mô hình theo chiều y văn?** Nhóm đã thử ràng buộc đơn điệu trên 41 cột của P1. PR-AUC giảm 0,005 và khoảng tin cậy không chứa 0, nên nhóm giữ mô hình gốc. Ở P2, ép không làm giảm hiệu năng, nên có thể cân nhắc.
- **SHAP có phải nguyên nhân không?** Không. SHAP cho biết mô hình dựa vào đâu, không cho biết điều trị yếu tố đó thì bệnh nhân khoẻ hơn.
- **Vì sao dùng SHAP mà không dùng LIME?** SHAP cộng lại đúng bằng dự đoán, và với mô hình cây thì tính được chính xác. LIME lấy mẫu ngẫu nhiên quanh ca đó nên mỗi lần chạy có thể ra kết quả khác.
- **Vì sao creatinine lại ngược chiều?** Một số xét nghiệm khác, như bạch cầu, ngược chiều vì điểm bị chia giữa giá trị đầu, thấp nhất và cao nhất. Creatinine ở P1 thì cách giải thích đó không đủ. Nhóm xếp vào loại chưa giải thích được và đề nghị bác sĩ xem.

## Slide 17. Phát hiện thay đổi dữ liệu

**Chiến, 2:00.** *[Chỉ đường đi lên, ô 3,79 → 8,01%, công thức PSI, rồi ba thanh cuối.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bộ phân loại miền | `domain_classifier()` huấn luyện một LightGBM đoán xem ca thuộc 2008–2010 hay giai đoạn sau. AUC 0,5 là không phân biệt được. Kết quả lần lượt 0,73; 0,86; 0,96; 0,99. |
| PSI từng cột | So tỷ lệ từng khoảng giá trị giữa lô cũ và lô mới. Giá trị thiếu là một khoảng riêng. |
| Ngưỡng theo cỡ lô | Rút hai mẫu từ cùng một lô cũ, đo PSI, lặp 50 lần, lấy phân vị 99%. Vượt ngưỡng này mới là thay đổi thật. |
| 170 sự cố | 17 kịch bản × 10 lần, như mất cột, đổi đơn vị, ghi trùng, mất dòng, nhãn sai, lô đến trễ. Dữ liệu giả, mỗi lô khoảng 2.000 dòng. |
| 35,3 → 58,8 → 99,4% | Cổng chất lượng; thêm PSI > 0,25; bộ giám sát đầy đủ với sáu trụ cột và cửa sổ trượt 3 lô. |
| Báo động giả 0,2% | 1 trên 510 lô sạch. |

**Cách làm từng bước**

1. Chia dữ liệu theo giai đoạn, lấy 2008–2010 làm mốc.
2. Huấn luyện bộ phân loại miền để biết có thay đổi hay không.
3. Tính PSI từng cột để biết thay đổi ở đâu, so với ngưỡng rút ra từ dữ liệu không đổi.
4. Với mỗi lô mới, kiểm sáu trụ cột, phân loại nguyên nhân, đo số cột bị ảnh hưởng, đề xuất cách sửa.
5. Đánh giá bằng 170 sự cố tự gài, so với hai cách đơn giản hơn.

**Ý nghĩa, và vì sao làm như vậy**

- **Drift là khoảng cách giữa lúc học và lúc dùng.** Mô hình học từ quá khứ; bệnh viện thì đổi quy trình, đổi mã bệnh, đổi nhóm bệnh nhân.
- **Cột nào đổi nhiều nhất?** Nơi nhập viện, số lần nhập viện vì suy tim, số ngày từ lần ra viện trước. Đây là các cột về quy trình và lịch sử ghi chép, nhạy với thay đổi của bệnh viện hơn là của cơ thể.
- **91 trên 114 cột vượt ngưỡng nghe đáng sợ, nhưng chưa đủ kết luận mô hình hỏng.** Slide 18 sẽ cho thấy thứ hạng vẫn giữ. Phát hiện drift chỉ là chuông báo, chưa phải chẩn đoán.
- **Vì sao cần ngưỡng theo cỡ lô?** Lấy 100 người ngẫu nhiên hai lần thì hai nhóm vẫn khác nhau chút ít. Ngưỡng của nhóm đo đúng mức khác nhau tự nhiên đó.
- **35,3 lên 99,4% nói gì?** Kiểm từng dòng không đủ. Đổi đơn vị creatinine, mất một nửa số dòng hay nhãn sai đều có thể gồm toàn các dòng trông hợp lệ. Phải nhìn cả lô.

### 2. Lời thuyết trình

> Dạ, em xin trình bày phần thay đổi theo thời gian, thường gọi là drift. Em đặt câu hỏi ngược: nếu dữ liệu không đổi, thì không ai đoán được một bệnh nhân thuộc năm nào. Em huấn luyện một mô hình phụ để đoán đúng điều đó. AUC của nó tăng dần tới **0,99**, tức là dữ liệu năm 2020 khác hẳn năm 2008. Tỷ lệ tử vong P1 cũng tăng từ 3,79% lên 8,01%.
>
> Tiếp theo, em đo từng cột bằng chỉ số PSI. Ngưỡng quen dùng là 0,25 cho mọi trường hợp, nhưng lô nhỏ thì tự nó đã dao động. Vì vậy em so dữ liệu cũ với chính nó nhiều lần để biết mức dao động bình thường, rồi lấy mức đó làm ngưỡng cho từng cột.
>
> Ngoài thay đổi chậm còn có sự cố đột ngột, như mất cột hay sai đơn vị. Em gài 170 sự cố vào dữ liệu giả. Cổng chất lượng ban đầu bắt được 35,3%, vì nó chỉ thấy lỗi cấu trúc. Bộ giám sát của nhóm em bắt được **99,4%**, với báo động giả 0,2%. Kịch bản do nhóm tự thiết kế, nên con số này là mức cao nhất có thể đạt, không phải cam kết ngoài thực tế.
>
> Khi có sự cố, hệ thống ghi luôn nguyên nhân khả dĩ, số cột bị ảnh hưởng và cách khắc phục. Bộ giám sát đã nối vào pipeline: lô lỗi nặng bị chặn trước khi tới mô hình.

**Dẫn sang:** "Dữ liệu đã đổi: mô hình có còn dùng được không?"

### 3. Câu hỏi thầy có thể hỏi

- **AUC 0,99 có phải do đổi cách ghi mã bệnh không?** Chỉ một phần. Bỏ các cột tiền sử và mã hoá hành chính rồi đo lại, AUC vẫn là 0,956.
- **Phát hiện trung bình 12,7 phút là chậm hay nhanh?** Đa số bị bắt ngay khi lô tới. Trung bình bị kéo lên bởi lô đến trễ và các thay đổi nhỏ phải gộp vài lô mới thấy.
- **Vì sao phải dùng dữ liệu giả?** MIMIC-IV không có sự cố gán nhãn; tự gài lỗi mới có đáp án.
- **Sáu trụ cột là gì?** Độ tươi: dữ liệu có đến đúng giờ không. Khối lượng: có thiếu dòng không. Lược đồ: cột có đúng không. Phân phối: giá trị có lạ không. Nguồn gốc: có truy được về đâu không. Pipeline: các bước có chạy đủ không.
- **Bắt được 99,4% có phải là quá đẹp không?** Đúng là cần đọc dè dặt. Kịch bản và bộ phát hiện đều do nhóm làm, trên dữ liệu giả. Đây là mức trên của khả năng, chưa phải hiệu quả thực tế.

## Slide 18. Phát hiện thay đổi mô hình và cách bảo trì

**Chiến, 1:25.** *[Chỉ ba đường từ trên xuống, rồi công thức, cuối cùng là ba dòng màu góc dưới bên phải.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Học 2008–2013 | `maintenance_strategies()` giả lập vận hành thật: chỉ học hai giai đoạn đầu, rồi chấm từng giai đoạn sau. |
| Giữ nguyên, O/E 1,26 | Lô 2020–2022, mô hình đánh giá thấp nguy cơ. |
| Hiệu chỉnh hệ số chặn, 1,16 | Giữ mô hình, chỉ học lại một số a trên các lô đã qua. Không dùng nhãn của lô đang chấm. |
| Huấn luyện lại, 1,20 | Học lại trên toàn bộ dữ liệu trước lô đang chấm. PR-AUC tăng 0,348 lên 0,374. |
| Luật ba dòng | Lệch xác suất thì chỉnh a. Xếp hạng cũng giảm thì học lại. Cả hai ổn thì giữ nguyên. |

**Cách làm từng bước**

1. Học mô hình trên 2008–2013.
2. Chấm lô 2014–2016, rồi mới được dùng nhãn lô đó cho lô sau. Lặp tới 2020–2022.
3. Ở mỗi lô, so ba chiến lược: giữ nguyên, chỉnh hệ số chặn, học lại.
4. Từ kết quả rút ra luật chọn cách bảo trì.

**Ý nghĩa, và vì sao làm như vậy**

- **O/E 1,26 đọc là:** mô hình dự đoán 100 ca tử vong thì thực tế có 126. Tỷ lệ tử vong trong viện đã tăng, còn mô hình vẫn nghĩ theo tỷ lệ cũ.
- **Vì sao một tham số lại sửa được nhiều?** Thứ hạng còn đúng, chỉ có mặt bằng chung bị nâng lên. Hệ số chặn chính là mặt bằng chung đó.
- **Vì sao chưa về đúng 1,00?** Vì nhóm chỉ được dùng nhãn của các năm trước, trong khi tỷ lệ tử vong vẫn tăng tiếp. Dùng nhãn năm đang chấm thì số sẽ đẹp hơn, nhưng là gian lận.
- **Ba bài, ba cách xử lý.** P1 lệch mức thì chỉnh mức. P2 giảm cả thứ hạng, từ 0,673 xuống 0,628, thì phải học lại và thêm đặc trưng. P3 ổn thì để yên. Không có một công thức bảo trì chung cho mọi mô hình.
- **Ý nghĩa kinh tế.** Chỉnh một hệ số rẻ, nhanh, dễ kiểm tra. Học lại phải đánh giá lại toàn bộ từ đầu.

### 2. Lời thuyết trình

> Dạ, còn dùng được, nhưng cần chỉnh. Để trả lời, em đặt mình vào vị trí người vận hành ở năm 2013: chỉ có dữ liệu tới lúc đó, huấn luyện mô hình, rồi dùng cho các năm sau. Mỗi khi chấm một giai đoạn, em chỉ được dùng nhãn của các giai đoạn trước nó.
>
> Tới 2020–2022, khả năng xếp hạng vẫn giữ, ROC-AUC 0,833. Nhưng O/E lên **1,26**, tức số ca tử vong thật nhiều hơn dự đoán 26%. Đây đúng là loại lỗi mà chỉ nhìn AUC thì không thấy.
>
> Em so ba cách xử lý. Giữ nguyên thì lệch 26%. Chỉ học lại một hệ số chặn, giống như chỉnh lại vạch số 0 của chiếc cân, thì còn **1,16**. Huấn luyện lại từ đầu thì được 1,20, tốn kém hơn mà xác suất chưa khớp bằng, dù PR-AUC có tăng.
>
> Từ đó, nhóm em có quy tắc: xác suất lệch thì hiệu chỉnh trước. Chỉ khi xếp hạng cũng giảm, như P2, mới bổ sung đặc trưng và học lại.

**Dẫn sang:** "Mô hình ổn trên tổng thể, vậy có ổn với từng nhóm bệnh nhân?"

### 3. Câu hỏi thầy có thể hỏi

- **Hiệu chỉnh có luôn tốt không?** Không. Ở P3 giai đoạn 2020–2022, hiệu chỉnh làm O/E từ 1,06 thành 1,13, vì xu hướng đảo chiều. Vì vậy quy tắc cho P3 là giữ nguyên và theo dõi.
- **Vận hành thật thì lấy nhãn ở đâu?** Ứng dụng có bảng ghi kết cục thật. P1 biết khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày.
- **Bao lâu thì nên kiểm lại mô hình?** Theo lượng nhãn mới, không theo lịch cứng. P2 phải chờ 30 ngày, P3 chờ 90 ngày mới có nhãn. Trong lúc chờ, giám sát dữ liệu đầu vào là tín hiệu sớm.
- **Vì sao học lại không cho O/E tốt nhất?** Học lại dùng cả dữ liệu cũ, khi tỷ lệ tử vong còn thấp, nên mức trung bình bị kéo xuống. Bù lại, nó học thêm được quan hệ mới nên PR-AUC tăng.

## Slide 19. Nhất quán giữa các nhóm bệnh nhân

**Chiến, 1:25.** *[Chỉ đường nét đứt đỏ, rồi ô 42 → 6, cuối cùng là bảng Trước, Sau.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 13 trục | `trustworthy_ai/subgroup.py`: giới, tuổi, bảo hiểm, chủng tộc, ICU, loại nhập viện, mức thiếu dữ liệu…, và hai trục ghép như bảo hiểm × ICU. |
| Hai phép kiểm mỗi nhóm | ROC-AUC của nhóm có khác phần còn lại không, và O/E của nhóm có lệch không. Đo trên tập test. |
| 42 → 6 | Hiệu chỉnh Holm trên từng loại kiểm định. P1 từ 4 còn 1, P2 từ 23 còn 5, P3 từ 15 còn 0. |
| O/E 1,48 → 1,00 | `worst_group_analysis()`: nhóm "bảo hiểm khác, không ICU" ở P1, 529 lượt, 46 ca tử vong. Dịch hệ số chặn riêng cho nhóm. |
| Chủng tộc, bảo hiểm | Chỉ dùng để kiểm tra, nằm ở mục riêng trong hợp đồng cột, không vào danh sách đặc trưng. |

**Cách làm từng bước**

1. Chia bệnh nhân theo 13 trục, chỉ xét nhóm đủ số ca.
2. Mỗi nhóm kiểm hai điều: ROC-AUC có khác phần còn lại không, O có khác E không.
3. Hiệu chỉnh Holm trên toàn bộ kiểm định cùng loại.
4. Tìm nhóm lệch nhất, hiệu chuẩn riêng, đo lại bằng cross-fit.

**Ý nghĩa, và vì sao làm như vậy**

- **Con số trung bình có thể che lấp.** O/E toàn bộ là 1,01, nhưng nhóm "bảo hiểm khác, không ICU" là 1,48. Nhóm này nhỏ, 529 lượt, nên không làm trung bình nhúc nhích.
- **Holm bảo vệ khỏi kết luận vội.** So 50 nhóm ở mức 5% thì trung bình có hai, ba nhóm "khác biệt" chỉ do may rủi.
- **"Không ghi nhận chủng tộc" không phải là một chủng tộc.** Nhóm này tử vong 16,9%, cao hơn hẳn mức chung. Nhiều khả năng họ quá nặng nên chưa kịp hỏi thông tin. Đây là dấu vết quy trình, không phải khác biệt sinh học.
- **P2 kém dần theo tuổi:** ROC-AUC 0,717 ở nhóm 18–64, còn 0,649 ở nhóm từ 80 tuổi. Người rất cao tuổi có thể mất trước khi kịp quay lại viện, nên nhãn tái nhập viện khó học hơn.
- **Công bằng ở đây có nghĩa là:** cùng một con số 20% phải đúng như nhau với mọi nhóm bệnh nhân.

### 2. Lời thuyết trình

> Một mô hình tốt trung bình vẫn có thể kém với một nhóm người cụ thể. Em kiểm trên 13 cách chia nhóm: giới, tuổi, bảo hiểm, có nằm ICU hay không, và các nhóm khác. Với mỗi nhóm, em hỏi hai câu: mô hình xếp hạng có kém hơn không, và xác suất có lệch không.
>
> So nhiều lần như vậy thì kiểu gì cũng có vài chênh lệch xuất hiện do may rủi. Em dùng hiệu chỉnh Holm, tức là so càng nhiều thì đòi hỏi bằng chứng càng mạnh. Trên tập test, từ **42 chênh lệch chỉ còn 6**, trong đó năm chênh lệch thuộc về P2.
>
> Tìm ra rồi thì phải sửa được. Nhóm lệch nhất ở P1 là bệnh nhân thuộc loại bảo hiểm khác và không nằm ICU: O/E là 1,48, tức mô hình đánh giá thấp nguy cơ của họ. Hiệu chuẩn riêng cho nhóm này thì O/E về 1,00.
>
> Chủng tộc và bảo hiểm chỉ được dùng để kiểm tra công bằng. Hai cột này không được đưa vào mô hình.

**Dẫn sang:** "Còn những bệnh nhân bị thiếu xét nghiệm thì sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Còn 6 có phải vì tập test nhỏ không?** Đúng một phần. Trên tập phát triển lớn hơn, sau Holm vẫn còn 36 khác biệt về ROC-AUC và 11 về hiệu chuẩn. Phần nhiều theo tuổi: nhóm cùng độ tuổi giống nhau hơn nên khó xếp hạng hơn. Vì vậy nhóm vẫn theo dõi theo nhóm, không coi là đã hết.
- **Đã triển khai hiệu chuẩn riêng từng nhóm chưa?** Chưa. Đây là thí nghiệm cho thấy có thể sửa. Áp dụng thật cần cân nhắc về đạo đức, vì nhóm liên quan tới bảo hiểm.
- **Không đưa chủng tộc vào mô hình thì có chắc công bằng không?** Không. Các biến khác vẫn có thể gián tiếp mang thông tin đó. Vì vậy nhóm vẫn phải đo kết quả theo chủng tộc, thay vì coi bỏ cột là xong.
- **Holm khác Bonferroni thế nào?** Cả hai kiểm soát khả năng báo sai ít nhất một lần. Holm xét lần lượt từ bằng chứng mạnh nhất nên không bao giờ yếu hơn Bonferroni.

## Slide 20. Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn"

**Chiến, 1:35.** *[Chỉ ô −48%, ô 1,78, rồi ô 2,5%, sau đó khung Nguyên nhân.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Che dữ liệu | `trustworthy_ai/robustness.py`: xoá cả giá trị đầu, thấp nhất, cao nhất và bật cờ thiếu, giống như bệnh nhân thật sự không được xét nghiệm. |
| −48% PR-AUC | Che toàn bộ xét nghiệm, sinh hiệu và chỉ số ngoại trú: 0,344 còn 0,180. |
| O/E 1,78 | `mask_mnar()` chỉ che phần tư giá trị xấu nhất, ví dụ creatinine cao nhất hoặc natri thấp nhất. Đây là tình huống nguy hiểm nhất. |
| 2,5% so với 4,9% | Tỷ lệ tử vong của ca thiếu xét nghiệm chính so với toàn bộ. |
| Cờ thiếu xét nghiệm | `MISSING_KEY_LAB` bật khi thiếu creatinine, BUN, natri, hemoglobin hoặc bạch cầu. |

**Cách làm từng bước**

1. Chọn nhóm thông tin cần che: xét nghiệm, sinh hiệu, hoặc năm yếu tố SHAP hàng đầu.
2. Xoá giá trị và bật cờ thiếu, để dữ liệu giống hệt một ca thật chưa đo.
3. Che theo hai kiểu: ngẫu nhiên, và chỉ che giá trị xấu nhất.
4. Đo lại PR-AUC và O/E, so với bản không che.
5. Tìm nguyên nhân trong dữ liệu gốc, rồi đặt luật gắn cờ.

**Ý nghĩa, và vì sao làm như vậy**

- **Hai kiểu thiếu khác hẳn nhau.** Thiếu ngẫu nhiên, như mất phiếu, làm mô hình kém đi. Thiếu có quy luật, như người nặng lại chưa kịp đo, làm mô hình sai theo hướng nguy hiểm.
- **Mô hình không sai về thống kê.** Trong dữ liệu, người thiếu xét nghiệm đúng là tử vong ít hơn: 2,5% so với 4,9%. Sai ở chỗ mang quy luật đó sang người thiếu xét nghiệm vì lý do khác.
- **Đây là bài học về tương quan và nhân quả.** Không được xét nghiệm không làm ai khoẻ lên. Bác sĩ thấy khoẻ nên mới không xét nghiệm.
- **Vì sao sửa bằng cờ mà không sửa bằng mô hình?** Nhóm đã thử bỏ cờ thiếu, lỗi vẫn còn. Khi thuật toán không tự thấy chỗ hỏng, cần một luật an toàn đặt bên ngoài.
- **P2 gần như không bị ảnh hưởng,** vì nó dựa vào tiền sử nhập viện chứ không dựa vào xét nghiệm. Mỗi mô hình có một điểm yếu riêng.

### 2. Lời thuyết trình

> Đây là phát hiện nhóm em thấy đáng lo nhất. Em che dần dữ liệu để xem mô hình phản ứng ra sao. Che hết xét nghiệm và sinh hiệu thì PR-AUC giảm 48%, điều này dễ đoán.
>
> Tình huống khó hơn là chỉ che những giá trị xấu nhất, ví dụ người có chỉ số thận tệ nhất lại đúng là người thiếu kết quả. Khi đó O/E lên tới **1,78**: số ca tử vong thật nhiều gần gấp đôi dự đoán. Mô hình đánh giá thấp nguy cơ ở chính những người nặng.
>
> Nguyên nhân nằm trong cách bệnh viện hoạt động. Người nhẹ thường không được chỉ định xét nghiệm. Trong dữ liệu, nhóm thiếu xét nghiệm chính chỉ tử vong 2,5%, so với 4,9% chung. Mô hình học được một quy luật đúng về thống kê nhưng nguy hiểm về lâm sàng: "thiếu xét nghiệm nghĩa là ổn".
>
> Nhóm em không giấu điểm yếu này, mà xử lý bằng thiết kế. Thiếu một trong năm xét nghiệm cơ bản thì ca luôn được gắn cờ cho người xem, dù xác suất thấp đến đâu.

**Dẫn sang:** "Ca có cờ phải chuyển cho người: người duyệt xem ca nào trước? Em xin mời bạn Hà."

### 3. Câu hỏi thầy có thể hỏi

- **Bỏ các cột đánh dấu thiếu đi thì sao?** Nhóm đã thử bỏ cờ thiếu và số lần xét nghiệm: PR-AUC P1 từ 0,307 còn 0,297. Khi che một nửa dữ liệu, bản không cờ vẫn có O/E 1,42. Vậy bỏ cờ không chữa được lỗi, vì cách ghi dữ liệu đã mang sẵn tín hiệu.
- **MCAR và MNAR là gì?** MCAR là thiếu hoàn toàn ngẫu nhiên, như rơi mất phiếu. MNAR là việc thiếu phụ thuộc vào chính giá trị bị thiếu, như người quá nặng chưa kịp lấy máu. Loại sau nguy hiểm hơn.
- **Điền giá trị thiếu tốt hơn, như MICE, có sửa được không?** Không. Bốn cách điền chênh nhau không quá 0,005 PR-AUC. Vấn đề nằm ở ý nghĩa của việc thiếu, không ở cách điền số.
- **Có cờ rồi thì đã hết nguy hiểm chưa?** Giảm chứ chưa hết. Ca có cờ mà xác suất thấp vẫn có thể xếp cuối hàng đợi khi năng lực duyệt nhỏ. Cách dứt điểm là nhắc làm bổ sung xét nghiệm.

## Slide 21. Xem xét thủ công: hàng đợi vừa sức người duyệt

**Hà, 1:30.** *[Chỉ dãy năm bước phía trên, ô 50,5%, rồi điểm 54,9% trên biểu đồ.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bảy lý do và conformal | `flag_cases()` trong `trustworthy_ai/review.py` chạy tám luật, ghi rõ tên từng lý do. |
| Xếp ưu tiên | 1: nguy cơ cao. 2: mô hình không chắc. 3: chỉ có vấn đề dữ liệu. Cùng mức thì xếp theo xác suất. |
| 50,5% ca có cờ | Đo trên tập phát triển, 31.722 trên 62.760 ca. Đây là lý do phải giới hạn theo năng lực. |
| 54,9% khi xem 10% | Tập test P1: xem 1.101 ca, gặp 296 trong 539 ca tử vong. |
| Nhật ký chỉ ghi thêm | Trigger trong PostgreSQL chặn lệnh sửa và xoá trên bảng `review_audit`. |

**Cách làm từng bước**

1. Mô hình chấm xác suất, năm mô hình fold chấm độ lệch.
2. Chạy tám luật, ghi lại mọi lý do trúng.
3. Gán mức ưu tiên theo loại lý do, cùng mức thì ca nguy cơ cao lên trước.
4. Cắt danh sách ở số ca khoa xem được.
5. Đo tỷ lệ ca tử vong gặp được ở từng mức 5, 10, 15, 20%.

**Ý nghĩa, và vì sao làm như vậy**

- **50,5% là một thất bại có ích.** Từng luật nghe đều hợp lý, nhưng gộp lại thì gắn cờ một nửa số ca. Không đo thì nhóm đã giao một hệ thống không ai dùng nổi.
- **Báo động quá nhiều cũng nguy hiểm.** Người duyệt sẽ quen tay bỏ qua, và bỏ qua luôn ca thật.
- **54,9% đọc theo cách khác:** trong 100 ca được đưa lên, khoảng 27 ca tử vong, so với khoảng 5 nếu lấy ngẫu nhiên. Mỗi phút của bác sĩ hiệu quả hơn khoảng 5 lần.
- **Phần không được xem cũng phải kiểm.** Tỷ lệ tử vong ở nhóm này là 2,45%, thấp hơn mức chung nhưng không bằng 0. Vì vậy thăm khám thường quy vẫn phải giữ.
- **Nhật ký chỉ ghi thêm là để có trách nhiệm.** Ai cũng xem lại được máy nói gì và người quyết định thế nào.

### 2. Lời thuyết trình

> Hệ thống có tám luật gắn cờ: bảy lý do trên slide, cộng với cờ conformal mà em sẽ nói ở slide sau. Mỗi cờ đều ghi rõ lý do để người duyệt biết cần nhìn vào đâu.
>
> Nhưng khi bật hết, **50,5%** số ca bị gắn cờ. Gắn cờ một nửa khoa thì cũng như không gắn cờ ai. Đây là lỗi thiết kế nhóm em chỉ thấy khi đem luật ra đo.
>
> Vì vậy em đổi câu hỏi, từ "ca nào vượt ngưỡng" sang "khoa xem được bao nhiêu ca". Các ca được xếp theo mức ưu tiên, rồi theo xác suất, và lấy từ trên xuống cho đủ sức người. Trên tập test, xem 10% số ca đã gặp **54,9%** số ca tử vong, tức 296 trong 539 người. Chọn ngẫu nhiên thì chỉ gặp khoảng 10%.
>
> Hệ thống không tự đóng ca nào. Quyết định luôn thuộc về người duyệt. Mỗi lần đổi trạng thái được ghi thêm một dòng nhật ký, và cơ sở dữ liệu chặn mọi lệnh sửa hoặc xoá dòng cũ.

**Dẫn sang:** "Trong các ca đó, ca nào được coi là tin cậy thấp?"

### 3. Câu hỏi thầy có thể hỏi

- **45% ca tử vong còn lại thì sao?** Vẫn nằm trong danh sách, chỉ xếp sau. Xem 20% thì gặp 69,6%. Hệ thống hỗ trợ xếp thứ tự, không thay việc thăm khám thường quy.
- **P2, P3 đạt bao nhiêu?** Xem 10% ca: P3 gặp 36,4%, P2 gặp 19,7%. P2 thấp vì bài khó và ca dương nhiều.
- **Vì sao không chỉ xếp theo xác suất cho đơn giản?** Nếu chỉ nhìn xác suất thì những ca máy tự tin sai sẽ không bao giờ được xem. Mức ưu tiên đưa cả ca không chắc và ca dữ liệu xấu vào danh sách, sau ca nguy cơ cao.
- **Ai là người duyệt?** Trong thử nghiệm là thành viên nhóm, chưa phải bác sĩ. Con số 54,9% nói về việc xếp hàng, chưa nói về chất lượng quyết định của người duyệt.

## Slide 22. Xem xét thủ công: ca nào là "tin cậy thấp"?

**Hà, 1:40.** *[Chỉ công thức conformal, hai dấu tích xanh, rồi hai ô 0,62 và 0,91.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Công thức conformal | `conformal_fit()` tìm ngưỡng riêng cho từng lớp từ dự đoán ngoài fold, sao cho mỗi lớp được bao phủ 90%. |
| Tính riêng từng lớp | Tính chung thì lớp sống áp đảo, lớp tử vong hiếm có thể bị bỏ sót mà tổng vẫn đẹp. |
| Kết quả ở P1 | Xác suất từ 2,1% đến 9,6% là vùng không chắc: chưa loại được cả hai kết cục. Chiếm 33,4% ca test. |
| Độ phủ đo lại trên test | P1: 90,0% ở lớp sống và 89,8% ở lớp tử vong. |
| 0,62 và 0,91 | ROC-AUC của ca có cờ và ca không có cờ. |
| Sáu lý do, hai có tác dụng | `confidence_validation_by_reason()` đo sai số ở ca bị gắn cờ so với phần còn lại, từng lý do một. |

**Cách làm từng bước**

1. Lấy dự đoán ngoài fold, tách riêng ca sống và ca tử vong.
2. Với mỗi lớp, tìm mức điểm sao cho 90% ca của lớp đó nằm trong.
3. Ca mới: kết cục nào còn trong mức thì giữ. Giữ cả hai nghĩa là không chắc.
4. Mở test kiểm độ phủ có đúng 90% không.
5. Với từng lý do gắn cờ, so sai số giữa ca có cờ và ca không cờ.

**Ý nghĩa, và vì sao làm như vậy**

- **Conformal chia bệnh nhân thành ba vùng.** Dưới 2,1%: loại được khả năng tử vong. Trên 9,6%: loại được khả năng bình thường. Ở giữa: không loại được bên nào, cần người xem.
- **90% là cam kết tính trên nhiều ca.** Nó không có nghĩa là mỗi ca chắc 90%. Trong 100 ca tử vong, khoảng 90 ca không bị loại nhầm.
- **0,62 so với 0,91 cho biết sai số dồn vào đâu.** Ở một phần ba số ca, mô hình gần như không phân biệt được. Ở hai phần ba còn lại, nó phân biệt rất tốt.
- **Bốn dấu gạch đỏ thể hiện sự trung thực.** "Năm mô hình lệch nhau" nghe rất hợp lý, nhưng số đo chưa ủng hộ. Phần lớn hệ thống gắn cờ theo trực giác mà không kiểm lại.
- **Cờ thiếu xét nghiệm giữ lại dù chưa có tác dụng rõ,** vì nó phòng tình huống hiếm mà nặng ở slide 20. Quyết định dựa trên an toàn, không chỉ dựa trên điểm số.

### 2. Lời thuyết trình

> Hầu hết mô hình luôn phải trả lời, kể cả khi không biết. Nhóm em dùng conformal để mô hình được nói "tôi không chắc". Với mỗi ca, phương pháp này xét từng kết cục xem có loại được không. Nếu không loại được kết cục nào, ca đó được gắn cờ.
>
> Điểm mạnh là có mức bảo đảm. Em đặt mục tiêu bao phủ 90%, tính riêng cho từng lớp để ca tử vong hiếm không bị bỏ qua. Đo lại trên tập test, P1 đạt 90,0% ở lớp sống và 89,8% ở lớp tử vong, đúng như thiết kế.
>
> Cờ này có tác dụng thật. Ở ca có cờ, ROC-AUC chỉ **0,62**, gần như đoán mò. Ở ca không có cờ là **0,91**. Như vậy mô hình biết khá chính xác mình yếu ở đâu.
>
> Em cũng kiểm từng lý do gắn cờ. Hai lý do có tác dụng rõ là cờ conformal và gần ngưỡng mức cao. Bốn lý do còn lại chưa chứng minh được, và nhóm em báo cáo đúng như vậy. Riêng cờ thiếu xét nghiệm vẫn giữ, vì lỗi "thiếu là ổn" mà bạn Chiến vừa trình bày.

**Dẫn sang:** "Tất cả các bước trên hiện ra trước mắt bác sĩ như thế nào? Em xin mời bạn Chiến."

### 3. Câu hỏi thầy có thể hỏi

- **Vì sao vùng không chắc lại ở mức 2% đến 10%?** Vì tỷ lệ nền chỉ 4,9%. Ca 5% là ca trung bình nhất: chưa đủ thấp để yên tâm, chưa đủ cao để báo động.
- **Bảo đảm này có mất khi dữ liệu trôi không?** Có. Conformal giả định dữ liệu mới giống dữ liệu hiệu chuẩn. Vì vậy phải đi cùng phần giám sát drift.
- **Conformal khác gì việc xem xác suất gần 50%?** Khi ca dương hiếm, gần như không ca nào đạt 50%. Conformal tự tìm vùng mơ hồ từ dữ liệu, ở đây là 2,1% đến 9,6%.
- **Vì sao "ngoài phân phối" lại không có tác dụng?** Cờ đó chọn đúng người lạ, nhưng người lạ thường là người rất nặng, và mô hình chấm họ khá tốt. Lạ không đồng nghĩa với khó đoán.

## Slide 23. Hệ thống demo: màn hình dự đoán cho bác sĩ

**Chiến, 1:20.** *[Chỉ theo số 1 đến 5 bên phải. Nếu demo trực tiếp thì mở web từ đây, theo kịch bản demo riêng.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Luồng xử lý | Web React gọi `POST /predict/p1`. API kiểm tên trường và giá trị, chạy mô hình, hiệu chuẩn, gắn cờ, tính SHAP, lưu vào PostgreSQL. |
| 1. Xác suất, vạch ngưỡng | Hai ngưỡng LOW/MEDIUM và MEDIUM/HIGH nằm trong gói mô hình, không viết cứng trên web. |
| 2. Độ tin cậy có lý do | Năm mô hình fold cùng chấm một ca. Lệch nhau nhiều thì gắn cờ. |
| 3. Năm yếu tố | Kết quả TreeSHAP, kèm tên tiếng Việt và giá trị của bệnh nhân. |
| 4. Chuyển xem xét | Có cờ thì tạo ca duyệt trong cùng giao dịch, không thể có cờ mà thiếu ca. |
| 5. Đọc PDF | `pdf_extract.py` dò tên xét nghiệm tiếng Việt và tiếng Anh, đổi đơn vị, ví dụ creatinine chia 88,4. Mỗi số kèm dòng gốc để đối chiếu; không lưu tệp. |

**Cách làm từng bước**

1. Bác sĩ nhập tay hoặc tải PDF, hệ thống điền sẵn.
2. API kiểm tên trường, khoảng giá trị. Tên trường lạ bị từ chối với mã 422.
3. Mô hình chấm, hiệu chuẩn, xếp mức, gắn cờ, tính SHAP.
4. Lưu dự đoán, ca duyệt và nhật ký vào PostgreSQL.
5. Web hiển thị thẻ kết quả.

**Ý nghĩa, và vì sao làm như vậy**

- **Màn hình gộp cả chuỗi vào một ca.** Mỗi vùng là kết quả của một phần trước: xác suất ở slide 14, độ tin cậy ở slide 22, yếu tố ở slide 16, hàng đợi ở slide 21.
- **Mức CAO mà độ tin cậy THẤP không mâu thuẫn.** Nghĩa là: có thể nặng, nhưng máy chưa chắc, nên cần người xem ngay. Đây đúng là loại ca cần ưu tiên nhất.
- **Đọc PDF là để giảm lỗi gõ tay.** Vì vậy mỗi số phải kèm dòng gốc, để người dùng đối chiếu chứ không tin máy mù quáng.
- **Vì sao phải đổi đơn vị?** Creatinine ở Việt Nam thường ghi bằng µmol/L, dữ liệu học dùng mg/dL, chênh nhau 88,4 lần. Quên đổi thì người bình thường thành người suy thận rất nặng.

### 2. Lời thuyết trình

> Đây là màn hình bác sĩ dùng. Bác sĩ nhập thông tin một ca, hoặc tải phiếu xét nghiệm PDF. Hệ thống dò tên xét nghiệm bằng tiếng Việt lẫn tiếng Anh, tự đổi đơn vị, rồi điền sẵn vào biểu mẫu. Mỗi con số đi kèm dòng gốc trong phiếu để bác sĩ đối chiếu trước khi bấm Dự đoán.
>
> Khi bấm nút, API làm liền năm việc: kiểm dữ liệu đầu vào, chấm xác suất, xét các luật gắn cờ, tính giải thích, và lưu lại kết quả cùng phiên bản mô hình.
>
> Những phần các bạn vừa trình bày đều nằm ở đây: xác suất đã hiệu chuẩn, mức tin cậy kèm lý do, năm yếu tố ảnh hưởng nhất. Ca trong ảnh có mức tin cậy thấp vì năm mô hình chấm lệch nhau, nên hệ thống tự đưa vào hàng đợi duyệt.
>
> Ảnh này chạy với gói mô hình demo và ca tổng hợp, để không lộ dữ liệu bệnh nhân.

**Dẫn sang:** "Một ca là vậy, còn cả khoa mỗi ngày thì sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Nhập sai giá trị thì sao?** Giá trị ngoài khoảng sinh lý bị coi là thiếu khi chấm, và ca được gắn cờ kèm tên trường sai.
- **Triển khai thế nào?** Ba container bằng Docker Compose: PostgreSQL, API, web. Bản web chạy trên EC2 đã qua 17/17 bước kiểm tra ngày 13/12.
- **Tải PDF có lộ thông tin bệnh nhân không?** Hệ thống đọc tệp trong bộ nhớ và không lưu. Chỉ những trường đưa vào biểu mẫu mới đi tiếp.
- **PDF scan có đọc được không?** Chưa. Hiện chỉ đọc PDF có chữ. Bản chụp cần thêm nhận dạng ký tự.
- **Ai được vào phần quản trị và duyệt ca?** Phải có khoá quản trị; người duyệt có thể dùng khoá riêng để nhật ký ghi đúng tên. Phân quyền đầy đủ theo vai trò là hướng phát triển.

## Slide 24. Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt

**Chiến, 1:10.** *[Chỉ màn hình bên trái, rồi màn hình bên phải.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Tải CSV cả khoa | `POST /worklist/{bài}` nhận tối đa 5.000 ca. Cột lạ như họ tên bị bỏ qua và không lưu. |
| Năng lực duyệt | Người dùng chọn tỷ lệ. Cách xếp trùng với cách đã đo trên tập test, nên con số 54,9% áp dụng được cho màn hình này. |
| Chỉ ca trong năng lực vào hàng đợi | Tránh lặp lại lỗi một nửa khoa bị gắn cờ. |
| Bốn trạng thái | PENDING → IN_REVIEW → REVIEWED hoặc ESCALATED. Đi sai thứ tự thì API trả lỗi 409. |
| Đóng ca phải có quyết định | Đồng ý, không đồng ý, hoặc cần thêm thông tin. |

**Cách làm từng bước**

1. Tải CSV, hệ thống bỏ các cột không thuộc danh sách đặc trưng.
2. Chấm toàn bộ, gắn cờ, xếp hạng.
3. Cắt theo năng lực, tạo ca duyệt cho phần đầu danh sách.
4. Người duyệt nhận ca, ghi quyết định, đóng hoặc chuyển cấp trên.
5. Khi có kết cục thật, nhập lại để theo dõi O/E và ROC-AUC theo thời gian.

**Ý nghĩa, và vì sao làm như vậy**

- **Từ một ca sang cả khoa là đổi câu hỏi.** Màn hình trước hỏi "ca này thế nào", màn hình này hỏi "hôm nay xem ai trước". Câu thứ hai mới đúng việc hằng ngày.
- **Năng lực duyệt do khoa chọn.** Hệ thống không áp đặt ngưỡng: khoa ít người chọn 5%, nhiều người chọn 20%. Máy thích nghi với người.
- **Bắt buộc ghi quyết định khi đóng ca có hai lợi ích.** Trước mắt là trách nhiệm. Về lâu dài, chỗ người và máy bất đồng cho biết cần cải thiện mô hình ở đâu.
- **Bỏ qua cột họ tên là bảo vệ từ thiết kế.** Dữ liệu không được lưu thì không thể bị lộ.

### 2. Lời thuyết trình

> Với cả khoa, đầu ngày chỉ cần tải lên một tệp danh sách bệnh nhân và chọn tỷ lệ ca có thể xem, ví dụ 10%. Hệ thống chấm toàn bộ, xếp hạng và ghi lý do của từng ca. Cột họ tên nếu có trong tệp sẽ bị bỏ qua, không lưu lại.
>
> Cách xếp hạng ở đây giống hệt cách nhóm em đã đo trên tập test. Vì vậy con số 54,9% không chỉ nằm trong báo cáo, mà gắn với đúng màn hình này.
>
> Bên phải là hàng đợi của người duyệt. Mỗi ca đi từ chờ xem, đang xem, tới đã duyệt, hoặc chuyển lên cấp trên. Muốn đóng ca thì phải ghi quyết định. Ai làm, lúc nào, quyết định gì đều nằm trong nhật ký không sửa được.

**Dẫn sang:** "Nhìn lại cả hệ thống, dự án đã đạt được gì? Em xin mời bạn Chưởng tổng kết."

### 3. Câu hỏi thầy có thể hỏi

- **Hai người duyệt cùng một ca thì sao?** Mỗi ca có trạng thái và thứ tự chuyển cố định; bước chuyển không hợp lệ bị từ chối với mã 409. Mọi lần đổi đều có dòng nhật ký.
- **Hệ thống có tự học từ quyết định của người duyệt không?** Không, và đó là chủ ý. Quyết định của người không phải là kết cục thật. Nhóm lưu lại để phân tích, còn học lại phải qua đánh giá đầy đủ.
- **Tích hợp vào bệnh viện Việt Nam cần gì?** Ánh xạ mã xét nghiệm và đơn vị, kiểm định trên dữ liệu địa phương, hiệu chuẩn lại, rồi thử cùng bác sĩ.

## Slide 25. Kết luận

**Chưởng, 1:50.** *[Chỉ lần lượt bốn ô số. Khi nói hạn chế thì nhìn thầy cô, nói thẳng.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Bằng chứng đứng sau |
|---|---|
| 3,51× | Slide 9: ba lần đo mỗi mức, trên EC2. |
| 1,00–1,02 | Slide 13, 14: O/E trên tập test. |
| 5/8 | Năm loại lỗi đã gặp thật: troponin đọc thành thiếu; kiểm tra nguồn gốc lệch nhau, Gold bị chặn ngày 29/11; hai mô hình chênh ít hơn độ dao động giữa các fold; trọng số lớp làm hỏng xác suất; dữ liệu trôi theo năm. |
| 54,9% | Slide 21: tập test P1, năng lực duyệt 10%. |
| Hạn chế | Một bệnh viện, EMR mới hai mức, P2 còn thấp, sự cố dữ liệu là mô phỏng, chưa có bác sĩ dùng thử. |

**Cách làm từng bước**

1. Nhắc lại câu hỏi ở slide 3.
2. Trả lời bằng bốn con số, mỗi số ứng với một phần.
3. Nêu hạn chế trước khi bị hỏi.
4. Kết bằng một câu ngắn, dễ nhớ.

**Ý nghĩa, và vì sao làm như vậy**

- **Bốn con số ứng với bốn câu hỏi.** 3,51×: có xử lý nổi không? 1,00–1,02: số có đúng không? 5/8: có tự phát hiện lỗi không? 54,9%: có giúp được người không?
- **5/8 là con số riêng nhất của đề tài.** Năm trong tám loại lỗi đã xuất hiện thật trong lúc làm, và đều do lớp kiểm chứng tìm ra, không phải do AUC thay đổi.
- **Hạn chế đặt cạnh kết quả là có chủ ý.** Một đề tài về độ tin cậy thì phải nói rõ chỗ mình chưa đáng tin.
- **Câu kết là luận điểm chính:** mô hình đáng tin là mô hình cho biết khi nào nó có thể sai.

### 2. Lời thuyết trình

> Quay lại câu hỏi ban đầu: ca nào cần xem trước, và tin được đến đâu? Nhóm em xin trả lời bằng bốn ý.
>
> Một, dữ liệu 606,6 triệu dòng, vượt sức một máy dùng pandas, đã được xử lý bằng Spark, nhanh hơn 3,51 lần khi dùng 8 lõi. Hai, xác suất khớp với thực tế, và mô hình hơn các thang điểm lâm sàng đã so.
>
> Ba, nhóm em xây tám lớp kiểm chứng, và năm loại lỗi đã xảy ra thật trong lúc làm, từ troponin bị đọc thành thiếu tới trọng số lớp làm hỏng xác suất. Cả năm đều bị bắt bởi lớp kiểm chứng, không phải bởi AUC. Bốn, chỉ xem 10% số ca đã gặp hơn một nửa số ca tử vong.
>
> Nhóm em cũng xin nói rõ hạn chế. Dữ liệu đến từ một bệnh viện, EMR mới đo hai mức, P2 còn thấp, sự cố dữ liệu là mô phỏng, và chưa có bác sĩ dùng thử. Hướng tiếp theo là kiểm định ở bệnh viện khác, kể cả dữ liệu Việt Nam, và đánh giá cùng bác sĩ.
>
> Điều nhóm em học được là: một mô hình đáng tin không phải mô hình không bao giờ sai, mà là mô hình cho ta biết khi nào nó có thể sai.

**Kết:** "Nhóm em xin cảm ơn thầy cô đã lắng nghe, và xin nhận câu hỏi."

### 3. Câu hỏi thầy có thể hỏi

- **Đóng góp chính của nhóm là gì?** Không phải thuật toán mới, mà là một hệ thống trọn vẹn từ dữ liệu thô tới người duyệt, trong đó mỗi loại lỗi có một phép đo riêng để bắt.
- **Kiểm thử ra sao?** 228 ca kiểm thử tự động, chạy ngày 22/12, đạt cả 228. Chúng phủ nhãn, đặc trưng, rò rỉ, mô hình, giám sát và API.
- **Đã dùng ở bệnh viện chưa?** Chưa. Đây là nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.
- **Nếu làm lại, nhóm sẽ đổi gì?** Dò tham số riêng cho P2 và P3, và dùng nhãn kết hợp tái nhập hoặc tử vong cho P2. Đó là hai việc nhóm thấy sẽ có ích nhất cho bài yếu nhất.
