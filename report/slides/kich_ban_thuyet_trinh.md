# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Kịch bản cho 25 slide trong `HeartGuard_AI_Nhom11.pptx`. Mỗi slide có bốn phần:

- **Bóc tách slide:** từng thành phần trên slide là gì, nhóm đã làm bằng cách nào, vì sao. Người nói đọc để hiểu, không đọc ra.
- **Lời thuyết trình:** lời nói nguyên văn. Chữ in **đậm** là số cần nhấn; chữ trong ngoặc *[như thế này]* là chỉ dẫn.
- **Dẫn sang:** câu cuối của slide. Nói xong câu này mới bấm sang slide sau.
- **Nếu thầy hỏi sâu:** câu hỏi dễ gặp và câu trả lời có số liệu.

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

1. **Đọc phần Bóc tách trước.** Hiểu cách làm rồi thì quên lời vẫn tự nói tiếp được.
2. **Nói với thầy cô, không đọc slide.** Chỉ vào màn hình khi có chỉ dẫn, chỉ xong thì quay lại.
3. **Mỗi con số đi kèm một phép so sánh:** 54,9% so với khoảng 10% nếu chọn ngẫu nhiên.
4. **Khi bị hỏi về cách làm,** nêu theo thứ tự: vấn đề, cách làm, con số kiểm chứng, giới hạn. Không biết thì nói thật là nhóm chưa làm.
5. **Khi cần rút ngắn,** ở slide 5, 6, 10, 12, 16, 17, 23, 24 chỉ nói đoạn đầu, các đoạn có số in đậm và câu dẫn. Làm vậy còn khoảng 30 phút.

---

## Slide 1. Bìa

**Chưởng, 0:50.** *[Đứng giữa, nhìn thầy cô, chưa chỉ màn hình.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm gì, vì sao |
|---|---|
| "Nguy cơ đáng tin cậy" | Đây là chữ khoá của đề tài. Mỗi dự đoán đi kèm xác suất đã kiểm hiệu chuẩn, lý do và cờ báo khi không chắc. |
| "Pipeline Spark phân tán" | Toàn bộ xử lý dữ liệu viết bằng PySpark, thư mục `data_spark/`. Cùng một mã chạy trên máy cá nhân, EC2 và cụm EMR. |
| MIMIC-IV v3.1 | Bệnh án thật đã khử định danh của một bệnh viện ở Boston, truy cập theo thoả thuận PhysioNet. Nhóm không đưa dữ liệu bệnh nhân lên GitHub hay lên web. |

### Lời thuyết trình

> Kính chào thầy cô. Nhóm 11 xin trình bày đề tài HeartGuard AI: hệ thống dự đoán nguy cơ cho bệnh nhân suy tim, xây dựng trên bộ bệnh án MIMIC-IV và xử lý bằng Apache Spark trên AWS.
>
> Chữ quan trọng nhất trong tên đề tài là "đáng tin cậy". Nhiều mô hình cho ra được một con số. Phần khó hơn, cũng là phần nhóm em dành nhiều công sức nhất, là chứng minh con số đó tin được đến đâu, và báo cho bác sĩ biết khi nào không nên tin.

**Dẫn sang:** "Em xin đi nhanh qua bố cục bài trình bày."

---

## Slide 2. Bố cục bài thuyết trình

**Chưởng, 0:50.** *[Lướt tay từ mục 1 xuống mục 6, không đọc dòng chữ nhỏ.]*

### Bóc tách slide

| Trên slide | Ý nghĩa |
|---|---|
| Mục 1 đến 3 | Từ câu hỏi lâm sàng, tới dữ liệu, tới mô hình: đúng thứ tự nhóm đã làm. |
| Mục 4 và 5 | Phần kiểm chứng, chiếm 10 trên 25 slide, vì đây là trọng tâm đề tài. |
| Mục 6 | Mọi kết quả ở trên được đưa vào một ứng dụng chạy được. |

### Lời thuyết trình

> Bài có sáu phần, đi đúng theo đường đi của dữ liệu. Nhóm em bắt đầu từ câu hỏi của bác sĩ, sau đó là kiến trúc và cách xử lý hơn sáu trăm triệu dòng dữ liệu, rồi tới huấn luyện và so sánh mô hình.
>
> Phần dài nhất là đánh giá, hiệu chuẩn và độ tin cậy, vì đó là nơi nhóm em tìm ra những lỗi mà điểm số thông thường không báo. Cuối cùng là hệ thống demo, nơi các kết quả này tới tay người dùng.

**Dẫn sang:** "Em bắt đầu từ câu hỏi của bác sĩ: ca nào cần xem trước?"

---

## Slide 3. Bài toán: ca nào cần ưu tiên, và tin được đến đâu?

**Chưởng, 1:25.** *[Chỉ khung câu hỏi, rồi ba cột từ trái sang phải, cuối cùng là ba điểm khó.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Đầu vào: 114–146 đặc trưng | P1 có 114, P2 và P3 có 146 đặc trưng. Danh sách cột được khoá trong `contracts/gold_schema_p1.json`, `p2`, `p3`. Thừa hoặc thiếu một cột là pipeline dừng. |
| Chỉ dữ liệu có trước mốc | Mỗi phép đo có hai mốc giờ: `charttime` là lúc lấy mẫu, `storetime` là lúc kết quả vào hệ thống. Nhóm lọc theo cả hai, vì mẫu lấy lúc 23 giờ mà 2 giờ sáng hôm sau mới có kết quả thì bác sĩ chưa biết. |
| Tối đa PR-AUC | Ca dương hiếm. ROC-AUC vẫn cao dù mô hình báo nhầm nhiều, còn PR-AUC tụt ngay. |
| Ràng buộc O/E gần 1 | O/E là số ca thực tế chia cho số ca dự đoán. Ràng buộc này giữ cho xác suất dùng được, không chỉ để xếp hạng. |
| Đầu ra bốn phần | API trả đủ trong một lần gọi: xác suất, mức nguy cơ, yếu tố giải thích và cờ kèm lý do. |

### Lời thuyết trình

> Suy tim ảnh hưởng hơn 60 triệu người trên thế giới. Trong một khoa có nhiều bệnh nhân cùng lúc, bác sĩ phải chọn theo dõi sát ai. Vì vậy nhóm em đặt câu hỏi: nguy cơ của người này là bao nhiêu, vì sao, và có cần người xem lại không?
>
> Đầu vào là những gì bệnh viện đã biết: tiền sử, xét nghiệm, sinh hiệu, gồm 114 đến 146 đặc trưng cho mỗi lượt nhập viện. Đầu ra không phải một con số, mà gồm bốn thứ: xác suất, mức nguy cơ, năm yếu tố giải thích, và cờ chuyển cho người.
>
> Bài toán khó ở ba điểm. Thứ nhất là quy mô: **606,6 triệu dòng**. Thứ hai là rò rỉ thời gian: một xét nghiệm lấy mẫu trước giờ dự đoán nhưng trả kết quả sau đó thì mô hình không được dùng, vì lúc ấy bác sĩ cũng chưa biết. Thứ ba, một mô hình xếp hạng rất tốt vẫn có thể nói sai mức xác suất.

**Dẫn sang:** "Câu hỏi này được tách thành những bài toán cụ thể nào?"

### Nếu thầy hỏi sâu

- **Làm sao chắc chắn không rò rỉ?** Có ba lớp. Một là lọc theo `charttime` và `storetime` khi tạo đặc trưng. Hai là danh sách cột cấm trong hợp đồng, như ngày ra viện hay ngày mất. Ba là kiểm tra nguồn gốc: `quality.py` lần ngược từng giá trị về sự kiện gốc và đếm số dòng đến từ tương lai; khác 0 là không cho qua.

---

## Slide 4. Ba bài toán dự đoán trên một cohort suy tim

**Chưởng, 1:35.** *[Chỉ vòng tròn trên từng thanh thời gian, rồi cột tỷ lệ dương, cuối cùng là ba ô phía dưới.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 80.746 lượt, 31.423 bệnh nhân | `cohort.py` lọc qua bốn bước: 546.028 lượt, giữ lượt có mã suy tim ICD-9 hoặc ICD-10 còn 80.767, bỏ 21 lượt sai giờ ra vào, kiểm tuổi từ 18. |
| P1: 73.768 lượt, mốc giờ 24 | Bỏ thêm 6.978 lượt đã ra viện hoặc tử vong trước giờ 24. Giữ lại là đoán chuyện đã xảy ra. |
| P2: 72.666 lượt, mốc ra viện | Tái nhập viện chỉ tính lượt không có kế hoạch. Bỏ ca chuyển viện, tự ý ra viện, về chăm sóc cuối đời, và ca mất trong 30 ngày mà chưa kịp nhập lại. |
| P3: 75.285 lượt, mốc ra viện | Tử vong từ ngày 1 tới ngày 90 sau ra viện, theo ngày mất trong bảng `patients`. |
| 70/15/15, khoá SHA256 | `ml/common/split.py` chia theo người, seed 42, cân bằng tỷ lệ ca dương. Danh sách được băm; ai sửa một mã bệnh nhân thì chương trình báo lỗi. |

### Lời thuyết trình

> Từ hơn 546 nghìn lượt nhập viện, nhóm em lọc theo mã bệnh ICD, được **80.746 lượt** của 31.423 bệnh nhân suy tim. Trên nhóm này, nhóm em đặt ba bài toán, theo hai thời điểm bác sĩ thật sự phải quyết định.
>
> Ở giờ thứ 24, P1 dự đoán tử vong trong viện. Lúc ra viện, P2 dự đoán tái nhập viện trong 30 ngày, và P3 dự đoán tử vong trong 90 ngày. Vòng tròn là mốc dự đoán. Mô hình chỉ được thấy phần màu xám bên trái vòng tròn.
>
> Khi định nghĩa nhãn, nhóm em loại những ca làm sai câu hỏi. Ví dụ ở P1, 6.978 lượt đã kết thúc trước giờ 24 phải bỏ, vì khi đó không còn gì để dự đoán. Ở P2, nhập viện theo lịch hẹn không bị tính là tái nhập viện.
>
> Dữ liệu được chia 70/15/15 theo bệnh nhân, không theo lượt. Một người nhập viện năm lần thì cả năm lần nằm cùng một phía. P1 chỉ có **4,86%** ca tử vong, nên đoán ngẫu nhiên chỉ đạt PR-AUC 0,049. Đó là mốc để thầy cô so với các kết quả phía sau.

**Dẫn sang:** "Các bài toán này đã có những cách giải nào, và còn thiếu gì?"

### Nếu thầy hỏi sâu

- **Chọn cohort bằng mã ICD lúc ra viện có phải nhìn trước tương lai không?** Đây là một hạn chế nhóm đã kiểm. Chỉ xét người đã có chẩn đoán suy tim từ lần trước, ROC-AUC của P1 là 0,841, so với 0,842 trên toàn bộ. Kết luận không đổi.
- **Vì sao lấy mốc 24 giờ?** Đủ thời gian để có xét nghiệm đầu tiên, mà vẫn đủ sớm để can thiệp.

---

## Slide 5. Các phương pháp hiện có và khoảng trống

**Chưởng, 1:05.** *[Chỉ cột "Còn thiếu", sau đó cột cuối. Không đọc cả bảng.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm gì để lấp chỗ thiếu |
|---|---|
| Thang điểm lâm sàng | Không chỉ trích dẫn. Nhóm viết lại GWTG-HF, HOSPITAL và LACE trong `ml/baselines.py` theo bảng điểm bài gốc và chấm trên cùng bệnh nhân (slide 12). |
| Học máy trên bệnh án | Phần thường bị bỏ qua là hiệu chuẩn, nhóm con và drift. Nhóm viết riêng gói `trustworthy_ai/` cho các phần này. |
| MIMIC-Extract | Chạy trên một máy. Nhóm viết lại bằng Spark, và mỗi giá trị lần được về sự kiện gốc. |
| TRIPOD+AI | Là danh sách khuyến nghị. Nhóm biến thành bước chạy tự động trong `ml/trust/run.py`. |
| Giám sát drift | Ngưỡng cố định 0,25 không xét cỡ lô. Nhóm tính ngưỡng riêng cho từng cột và cỡ lô (slide 17). |

### Lời thuyết trình

> Đã có nhiều hướng giải bài toán này, và mỗi hướng làm tốt một khâu. Thang điểm lâm sàng tính được ngay tại giường, nhưng ROC-AUC chỉ khoảng 0,60 đến 0,75. Nghiên cứu học máy đạt điểm cao hơn, nhưng ít báo cáo xác suất có đúng mức không, và mô hình có kém ở nhóm bệnh nhân nào không. Công cụ tiền xử lý MIMIC-Extract thì chạy trên một máy, khó mở rộng.
>
> Nhóm em không tuyên bố có một mô hình mạnh hơn hẳn. Khoảng trống nhóm em nhắm tới nằm ở chỗ nối: từ dữ liệu thô, tới mô hình, tới kiểm chứng, tới người duyệt, thành một quy trình trọn vẹn. Ở mỗi khâu đều có một phép đo để biết khâu đó đang đúng hay sai.

**Dẫn sang:** "Để lấp khoảng trống đó, hệ thống được thiết kế ra sao?"

---

## Slide 6. Kiến trúc hệ thống

**Chưởng, 1:40.** *[Đi theo mũi tên: khung trái từ trên xuống, dừng ở hai ô viền đỏ, sang khung phải phía trên, rồi khung phải phía dưới.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bronze | Tệp csv.gz gốc trên S3, chỉ đọc. Hỏng ở đâu cũng dựng lại được từ đây. |
| Silver | `bronze_to_silver.py` ép kiểu theo lược đồ khai báo sẵn, không để Spark tự đoán, rồi ghi Parquet. |
| Processed | `cohort.py` và `labels.py`: danh sách bệnh nhân và nhãn của P1, P2, P3. |
| Cổng chất lượng (viền đỏ) | `quality.py` kiểm hợp đồng cột, khoảng giá trị và nguồn gốc. Đặc trưng P1 ghi vào bản tạm trước; đạt mới được chuyển thành Gold chính thức. |
| Quan sát dữ liệu (viền đỏ) | `observability/gate.py` so lô mới với lô chuẩn theo sáu trụ cột: độ tươi, khối lượng, lược đồ, phân phối, nguồn gốc, pipeline. Lỗi nặng thì chặn, Gold cũ giữ nguyên. |
| Gói mô hình | Chứa mô hình, bộ hiệu chuẩn, năm mô hình fold, ngưỡng và luật gắn cờ, kèm `SHA256SUMS`. |
| API, PostgreSQL, Web | FastAPI nạp gói một lần khi khởi động và kiểm mã băm. API không bao giờ huấn luyện. |

### Lời thuyết trình

> Hệ thống có ba tầng. Bên trái là tầng dữ liệu, chạy bằng PySpark và lưu trên S3. Dữ liệu đi qua ba lớp. Bronze là bản gốc, chỉ đọc. Silver là Parquet đã ép đúng kiểu. Gold là bảng đặc trưng, mỗi dòng là một lượt nhập viện.
>
> Hai ô viền đỏ là hai chốt chặn. Với P1, bảng đặc trưng được ghi vào chỗ tạm trước. Chốt thứ nhất kiểm cột, khoảng giá trị và nguồn gốc thời gian. Chốt thứ hai so cả lô với lô chuẩn trước đó. Đạt cả hai thì bản tạm mới trở thành Gold chính thức. Không đạt thì Gold cũ được giữ nguyên.
>
> Phía trên bên phải là tầng mô hình, chạy theo lượt: chia tập, huấn luyện, kiểm chứng, rồi đóng gói. Mỗi gói có mã băm cho từng tệp.
>
> Phía dưới là ứng dụng chạy liên tục. Khi khởi động, API kiểm mã băm rồi mới nạp mô hình; tệp bị sửa thì từ chối nạp. API không huấn luyện và không chạm vào dữ liệu thô. Tách như vậy nên sự cố ở tầng dữ liệu không làm hỏng dự đoán đang phục vụ bác sĩ.

**Dẫn sang:** "Tầng đầu tiên là dữ liệu: khối lượng lớn đến mức nào? Em xin mời bạn Hùng."

### Nếu thầy hỏi sâu

- **Vì sao tách Bronze, Silver, Gold?** Đọc csv.gz chỉ dùng được một lõi cho mỗi tệp. Chuyển sang Parquet một lần thì mọi job sau đều đọc song song. Khi sửa công thức đặc trưng, nhóm chạy lại từ Silver, không phải từ đầu.
- **Bộ giám sát đã chạy trên dữ liệu thật chưa?** Chưa. Nhóm đã chạy trọn pipeline trên MIMIC giả với bốn lần gài lỗi: cả bốn đều bị chặn, lô sạch sau đó vẫn qua. Bản web đang triển khai trên EC2 cũng chưa có trang này.

---

## Slide 7. Workload: 606,6 triệu dòng, một máy không kham nổi

**Hùng, 1:30.** *[Chỉ ô 606,6 triệu, hai thanh dài nhất, bảng nạp dữ liệu, cuối cùng là hai ô pandas và Spark.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 606,6 triệu dòng, 10 bảng | Đếm thật bằng `scaling.py sizes`. Chọn 10 trong 31 bảng vì chỉ các bảng này chứa thông tin mà ba bài toán cần. |
| 6,2 → 3,5 GB | csv.gz nén cả tệp, không chia nhỏ được nên mỗi tệp chỉ một tác vụ đọc. Parquet lưu theo cột, nhỏ hơn và chia được. |
| 1.918,5 giây | Bước nạp chỉ làm một lần. Bảng lớn được cắt thành nhiều tệp: 1 triệu dòng mỗi tệp với `labevents`, 2 triệu với `chartevents`, để bước sau đọc song song. |
| pandas hết bộ nhớ, 244,9 giây | Chạy thật trên cùng máy 32 GB. Hệ điều hành dừng tiến trình với mã −9 khi đang nạp `labevents`. |
| Spark 193,4 giây | Trung vị của ba lần chạy job đặc trưng P1 trên 8 lõi, đọc thẳng từ S3. |

### Lời thuyết trình

> Dạ, em xin trình bày phần dữ liệu lớn. Nhóm em dùng mười bảng của MIMIC-IV, tổng cộng **606,6 triệu dòng**. Riêng sinh hiệu ICU là 433 triệu dòng, xét nghiệm là 158 triệu.
>
> Khó khăn đầu tiên nằm ở định dạng. Tệp gốc nén csv.gz không cắt nhỏ được, nên máy có tám lõi thì một tệp vẫn chỉ một lõi đọc. Vì vậy em nạp một lần sang Parquet, mất khoảng 32 phút, và chủ động cắt hai bảng lớn thành nhiều tệp nhỏ. Từ đó mọi bước sau đều đọc song song, và dung lượng giảm từ 6,2 xuống 3,5 GB.
>
> Em cũng kiểm chứng câu hỏi: có thật sự cần Spark không? Trên máy 32 GB, em cho pandas nạp riêng bảng xét nghiệm. Sau **244,9 giây**, hệ điều hành phải dừng chương trình vì hết bộ nhớ, trong khi chưa tính được gì. Cũng cỡ máy đó, Spark hoàn thành cả công việc tạo đặc trưng cho P1 trong **193,4 giây**, vì Spark xử lý từng phần chứ không giữ tất cả trong bộ nhớ.

**Dẫn sang:** "Với 606,6 triệu dòng, Spark xử lý thế nào cho nhanh?"

### Nếu thầy hỏi sâu

- **6 GB đã phải là dữ liệu lớn chưa?** 6,2 GB là dung lượng nén. Khi mở ra trong bộ nhớ, chỉ một bảng đã vượt 32 GB. Cái khó là số dòng và phép nối theo thời gian, không phải số GB trên đĩa.
- **So pandas với Spark có công bằng không?** pandas chỉ phải làm phần việc nhỏ hơn, là nạp một bảng, mà vẫn không xong. Đọc pandas theo từng khối là có thể, nhưng khi đó phải tự viết lại phần chia việc và nối bảng mà Spark đã có.

---

## Slide 8. Xử lý phân tán: lọc trước, join sau

**Hùng, 1:45.** *[Chỉ phễu từ trên xuống, rồi công thức, ô +28% và ô 24.073.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Phễu 158,4 → 61,9 → 20,3 → 2,59 triệu | Ba bộ lọc liên tiếp trong `features.py`: 20 loại xét nghiệm, bệnh nhân suy tim, cửa sổ từ 6 giờ trước nhập viện tới giờ 24. |
| Công thức cửa sổ, s(e) | `lab_window()` nối theo bệnh nhân rồi lọc theo `charttime` và `storetime`. Lùi 6 giờ vì xét nghiệm ở phòng cấp cứu được lấy trước giờ nhập viện. |
| +28% nếu tắt broadcast | Bảng bệnh nhân nhỏ được gửi tới mọi executor. Kế hoạch chạy đổi từ SortMergeJoin sang BroadcastHashJoin, số lần xáo trộn giảm từ 4 xuống 2. |
| 24.073 phép đo troponin | Máy xét nghiệm ghi "<0.01", cột số bị trống. `parse_censored()` đọc lại đúng ngưỡng và gắn cờ. |
| 33,3 giây | Thời gian chạy cả phễu trên EC2 8 lõi. |

### Lời thuyết trình

> Nguyên tắc của em là bỏ dữ liệu thừa càng sớm càng tốt. Từ 158 triệu dòng xét nghiệm, em giữ 20 loại có ý nghĩa với suy tim, còn 62 triệu. Giữ tiếp bệnh nhân suy tim, còn 20 triệu. Cuối cùng chỉ giữ kết quả trong cửa sổ từ 6 giờ trước nhập viện tới giờ 24, còn **2,59 triệu**, tức 1,6%. Chỉ phần này mới đi vào bước tổng hợp tốn kém.
>
> Tối ưu thứ hai là phép nối. Bảng bệnh nhân chỉ vài chục nghìn dòng, còn bảng xét nghiệm hàng trăm triệu. Thay vì xáo trộn cả hai qua mạng, em gửi sẵn bảng nhỏ tới từng executor. Kế hoạch thực thi của Spark cho thấy số lần xáo trộn giảm từ bốn xuống hai. Tắt cách này đi, job chậm hơn **28%**.
>
> Khi rà dữ liệu, em phát hiện một lỗi rất dễ bỏ qua. Troponin T, chỉ dấu tổn thương cơ tim, có nhiều kết quả ghi là "nhỏ hơn 0,01". Chuỗi này không phải số nên bị đọc thành thiếu. Em viết lại bước đọc, khôi phục được **24.073 phép đo**, bằng 31,2%. Lỗi này không làm chương trình báo lỗi, cũng không làm AUC tụt rõ, nên nếu không kiểm từng cột thì sẽ không ai biết.

**Dẫn sang:** "Đã lọc tốt rồi, thêm lõi và thêm máy thì nhanh hơn bao nhiêu?"

### Nếu thầy hỏi sâu

- **Sao biết broadcast giúp 28% mà không phải nhiễu?** Mỗi cấu hình chạy ba lần, lấy trung vị: 198,2 so với 253,4 giây. Lần đo đầu ra 0% vì chưa tắt được lệnh `F.broadcast` viết trong mã; nhóm sửa thí nghiệm rồi đo lại.
- **AQE có giúp không?** Ở job này thì không: tắt AQE còn nhanh hơn 2%, coi như không đổi.
- **20 xét nghiệm được xử lý thế nào?** Bỏ giá trị sai đơn vị và ngoài khoảng sinh lý, rồi lấy giá trị đầu, thấp nhất, cao nhất. P2, P3 thêm giá trị cuối trong 48 giờ trước ra viện.

---

## Slide 9. Xử lý phân tán: mở rộng theo lõi và theo máy

**Hùng, 1:30.** *[Chỉ cột cao nhất rồi cột thấp nhất của từng biểu đồ, sau đó ô 18%.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 3,51×, từ 1 lên 8 lõi | Cùng dữ liệu, cùng job đặc trưng P1. 1, 2, 4, 8 lõi mất 678,7; 391,3; 250,2; 193,4 giây. Mỗi mức ba lần, lấy trung vị. |
| Hiệu suất 44% | Bằng 3,51 chia 8. Tám lõi vẫn dùng chung ổ đĩa và đường mạng tới S3. |
| 18% tuần tự | Suy ra từ định luật Amdahl: phần đọc tệp, lập kế hoạch và ghi kết quả không chia được. |
| 1,65×, từ 1 lên 2 node EMR | Amazon EMR 7.14, YARN, node m4.large, mỗi node một executor 2 lõi 4 GB. Trung bình 445,2 xuống 269,3 giây, mỗi mức chạy hai lần. |

### Lời thuyết trình

> Để đo khả năng mở rộng, em giữ nguyên dữ liệu và chỉ đổi số lõi. Từ 1 lên 8 lõi, thời gian giảm từ 678,7 xuống 193,4 giây, nhanh hơn **3,51 lần**.
>
> Câu hỏi tự nhiên là vì sao không phải 8 lần. Có hai lý do. Khoảng 18% công việc, gồm đọc tệp, lập kế hoạch và ghi kết quả, phải làm tuần tự; theo định luật Amdahl thì phần này đặt trần cho tốc độ. Ngoài ra, tám lõi trên một máy vẫn phải chia nhau một đường mạng tới S3.
>
> Thêm máy thì có thêm cả mạng và bộ nhớ. Trên cụm EMR, tăng từ một lên hai node nhanh hơn **1,65 lần**, hiệu suất 83%. Em mới đo được hai mức trên EMR nên chưa kết luận xa hơn.
>
> Điều em muốn nhấn mạnh là mã nguồn không đổi. Từ máy cá nhân, tới EC2, tới cụm EMR, chỉ khác biến môi trường khai báo master. Khi dữ liệu lớn lên, bệnh viện thêm máy chứ không phải viết lại chương trình.

**Dẫn sang:** "Bảng đặc trưng đã sẵn sàng: nên dùng mô hình nào? Em xin mời bạn Khoẻ."

### Nếu thầy hỏi sâu

- **Dữ liệu tăng cùng số lõi thì sao?** Nhóm có đo weak scaling: 2 lõi với 25% bệnh nhân mất 116,3 giây, 8 lõi với 100% mất 192,1 giây, tức hiệu suất 61%. Chưa lý tưởng vì vẫn chung đường mạng.
- **Vì sao EMR chỉ hai node?** Tài khoản AWS có hạn mức 16 vCPU nên cụm tối đa hai node core. Nhóm ghi rõ đây là hạn chế.

---

## Slide 10. Các mô hình và lý do chọn

**Khoẻ, 1:45.** *[Chỉ bốn ô số phía trên, rồi cột "Vì sao chọn để so sánh" theo từng dòng.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 73.768 lượt, 114 đặc trưng | Bảng Gold P1: nhân khẩu, tiền sử, 20 xét nghiệm × (đầu, thấp nhất, cao nhất), sinh hiệu và cờ thiếu. |
| 77% thiếu sinh hiệu | Sinh hiệu lấy từ bảng ICU, người không nằm ICU thì không có. Nhóm giữ cờ `vitals_missing` để mô hình phân biệt "không đo" với "bình thường". |
| Tiền xử lý chung | Cột số điền trung vị, cột chữ mã hoá one-hot, hồi quy có thêm chuẩn hoá. Tất cả nằm trong pipeline scikit-learn nên chỉ học từ tập huấn luyện. |
| Hồi quy logistic | Mốc nền. Phức tạp hơn mà không thắng được nó thì không đáng dùng. |
| XGBoost, LightGBM | Ghép hàng trăm cây nhỏ, cây sau sửa lỗi cây trước. Bắt được ngưỡng và tương tác giữa các xét nghiệm. |
| Dò Optuna: 0,229 → 0,322 | PR-AUC trên tập kiểm định của XGBoost trước và sau 50 lượt dò. |

### Lời thuyết trình

> Dạ, em xin trình bày phần mô hình. Em xem dữ liệu trước rồi mới chọn mô hình. Bảng P1 có gần 74 nghìn lượt và 114 đặc trưng, là dữ liệu bảng cỡ vừa. 77% lượt không có sinh hiệu vì không nằm ICU, và chỉ 4,86% là ca dương. Ba đặc điểm đó quyết định cách chọn.
>
> Hồi quy logistic là mốc nền: đơn giản, đọc được hệ số. Một mô hình phức tạp mà không hơn được nó thì không có lý do để dùng. Hai ứng viên còn lại là XGBoost và LightGBM. Chúng ghép nhiều cây quyết định nhỏ, cây sau sửa sai cho cây trước, nên bắt được những quan hệ có ngưỡng, như natri thấp chỉ nguy hiểm khi xuống dưới một mức nào đó.
>
> Cả ba đi qua cùng một khung tiền xử lý. Giá trị thiếu được điền trung vị kèm một cột đánh dấu là thiếu. Trung vị chỉ tính từ tập huấn luyện, để thông tin của tập kiểm định không lọt vào.
>
> Em không chọn mạng nơ-ron sâu, vì theo nghiên cứu của Grinsztajn năm 2022, với dữ liệu bảng cỡ này thì cây tăng cường thường tốt hơn, và cây còn cho phép tính giải thích SHAP chính xác.

**Dẫn sang:** "Ba ứng viên đã có: mô hình nào thực sự tốt hơn?"

### Nếu thầy hỏi sâu

- **Cây tự xử lý được giá trị thiếu, sao vẫn điền trung vị?** Để ba mô hình nhận cùng đầu vào, so sánh mới công bằng. Nhóm đã so bốn cách ở P1: trung vị có cờ 0,307; trung vị không cờ 0,308; để cây tự xử lý 0,309; MICE 0,306. Khác nhau rất ít.
- **Đã thử mạng nơ-ron chưa?** Chưa. Lý do là dựa trên tài liệu, không phải thí nghiệm của nhóm.

---

## Slide 11. Huấn luyện và so sánh ba họ mô hình

**Khoẻ, 1:35.** *[Chỉ nhóm cột P1, rồi cột "Khác" của bảng, dừng ở chữ "không" màu đỏ.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 9 cấu hình dò trên P1 | Ba họ, mỗi họ ba cấu hình: mặc định, có trọng số lớp, và dò bằng Optuna TPE 50 lượt, tối đa PR-AUC. Bộ tốt nhất của mỗi họ được dùng cho cả ba bài. |
| Kiểm định chéo 5 fold | `ml/trust/run.py`: chia fold theo bệnh nhân, giữ tỷ lệ ca dương. Mỗi ca được chấm bởi mô hình chưa từng thấy bệnh nhân đó. |
| Δ và CI 95% | `paired_bootstrap_diff()`: rút lại bệnh nhân 1.000 lần, mỗi lần tính chênh lệch PR-AUC của hai mô hình trên cùng một mẫu. |
| Luật chọn đặt trước | Chỉ chọn mô hình phức tạp hơn khi CI của chênh lệch không chứa 0. |
| P1, P3 XGBoost; P2 LightGBM | P2 hai cây hoà nhau, −0,0002. LightGBM hơn hồi quy có ý nghĩa và huấn luyện nhanh hơn: 13,2 so với 24,9 giây. |

### Lời thuyết trình

> Mỗi họ mô hình em thử ba cấu hình trên P1: mặc định, có trọng số lớp, và dò tự động bằng Optuna với 50 lượt thử. Dò tham số rất đáng công: riêng XGBoost tăng PR-AUC từ 0,229 lên **0,322**.
>
> Tuy nhiên, điểm này được đo trên chính tập dùng để dò nên có thể lạc quan. Vì vậy, em lấy bộ tham số tốt nhất của mỗi họ, chạy lại kiểm định chéo năm fold theo bệnh nhân trên cả ba bài toán. Mỗi bệnh nhân luôn được chấm bởi mô hình chưa từng gặp họ.
>
> Nhìn biểu đồ, các cột chênh nhau rất ít, nên em không chọn bằng mắt. Em rút mẫu lại 1.000 lần theo bệnh nhân và tính khoảng tin cậy của chênh lệch. Luật đặt trước là: khoảng này chứa số 0 thì coi như chưa phân thắng bại.
>
> Kết quả, P1 và P3 chọn **XGBoost**, vì hơn cả hai đối thủ một cách rõ ràng. Ở P2, hai mô hình cây hoà nhau, nên em chọn **LightGBM**: vẫn hơn hồi quy logistic, và huấn luyện nhanh gần gấp đôi.

**Dẫn sang:** "Đã chọn được mô hình, nó có hơn thang điểm bác sĩ đang dùng không?"

### Nếu thầy hỏi sâu

- **P2 và P3 có dò tham số riêng không?** Không. P2 và P3 dùng lại bộ tham số tốt nhất của P1. Dò riêng có thể tăng thêm một chút; đây là việc nên làm tiếp.
- **Vì sao bootstrap theo bệnh nhân, không theo lượt?** Các lượt của cùng một người giống nhau. Rút theo lượt sẽ làm khoảng tin cậy hẹp giả tạo.
- **Hơn 0,0137 PR-AUC so với hồi quy có đáng không?** Khác biệt nhỏ nhưng có thật. Nhóm ghi rõ hồi quy logistic là đối thủ rất mạnh, đúng như tổng quan của Christodoulou năm 2019.

---

## Slide 12. So với thang điểm lâm sàng đang dùng

**Khoẻ, 1:20.** *[Chỉ cặp cột P1, rồi cặp P2. Chỉ dòng chú thích dưới biểu đồ khi nói về bản đầy đủ.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| GWTG-HF ở P1 | `ml/baselines.py` cộng điểm theo bảng của Peterson 2010: tuổi, BUN, natri, COPD, chủng tộc, huyết áp, nhịp tim. |
| Bản rút gọn, 92% ca | Huyết áp và nhịp tim chỉ có ở ca ICU. Bỏ hai biến này thì chấm được 57.934 ca. |
| Bản đầy đủ, 18% ca | Đủ bảy biến, chỉ chấm được 11.579 ca. Mô hình 0,776 so với 0,656. |
| HOSPITAL, LACE ở P2 | HOSPITAL có 5 trên 7 biến, LACE là bản xấp xỉ. Nhóm ghi rõ, không gọi là bản gốc. |
| Cùng bệnh nhân | Ca nào thang điểm không tính được thì bỏ ca đó ở cả hai phía. Không đoán thay giá trị thiếu. |

### Lời thuyết trình

> Dạ có, nhưng để nói được chữ "có" thì phải so cho công bằng. Em lập trình lại ba thang điểm theo đúng bảng điểm trong bài báo gốc, rồi chấm trên cùng những bệnh nhân mà mô hình chấm.
>
> Ở P1, thang GWTG-HF rút gọn đạt ROC-AUC 0,629, mô hình đạt **0,836**. Bản rút gọn bỏ huyết áp và nhịp tim, vì người không nằm ICU không có hai số này trong dữ liệu.
>
> Thầy cô có thể hỏi: bỏ biến như vậy có làm thang điểm yếu đi không? Em đã kiểm. Với 18% số ca đủ cả bảy biến, bản đầy đủ đạt 0,656, còn mô hình đạt 0,776, vẫn hơn rõ.
>
> P2 thì khoảng cách nhỏ hơn: 0,680 so với 0,643 của thang HOSPITAL. Đây là bài khó nhất, vì việc quay lại viện còn phụ thuộc người chăm sóc, thuốc men và điều kiện sống, là những thứ bệnh án không ghi.

**Dẫn sang:** "Kết quả này có giữ được trên bệnh nhân chưa từng gặp không?"

### Nếu thầy hỏi sâu

- **P3 sao không có thang điểm?** Nhóm chưa đưa vào thang nào cho tử vong 90 ngày sau ra viện, nên P3 chỉ so với tỷ lệ nền và hồi quy logistic.

---

## Slide 13. Đánh giá: tập test mở đúng một lần

**Khoẻ, 1:20.** *[Chỉ cột ROC-AUC, PR-AUC, rồi cột O/E, cuối cùng ô "1 lần".]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Tập test | P1: 11.008 lượt của 4.544 bệnh nhân, 539 ca tử vong. Hàm `apply_split()` mặc định không trả tập test, phải có cờ `--open-test` mới mở. |
| Mở 1 lần, `test_lock.json` | Mỗi lần mở ghi lại thời gian, phiên bản mã và mã băm của tập chia. Ngày 3/12 mở để chấm. Ngày 12/12 chạy bổ sung phân tích với cùng mô hình; PR-AUC trùng khớp, sai khác 0. |
| [0,840; 0,871] | Khoảng tin cậy 95% của ROC-AUC P1, bootstrap 1.000 lần theo bệnh nhân. |
| F1 | Ngưỡng mức CAO của P1 là 16,3%, chọn trên tập phát triển để F1 lớn nhất, sau đó giữ nguyên cho test. |
| Lift | PR-AUC chia cho tỷ lệ nền: 0,344 chia 0,049, khoảng 7 lần. |

### Lời thuyết trình

> Để trả lời, ngay từ đầu em cất riêng 15% bệnh nhân làm tập test. Trong mã nguồn, tập này mặc định bị khoá. Muốn mở phải ra lệnh riêng, và mỗi lần mở đều bị ghi lại.
>
> Nhóm em chỉ mở để chấm điểm một lần, sau khi đã chốt mô hình, bộ hiệu chuẩn và ngưỡng. Về sau có thêm một lượt chạy bổ sung phân tích trên cùng mô hình đó, kết quả trùng khớp và cũng nằm trong nhật ký.
>
> P1 đạt ROC-AUC **0,856**, khoảng tin cậy từ 0,840 đến 0,871, và PR-AUC 0,344, gấp 7 lần đoán ngẫu nhiên. P3 đạt 0,802. P2 thấp nhất, 0,681, và nhóm em ghi rõ đây là hạn chế.
>
> Điểm trên test không thấp hơn điểm kiểm định chéo, nên chưa thấy dấu hiệu quá khớp. Cột cuối là O/E, số ca thực tế chia cho số ca dự đoán: cả ba bài nằm trong khoảng **1,00 đến 1,02**.

**Dẫn sang:** "Xếp hạng tốt, nhưng con số xác suất có đúng mức không? Em xin mời bạn Hà."

### Nếu thầy hỏi sâu

- **Nói mở một lần, sao nhật ký có hai dòng?** Dòng thứ hai là lượt bổ sung ngày 12/12, thêm conformal, hiệu chỉnh Holm và thí nghiệm che dữ liệu. Chương trình bắt buộc dùng đúng mô hình đã chốt, và kiểm PR-AUC phải bằng lần đầu. Không có lựa chọn mô hình nào dựa trên lượt này.
- **0,344 có thấp không?** PR-AUC phải so với tỷ lệ nền 0,049. Trên test, nhóm mức CAO có 32,4% tử vong, nhóm mức THẤP chỉ 1,3%.

---

## Slide 14. Hiệu chuẩn: xác suất có đúng mức không?

**Hà, 1:15.** *[Chỉ đường nét đứt trước, rồi lần lượt ba đường kết quả, cuối cùng là ô O/E.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Biểu đồ độ tin cậy | `reliability_bins()` xếp bệnh nhân theo xác suất, chia 10 nhóm đều nhau. Trục ngang là xác suất trung bình, trục dọc là tỷ lệ biến cố thật. |
| Chia theo phân vị | Đa số ca có xác suất rất thấp. Chia đều theo giá trị thì các nhóm cao gần như trống. |
| O/E 1,01 · 1,02 · 1,00 | Đo trên tập test. Lớn hơn 1 là mô hình đánh giá thấp nguy cơ. |
| ECE 0,003–0,005 | Độ lệch trung bình giữa hai trục, có trọng số theo số ca. Đo ngoài fold trên tập phát triển. |

### Lời thuyết trình

> Dạ, em xin trình bày phần hiệu chuẩn. Hiệu chuẩn nghĩa là: khi mô hình nói nguy cơ 20%, thì trong 100 người như vậy phải có khoảng 20 người thật sự gặp biến cố.
>
> AUC không cho biết điều này. Em lấy ví dụ: nếu chia đôi mọi xác suất, thứ tự bệnh nhân không đổi nên AUC giữ nguyên, nhưng bác sĩ sẽ thấy nguy cơ chỉ bằng một nửa sự thật.
>
> Để kiểm tra, em xếp bệnh nhân theo xác suất và chia thành mười nhóm bằng nhau. Ở mỗi nhóm, em so xác suất trung bình với tỷ lệ biến cố thật. Khớp hoàn hảo thì điểm nằm trên đường nét đứt.
>
> Cả ba đường của nhóm em đều bám sát. Trên tập test, O/E lần lượt là **1,01, 1,02 và 1,00**. Vì vậy, bác sĩ có thể đọc con số trên màn hình như một tỷ lệ thật.

**Dẫn sang:** "Mức khớp này được đo và chọn bằng cách nào?"

### Nếu thầy hỏi sâu

- **O/E bằng 1 đã đủ chưa?** Chưa, vì chỗ cao chỗ thấp có thể bù nhau. Vì vậy nhóm xem thêm ECE và độ dốc hiệu chuẩn; độ dốc nằm từ 1,00 đến 1,02.

---

## Slide 15. Hiệu chuẩn: cách đo và cách chọn

**Hà, 1:40.** *[Chỉ nhanh bốn công thức, sang bảng giữa, dừng lâu ở hai thanh đỏ. Không đọc công thức.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Brier | Trung bình bình phương khoảng cách giữa xác suất và kết cục 0 hoặc 1. Phạt cả xếp hạng sai lẫn sai mức. |
| ECE, O/E | ECE đo lệch theo từng nhóm, O/E đo lệch tổng thể. |
| Platt | Chỉnh xác suất bằng hai tham số a và b trên thang log-odds. |
| Cross-fit | `select_calibrator()`: học cách chỉnh trên bốn fold, đo trên fold còn lại, xoay vòng. Chọn cách có Brier nhỏ nhất, bằng nhau thì xét ECE. |
| P1, P2 để nguyên; P3 Platt | P1: để nguyên 0,0392; Platt 0,0393; isotonic 0,0393. Chỉnh thêm không có lợi. |
| Trọng số lớp | Thử với hồi quy và LightGBM trên tập kiểm định P1. ROC-AUC của hồi quy 0,8334 và 0,8326, gần như không đổi. |

### Lời thuyết trình

> Bên trái là bốn công thức. Brier đo sai số tổng hợp của từng ca, ECE đo độ lệch theo từng nhóm nguy cơ, O/E đo độ lệch tổng thể. Công thức thứ tư, Platt, là cách sửa: kéo lại xác suất bằng hai tham số.
>
> Em so ba cách: để nguyên, Platt và isotonic. Để không tự chấm bài mình, em dùng cross-fit: học cách chỉnh trên bốn phần dữ liệu, rồi đo trên phần thứ năm. Kết quả là P1 và P2 đã tốt sẵn nên để nguyên, P3 dùng Platt. Em không chỉnh chỉ để cho có.
>
> Điều đáng nhớ nhất là hai thanh đỏ. Khi ca dương hiếm, nhiều người dùng trọng số lớp để mô hình chú ý tới ca hiếm hơn. Em đã thử. AUC gần như không đổi, nhưng Brier của hồi quy logistic tăng từ **0,040 lên 0,158**, gần bốn lần.
>
> Lý do là trọng số làm mô hình tin rằng tử vong phổ biến hơn thực tế, nên đẩy mọi xác suất lên cao. Nếu chỉ báo cáo AUC, nhóm em đã giao cho bác sĩ một mô hình báo động quá mức mà không hề biết.

**Dẫn sang:** "Xác suất đã đúng mức: vì sao mô hình đưa ra con số đó? Em xin mời bạn Khoẻ."

### Nếu thầy hỏi sâu

- **Không dùng trọng số lớp thì xử lý mất cân bằng thế nào?** Bằng chỉ số và ngưỡng: tối ưu PR-AUC, rồi chọn ngưỡng theo F1. Optuna được phép chọn trọng số, và bộ tốt nhất cũng chọn không dùng.
- **Vì sao không chọn isotonic dù ECE thấp hơn?** Isotonic tạo bậc thang, nhiều ca bị gán cùng xác suất. PR-AUC của P1 giảm từ 0,307 xuống 0,300.

---

## Slide 16. Giải thích từng bệnh nhân bằng SHAP

**Khoẻ, 1:40.** *[Chỉ thẻ kết quả: thanh đỏ, thanh xanh. Sau đó chỉ lần lượt bốn ô bên phải.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Thẻ kết quả | Ảnh chụp ứng dụng với ca tổng hợp. Thanh đỏ tăng nguy cơ, thanh xanh giảm nguy cơ. |
| Công thức cộng φ | `trustworthy_ai/explain.py` gọi TreeSHAP có sẵn trong XGBoost và LightGBM, tính chính xác, không xấp xỉ. Cột one-hot được cộng gộp về cột gốc cho dễ đọc. |
| Tính cộng < 10⁻⁵ | Cộng các đóng góp với giá trị nền rồi so với log-odds của mô hình, trên 5.000 ca. |
| Ổn định 0,97 | So thứ hạng yếu tố giữa mô hình cuối và 5 mô hình fold. Đổi dữ liệu huấn luyện mà lý do không đổi. |
| 6,1× | Che 5 yếu tố SHAP xếp đầu của từng ca, đo dự đoán đổi bao nhiêu, so với che 5 yếu tố ngẫu nhiên. |
| 35/41 | Đối chiếu chiều tác động với bảng chiều y văn, ví dụ BUN tăng thì nguy cơ tăng. |

### Lời thuyết trình

> Đây là thẻ kết quả của một ca. Đây là ca demo tổng hợp, không phải bệnh nhân thật. Nguy cơ là 29,9%. Thanh đỏ đẩy nguy cơ lên, như lactate và BUN cao; thanh xanh kéo nguy cơ xuống.
>
> Phương pháp là TreeSHAP. Nó chia dự đoán thành phần đóng góp của từng yếu tố, và cộng tất cả lại thì ra đúng con số của mô hình. Em đã kiểm trên 5.000 ca, sai số lớn nhất dưới một phần trăm nghìn.
>
> Nhưng một lời giải thích nghe hợp lý chưa chắc đã đúng, nên em kiểm thêm ba phép. Phép thứ nhất, đổi dữ liệu huấn luyện xem lý do có đổi không: tương quan thứ hạng là 0,97. Phép thứ hai, che năm yếu tố mà SHAP cho là quan trọng nhất: dự đoán đổi mạnh gấp **6,1 lần** so với che ngẫu nhiên, tức là SHAP chỉ đúng chỗ mô hình dựa vào.
>
> Phép thứ ba, so chiều tác động với y văn: 35 trên 41 yếu tố khớp. Sáu yếu tố còn lại không khớp, như creatinine ở P1. Nhóm em giữ kết quả này trong báo cáo, và ghi rõ rằng cần bác sĩ xem.

**Dẫn sang:** "Lời giải thích đúng hôm nay, còn khi dữ liệu thay đổi thì sao? Em xin mời bạn Chiến."

### Nếu thầy hỏi sâu

- **Sao không ép mô hình theo chiều y văn?** Nhóm đã thử ràng buộc đơn điệu trên 41 cột của P1. PR-AUC giảm 0,005 và khoảng tin cậy không chứa 0, nên nhóm giữ mô hình gốc. Ở P2, ép không làm giảm hiệu năng, nên có thể cân nhắc.
- **SHAP có phải nguyên nhân không?** Không. SHAP cho biết mô hình dựa vào đâu, không cho biết điều trị yếu tố đó thì bệnh nhân khoẻ hơn.

---

## Slide 17. Phát hiện thay đổi dữ liệu

**Chiến, 2:00.** *[Chỉ đường đi lên, ô 3,79 → 8,01%, công thức PSI, rồi ba thanh cuối.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bộ phân loại miền | `domain_classifier()` huấn luyện một LightGBM đoán xem ca thuộc 2008–2010 hay giai đoạn sau. AUC 0,5 là không phân biệt được. Kết quả lần lượt 0,73; 0,86; 0,96; 0,99. |
| PSI từng cột | So tỷ lệ từng khoảng giá trị giữa lô cũ và lô mới. Giá trị thiếu là một khoảng riêng. |
| Ngưỡng theo cỡ lô | Rút hai mẫu từ cùng một lô cũ, đo PSI, lặp 50 lần, lấy phân vị 99%. Vượt ngưỡng này mới là thay đổi thật. |
| 170 sự cố | 17 kịch bản × 10 lần, như mất cột, đổi đơn vị, ghi trùng, mất dòng, nhãn sai, lô đến trễ. Dữ liệu giả, mỗi lô khoảng 2.000 dòng. |
| 35,3 → 58,8 → 99,4% | Cổng chất lượng; thêm PSI > 0,25; bộ giám sát đầy đủ với sáu trụ cột và cửa sổ trượt 3 lô. |
| Báo động giả 0,2% | 1 trên 510 lô sạch. |

### Lời thuyết trình

> Dạ, em xin trình bày phần thay đổi theo thời gian, thường gọi là drift. Em đặt câu hỏi ngược: nếu dữ liệu không đổi, thì không ai đoán được một bệnh nhân thuộc năm nào. Em huấn luyện một mô hình phụ để đoán đúng điều đó. AUC của nó tăng dần tới **0,99**, tức là dữ liệu năm 2020 khác hẳn năm 2008. Tỷ lệ tử vong P1 cũng tăng từ 3,79% lên 8,01%.
>
> Tiếp theo, em đo từng cột bằng chỉ số PSI. Ngưỡng quen dùng là 0,25 cho mọi trường hợp, nhưng lô nhỏ thì tự nó đã dao động. Vì vậy em so dữ liệu cũ với chính nó nhiều lần để biết mức dao động bình thường, rồi lấy mức đó làm ngưỡng cho từng cột.
>
> Ngoài thay đổi chậm còn có sự cố đột ngột, như mất cột hay sai đơn vị. Em gài 170 sự cố vào dữ liệu giả. Cổng chất lượng ban đầu bắt được 35,3%, vì nó chỉ thấy lỗi cấu trúc. Bộ giám sát của nhóm em bắt được **99,4%**, với báo động giả 0,2%. Kịch bản do nhóm tự thiết kế, nên con số này là mức cao nhất có thể đạt, không phải cam kết ngoài thực tế.
>
> Khi có sự cố, hệ thống ghi luôn nguyên nhân khả dĩ, số cột bị ảnh hưởng và cách khắc phục. Bộ giám sát đã nối vào pipeline: lô lỗi nặng bị chặn trước khi tới mô hình.

**Dẫn sang:** "Dữ liệu đã đổi: mô hình có còn dùng được không?"

### Nếu thầy hỏi sâu

- **AUC 0,99 có phải do đổi cách ghi mã bệnh không?** Chỉ một phần. Bỏ các cột tiền sử và mã hoá hành chính rồi đo lại, AUC vẫn là 0,956.
- **Phát hiện trung bình 12,7 phút là chậm hay nhanh?** Đa số bị bắt ngay khi lô tới. Trung bình bị kéo lên bởi lô đến trễ và các thay đổi nhỏ phải gộp vài lô mới thấy.
- **Vì sao phải dùng dữ liệu giả?** MIMIC-IV không có sự cố gán nhãn; tự gài lỗi mới có đáp án.

---

## Slide 18. Phát hiện thay đổi mô hình và cách bảo trì

**Chiến, 1:25.** *[Chỉ ba đường từ trên xuống, rồi công thức, cuối cùng là ba dòng màu góc dưới bên phải.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Học 2008–2013 | `maintenance_strategies()` giả lập vận hành thật: chỉ học hai giai đoạn đầu, rồi chấm từng giai đoạn sau. |
| Giữ nguyên, O/E 1,26 | Lô 2020–2022, mô hình đánh giá thấp nguy cơ. |
| Hiệu chỉnh hệ số chặn, 1,16 | Giữ mô hình, chỉ học lại một số a trên các lô đã qua. Không dùng nhãn của lô đang chấm. |
| Huấn luyện lại, 1,20 | Học lại trên toàn bộ dữ liệu trước lô đang chấm. PR-AUC tăng 0,348 lên 0,374. |
| Luật ba dòng | Lệch xác suất thì chỉnh a. Xếp hạng cũng giảm thì học lại. Cả hai ổn thì giữ nguyên. |

### Lời thuyết trình

> Dạ, còn dùng được, nhưng cần chỉnh. Để trả lời, em đặt mình vào vị trí người vận hành ở năm 2013: chỉ có dữ liệu tới lúc đó, huấn luyện mô hình, rồi dùng cho các năm sau. Mỗi khi chấm một giai đoạn, em chỉ được dùng nhãn của các giai đoạn trước nó.
>
> Tới 2020–2022, khả năng xếp hạng vẫn giữ, ROC-AUC 0,833. Nhưng O/E lên **1,26**, tức số ca tử vong thật nhiều hơn dự đoán 26%. Đây đúng là loại lỗi mà chỉ nhìn AUC thì không thấy.
>
> Em so ba cách xử lý. Giữ nguyên thì lệch 26%. Chỉ học lại một hệ số chặn, giống như chỉnh lại vạch số 0 của chiếc cân, thì còn **1,16**. Huấn luyện lại từ đầu thì được 1,20, tốn kém hơn mà xác suất chưa khớp bằng, dù PR-AUC có tăng.
>
> Từ đó, nhóm em có quy tắc: xác suất lệch thì hiệu chỉnh trước. Chỉ khi xếp hạng cũng giảm, như P2, mới bổ sung đặc trưng và học lại.

**Dẫn sang:** "Mô hình ổn trên tổng thể, vậy có ổn với từng nhóm bệnh nhân?"

### Nếu thầy hỏi sâu

- **Hiệu chỉnh có luôn tốt không?** Không. Ở P3 giai đoạn 2020–2022, hiệu chỉnh làm O/E từ 1,06 thành 1,13, vì xu hướng đảo chiều. Vì vậy quy tắc cho P3 là giữ nguyên và theo dõi.
- **Vận hành thật thì lấy nhãn ở đâu?** Ứng dụng có bảng ghi kết cục thật. P1 biết khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày.

---

## Slide 19. Nhất quán giữa các nhóm bệnh nhân

**Chiến, 1:25.** *[Chỉ đường nét đứt đỏ, rồi ô 42 → 6, cuối cùng là bảng Trước, Sau.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| 13 trục | `trustworthy_ai/subgroup.py`: giới, tuổi, bảo hiểm, chủng tộc, ICU, loại nhập viện, mức thiếu dữ liệu…, và hai trục ghép như bảo hiểm × ICU. |
| Hai phép kiểm mỗi nhóm | ROC-AUC của nhóm có khác phần còn lại không, và O/E của nhóm có lệch không. Đo trên tập test. |
| 42 → 6 | Hiệu chỉnh Holm trên từng loại kiểm định. P1 từ 4 còn 1, P2 từ 23 còn 5, P3 từ 15 còn 0. |
| O/E 1,48 → 1,00 | `worst_group_analysis()`: nhóm "bảo hiểm khác, không ICU" ở P1, 529 lượt, 46 ca tử vong. Dịch hệ số chặn riêng cho nhóm. |
| Chủng tộc, bảo hiểm | Chỉ dùng để kiểm tra, nằm ở mục riêng trong hợp đồng cột, không vào danh sách đặc trưng. |

### Lời thuyết trình

> Một mô hình tốt trung bình vẫn có thể kém với một nhóm người cụ thể. Em kiểm trên 13 cách chia nhóm: giới, tuổi, bảo hiểm, có nằm ICU hay không, và các nhóm khác. Với mỗi nhóm, em hỏi hai câu: mô hình xếp hạng có kém hơn không, và xác suất có lệch không.
>
> So nhiều lần như vậy thì kiểu gì cũng có vài chênh lệch xuất hiện do may rủi. Em dùng hiệu chỉnh Holm, tức là so càng nhiều thì đòi hỏi bằng chứng càng mạnh. Trên tập test, từ **42 chênh lệch chỉ còn 6**, trong đó năm chênh lệch thuộc về P2.
>
> Tìm ra rồi thì phải sửa được. Nhóm lệch nhất ở P1 là bệnh nhân thuộc loại bảo hiểm khác và không nằm ICU: O/E là 1,48, tức mô hình đánh giá thấp nguy cơ của họ. Hiệu chuẩn riêng cho nhóm này thì O/E về 1,00.
>
> Chủng tộc và bảo hiểm chỉ được dùng để kiểm tra công bằng. Hai cột này không được đưa vào mô hình.

**Dẫn sang:** "Còn những bệnh nhân bị thiếu xét nghiệm thì sao?"

### Nếu thầy hỏi sâu

- **Còn 6 có phải vì tập test nhỏ không?** Đúng một phần. Trên tập phát triển lớn hơn, sau Holm vẫn còn 36 khác biệt về ROC-AUC và 11 về hiệu chuẩn. Phần nhiều theo tuổi: nhóm cùng độ tuổi giống nhau hơn nên khó xếp hạng hơn. Vì vậy nhóm vẫn theo dõi theo nhóm, không coi là đã hết.
- **Đã triển khai hiệu chuẩn riêng từng nhóm chưa?** Chưa. Đây là thí nghiệm cho thấy có thể sửa. Áp dụng thật cần cân nhắc về đạo đức, vì nhóm liên quan tới bảo hiểm.

---

## Slide 20. Nhất quán khi thiếu dữ liệu: lỗi "thiếu = ổn"

**Chiến, 1:35.** *[Chỉ ô −48%, ô 1,78, rồi ô 2,5%, sau đó khung Nguyên nhân.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Che dữ liệu | `trustworthy_ai/robustness.py`: xoá cả giá trị đầu, thấp nhất, cao nhất và bật cờ thiếu, giống như bệnh nhân thật sự không được xét nghiệm. |
| −48% PR-AUC | Che toàn bộ xét nghiệm, sinh hiệu và chỉ số ngoại trú: 0,344 còn 0,180. |
| O/E 1,78 | `mask_mnar()` chỉ che phần tư giá trị xấu nhất, ví dụ creatinine cao nhất hoặc natri thấp nhất. Đây là tình huống nguy hiểm nhất. |
| 2,5% so với 4,9% | Tỷ lệ tử vong của ca thiếu xét nghiệm chính so với toàn bộ. |
| Cờ thiếu xét nghiệm | `MISSING_KEY_LAB` bật khi thiếu creatinine, BUN, natri, hemoglobin hoặc bạch cầu. |

### Lời thuyết trình

> Đây là phát hiện nhóm em thấy đáng lo nhất. Em che dần dữ liệu để xem mô hình phản ứng ra sao. Che hết xét nghiệm và sinh hiệu thì PR-AUC giảm 48%, điều này dễ đoán.
>
> Tình huống khó hơn là chỉ che những giá trị xấu nhất, ví dụ người có chỉ số thận tệ nhất lại đúng là người thiếu kết quả. Khi đó O/E lên tới **1,78**: số ca tử vong thật nhiều gần gấp đôi dự đoán. Mô hình đánh giá thấp nguy cơ ở chính những người nặng.
>
> Nguyên nhân nằm trong cách bệnh viện hoạt động. Người nhẹ thường không được chỉ định xét nghiệm. Trong dữ liệu, nhóm thiếu xét nghiệm chính chỉ tử vong 2,5%, so với 4,9% chung. Mô hình học được một quy luật đúng về thống kê nhưng nguy hiểm về lâm sàng: "thiếu xét nghiệm nghĩa là ổn".
>
> Nhóm em không giấu điểm yếu này, mà xử lý bằng thiết kế. Thiếu một trong năm xét nghiệm cơ bản thì ca luôn được gắn cờ cho người xem, dù xác suất thấp đến đâu.

**Dẫn sang:** "Ca có cờ phải chuyển cho người: người duyệt xem ca nào trước? Em xin mời bạn Hà."

### Nếu thầy hỏi sâu

- **Bỏ các cột đánh dấu thiếu đi thì sao?** Nhóm đã thử bỏ cờ thiếu và số lần xét nghiệm: PR-AUC P1 từ 0,307 còn 0,297. Khi che một nửa dữ liệu, bản không cờ vẫn có O/E 1,42. Vậy bỏ cờ không chữa được lỗi, vì cách ghi dữ liệu đã mang sẵn tín hiệu.

---

## Slide 21. Xem xét thủ công: hàng đợi vừa sức người duyệt

**Hà, 1:30.** *[Chỉ dãy năm bước phía trên, ô 50,5%, rồi điểm 54,9% trên biểu đồ.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Bảy lý do và conformal | `flag_cases()` trong `trustworthy_ai/review.py` chạy tám luật, ghi rõ tên từng lý do. |
| Xếp ưu tiên | 1: nguy cơ cao. 2: mô hình không chắc. 3: chỉ có vấn đề dữ liệu. Cùng mức thì xếp theo xác suất. |
| 50,5% ca có cờ | Đo trên tập phát triển, 31.722 trên 62.760 ca. Đây là lý do phải giới hạn theo năng lực. |
| 54,9% khi xem 10% | Tập test P1: xem 1.101 ca, gặp 296 trong 539 ca tử vong. |
| Nhật ký chỉ ghi thêm | Trigger trong PostgreSQL chặn lệnh sửa và xoá trên bảng `review_audit`. |

### Lời thuyết trình

> Hệ thống có tám luật gắn cờ: bảy lý do trên slide, cộng với cờ conformal mà em sẽ nói ở slide sau. Mỗi cờ đều ghi rõ lý do để người duyệt biết cần nhìn vào đâu.
>
> Nhưng khi bật hết, **50,5%** số ca bị gắn cờ. Gắn cờ một nửa khoa thì cũng như không gắn cờ ai. Đây là lỗi thiết kế nhóm em chỉ thấy khi đem luật ra đo.
>
> Vì vậy em đổi câu hỏi, từ "ca nào vượt ngưỡng" sang "khoa xem được bao nhiêu ca". Các ca được xếp theo mức ưu tiên, rồi theo xác suất, và lấy từ trên xuống cho đủ sức người. Trên tập test, xem 10% số ca đã gặp **54,9%** số ca tử vong, tức 296 trong 539 người. Chọn ngẫu nhiên thì chỉ gặp khoảng 10%.
>
> Hệ thống không tự đóng ca nào. Quyết định luôn thuộc về người duyệt. Mỗi lần đổi trạng thái được ghi thêm một dòng nhật ký, và cơ sở dữ liệu chặn mọi lệnh sửa hoặc xoá dòng cũ.

**Dẫn sang:** "Trong các ca đó, ca nào được coi là tin cậy thấp?"

### Nếu thầy hỏi sâu

- **45% ca tử vong còn lại thì sao?** Vẫn nằm trong danh sách, chỉ xếp sau. Xem 20% thì gặp 69,6%. Hệ thống hỗ trợ xếp thứ tự, không thay việc thăm khám thường quy.
- **P2, P3 đạt bao nhiêu?** Xem 10% ca: P3 gặp 36,4%, P2 gặp 19,7%. P2 thấp vì bài khó và ca dương nhiều.

---

## Slide 22. Xem xét thủ công: ca nào là "tin cậy thấp"?

**Hà, 1:40.** *[Chỉ công thức conformal, hai dấu tích xanh, rồi hai ô 0,62 và 0,91.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Công thức conformal | `conformal_fit()` tìm ngưỡng riêng cho từng lớp từ dự đoán ngoài fold, sao cho mỗi lớp được bao phủ 90%. |
| Tính riêng từng lớp | Tính chung thì lớp sống áp đảo, lớp tử vong hiếm có thể bị bỏ sót mà tổng vẫn đẹp. |
| Kết quả ở P1 | Xác suất từ 2,1% đến 9,6% là vùng không chắc: chưa loại được cả hai kết cục. Chiếm 33,4% ca test. |
| Độ phủ đo lại trên test | P1: 90,0% ở lớp sống và 89,8% ở lớp tử vong. |
| 0,62 và 0,91 | ROC-AUC của ca có cờ và ca không có cờ. |
| Sáu lý do, hai có tác dụng | `confidence_validation_by_reason()` đo sai số ở ca bị gắn cờ so với phần còn lại, từng lý do một. |

### Lời thuyết trình

> Hầu hết mô hình luôn phải trả lời, kể cả khi không biết. Nhóm em dùng conformal để mô hình được nói "tôi không chắc". Với mỗi ca, phương pháp này xét từng kết cục xem có loại được không. Nếu không loại được kết cục nào, ca đó được gắn cờ.
>
> Điểm mạnh là có mức bảo đảm. Em đặt mục tiêu bao phủ 90%, tính riêng cho từng lớp để ca tử vong hiếm không bị bỏ qua. Đo lại trên tập test, P1 đạt 90,0% ở lớp sống và 89,8% ở lớp tử vong, đúng như thiết kế.
>
> Cờ này có tác dụng thật. Ở ca có cờ, ROC-AUC chỉ **0,62**, gần như đoán mò. Ở ca không có cờ là **0,91**. Như vậy mô hình biết khá chính xác mình yếu ở đâu.
>
> Em cũng kiểm từng lý do gắn cờ. Hai lý do có tác dụng rõ là cờ conformal và gần ngưỡng mức cao. Bốn lý do còn lại chưa chứng minh được, và nhóm em báo cáo đúng như vậy. Riêng cờ thiếu xét nghiệm vẫn giữ, vì lỗi "thiếu là ổn" mà bạn Chiến vừa trình bày.

**Dẫn sang:** "Tất cả các bước trên hiện ra trước mắt bác sĩ như thế nào? Em xin mời bạn Chiến."

### Nếu thầy hỏi sâu

- **Vì sao vùng không chắc lại ở mức 2% đến 10%?** Vì tỷ lệ nền chỉ 4,9%. Ca 5% là ca trung bình nhất: chưa đủ thấp để yên tâm, chưa đủ cao để báo động.
- **Bảo đảm này có mất khi dữ liệu trôi không?** Có. Conformal giả định dữ liệu mới giống dữ liệu hiệu chuẩn. Vì vậy phải đi cùng phần giám sát drift.

---

## Slide 23. Hệ thống demo: màn hình dự đoán cho bác sĩ

**Chiến, 1:20.** *[Chỉ theo số 1 đến 5 bên phải. Nếu demo trực tiếp thì mở web từ đây, theo kịch bản demo riêng.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Luồng xử lý | Web React gọi `POST /predict/p1`. API kiểm tên trường và giá trị, chạy mô hình, hiệu chuẩn, gắn cờ, tính SHAP, lưu vào PostgreSQL. |
| 1. Xác suất, vạch ngưỡng | Hai ngưỡng LOW/MEDIUM và MEDIUM/HIGH nằm trong gói mô hình, không viết cứng trên web. |
| 2. Độ tin cậy có lý do | Năm mô hình fold cùng chấm một ca. Lệch nhau nhiều thì gắn cờ. |
| 3. Năm yếu tố | Kết quả TreeSHAP, kèm tên tiếng Việt và giá trị của bệnh nhân. |
| 4. Chuyển xem xét | Có cờ thì tạo ca duyệt trong cùng giao dịch, không thể có cờ mà thiếu ca. |
| 5. Đọc PDF | `pdf_extract.py` dò tên xét nghiệm tiếng Việt và tiếng Anh, đổi đơn vị, ví dụ creatinine chia 88,4. Mỗi số kèm dòng gốc để đối chiếu; không lưu tệp. |

### Lời thuyết trình

> Đây là màn hình bác sĩ dùng. Bác sĩ nhập thông tin một ca, hoặc tải phiếu xét nghiệm PDF. Hệ thống dò tên xét nghiệm bằng tiếng Việt lẫn tiếng Anh, tự đổi đơn vị, rồi điền sẵn vào biểu mẫu. Mỗi con số đi kèm dòng gốc trong phiếu để bác sĩ đối chiếu trước khi bấm Dự đoán.
>
> Khi bấm nút, API làm liền năm việc: kiểm dữ liệu đầu vào, chấm xác suất, xét các luật gắn cờ, tính giải thích, và lưu lại kết quả cùng phiên bản mô hình.
>
> Những phần các bạn vừa trình bày đều nằm ở đây: xác suất đã hiệu chuẩn, mức tin cậy kèm lý do, năm yếu tố ảnh hưởng nhất. Ca trong ảnh có mức tin cậy thấp vì năm mô hình chấm lệch nhau, nên hệ thống tự đưa vào hàng đợi duyệt.
>
> Ảnh này chạy với gói mô hình demo và ca tổng hợp, để không lộ dữ liệu bệnh nhân.

**Dẫn sang:** "Một ca là vậy, còn cả khoa mỗi ngày thì sao?"

### Nếu thầy hỏi sâu

- **Nhập sai giá trị thì sao?** Giá trị ngoài khoảng sinh lý bị coi là thiếu khi chấm, và ca được gắn cờ kèm tên trường sai.
- **Triển khai thế nào?** Ba container bằng Docker Compose: PostgreSQL, API, web. Bản web chạy trên EC2 đã qua 17/17 bước kiểm tra ngày 13/12.

---

## Slide 24. Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt

**Chiến, 1:10.** *[Chỉ màn hình bên trái, rồi màn hình bên phải.]*

### Bóc tách slide

| Trên slide | Nhóm đã làm thế nào, vì sao |
|---|---|
| Tải CSV cả khoa | `POST /worklist/{bài}` nhận tối đa 5.000 ca. Cột lạ như họ tên bị bỏ qua và không lưu. |
| Năng lực duyệt | Người dùng chọn tỷ lệ. Cách xếp trùng với cách đã đo trên tập test, nên con số 54,9% áp dụng được cho màn hình này. |
| Chỉ ca trong năng lực vào hàng đợi | Tránh lặp lại lỗi một nửa khoa bị gắn cờ. |
| Bốn trạng thái | PENDING → IN_REVIEW → REVIEWED hoặc ESCALATED. Đi sai thứ tự thì API trả lỗi 409. |
| Đóng ca phải có quyết định | Đồng ý, không đồng ý, hoặc cần thêm thông tin. |

### Lời thuyết trình

> Với cả khoa, đầu ngày chỉ cần tải lên một tệp danh sách bệnh nhân và chọn tỷ lệ ca có thể xem, ví dụ 10%. Hệ thống chấm toàn bộ, xếp hạng và ghi lý do của từng ca. Cột họ tên nếu có trong tệp sẽ bị bỏ qua, không lưu lại.
>
> Cách xếp hạng ở đây giống hệt cách nhóm em đã đo trên tập test. Vì vậy con số 54,9% không chỉ nằm trong báo cáo, mà gắn với đúng màn hình này.
>
> Bên phải là hàng đợi của người duyệt. Mỗi ca đi từ chờ xem, đang xem, tới đã duyệt, hoặc chuyển lên cấp trên. Muốn đóng ca thì phải ghi quyết định. Ai làm, lúc nào, quyết định gì đều nằm trong nhật ký không sửa được.

**Dẫn sang:** "Nhìn lại cả hệ thống, dự án đã đạt được gì? Em xin mời bạn Chưởng tổng kết."

---

## Slide 25. Kết luận

**Chưởng, 1:50.** *[Chỉ lần lượt bốn ô số. Khi nói hạn chế thì nhìn thầy cô, nói thẳng.]*

### Bóc tách slide

| Trên slide | Bằng chứng đứng sau |
|---|---|
| 3,51× | Slide 9: ba lần đo mỗi mức, trên EC2. |
| 1,00–1,02 | Slide 13, 14: O/E trên tập test. |
| 5/8 | Năm loại lỗi đã gặp thật: troponin đọc thành thiếu; kiểm tra nguồn gốc lệch nhau, Gold bị chặn ngày 29/11; hai mô hình chênh ít hơn độ dao động giữa các fold; trọng số lớp làm hỏng xác suất; dữ liệu trôi theo năm. |
| 54,9% | Slide 21: tập test P1, năng lực duyệt 10%. |
| Hạn chế | Một bệnh viện, EMR mới hai mức, P2 còn thấp, sự cố dữ liệu là mô phỏng, chưa có bác sĩ dùng thử. |

### Lời thuyết trình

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

### Nếu thầy hỏi sâu

- **Đóng góp chính của nhóm là gì?** Không phải thuật toán mới, mà là một hệ thống trọn vẹn từ dữ liệu thô tới người duyệt, trong đó mỗi loại lỗi có một phép đo riêng để bắt.
- **Kiểm thử ra sao?** 228 ca kiểm thử tự động, chạy ngày 22/12, đạt cả 228. Chúng phủ nhãn, đặc trưng, rò rỉ, mô hình, giám sát và API.
- **Đã dùng ở bệnh viện chưa?** Chưa. Đây là nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.
