# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Kịch bản cho 25 slide trong `HeartGuard_AI_Nhom11.pptx`. Mỗi slide có ba phần tách riêng:

- **1. Phân tích kĩ:** trên slide có gì, nhóm làm từng bước thế nào, ý nghĩa và vì sao. Đọc để hiểu phần mình, không đọc ra.
- **2. Lời thuyết trình:** lời nói nguyên văn. Mỗi slide đi theo mạch: vấn đề, con số nói lên điều gì, vì sao như vậy, và nó làm nhóm thay đổi điều gì. Chữ in **đậm** là số cần nhấn; chữ trong ngoặc *[như thế này]* là chỉ dẫn. Nói xong câu **Dẫn sang** mới bấm slide sau.
- **3. Câu hỏi thầy có thể hỏi:** câu trả lời ngắn, có số liệu và có nêu giới hạn.

Tổng thời gian nói khoảng **45 phút** ở tốc độ 130 từ mỗi phút, chưa tính demo trực tiếp và hỏi đáp.

## Phân công

| Người nói | Slide | Thời gian nói |
|---|---|---|
| Chưởng | 1–6, 25 | 10:50 |
| Hùng | 7–9 | 6:05 |
| Khoẻ | 10–13, 16 | 9:40 |
| Hà | 14–15, 21–22 | 7:20 |
| Chiến | 17–20, 23–24 | 10:45 |

## Mạch của bài

| Slide | Tiêu đề | Người nói | Thời gian |
|---|---|---|---|
| 1 | Bìa | Chưởng | 1:00 |
| 2 | Bố cục bài thuyết trình | Chưởng | 0:55 |
| 3 | Bài toán: ca nào cần ưu tiên, và tin được đến đâu? | Chưởng | 1:40 |
| 4 | Ba bài toán dự đoán trên một cohort suy tim | Chưởng | 1:55 |
| 5 | Các phương pháp hiện có và khoảng trống | Chưởng | 1:25 |
| 6 | Kiến trúc hệ thống | Chưởng | 2:00 |
| 7 | Workload: 606,6 triệu dòng, một máy không kham nổi | Hùng | 2:00 |
| 8 | Xử lý phân tán: lọc trước, join sau | Hùng | 2:20 |
| 9 | Xử lý phân tán: mở rộng theo lõi và theo máy | Hùng | 1:45 |
| 10 | Các mô hình và lý do chọn | Khoẻ | 2:05 |
| 11 | Huấn luyện và so sánh ba họ mô hình | Khoẻ | 1:50 |
| 12 | So với thang điểm lâm sàng đang dùng | Khoẻ | 1:45 |
| 13 | Đánh giá: tập test mở đúng một lần | Khoẻ | 1:50 |
| 14 | Hiệu chuẩn: xác suất có đúng mức không? | Hà | 1:45 |
| 15 | Hiệu chuẩn: cách đo và cách chọn | Hà | 1:50 |
| 16 | Giải thích từng bệnh nhân bằng SHAP | Khoẻ | 2:10 |
| 17 | Phát hiện thay đổi dữ liệu | Chiến | 2:00 |
| 18 | Phát hiện thay đổi mô hình và cách bảo trì | Chiến | 1:50 |
| 19 | Nhất quán giữa các nhóm bệnh nhân | Chiến | 1:45 |
| 20 | Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn" | Chiến | 2:05 |
| 21 | Xem xét thủ công: hàng đợi vừa sức người duyệt | Hà | 1:40 |
| 22 | Xem xét thủ công: ca nào là "tin cậy thấp"? | Hà | 2:05 |
| 23 | Hệ thống demo: màn hình dự đoán cho bác sĩ | Chiến | 1:40 |
| 24 | Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt | Chiến | 1:25 |
| 25 | Kết luận | Chưởng | 1:55 |

## Cách dùng kịch bản

1. **Đọc phần Phân tích kĩ trước.** Hiểu cách làm rồi thì quên lời vẫn tự nói tiếp được. Sau đó che lại, thử giải thích bằng lời của mình.
2. **Nói với thầy cô, không đọc slide.** Chỉ vào màn hình khi có chỉ dẫn, chỉ xong thì quay lại.
3. **Mỗi con số đi kèm một phép so sánh:** 54,9% so với khoảng 10% nếu chọn ngẫu nhiên.
4. **Khi bị hỏi về cách làm,** nêu theo thứ tự: vấn đề, cách làm, con số kiểm chứng, giới hạn. Không biết thì nói thật là nhóm chưa làm.
5. **Khi cần rút ngắn,** bỏ các đoạn có ghi *[Bỏ được khi thiếu giờ]*. Mạch bài vẫn liền, thời gian còn khoảng 37 phút.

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

**Chưởng, 1:00.** *[Đứng giữa, nhìn thầy cô, chưa chỉ màn hình.]*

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

> Kính chào thầy cô. Em xin bắt đầu bằng một tình huống. Một mô hình báo rằng bệnh nhân này có 20% nguy cơ tử vong. Bác sĩ nên làm gì với con số đó? Nếu không biết 20% ấy đúng đến đâu, dựa vào điều gì, và mô hình có đang đoán mò hay không, thì con số gần như vô dụng, thậm chí nguy hiểm.
>
> Đề tài HeartGuard AI của nhóm 11 đi trả lời đúng ba điều đó cho bệnh nhân suy tim, trên bộ bệnh án MIMIC-IV, với dữ liệu xử lý bằng Apache Spark. Vì vậy, chữ quan trọng nhất trong tên đề tài không phải "dự đoán", mà là "đáng tin cậy".

**Dẫn sang:** "Em xin đi nhanh qua bố cục bài trình bày."

### 3. Câu hỏi thầy có thể hỏi

- **Đề tài khác gì các bài dự đoán suy tim khác?** Phần khác không nằm ở thuật toán. Nhóm xây một quy trình từ dữ liệu thô tới người duyệt, và ở mỗi khâu có một phép đo để biết khâu đó có sai không.
- **Vì sao chọn suy tim?** Bệnh phổ biến, hay tái phát, tỷ lệ tử vong và tái nhập viện cao. MIMIC-IV có hơn 80 nghìn lượt nhập viện suy tim, đủ để học và đánh giá.
- **MIMIC-IV là gì, có hợp pháp không?** Bộ bệnh án đã khử định danh của một bệnh viện ở Boston, dùng theo thoả thuận PhysioNet. Dữ liệu chỉ nằm trên S3 riêng của nhóm, kho mã chỉ có số liệu tổng hợp.

## Slide 2. Bố cục bài thuyết trình

**Chưởng, 0:55.** *[Lướt tay từ mục 1 xuống mục 6, không đọc dòng chữ nhỏ.]*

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

> Thầy cô có thể thấy phần huấn luyện mô hình chỉ chiếm ba slide, còn phần đánh giá và độ tin cậy chiếm tới mười. Đó là chủ ý. Khi làm, nhóm em nhận ra rằng có được một điểm số cao không khó. Khó là chứng minh điểm số đó không đến từ một lỗi nào đó.
>
> Sáu phần của bài nối với nhau như một chuỗi: dữ liệu sai thì mô hình sai, xác suất sai mức thì quyết định sai, và không có người duyệt thì chưa thể đưa vào bệnh viện. Em xin đi theo đúng chuỗi đó.

**Dẫn sang:** "Em bắt đầu từ câu hỏi của bác sĩ: ca nào cần xem trước?"

### 3. Câu hỏi thầy có thể hỏi

- **Phần nào là khó nhất?** Phần độ tin cậy. Huấn luyện thì có thư viện sẵn, còn tìm ra chỗ một con số đẹp mà không đáng tin thì phải tự nghĩ phép đo, như lỗi troponin ở slide 8 hay lỗi "thiếu = ổn" ở slide 20.
- **Năm người chia việc thế nào?** Chưởng: kiến trúc, pipeline tạo Gold, cổng chất lượng, giám sát dữ liệu, AWS. Hùng: nạp dữ liệu và đo hiệu năng Spark. Khoẻ: mô hình và SHAP. Hà: cohort, nhãn, thang điểm, hiệu chuẩn, duyệt ca. Chiến: nhóm bệnh nhân, thay đổi theo thời gian, API và web.

## Slide 3. Bài toán: ca nào cần ưu tiên, và tin được đến đâu?

**Chưởng, 1:40.** *[Chỉ khung câu hỏi, rồi ba cột từ trái sang phải, cuối cùng là ba điểm khó.]*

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

> Trong một khoa có nhiều bệnh nhân suy tim, nguồn lực thật sự khan hiếm là sự chú ý của bác sĩ. Vì vậy câu hỏi không chỉ là "ai nặng", mà là "nên xem ai trước, và tin vào gợi ý này đến mức nào".
>
> Câu hỏi ấy đòi hỏi hai thứ khác nhau ở mô hình. Muốn biết xem ai trước, mô hình phải xếp hạng đúng, nên nhóm em tối đa PR-AUC. Muốn biết tin đến đâu, mô hình phải nói đúng mức, nên nhóm em ràng buộc O/E gần 1, tức số ca thực tế phải khớp số ca dự đoán. Một mô hình có thể rất giỏi việc thứ nhất mà hỏng hoàn toàn việc thứ hai, và phần sau em sẽ cho thấy điều đó đã xảy ra thật.
>
> Cái khó nhất lại nằm ở dữ liệu: rò rỉ thời gian. Một mẫu máu lấy lúc 23 giờ nhưng 2 giờ sáng hôm sau mới có kết quả. Nếu mô hình dự đoán lúc nửa đêm mà dùng kết quả này, nó đang nhìn trước tương lai. Loại lỗi này nguy hiểm vì nó không làm điểm giảm, mà làm điểm **đẹp lên**. Chỉ khi đem dùng thật ta mới biết mình đã sai.

**Dẫn sang:** "Câu hỏi này được tách thành những bài toán cụ thể nào?"

### 3. Câu hỏi thầy có thể hỏi

- **Làm sao chắc chắn không rò rỉ?** Có ba lớp. Một là lọc theo `charttime` và `storetime` khi tạo đặc trưng. Hai là danh sách cột cấm trong hợp đồng, như ngày ra viện hay ngày mất. Ba là kiểm tra nguồn gốc: `quality.py` lần ngược từng giá trị về sự kiện gốc và đếm số dòng đến từ tương lai; khác 0 là không cho qua.
- **Vì sao phân loại nhị phân mà không dự đoán thời gian sống?** Bác sĩ quyết định tại mốc cố định: trong viện, 30 ngày, 90 ngày. Phân loại trả lời thẳng câu đó và dễ hiệu chuẩn. Phân tích sống còn là hướng mở rộng hợp lý.
- **Vì sao không dùng độ chính xác (accuracy)?** Ở P1, đoán "không ai tử vong" đã đúng hơn 95% nhưng vô dụng. Vì vậy nhóm không dùng accuracy.

## Slide 4. Ba bài toán dự đoán trên một cohort suy tim

**Chưởng, 1:55.** *[Chỉ vòng tròn trên từng thanh thời gian, rồi cột tỷ lệ dương, cuối cùng là ba ô phía dưới.]*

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

> Điều đầu tiên em muốn thầy cô chú ý là vòng tròn, tức mốc dự đoán. Nhóm em chọn hai mốc theo hai lúc bác sĩ phải quyết định. Ở giờ 24: có cần theo dõi sát hay không. Lúc ra viện: cho về được chưa. Mọi thứ sau vòng tròn, mô hình tuyệt đối không được thấy.
>
> Bây giờ ta đọc ba tỷ lệ. P1 chỉ có **4,86%** ca tử vong. Nghĩa là một mô hình lười, luôn đoán "không sao", vẫn đúng hơn 95% mà chẳng cứu được ai. Đó là lý do nhóm em không dùng độ chính xác, mà dùng PR-AUC, với mốc đoán mò là 0,049.
>
> P2 thì ngược với trực giác. Nó có tới 24,49% ca dương, nhiều gấp năm lần P1, nhưng lại là bài khó nhất. Lý do là tử vong để lại dấu vết trong máu, còn việc quay lại viện phụ thuộc rất nhiều vào cuộc sống ở nhà, thứ mà bệnh án không ghi.
>
> *[Bỏ được khi thiếu giờ]* Cuối cùng là cách chia dữ liệu. Trung bình mỗi người có khoảng 2,6 lượt nhập viện. Nếu chia theo lượt, cùng một người sẽ nằm ở cả tập học lẫn tập thi, và mô hình được điểm nhờ nhận ra người quen. Vì vậy nhóm em chia theo bệnh nhân và khoá danh sách bằng mã băm, để ngay cả nhóm em cũng không đổi được tập thi.

**Dẫn sang:** "Các bài toán này đã có những cách giải nào, và còn thiếu gì?"

### 3. Câu hỏi thầy có thể hỏi

- **Chọn cohort bằng mã ICD lúc ra viện có phải nhìn trước tương lai không?** Đây là một hạn chế nhóm đã kiểm. Chỉ xét người đã có chẩn đoán suy tim từ lần trước, ROC-AUC của P1 là 0,841, so với 0,842 trên toàn bộ. Kết luận không đổi.
- **Vì sao lấy mốc 24 giờ?** Đủ thời gian để có xét nghiệm đầu tiên, mà vẫn đủ sớm để can thiệp.
- **Bệnh nhân mất sau ra viện ở P2 thì sao?** Mất trong 30 ngày mà chưa nhập lại thì bị loại, vì không thể gọi là "không tái nhập". Nhóm nêu rõ đây là rủi ro cạnh tranh và đề xuất nhãn kết hợp "tái nhập hoặc tử vong".
- **Tái nhập ở bệnh viện khác có thấy không?** Không. MIMIC-IV chỉ có một bệnh viện, nên nhãn P2 có thể thấp hơn thực tế. Đây là giả định ghi trong báo cáo.

## Slide 5. Các phương pháp hiện có và khoảng trống

**Chưởng, 1:25.** *[Chỉ cột "Còn thiếu", sau đó cột cuối. Không đọc cả bảng.]*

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

> Các hướng đi trước không hề yếu. Vấn đề là mỗi hướng dừng lại ở một khâu. Thang điểm lâm sàng dừng ở vài biến, vì nó được thiết kế để bác sĩ cộng bằng tay. Nghiên cứu học máy thường dừng ở AUC, mà AUC không cho biết xác suất có đúng mức hay không. Còn công cụ xử lý dữ liệu thì dừng ở một máy.
>
> Nhóm em nhìn khoảng trống ở chỗ nối giữa các khâu. Em lấy một ví dụ. Khi thử che dữ liệu, nhóm em phát hiện mô hình coi việc thiếu xét nghiệm là dấu hiệu bệnh nhân ổn. Nếu chỉ viết báo cáo về độ bền, phát hiện đó nằm yên trên giấy. Trong hệ thống này, nó trở thành một luật gắn cờ ở khâu duyệt ca.
>
> Đó là đóng góp nhóm em muốn nhấn mạnh: không phải một thuật toán mới, mà là một quy trình trong đó điều học được ở khâu này làm thay đổi cách làm ở khâu kia.

**Dẫn sang:** "Để lấp khoảng trống đó, hệ thống được thiết kế ra sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Sao không dùng luôn MIMIC-Extract?** Công cụ đó hướng tới ICU và chạy trên một máy. Nhóm cần cả bệnh nhân nằm khoa thường, cần kiểm giờ kết quả vào hệ thống, và cần mở rộng bằng Spark.
- **Vì sao cần chấm lại thang điểm thay vì trích số trong bài báo?** Số trong bài báo đo trên bệnh nhân khác. So hai số từ hai nhóm người khác nhau thì không biết chênh lệch do phương pháp hay do bệnh nhân.
- **Tám lớp kiểm chứng là những lớp nào?** Dữ liệu, rò rỉ, so sánh mô hình, hiệu chuẩn, giải thích, nhóm con, thay đổi theo thời gian, và xem xét thủ công.

## Slide 6. Kiến trúc hệ thống

**Chưởng, 2:00.** *[Đi theo mũi tên: khung trái từ trên xuống, dừng ở hai ô viền đỏ, sang khung phải phía trên, rồi khung phải phía dưới.]*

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

> Kiến trúc này được dựng quanh một câu hỏi: nếu một khâu hỏng, làm sao để cái hỏng đó không tới được bác sĩ?
>
> Bên trái là dữ liệu, đi qua ba mức tin cậy. Bronze là bản gốc, chưa tin. Silver đã đúng kiểu. Gold là dữ liệu được phép cho mô hình học. Để vào Gold phải qua hai chốt viền đỏ, và hai chốt bắt hai loại lỗi khác hẳn nhau. Chốt thứ nhất xét **từng giá trị**: đúng cột, đúng khoảng, đúng thời gian chưa. Nhưng nếu lô dữ liệu bị mất một nửa số dòng, từng dòng còn lại vẫn hoàn toàn hợp lệ. Chỉ chốt thứ hai, xét **cả lô**, mới thấy.
>
> Khi một lô không đạt, bản Gold cũ được giữ nguyên. Nhóm em chọn dữ liệu cũ mà đúng, thay vì mới mà sai.
>
> Bên phải, mô hình được đóng gói kèm mã băm. API kiểm mã trước khi nạp, sai một byte là từ chối. Lý do là nếu nạp nhầm một ngưỡng hay một bộ hiệu chuẩn, chương trình vẫn chạy bình thường, chỉ có mọi xác suất là sai mà không ai hay biết.
>
> *[Bỏ được khi thiếu giờ]* Ba tầng tách rời vì có ba nhịp khác nhau: dữ liệu chạy theo lô, huấn luyện chạy khi cần, ứng dụng chạy liên tục. Nhờ vậy, tắt hẳn phần huấn luyện thì bác sĩ vẫn dùng được hệ thống.

**Dẫn sang:** "Tầng đầu tiên là dữ liệu: khối lượng lớn đến mức nào? Em xin mời bạn Hùng."

### 3. Câu hỏi thầy có thể hỏi

- **Vì sao tách Bronze, Silver, Gold?** Đọc csv.gz chỉ dùng được một lõi cho mỗi tệp. Chuyển sang Parquet một lần thì mọi job sau đều đọc song song. Khi sửa công thức đặc trưng, nhóm chạy lại từ Silver, không phải từ đầu.
- **Bộ giám sát đã chạy trên dữ liệu thật chưa?** Chưa. Nhóm đã chạy trọn pipeline trên MIMIC giả với bốn lần gài lỗi: cả bốn đều bị chặn, lô sạch sau đó vẫn qua. Bản web đang triển khai trên EC2 cũng chưa có trang này.
- **Web chỉ chạy một máy, vậy Spark có thừa không?** Hai nửa có tải khác nhau. Nửa dữ liệu đọc hàng trăm triệu dòng nên cần Spark. Nửa phục vụ chấm từng ca nên một máy là đủ, và nhóm cố ý không dùng Spark ở đó.
- **Vì sao hai phần chỉ trao đổi qua S3?** Để chạy và cập nhật độc lập. Phần huấn luyện tắt hẳn thì web vẫn chạy. Muốn quay về mô hình cũ chỉ cần đổi biến phiên bản.

## Slide 7. Workload: 606,6 triệu dòng, một máy không kham nổi

**Hùng, 2:00.** *[Chỉ ô 606,6 triệu, hai thanh dài nhất, bảng nạp dữ liệu, cuối cùng là hai ô pandas và Spark.]*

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

> Dạ, con số **606,6 triệu dòng** dễ gây hiểu nhầm. Đây không phải số bệnh nhân, mà là số lần đo. Một mình sinh hiệu ICU đã chiếm 71%. Vậy bài toán thật sự là tìm vài triệu phép đo có ích, nằm lẫn trong hơn sáu trăm triệu dòng.
>
> Thầy cô có thể hỏi: chỉ 6,2 GB, có cần tới Spark không? Em đã không muốn trả lời bằng lý thuyết, nên em thử. Trên máy 32 GB, em cho pandas nạp đúng một bảng xét nghiệm. Sau 244,9 giây, hệ điều hành buộc phải dừng chương trình vì hết bộ nhớ, khi chưa tính được gì. Lý do là 6,2 GB kia là dung lượng nén; mở ra trong bộ nhớ thì lớn hơn nhiều lần. Cùng cỡ máy đó, Spark làm xong toàn bộ đặc trưng của P1 trong **193,4 giây**, vì nó xử lý từng phần chứ không ôm hết một lúc.
>
> *[Bỏ được khi thiếu giờ]* Để đạt được như vậy phải giải quyết định dạng trước. Tệp csv.gz nén thành một khối, nên máy có tám lõi thì vẫn chỉ một lõi đọc được, bảy lõi còn lại ngồi chờ. Em chuyển một lần sang Parquet, mất khoảng 32 phút. Đây là một khoản đầu tư: trả một lần, sau đó mỗi thí nghiệm chỉ còn khoảng ba phút. Không có bước này, nhóm em không thể chạy đi chạy lại nhiều lần để kiểm chứng như phần sau.

**Dẫn sang:** "Với 606,6 triệu dòng, Spark xử lý thế nào cho nhanh?"

### 3. Câu hỏi thầy có thể hỏi

- **6 GB đã phải là dữ liệu lớn chưa?** 6,2 GB là dung lượng nén. Khi mở ra trong bộ nhớ, chỉ một bảng đã vượt 32 GB. Cái khó là số dòng và phép nối theo thời gian, không phải số GB trên đĩa.
- **So pandas với Spark có công bằng không?** pandas chỉ phải làm phần việc nhỏ hơn, là nạp một bảng, mà vẫn không xong. Đọc pandas theo từng khối là có thể, nhưng khi đó phải tự viết lại phần chia việc và nối bảng mà Spark đã có.
- **Vì sao không dùng máy to hơn cho xong?** Có thể, nhưng đó là mở rộng theo chiều dọc: có trần và đắt dần. Dữ liệu tăng gấp đôi lại phải đổi máy. Với Spark thì thêm máy cùng loại.
- **Vì sao không dùng cơ sở dữ liệu như PostgreSQL?** Làm được, và cộng đồng MIMIC vẫn dùng. Nhưng nó chạy trên một máy chủ. Đề tài cần xử lý phân tán và đo được khả năng mở rộng.

## Slide 8. Xử lý phân tán: lọc trước, join sau

**Hùng, 2:20.** *[Chỉ phễu từ trên xuống, rồi công thức, ô +28% và ô 24.073.]*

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

> Phễu này cho thấy một điều: **98,4%** dữ liệu là thừa đối với câu hỏi của chúng ta. Trong Spark, việc tốn kém nhất là nối bảng, vì các máy phải trao đổi dữ liệu với nhau. Cho nên câu hỏi đúng không phải là nối thế nào cho nhanh, mà là làm sao để ít dòng nhất phải đi tới bước nối.
>
> *[Bỏ được khi thiếu giờ]* Ba bậc của phễu có ba lý do khác nhau. Bậc đầu là lý do y khoa: chỉ giữ 20 xét nghiệm liên quan. Bậc hai là phạm vi nghiên cứu: chỉ bệnh nhân suy tim. Bậc ba là sự trung thực: chỉ giữ những gì bác sĩ đã thấy vào lúc đó, nên em xét cả giờ kết quả được lưu, chứ không chỉ giờ lấy mẫu.
>
> *[Bỏ được khi thiếu giờ]* Con số 28% là cái giá nếu bỏ broadcast. Bảng bệnh nhân rất nhỏ, bảng xét nghiệm rất lớn, nên em gửi bảng nhỏ tới từng máy và để bảng lớn đứng yên. Số lần xáo trộn giảm từ bốn xuống hai. Lần đo đầu tiên của em ra 0%, và em đã nghi ngờ chính thí nghiệm của mình. Hoá ra em chưa thật sự tắt được broadcast. Sửa lại thì mới ra 28%.
>
> Phát hiện quan trọng nhất là troponin, dấu hiệu tổn thương cơ tim. Máy ghi "nhỏ hơn 0,01", và chương trình đọc thành thiếu. Nhưng về y khoa, đó là hai điều trái ngược: một bên là đã đo và gần như bình thường, một bên là không biết gì. **24.073 phép đo**, gần một phần ba, đã bị hiểu sai như vậy. Và AUC vẫn đẹp, nên không ai được cảnh báo.

**Dẫn sang:** "Đã lọc tốt rồi, thêm lõi và thêm máy thì nhanh hơn bao nhiêu?"

### 3. Câu hỏi thầy có thể hỏi

- **Sao biết broadcast giúp 28% mà không phải nhiễu?** Mỗi cấu hình chạy ba lần, lấy trung vị: 198,2 so với 253,4 giây. Lần đo đầu ra 0% vì chưa tắt được lệnh `F.broadcast` viết trong mã; nhóm sửa thí nghiệm rồi đo lại.
- **AQE có giúp không?** Ở job này thì không: tắt AQE còn nhanh hơn 2%, coi như không đổi.
- **20 xét nghiệm được xử lý thế nào?** Bỏ giá trị sai đơn vị và ngoài khoảng sinh lý, rồi lấy giá trị đầu, thấp nhất, cao nhất. P2, P3 thêm giá trị cuối trong 48 giờ trước ra viện.
- **Vì sao nối theo mã bệnh nhân mà không theo mã lượt?** Xét nghiệm ở phòng cấp cứu làm trước khi nhập viện nên có thể chưa có mã lượt. Nối theo mã lượt sẽ mất các xét nghiệm sớm nhất.
- **Thiếu giờ lưu kết quả thì sao?** Nhóm giữ lại, rồi chạy thêm một bản bỏ hết các dòng đó. Kết quả không đổi, nên giả định này không ảnh hưởng kết luận.

## Slide 9. Xử lý phân tán: mở rộng theo lõi và theo máy

**Hùng, 1:45.** *[Chỉ cột cao nhất rồi cột thấp nhất của từng biểu đồ, sau đó ô 18%.]*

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

> Tám lõi mà chỉ nhanh hơn **3,51 lần**. Thoạt nhìn đây là kết quả kém. Em xin phân tích vì sao, bởi chính chỗ hụt này cho biết hệ thống đang nghẽn ở đâu.
>
> Hiệu suất giảm dần: 87% ở 2 lõi, 68% ở 4 lõi, 44% ở 8 lõi. Theo định luật Amdahl, đường cong này ứng với khoảng 18% công việc phải làm tuần tự, như lập kế hoạch và ghi kết quả. Mười tám phần trăm nghe thì nhỏ, nhưng nó đặt ra một cái trần: dù có thêm vô hạn lõi, job cũng không nhanh quá khoảng 5,6 lần. Vậy muốn nhanh hơn nữa, phải giảm phần tuần tự, chứ mua thêm lõi là lãng phí.
>
> Bây giờ so với cách thêm máy. Trên một máy, bước từ 2 lên 4 lõi đạt hiệu suất 78%. Trên EMR, từ một lên hai node đạt **83%**. Tám lõi trong một máy phải chung nhau một đường mạng, còn mỗi máy mới mang theo mạng và bộ nhớ của riêng nó. Đó chính là lý do người ta cần xử lý phân tán, và ở đây em nhìn thấy nó bằng số đo của mình. Tuy vậy, em mới đo hai mức nên chưa dám ngoại suy cho cụm lớn hơn.

**Dẫn sang:** "Bảng đặc trưng đã sẵn sàng: nên dùng mô hình nào? Em xin mời bạn Khoẻ."

### 3. Câu hỏi thầy có thể hỏi

- **Dữ liệu tăng cùng số lõi thì sao?** Nhóm có đo weak scaling: 2 lõi với 25% bệnh nhân mất 116,3 giây, 8 lõi với 100% mất 192,1 giây, tức hiệu suất 61%. Chưa lý tưởng vì vẫn chung đường mạng.
- **Vì sao EMR chỉ hai node?** Tài khoản AWS có hạn mức 16 vCPU nên cụm tối đa hai node core. Nhóm ghi rõ đây là hạn chế.
- **Làm sao để nhanh hơn nữa?** Giảm phần tuần tự và số lần xáo trộn, ví dụ phân vùng sẵn theo mã bệnh nhân. Thêm lõi trên cùng một máy sẽ ngày càng ít tác dụng.
- **Vì sao EMR chậm hơn EC2 dù cùng mã?** Hai cỡ máy khác nhau: node EMR chỉ có một executor 2 lõi 4 GB. Nhóm chỉ so tỷ lệ tăng tốc trong từng môi trường, không so thời gian giữa hai bên.

## Slide 10. Các mô hình và lý do chọn

**Khoẻ, 2:05.** *[Chỉ bốn ô số phía trên, rồi cột "Vì sao chọn để so sánh" theo từng dòng.]*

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

> Dạ, trước khi chọn mô hình, em để dữ liệu nói trước. Bảng có 77% lượt thiếu sinh hiệu. Đây không phải dữ liệu bẩn: những người đó không nằm ICU nên không được đo liên tục. Bản thân việc thiếu đã là thông tin, vì vậy em giữ cờ đánh dấu thiếu, thay vì chỉ điền một con số vào rồi quên đi.
>
> *[Bỏ được khi thiếu giờ]* Em chọn hồi quy logistic làm mốc, và nó cho một bài học. Hồi quy chỉ cộng các tác động lại với nhau. Nó đạt PR-AUC 0,294, trong khi XGBoost đạt 0,309. Khoảng cách nhỏ đó nói rằng phần lớn sức mạnh nằm ở đặc trưng, tức là ở công sức làm dữ liệu, chứ không nằm ở thuật toán. Phần hơn của cây đến từ thứ hồi quy không có: ngưỡng và tương tác. Ví dụ, cùng một mức BUN có thể mang ý nghĩa khác nhau ở người trẻ và người già.
>
> Còn XGBoost mặc định chỉ đạt **0,229**, thua cả hồi quy. Sau khi dò, nó lên **0,322**. Nhìn vào tham số của mô hình cuối, em hiểu vì sao. Tốc độ học chỉ 0,016 với 450 cây, tức là đi nhiều bước rất nhỏ. Và mỗi lá phải có đủ trọng lượng bằng chứng, ở mức nguy cơ trung bình tương đương khoảng 300 bệnh nhân. Nói cách khác, với ca hiếm và dữ liệu nhiễu, mô hình tốt là mô hình bị buộc phải thận trọng, không được kết luận từ vài trường hợp cá biệt.

**Dẫn sang:** "Ba ứng viên đã có: mô hình nào thực sự tốt hơn?"

### 3. Câu hỏi thầy có thể hỏi

- **Cây tự xử lý được giá trị thiếu, sao vẫn điền trung vị?** Để ba mô hình nhận cùng đầu vào, so sánh mới công bằng. Nhóm đã so bốn cách ở P1: trung vị có cờ 0,307; trung vị không cờ 0,308; để cây tự xử lý 0,309; MICE 0,306. Khác nhau rất ít.
- **Đã thử mạng nơ-ron chưa?** Chưa. Lý do là dựa trên tài liệu, không phải thí nghiệm của nhóm.
- **XGBoost và LightGBM khác nhau thế nào?** Cùng ý tưởng cây tăng cường. XGBoost thường phát triển cây theo từng tầng, LightGBM phát triển lá có lợi nhất trước nên nhanh hơn. Ở P1, một lượt kiểm định chéo mất 10,7 giây so với 18,4 giây.
- **Vì sao không chọn Random Forest?** Nhóm có thử ở giai đoạn đầu trên phiên bản dữ liệu cũ. Bản so sánh cuối giữ hồi quy và hai mô hình cây tăng cường, là các họ thường mạnh hơn trên dữ liệu bảng.
- **Có dùng SMOTE để cân bằng dữ liệu không?** Không. Thêm ca tử vong giả cũng làm mô hình học sai tỷ lệ nền, cùng cơ chế với trọng số lớp mà nhóm đã đo ở slide 15. Riêng SMOTE thì nhóm chưa thử.
- **Vì sao nói mỗi lá cần khoảng 300 bệnh nhân?** Tham số min_child_weight của mô hình cuối là 14. Trọng lượng mỗi ca là p × (1 − p). Với p = 4,86% thì mỗi ca nặng khoảng 0,046, nên cần khoảng 14 / 0,046 ≈ 300 ca. Ở vùng nguy cơ cao, mỗi ca nặng hơn nên cần ít người hơn.

## Slide 11. Huấn luyện và so sánh ba họ mô hình

**Khoẻ, 1:50.** *[Chỉ nhóm cột P1, rồi cột "Khác" của bảng, dừng ở chữ "không" màu đỏ.]*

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

> Nhìn biểu đồ, ai cũng thấy XGBoost cao nhất ở P1. Nhưng cao hơn 0,008 thì có phải là hơn thật không, hay chỉ do may mắn khi chia dữ liệu? Đây là câu hỏi mà nhiều so sánh mô hình bỏ qua.
>
> Cách em trả lời là rút lại bệnh nhân 1.000 lần, và mỗi lần chấm cả hai mô hình trên cùng một nhóm người. Gặp nhóm khó thì cả hai cùng khó, nên phần chênh còn lại là do mô hình. Ở P1, khoảng tin cậy là 0,0038 đến 0,0117, nằm trọn bên phải số 0. Vậy XGBoost hơn thật, dù hơn ít.
>
> Ở P2 thì khác. Khoảng tin cậy từ âm 0,0016 đến dương 0,0014, nằm hai bên số 0. Lần này mô hình này thắng, lần sau mô hình kia thắng. Kết luận đúng là **hoà**, và nhóm em ghi là hoà. Khi đã hoà về chất lượng, em chọn LightGBM vì huấn luyện nhanh gần gấp đôi.
>
> Điều sâu hơn nằm ở việc cả ba họ đều gần nhau. Ở P2, ba thuật toán rất khác nhau cùng dừng quanh 0,42. Khi nhiều cách học cùng chạm một trần, trần đó nhiều khả năng là của dữ liệu. Muốn P2 tốt hơn, cần thêm thông tin mới, chứ đổi sang thuật toán phức tạp hơn thì khó giúp được.

**Dẫn sang:** "Đã chọn được mô hình, nó có hơn thang điểm bác sĩ đang dùng không?"

### 3. Câu hỏi thầy có thể hỏi

- **P2 và P3 có dò tham số riêng không?** Không. P2 và P3 dùng lại bộ tham số tốt nhất của P1. Dò riêng có thể tăng thêm một chút; đây là việc nên làm tiếp.
- **Vì sao bootstrap theo bệnh nhân, không theo lượt?** Các lượt của cùng một người giống nhau. Rút theo lượt sẽ làm khoảng tin cậy hẹp giả tạo.
- **Hơn 0,0137 PR-AUC so với hồi quy có đáng không?** Khác biệt nhỏ nhưng có thật. Nhóm ghi rõ hồi quy logistic là đối thủ rất mạnh, đúng như tổng quan của Christodoulou năm 2019.
- **Optuna dò kiểu gì?** Dùng TPE: dựa vào các lượt trước để đoán vùng tham số có triển vọng, rồi thử tiếp ở đó. 50 lượt, hạt giống cố định 42 để chạy lại ra cùng kết quả.
- **50 lượt có đủ không?** Đủ để thấy cải thiện lớn, từ 0,229 lên 0,322. Nhóm không khẳng định đây là tối ưu tuyệt đối.
- **Mô hình cuối dùng đúng bộ tham số cho ra 0,322 không?** Gần như, không hoàn toàn. Nhóm dò hai lượt trên hai phiên bản dữ liệu, ra 0,321 và 0,322. Mô hình cuối dùng bộ của lượt đầu. Hai lượt chênh 0,0015, và kết luận chọn mô hình dựa vào kiểm định chéo chạy lại, không dựa vào số này.

## Slide 12. So với thang điểm lâm sàng đang dùng

**Khoẻ, 1:45.** *[Chỉ cặp cột P1, rồi cặp P2. Chỉ dòng chú thích dưới biểu đồ khi nói về bản đầy đủ.]*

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

> Để nói mô hình hơn cách bác sĩ đang dùng, em phải so trên cùng bệnh nhân. Em lập trình lại ba thang điểm từ bài báo gốc rồi chấm lại từ đầu.
>
> Ở P1, ROC-AUC của thang GWTG-HF là 0,629, của mô hình là **0,836**. Em xin dịch hai con số này ra. Lấy một người đã tử vong và một người sống sót, hỏi ai nguy hiểm hơn. Thang điểm trả lời đúng khoảng 63 trên 100 lần, mô hình đúng khoảng 84 lần. Tung đồng xu là 50.
>
> *[Bỏ được khi thiếu giờ]* Có một phản biện hợp lý: em đã bỏ huyết áp và nhịp tim, vậy thang điểm bị thiệt. Em kiểm trên 18% số ca có đủ biến. Thang điểm lên 0,656. Điều thú vị là mô hình lại giảm còn 0,776. Đây là nhóm có sinh hiệu ICU, ai cũng nặng, nên phân biệt giữa họ khó hơn hẳn. Dù vậy khoảng cách vẫn còn 0,12.
>
> P2 chỉ hơn thang HOSPITAL 0,037. Em cho rằng đây là con số đáng suy nghĩ nhất: một thang điểm vài biến đã đi được gần hết quãng đường. Nó củng cố nhận định ở slide trước, rằng P2 bị giới hạn bởi thông tin có trong bệnh án.

**Dẫn sang:** "Kết quả này có giữ được trên bệnh nhân chưa từng gặp không?"

### 3. Câu hỏi thầy có thể hỏi

- **P3 sao không có thang điểm?** Nhóm chưa đưa vào thang nào cho tử vong 90 ngày sau ra viện, nên P3 chỉ so với tỷ lệ nền và hồi quy logistic.
- **So mô hình 114 biến với thang điểm vài biến có công bằng không?** Công bằng về bệnh nhân, không ngang nhau về thông tin. Mục đích là xem dữ liệu sẵn có trong hồ sơ có giúp hơn cách đang dùng không.
- **Thang điểm có ưu điểm gì mô hình không có?** Tính bằng tay, không cần máy, đã được kiểm định ở nhiều bệnh viện. Mô hình của nhóm mới kiểm trên một nơi.
- **Trong bài gốc GWTG-HF đạt cao hơn, sao ở đây chỉ 0,63–0,66?** Bệnh nhân khác, thời kỳ khác, và nhóm phải dựng lại từ dữ liệu sẵn có. Vì vậy nhóm gọi là bản tái tạo.

## Slide 13. Đánh giá: tập test mở đúng một lần

**Khoẻ, 1:50.** *[Chỉ cột ROC-AUC, PR-AUC, rồi cột O/E, cuối cùng ô "1 lần".]*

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

> Mọi con số từ đầu tới giờ đều đo trên dữ liệu nhóm em đã nhìn thấy khi phát triển. Còn đây là bài thi thật: 15% bệnh nhân được khoá từ đầu, chỉ mở để chấm sau khi mô hình, cách hiệu chuẩn và ngưỡng đã chốt. Sau đó nhóm em có chạy thêm phân tích trên đúng mô hình ấy; kết quả trùng khớp và lần chạy đó cũng được ghi lại.
>
> P1 đạt PR-AUC **0,344**. Con số này trông thấp, nhưng phải so với mốc 0,049, tức gấp 7 lần. Đổi sang ngôn ngữ của khoa: trong 100 ca mô hình xếp mức CAO, có 32 ca tử vong thật; trong 100 ca mức THẤP, chỉ khoảng 1 ca. Hai nhóm chênh nhau khoảng 25 lần.
>
> Nhưng em cũng phải nói mặt còn lại. Ở ngưỡng CAO, mô hình bắt được 46% số ca tử vong, tức hơn một nửa nằm ngoài. Vì vậy nhóm em không dừng ở một ngưỡng, mà xây thêm mức trung bình và hàng đợi duyệt.
>
> *[Bỏ được khi thiếu giờ]* P2 có PR-AUC 0,415, cao nhất bảng, nhưng thực ra yếu nhất, vì mốc của nó đã khoảng 0,25. Nó chỉ hơn đoán mò 1,7 lần. Nếu chỉ đọc con số lớn nhất trong bảng, ta sẽ khen nhầm mô hình kém nhất.

**Dẫn sang:** "Xếp hạng tốt, nhưng con số xác suất có đúng mức không? Em xin mời bạn Hà."

### 3. Câu hỏi thầy có thể hỏi

- **Nói mở một lần, sao nhật ký có hai dòng?** Dòng thứ hai là lượt bổ sung ngày 12/12, thêm conformal, hiệu chỉnh Holm và thí nghiệm che dữ liệu. Chương trình bắt buộc dùng đúng mô hình đã chốt, và kiểm PR-AUC phải bằng lần đầu. Không có lựa chọn mô hình nào dựa trên lượt này.
- **0,344 có thấp không?** PR-AUC phải so với tỷ lệ nền 0,049. Trên test, nhóm mức CAO có 32,4% tử vong, nhóm mức THẤP chỉ 1,3%.
- **Vì sao điểm test P1 cao hơn cả kiểm định chéo?** Mô hình cuối học trên toàn bộ tập phát triển, nhiều dữ liệu hơn từng fold. Ngoài ra còn dao động do mẫu: khoảng tin cậy PR-AUC trên test là 0,304 đến 0,388.
- **Ngưỡng CAO bắt được bao nhiêu ca?** Ở ngưỡng 16,3%, mô hình bắt 248 trên 539 ca tử vong, tức 46%, và 32,4% ca được báo là đúng. Phần còn lại do mức TRUNG BÌNH và hàng đợi duyệt đảm nhận.

## Slide 14. Hiệu chuẩn: xác suất có đúng mức không?

**Hà, 1:45.** *[Chỉ đường nét đứt trước, rồi lần lượt ba đường kết quả, cuối cùng là ô O/E.]*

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

> Dạ, em xin nói về một điểm mù của AUC. Giả sử em lấy mô hình này và chia đôi mọi xác suất. Thứ tự bệnh nhân không đổi, nên AUC giữ nguyên từng chữ số. Nhưng một người có nguy cơ thật 30% giờ chỉ được báo 15%. Theo ngưỡng của nhóm em là khoảng 16%, người đó vừa rơi khỏi mức CAO. AUC không báo gì, còn bệnh nhân thì bị bỏ sót.
>
> Biểu đồ này kiểm đúng điểm mù ấy. Em chia bệnh nhân thành mười nhóm bằng nhau theo nguy cơ. Ở mỗi nhóm, em hỏi: mô hình nói bao nhiêu, và thực tế xảy ra bao nhiêu. Các điểm bám sát đường chéo nghĩa là mô hình đúng mức ở cả nhóm nhẹ lẫn nhóm nặng, chứ không phải chỗ thừa bù cho chỗ thiếu.
>
> Tóm lại bằng O/E: **1,01, 1,02 và 1,00**. Với 1,02 ở P2, mô hình dự đoán 100 ca thì thực tế có 102. Hai hướng sai của O/E không ngang nhau. Lớn hơn 1 là đánh giá thấp nguy cơ, tức nguy cơ bỏ sót. Nhỏ hơn 1 là báo động thừa. Trong y tế, vế đầu thường đáng sợ hơn, nên các slide sau nhóm em luôn theo dõi O/E lớn hơn 1.

**Dẫn sang:** "Mức khớp này được đo và chọn bằng cách nào?"

### 3. Câu hỏi thầy có thể hỏi

- **O/E bằng 1 đã đủ chưa?** Chưa, vì chỗ cao chỗ thấp có thể bù nhau. Vì vậy nhóm xem thêm ECE và độ dốc hiệu chuẩn; độ dốc nằm từ 1,00 đến 1,02.
- **Vì sao AUC không thấy lỗi hiệu chuẩn?** AUC chỉ so thứ tự từng cặp bệnh nhân. Nhân đôi hay chia đôi mọi xác suất, thứ tự vẫn vậy nên AUC không đổi.
- **ECE có nhược điểm gì?** Phụ thuộc cách chia nhóm, và có thể nhỏ khi phần lớn ca đều có xác suất thấp. Vì vậy nhóm không dùng riêng ECE mà xem cùng Brier, O/E, độ dốc và biểu đồ.

## Slide 15. Hiệu chuẩn: cách đo và cách chọn

**Hà, 1:50.** *[Chỉ nhanh bốn công thức, sang bảng giữa, dừng lâu ở hai thanh đỏ. Không đọc công thức.]*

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

> Bốn công thức bên trái là công cụ, em xin đi thẳng vào điều chúng phát hiện ra.
>
> Khi ca dương hiếm, lời khuyên phổ biến là dùng trọng số lớp, tức là bảo mô hình coi mỗi ca tử vong nặng gấp khoảng 20 lần. Em đã thử. ROC-AUC của hồi quy là 0,833 trước và sau, coi như không đổi. Nếu dừng ở đó, em kết luận trọng số vô hại. Nhưng Brier tăng từ **0,040 lên 0,158**, gần bốn lần.
>
> Chuyện gì đã xảy ra? Trọng số khiến mô hình học trong một thế giới tưởng tượng, nơi người tử vong và người sống nhiều ngang nhau. Về lý thuyết, một bệnh nhân nguy cơ thật 5% sẽ bị báo thành khoảng 50%. Thứ tự vẫn đúng, nên AUC im lặng. Nhưng trên màn hình, cả khoa sẽ đỏ rực.
>
> *[Bỏ được khi thiếu giờ]* Ngược lại, khi không dùng trọng số, hai mô hình cây tự nó đã đúng mức. Em so ba cách trên dữ liệu mô hình chưa học: để nguyên, Platt và isotonic. P1 và P2 để nguyên là tốt nhất. P3 có độ dốc 1,04, nghĩa là hơi rụt rè, nên Platt kéo giãn về đúng 1,00. Với em, "không cần sửa" cũng là một kết luận, miễn là đã đo.

**Dẫn sang:** "Xác suất đã đúng mức: vì sao mô hình đưa ra con số đó? Em xin mời bạn Khoẻ."

### 3. Câu hỏi thầy có thể hỏi

- **Không dùng trọng số lớp thì xử lý mất cân bằng thế nào?** Bằng chỉ số và ngưỡng: tối ưu PR-AUC, rồi chọn ngưỡng theo F1. Optuna được phép chọn trọng số, và bộ tốt nhất cũng chọn không dùng.
- **Vì sao không chọn isotonic dù ECE thấp hơn?** Isotonic tạo bậc thang, nhiều ca bị gán cùng xác suất. PR-AUC của P1 giảm từ 0,307 xuống 0,300.
- **Platt và isotonic khác nhau thế nào?** Platt chỉ có hai tham số nên ổn định khi ít dữ liệu. Isotonic linh hoạt hơn nhưng tạo bậc thang và dễ học theo nhiễu.
- **Hiệu chuẩn có làm thay đổi thứ hạng không?** Platt thì không, vì chỉ kéo giãn thang đo. Isotonic có thể làm nhiều ca bằng điểm nhau, nên PR-AUC giảm nhẹ.

## Slide 16. Giải thích từng bệnh nhân bằng SHAP

**Khoẻ, 2:10.** *[Chỉ thẻ kết quả: thanh đỏ, thanh xanh. Sau đó chỉ lần lượt bốn ô bên phải.]*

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

> Một bác sĩ sẽ không làm theo con số nếu không biết lý do. SHAP trả lời câu đó theo cách giống một bảng kê. Mô hình P1 xuất phát từ mức nguy cơ trung bình, khoảng 4,8%. Sau đó mỗi yếu tố của bệnh nhân đẩy lên hoặc kéo xuống, và cộng tất cả lại thì ra đúng dự đoán, sai số dưới một phần trăm nghìn. Ca trên màn hình là ca tổng hợp để minh hoạ.
>
> Nhưng một lời giải thích trôi chảy vẫn có thể sai. Phép thử em tin nhất là che. Nếu SHAP nói năm yếu tố này quan trọng nhất, thì xoá chúng đi dự đoán phải đổi mạnh. Kết quả là đổi mạnh gấp **6,1 lần** so với xoá năm yếu tố bất kỳ. Vậy SHAP đang chỉ đúng chỗ mô hình thật sự dựa vào.
>
> Và khi nhìn vào chỗ đó, em thấy một điều đáng lo. Yếu tố mạnh nhất của P1 là tuổi, hợp lý. Nhưng thứ hai là **số lần xét nghiệm trong 24 giờ**. Đó không phải chỉ số cơ thể, mà là dấu vết cho thấy bác sĩ đã lo cho ca này đến đâu. Mô hình đang học một phần từ hành vi của bệnh viện. Slide 20 sẽ cho thấy hệ quả của việc này.
>
> *[Bỏ được khi thiếu giờ]* Về y văn, 35 trên 41 yếu tố đúng chiều. Trong sáu yếu tố ngược chiều, bạch cầu giải thích được, creatinine thì chưa. Nhóm em để ngỏ và ghi là cần bác sĩ xem.

**Dẫn sang:** "Lời giải thích đúng hôm nay, còn khi dữ liệu thay đổi thì sao? Em xin mời bạn Chiến."

### 3. Câu hỏi thầy có thể hỏi

- **Sao không ép mô hình theo chiều y văn?** Nhóm đã thử ràng buộc đơn điệu trên 41 cột của P1. PR-AUC giảm 0,005 và khoảng tin cậy không chứa 0, nên nhóm giữ mô hình gốc. Ở P2, ép không làm giảm hiệu năng, nên có thể cân nhắc.
- **SHAP có phải nguyên nhân không?** Không. SHAP cho biết mô hình dựa vào đâu, không cho biết điều trị yếu tố đó thì bệnh nhân khoẻ hơn.
- **Vì sao dùng SHAP mà không dùng LIME?** SHAP cộng lại đúng bằng dự đoán, và với mô hình cây thì tính được chính xác. LIME lấy mẫu ngẫu nhiên quanh ca đó nên mỗi lần chạy có thể ra kết quả khác.
- **Vì sao creatinine lại ngược chiều?** Một số xét nghiệm khác, như bạch cầu, ngược chiều vì điểm bị chia giữa giá trị đầu, thấp nhất và cao nhất. Creatinine ở P1 thì cách giải thích đó không đủ. Nhóm xếp vào loại chưa giải thích được và đề nghị bác sĩ xem.
- **Ảnh ghi "LINEARSHAP", sao nhóm nói TreeSHAP?** Ảnh chụp gói mô hình demo, là hồi quy logistic trên dữ liệu tổng hợp, nên dùng LinearSHAP. Mô hình thật là cây nên dùng TreeSHAP. Mọi số kiểm chứng trên slide, như 6,1 lần và 35/41, đo trên mô hình thật.
- **Trong ảnh, tiền sử nhồi máu cơ tim lại làm giảm nguy cơ?** Đó là mô hình demo học từ dữ liệu tổng hợp, không mang ý nghĩa y khoa. Ảnh chỉ minh hoạ cách hiển thị.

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

> Dạ, mọi mô hình đều ngầm giả định rằng tương lai giống quá khứ. Em kiểm giả định đó bằng một phép thử ngược: huấn luyện một mô hình khác, chỉ để đoán bệnh nhân thuộc năm nào. Nếu dữ liệu không đổi, nó phải chịu thua, tức AUC 0,5. Thực tế nó đạt **0,99**. Dữ liệu năm 2020 khác năm 2008 tới mức gần như nhìn là biết. Cùng lúc, tỷ lệ tử vong P1 tăng hơn gấp đôi, từ 3,79% lên 8,01%.
>
> *[Bỏ được khi thiếu giờ]* Thay đổi ở đâu? Em đo từng cột bằng PSI. Ở đây có một cái bẫy: lấy hai nhóm ngẫu nhiên từ cùng một nguồn thì chúng vẫn khác nhau chút ít. Dùng một ngưỡng cố định cho mọi cột, mọi cỡ lô, thì lúc báo thừa, lúc bỏ sót. Vì vậy em cho dữ liệu cũ tự so với chính nó, và lấy mức dao động tự nhiên đó làm ngưỡng.
>
> Bên cạnh thay đổi chậm là sự cố đột ngột. Ba thanh cuối cho thấy một bài học: kiểm từng dòng chỉ bắt được 35,3% sự cố. Ví dụ, khi một nửa số dòng biến mất, mọi dòng còn lại đều hợp lệ. Phải nhìn cả lô mới lên được **99,4%**, với báo động giả 0,2%.
>
> Em xin nói rõ: các sự cố này do nhóm tự gài trên dữ liệu giả, nên đó là mức trên của khả năng, chưa phải hiệu quả ngoài thực tế.

**Dẫn sang:** "Dữ liệu đã đổi: mô hình có còn dùng được không?"

### 3. Câu hỏi thầy có thể hỏi

- **AUC 0,99 có phải do đổi cách ghi mã bệnh không?** Chỉ một phần. Bỏ các cột tiền sử và mã hoá hành chính rồi đo lại, AUC vẫn là 0,956.
- **Phát hiện trung bình 12,7 phút là chậm hay nhanh?** Đa số bị bắt ngay khi lô tới. Trung bình bị kéo lên bởi lô đến trễ và các thay đổi nhỏ phải gộp vài lô mới thấy.
- **Vì sao phải dùng dữ liệu giả?** MIMIC-IV không có sự cố gán nhãn; tự gài lỗi mới có đáp án.
- **Sáu trụ cột là gì?** Độ tươi: dữ liệu có đến đúng giờ không. Khối lượng: có thiếu dòng không. Lược đồ: cột có đúng không. Phân phối: giá trị có lạ không. Nguồn gốc: có truy được về đâu không. Pipeline: các bước có chạy đủ không.
- **Bắt được 99,4% có phải là quá đẹp không?** Đúng là cần đọc dè dặt. Kịch bản và bộ phát hiện đều do nhóm làm, trên dữ liệu giả. Đây là mức trên của khả năng, chưa phải hiệu quả thực tế.

## Slide 18. Phát hiện thay đổi mô hình và cách bảo trì

**Chiến, 1:50.** *[Chỉ ba đường từ trên xuống, rồi công thức, cuối cùng là ba dòng màu góc dưới bên phải.]*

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

> Dữ liệu đã đổi tới mức AUC miền 0,99, nên phản xạ tự nhiên là huấn luyện lại. Kết quả của em cho thấy phản xạ đó chưa chắc đúng.
>
> Em giả lập một bệnh viện dừng ở năm 2013: học từ dữ liệu tới lúc đó, rồi dùng cho các năm sau. Tới 2020–2022, ROC-AUC vẫn là 0,833. Mô hình vẫn biết ai nặng hơn ai. Cái hỏng là mức: O/E tăng dần 1,04, 1,15, rồi **1,26**. Nó dự đoán 100 ca tử vong thì thực tế có 126. Sinh lý bệnh không đổi, nhưng mặt bằng nguy cơ đã dâng lên.
>
> Hiểu đúng chỗ hỏng thì sửa rất rẻ. Mặt bằng nằm ở một tham số duy nhất là hệ số chặn. Chỉ chỉnh một số đó, O/E về 1,16. Huấn luyện lại toàn bộ thì được 1,20, đắt hơn mà mức xác suất còn kém hơn, vì vẫn mang theo nhiều năm cũ có tỷ lệ tử vong thấp. Đổi lại PR-AUC của nó tăng lên 0,374.
>
> *[Bỏ được khi thiếu giờ]* Không cách nào về được 1,00, và em không giấu điều đó. Em chỉ dùng nhãn của các năm trước, đúng như ngoài đời, trong khi tử vong vẫn tiếp tục tăng. Từ đây nhóm em rút ra luật: lệch mức thì chỉnh mức, mất thứ hạng như P2 thì mới học lại.

**Dẫn sang:** "Mô hình ổn trên tổng thể, vậy có ổn với từng nhóm bệnh nhân?"

### 3. Câu hỏi thầy có thể hỏi

- **Hiệu chỉnh có luôn tốt không?** Không. Ở P3 giai đoạn 2020–2022, hiệu chỉnh làm O/E từ 1,06 thành 1,13, vì xu hướng đảo chiều. Vì vậy quy tắc cho P3 là giữ nguyên và theo dõi.
- **Vận hành thật thì lấy nhãn ở đâu?** Ứng dụng có bảng ghi kết cục thật. P1 biết khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày.
- **Bao lâu thì nên kiểm lại mô hình?** Theo lượng nhãn mới, không theo lịch cứng. P2 phải chờ 30 ngày, P3 chờ 90 ngày mới có nhãn. Trong lúc chờ, giám sát dữ liệu đầu vào là tín hiệu sớm.
- **Vì sao học lại không cho O/E tốt nhất?** Học lại dùng cả dữ liệu cũ, khi tỷ lệ tử vong còn thấp, nên mức trung bình bị kéo xuống. Bù lại, nó học thêm được quan hệ mới nên PR-AUC tăng.

## Slide 19. Nhất quán giữa các nhóm bệnh nhân

**Chiến, 1:45.** *[Chỉ đường nét đứt đỏ, rồi ô 42 → 6, cuối cùng là bảng Trước, Sau.]*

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

> O/E chung của P1 là 1,01, gần như hoàn hảo. Nhưng trung bình đẹp có thể che một nhóm người đang bị đánh giá sai. Em kiểm trên 13 cách chia nhóm.
>
> Kiểm nhiều thì phải cẩn thận: so 50 nhóm ở mức 5% thì tự nhiên đã có hai, ba nhóm trông như khác biệt chỉ do may rủi. Hiệu chỉnh Holm đòi bằng chứng mạnh hơn khi so nhiều hơn. Từ **42 chênh lệch chỉ còn 6**. Nghĩa là nếu không hiệu chỉnh, phần lớn những gì nhóm em báo cáo có thể chỉ là nhiễu.
>
> Em xin mổ xẻ nhóm lệch nhất của P1: bảo hiểm loại khác, không nằm ICU. Mô hình dự đoán khoảng 31 ca tử vong, thực tế có 46, nên O/E là **1,48**. Điều bất ngờ là ROC-AUC trong nhóm này tới 0,968. Mô hình biết rất rõ ai trong nhóm đang nặng, chỉ nói mức quá thấp cho cả nhóm. Đây lại là lỗi mặt bằng như ở slide trước, và chỉnh hệ số chặn riêng cho nhóm thì O/E về 1,00.
>
> *[Bỏ được khi thiếu giờ]* Nhóm em không đưa chủng tộc và bảo hiểm vào mô hình, nhưng vẫn phải đo theo chúng. Bỏ cột đi không tự động làm mô hình công bằng; chỉ có đo mới biết.

**Dẫn sang:** "Còn những bệnh nhân bị thiếu xét nghiệm thì sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Còn 6 có phải vì tập test nhỏ không?** Đúng một phần. Trên tập phát triển lớn hơn, sau Holm vẫn còn 36 khác biệt về ROC-AUC và 11 về hiệu chuẩn. Phần nhiều theo tuổi: nhóm cùng độ tuổi giống nhau hơn nên khó xếp hạng hơn. Vì vậy nhóm vẫn theo dõi theo nhóm, không coi là đã hết.
- **Đã triển khai hiệu chuẩn riêng từng nhóm chưa?** Chưa. Đây là thí nghiệm cho thấy có thể sửa. Áp dụng thật cần cân nhắc về đạo đức, vì nhóm liên quan tới bảo hiểm.
- **Không đưa chủng tộc vào mô hình thì có chắc công bằng không?** Không. Các biến khác vẫn có thể gián tiếp mang thông tin đó. Vì vậy nhóm vẫn phải đo kết quả theo chủng tộc, thay vì coi bỏ cột là xong.
- **Holm khác Bonferroni thế nào?** Cả hai kiểm soát khả năng báo sai ít nhất một lần. Holm xét lần lượt từ bằng chứng mạnh nhất nên không bao giờ yếu hơn Bonferroni.

## Slide 20. Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn"

**Chiến, 2:05.** *[Chỉ ô −48%, ô 1,78, rồi ô 2,5%, sau đó khung Nguyên nhân.]*

### 1. Phân tích kĩ

**Trên slide có gì, nhóm làm thế nào**

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Che dữ liệu | `trustworthy_ai/robustness.py`: xoá cả giá trị đầu, thấp nhất, cao nhất và bật cờ thiếu, giống như bệnh nhân thật sự không được xét nghiệm. |
| −48% PR-AUC | Che toàn bộ xét nghiệm, sinh hiệu và chỉ số ngoại trú: 0,344 còn 0,180. |
| O/E 1,78 | `mask_mnar()` chỉ che phần tư giá trị xấu nhất, ví dụ creatinine cao nhất hoặc natri thấp nhất. Che toàn bộ thì O/E là 1,91, nên chỉ mất phần tư xấu nhất đã hại gần bằng mất trắng. |
| 2,5% so với 4,9% | Tỷ lệ tử vong của ca thiếu xét nghiệm chính so với toàn bộ. |
| Cờ thiếu xét nghiệm | `MISSING_KEY_LAB` bật khi thiếu creatinine, BUN, natri, hemoglobin hoặc bạch cầu. |

**Cách làm từng bước**

1. Chọn nhóm thông tin cần che: xét nghiệm, sinh hiệu, hoặc năm yếu tố SHAP hàng đầu.
2. Xoá giá trị và bật cờ thiếu, để dữ liệu giống hệt một ca thật chưa đo.
3. Che theo hai kiểu: ngẫu nhiên, và chỉ che giá trị xấu nhất.
4. Đo lại PR-AUC và O/E, so với bản không che.
5. Tìm nguyên nhân trong dữ liệu gốc, rồi đặt luật gắn cờ.

**Ý nghĩa, và vì sao làm như vậy**

- **Hai kiểu thiếu khác hẳn nhau.** Che toàn bộ xét nghiệm và sinh hiệu thì O/E lên 1,91. Chỉ che phần tư giá trị xấu nhất, O/E đã lên 1,78. Mất ít dữ liệu hơn nhiều mà hại gần bằng, vì đó đúng là phần báo hiệu ca nặng. Cả hai kiểu đều sai cùng hướng: đánh giá thấp nguy cơ.
- **Mô hình không sai về thống kê.** Trong dữ liệu, người thiếu xét nghiệm đúng là tử vong ít hơn: 2,5% so với 4,9%. Sai ở chỗ mang quy luật đó sang người thiếu xét nghiệm vì lý do khác.
- **Đây là bài học về tương quan và nhân quả.** Không được xét nghiệm không làm ai khoẻ lên. Bác sĩ thấy khoẻ nên mới không xét nghiệm.
- **Vì sao sửa bằng cờ mà không sửa bằng mô hình?** Nhóm đã thử bỏ cờ thiếu, lỗi vẫn còn. Khi thuật toán không tự thấy chỗ hỏng, cần một luật an toàn đặt bên ngoài.
- **P2 gần như không bị ảnh hưởng,** vì nó dựa vào tiền sử nhập viện chứ không dựa vào xét nghiệm. Mỗi mô hình có một điểm yếu riêng.

### 2. Lời thuyết trình

> Ở phần SHAP, bạn Khoẻ có nói mô hình học một phần từ việc bác sĩ chỉ định xét nghiệm. Đây là hệ quả, và là phát hiện nhóm em lo nhất.
>
> Em che dữ liệu theo hai kiểu. Che toàn bộ xét nghiệm và sinh hiệu của mọi người thì PR-AUC giảm 48%, và O/E lên 1,91. Mất hết dữ liệu thì kém đi, điều đó dễ hiểu. Cái đáng sợ là kiểu thứ hai: chỉ che phần tư giá trị xấu nhất, tức là người nặng nhất lại đúng là người chưa có kết quả. Chỉ mất một phần tư, mà O/E đã lên **1,78**, gần bằng mất trắng. Mô hình sai theo hướng nguy hiểm: trấn an ta về đúng những người đang nguy kịch.
>
> Vì sao? Trong dữ liệu, người thiếu xét nghiệm chính chỉ tử vong 2,5%, so với 4,9% chung. Bác sĩ thấy bệnh nhân ổn nên không chỉ định. Mô hình học được quy luật "thiếu nghĩa là ổn". Về thống kê, nó không sai. Nhưng nó nhầm tương quan với nhân quả: không xét nghiệm không làm ai khoẻ lên.
>
> Nhóm em đã thử bỏ các cột đánh dấu thiếu, và thử bốn cách điền giá trị, lỗi vẫn còn. Khi thuật toán không tự nhìn ra điểm mù của mình, ta cần một luật đứng bên ngoài. Vì vậy, thiếu một trong năm xét nghiệm cơ bản thì ca được gắn cờ, bất kể xác suất thấp đến đâu.

**Dẫn sang:** "Ca có cờ phải chuyển cho người: người duyệt xem ca nào trước? Em xin mời bạn Hà."

### 3. Câu hỏi thầy có thể hỏi

- **Bỏ các cột đánh dấu thiếu đi thì sao?** Nhóm đã thử bỏ cờ thiếu và số lần xét nghiệm: PR-AUC P1 từ 0,307 còn 0,297. Khi che một nửa dữ liệu, bản không cờ vẫn có O/E 1,42. Vậy bỏ cờ không chữa được lỗi, vì cách ghi dữ liệu đã mang sẵn tín hiệu.
- **MCAR và MNAR là gì?** MCAR là thiếu hoàn toàn ngẫu nhiên, như rơi mất phiếu. MNAR là việc thiếu phụ thuộc vào chính giá trị bị thiếu, như người quá nặng chưa kịp lấy máu. Cùng một lượng mất, loại sau hại hơn vì nó xoá đúng phần báo hiệu ca nặng.
- **Điền giá trị thiếu tốt hơn, như MICE, có sửa được không?** Không. Bốn cách điền chênh nhau không quá 0,005 PR-AUC. Vấn đề nằm ở ý nghĩa của việc thiếu, không ở cách điền số.
- **Có cờ rồi thì đã hết nguy hiểm chưa?** Giảm chứ chưa hết. Ca có cờ mà xác suất thấp vẫn có thể xếp cuối hàng đợi khi năng lực duyệt nhỏ. Cách dứt điểm là nhắc làm bổ sung xét nghiệm.

## Slide 21. Xem xét thủ công: hàng đợi vừa sức người duyệt

**Hà, 1:40.** *[Chỉ dãy năm bước phía trên, ô 50,5%, rồi điểm 54,9% trên biểu đồ.]*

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

> Bản thiết kế đầu tiên của phần này là một thất bại. Mỗi luật gắn cờ nghe đều hợp lý. Nhưng khi bật tất cả, **50,5%** số ca bị gắn cờ. Gắn cờ một nửa khoa thì bằng không gắn cờ ai, và tệ hơn, nó dạy người duyệt thói quen bỏ qua cảnh báo.
>
> Vì vậy em đổi điểm xuất phát. Thay vì hỏi ca nào vượt ngưỡng, em hỏi hôm nay khoa xem được bao nhiêu ca, rồi xếp ca đáng xem nhất lên đầu.
>
> Đường cong này cho biết mỗi phần công sức mua được gì. Xem 5% số ca, gặp 38% số ca tử vong. Xem 10%, gặp **54,9%**. Thêm 5% nữa chỉ được thêm khoảng 8 điểm. Lợi ích giảm dần rất rõ, nên với P1, khoảng 10% là điểm đáng đầu tư nhất. Trong 100 ca được đưa lên, khoảng 27 ca tử vong thật, so với 5 ca nếu chọn ngẫu nhiên.
>
> *[Bỏ được khi thiếu giờ]* Còn phần không được xem? Tỷ lệ tử vong ở đó là 2,45%, thấp hơn nhưng không phải bằng 0. Vì vậy hệ thống chỉ sắp thứ tự ưu tiên. Nó không tự đóng ca nào và không thay việc thăm khám thường quy.

**Dẫn sang:** "Trong các ca đó, ca nào được coi là tin cậy thấp?"

### 3. Câu hỏi thầy có thể hỏi

- **45% ca tử vong còn lại thì sao?** Vẫn nằm trong danh sách, chỉ xếp sau. Xem 20% thì gặp 69,6%. Hệ thống hỗ trợ xếp thứ tự, không thay việc thăm khám thường quy.
- **P2, P3 đạt bao nhiêu?** Xem 10% ca: P3 gặp 36,4%, P2 gặp 19,7%. P2 thấp vì bài khó và ca dương nhiều.
- **Vì sao không chỉ xếp theo xác suất cho đơn giản?** Nếu chỉ nhìn xác suất thì những ca máy tự tin sai sẽ không bao giờ được xem. Mức ưu tiên đưa cả ca không chắc và ca dữ liệu xấu vào danh sách, sau ca nguy cơ cao.
- **Ai là người duyệt?** Trong thử nghiệm là thành viên nhóm, chưa phải bác sĩ. Con số 54,9% nói về việc xếp hàng, chưa nói về chất lượng quyết định của người duyệt.

## Slide 22. Xem xét thủ công: ca nào là "tin cậy thấp"?

**Hà, 2:05.** *[Chỉ công thức conformal, hai dấu tích xanh, rồi hai ô 0,62 và 0,91.]*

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

> Một chuyên gia giỏi biết nói "tôi không chắc". Mô hình thông thường thì không: nó luôn trả về một con số, kể cả khi đang đoán. Conformal cho mô hình khả năng đó, kèm một cam kết đo được: trong các ca tử vong, khoảng 90% không bị loại nhầm.
>
> Với P1, nó chia bệnh nhân thành ba vùng. Dưới 2,1%, có thể loại trừ tử vong. Trên 9,6%, không thể coi là bình thường. Ở giữa, không loại được kết cục nào. Vùng giữa này chiếm một phần ba số ca, và tỷ lệ tử vong ở đó là 4,5%, gần bằng mức chung 4,9%. Nói cách khác, sau khi xem hết 114 đặc trưng, mô hình gần như không biết gì thêm về những người này. Đó chính xác là nghĩa của "không chắc".
>
> Bằng chứng nằm ở hai con số cuối. ROC-AUC ở nhóm có cờ là **0,62**, gần đoán mò. Ở nhóm không cờ là **0,91**. Con số chung 0,856 thực ra là trung bình của một mô hình rất giỏi và một mô hình gần như bó tay, và giờ ta biết ca nào thuộc bên nào.
>
> *[Bỏ được khi thiếu giờ]* Em cũng đo từng lý do gắn cờ khác. Bốn trên sáu lý do chưa chứng minh được tác dụng, kể cả "năm mô hình lệch nhau" vốn nghe rất hợp lý. Nhóm em báo cáo đúng như vậy, và chỉ giữ cờ thiếu xét nghiệm vì lý do an toàn đã nêu.

**Dẫn sang:** "Tất cả các bước trên hiện ra trước mắt bác sĩ như thế nào? Em xin mời bạn Chiến."

### 3. Câu hỏi thầy có thể hỏi

- **Vì sao vùng không chắc lại ở mức 2% đến 10%?** Vì tỷ lệ nền chỉ 4,9%. Ca 5% là ca trung bình nhất: chưa đủ thấp để yên tâm, chưa đủ cao để báo động.
- **Bảo đảm này có mất khi dữ liệu trôi không?** Có. Conformal giả định dữ liệu mới giống dữ liệu hiệu chuẩn. Vì vậy phải đi cùng phần giám sát drift.
- **Conformal khác gì việc xem xác suất gần 50%?** Khi ca dương hiếm, gần như không ca nào đạt 50%. Conformal tự tìm vùng mơ hồ từ dữ liệu, ở đây là 2,1% đến 9,6%.
- **Vì sao "ngoài phân phối" lại không có tác dụng?** Cờ đó chọn đúng người lạ, nhưng người lạ thường là người rất nặng, và mô hình chấm họ khá tốt. Lạ không đồng nghĩa với khó đoán.

## Slide 23. Hệ thống demo: màn hình dự đoán cho bác sĩ

**Chiến, 1:40.** *[Chỉ theo số 1 đến 5 bên phải. Nếu demo trực tiếp thì mở web từ đây, theo kịch bản demo riêng.]*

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

> Tất cả những gì các bạn vừa phân tích hội tụ ở một màn hình. Em xin đọc nó theo cách một bác sĩ sẽ đọc.
>
> Ca này có nguy cơ 29,9%, mức CAO, nhưng độ tin cậy lại THẤP. Hai điều này không mâu thuẫn. Nó có nghĩa: ca này có thể nặng, và máy chưa chắc, nên cần người xem ngay. Nếu chỉ hiện con số 29,9%, ta mất đúng phần thông tin quan trọng nhất. Bên dưới là năm yếu tố. Lactate 4,70 và BUN 72 đẩy nguy cơ lên, nên bác sĩ có thể kiểm tra ngay hai chỉ số đó có thật không, hay do nhập nhầm.
>
> Về nhập liệu, hệ thống đọc được phiếu xét nghiệm PDF. Chi tiết nhỏ mà quyết định là đơn vị. Creatinine ở Việt Nam thường ghi bằng micromol trên lít, dữ liệu huấn luyện dùng miligam trên decilit, chênh nhau 88,4 lần. Quên đổi thì một người bình thường trở thành người suy thận rất nặng. Vì vậy hệ thống tự đổi, và luôn kèm dòng gốc để người dùng đối chiếu.
>
> *[Bỏ được khi thiếu giờ]* Ảnh này dùng gói mô hình demo và ca tổng hợp, để không lộ dữ liệu bệnh nhân.

**Dẫn sang:** "Một ca là vậy, còn cả khoa mỗi ngày thì sao?"

### 3. Câu hỏi thầy có thể hỏi

- **Nhập sai giá trị thì sao?** Giá trị ngoài khoảng sinh lý bị coi là thiếu khi chấm, và ca được gắn cờ kèm tên trường sai.
- **Triển khai thế nào?** Ba container bằng Docker Compose: PostgreSQL, API, web. Bản web chạy trên EC2 đã qua 17/17 bước kiểm tra ngày 13/12.
- **Tải PDF có lộ thông tin bệnh nhân không?** Hệ thống đọc tệp trong bộ nhớ và không lưu. Chỉ những trường đưa vào biểu mẫu mới đi tiếp.
- **PDF scan có đọc được không?** Chưa. Hiện chỉ đọc PDF có chữ. Bản chụp cần thêm nhận dạng ký tự.
- **Ai được vào phần quản trị và duyệt ca?** Phải có khoá quản trị; người duyệt có thể dùng khoá riêng để nhật ký ghi đúng tên. Phân quyền đầy đủ theo vai trò là hướng phát triển.
- **Ngưỡng CAO trong ảnh là 0,097, sao slide trước nói 16,3%?** Ảnh dùng gói demo có ngưỡng riêng. Mỗi gói mang theo ngưỡng của chính nó. Gói P1 thật có ngưỡng 16,3%.

## Slide 24. Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt

**Chiến, 1:25.** *[Chỉ màn hình bên trái, rồi màn hình bên phải.]*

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

> Màn hình trước trả lời "ca này thế nào". Nhưng mỗi sáng, câu hỏi của khoa là "hôm nay xem ai trước". Khoa tải lên một danh sách và chọn số ca xem được. Khoa ít người chọn 5%, khoa nhiều người chọn 20%. Máy thích nghi với người, không phải ngược lại.
>
> *[Bỏ được khi thiếu giờ]* Điều nhóm em chú ý là cách xếp hạng ở đây giống hệt cách đã đo trên tập test. Rất dễ xảy ra chuyện báo cáo đánh giá một đằng, sản phẩm chạy một nẻo. Ở đây, con số 54,9% nói về đúng màn hình này.
>
> Bên phải là hàng đợi. Muốn đóng ca, người duyệt phải ghi mình đồng ý hay không đồng ý với máy, và nhật ký không sửa được. Trước mắt, đó là trách nhiệm. Về lâu dài, những chỗ người và máy bất đồng chính là nơi quý nhất để tìm hiểu mô hình còn sai ở đâu.

**Dẫn sang:** "Nhìn lại cả hệ thống, dự án đã đạt được gì? Em xin mời bạn Chưởng tổng kết."

### 3. Câu hỏi thầy có thể hỏi

- **Hai người duyệt cùng một ca thì sao?** Mỗi ca có trạng thái và thứ tự chuyển cố định; bước chuyển không hợp lệ bị từ chối với mã 409. Mọi lần đổi đều có dòng nhật ký.
- **Hệ thống có tự học từ quyết định của người duyệt không?** Không, và đó là chủ ý. Quyết định của người không phải là kết cục thật. Nhóm lưu lại để phân tích, còn học lại phải qua đánh giá đầy đủ.
- **Tích hợp vào bệnh viện Việt Nam cần gì?** Ánh xạ mã xét nghiệm và đơn vị, kiểm định trên dữ liệu địa phương, hiệu chuẩn lại, rồi thử cùng bác sĩ.

## Slide 25. Kết luận

**Chưởng, 1:55.** *[Chỉ lần lượt bốn ô số. Khi nói hạn chế thì nhìn thầy cô, nói thẳng.]*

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

> Em xin trở lại câu hỏi đầu bài: bác sĩ nên làm gì với con số 20%? Giờ nhóm em có thể trả lời. Hai mươi phần trăm ấy đúng mức, vì O/E từ 1,00 đến 1,02. Có lý do kèm theo, và lý do đã được kiểm. Và nếu mô hình không chắc, nó sẽ nói ra.
>
> Nhưng con số em muốn thầy cô nhớ nhất là **5 trên 8**. Nhóm em dựng tám lớp kiểm chứng, và năm loại lỗi đã thật sự xuất hiện: troponin bị đọc thành thiếu, bước kiểm nguồn gốc lệch nhau, hai mô hình chênh ít hơn mức dao động, trọng số lớp làm hỏng xác suất, và dữ liệu trôi theo năm. Không lỗi nào được phát hiện nhờ AUC. Nếu chỉ nhìn AUC, nhóm em đã đứng đây với một kết quả đẹp và sai.
>
> Hạn chế thì em xin nói thẳng. Dữ liệu từ một bệnh viện. EMR mới đo hai mức. P2 còn yếu, và phân tích cho thấy nó cần thêm thông tin chứ không cần thuật toán mới. Sự cố là mô phỏng, và chưa có bác sĩ dùng thử. Bước tiếp theo là kiểm định ở bệnh viện khác, kể cả tại Việt Nam.
>
> Điều nhóm em học được là: mô hình đáng tin không phải mô hình không bao giờ sai, mà là mô hình cho ta biết khi nào nó có thể sai.

**Kết:** "Nhóm em xin cảm ơn thầy cô đã lắng nghe, và xin nhận câu hỏi."

### 3. Câu hỏi thầy có thể hỏi

- **Đóng góp chính của nhóm là gì?** Không phải thuật toán mới, mà là một hệ thống trọn vẹn từ dữ liệu thô tới người duyệt, trong đó mỗi loại lỗi có một phép đo riêng để bắt.
- **Kiểm thử ra sao?** 228 ca kiểm thử tự động, chạy ngày 22/12, đạt cả 228. Chúng phủ nhãn, đặc trưng, rò rỉ, mô hình, giám sát và API.
- **Đã dùng ở bệnh viện chưa?** Chưa. Đây là nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.
- **Nếu làm lại, nhóm sẽ đổi gì?** Dò tham số riêng cho P2 và P3, và dùng nhãn kết hợp tái nhập hoặc tử vong cho P2. Đó là hai việc nhóm thấy sẽ có ích nhất cho bài yếu nhất.
