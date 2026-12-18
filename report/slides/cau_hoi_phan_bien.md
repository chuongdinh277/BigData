# 20 câu hỏi phản biện HeartGuard AI, Nhóm 11

Đây là những câu hỏi một hội đồng có chuyên môn dễ hỏi nhất: không hỏi "là gì", mà hỏi "vì sao", "nếu thì sao", và "lấy gì chứng minh".

Mỗi câu gồm bốn phần:
- **Thầy muốn kiểm tra gì:** câu hỏi đang thử điều gì ở nhóm.
- **Ý trả lời:** những ý cần nói.
- **Câu chốt:** câu kết để lại ấn tượng.
- **Người trả lời:** bạn phụ trách phần đó.

**Cách trả lời chung:**
- Trả lời trong 30–60 giây.
- Đi theo bốn bước: thừa nhận vấn đề → nhóm làm gì → bằng chứng (con số) → giới hạn còn lại.
- Thừa nhận giới hạn một cách chủ động được đánh giá cao hơn chối.

---

## Phần A. Kiến trúc hệ thống

### Câu 1. Ứng dụng web chỉ chạy trên một máy EC2. Vậy dùng Spark và EMR có phải là "làm quá" không?

**Thầy muốn kiểm tra:** nhóm chọn công nghệ vì cần, hay vì muốn có tên công nghệ trong báo cáo.

**Ý trả lời:**
- Hai nửa hệ thống có tải khác nhau hoàn toàn.
- Nửa pipeline phải đọc chartevents **433 triệu dòng** và labevents **158 triệu dòng**. Nhóm đã thử pandas trên máy 32 GB: **hết bộ nhớ sau 245 giây**.
- Nửa phục vụ chỉ dự đoán từng ca, nên một máy là đủ. Nhóm cố ý **không** dùng Spark ở đó.
- EMR không chạy thường trực: chỉ bật khi cần đo hoặc chạy lại, rồi tắt ngay để tiết kiệm chi phí.

**Câu chốt:** "Nhóm em dùng công cụ lớn đúng chỗ cần, và dùng công cụ nhỏ ở chỗ không cần."

**Người trả lời:** Hùng.

### Câu 2. Vì sao hai nửa hệ thống chỉ giao tiếp qua S3 mà không gọi API trực tiếp cho nhau?

**Thầy muốn kiểm tra:** nhóm có hiểu về tách rời thành phần (decoupling) và cách cô lập lỗi không.

**Ý trả lời:**
- Nếu web gọi thẳng phần huấn luyện thì phần huấn luyện hỏng sẽ kéo sập cả web.
- Qua S3, gói mô hình là một **sản phẩm bất biến** có phiên bản và mã băm. API chỉ cần đọc gói đã được kiểm.
- Phần huấn luyện có thể tắt hoàn toàn (EMR tắt sau khi chạy) mà web vẫn chạy.
- Đổi gói mới bằng biến MODEL_VERSION. Quay lui về gói cũ ngay lập tức vì gói cũ vẫn nằm trên S3.

**Câu chốt:** "S3 là hợp đồng giữa hai nửa: bên này viết, bên kia đọc, không bên nào phụ thuộc bên kia còn sống."

**Người trả lời:** Chưởng.

### Câu 3. Kiểm mã SHA256 khi nạp mô hình có thật sự cần không, khi chính nhóm tự tải gói lên S3?

**Thầy muốn kiểm tra:** nhóm có nghĩ đến an toàn chuỗi cung ứng mô hình (supply chain) không, hay chỉ làm cho có.

**Ý trả lời:**
- Mã băm chống ba tình huống thật:
  1. tải lên bị dở dang;
  2. ai đó vô tình ghi đè một tệp trong gói;
  3. tệp mô hình bị sửa có chủ đích.
- Với mô hình y tế, nạp nhầm một ngưỡng hay một bộ hiệu chuẩn là sai lệch xác suất cho mọi bệnh nhân **mà không có lỗi nào báo ra**.
- Gói có 11 tệp; cổng D kiểm đủ tệp và đúng mã băm trước khi phát hành, API kiểm lại một lần nữa trước khi nạp.
- API truy cập S3 bằng IAM Role, không có khoá bí mật nào nằm trong mã hay trong container.

**Câu chốt:** "Một mô hình y tế bị sai im lặng nguy hiểm hơn một mô hình không chạy."

**Người trả lời:** Chưởng.

### Câu 4. Vì sao tách dữ liệu thành bảy tầng? Đó có phải là nhân bản dữ liệu, tốn chỗ không?

**Thầy muốn kiểm tra:** nhóm có hiểu lý do của kiến trúc medallion, hay chỉ làm theo mẫu.

**Ý trả lời:**
- Mỗi tầng có một vai trò mà tầng khác không thay được:
  - Bronze giữ bản gốc, chỉ đọc: lỗi ở đâu cũng quay về được.
  - Silver là Parquet có kiểu dữ liệu đúng, đọc nhanh.
  - Gold là dữ liệu cho mô hình, chỉ ghi khi qua cổng chất lượng.
- Chính tầng Bronze đã cứu nhóm khi phát hiện lỗi troponin: nhóm quay về dữ liệu gốc và xây lại Dataset v1.1, không phải tải lại.
- Về dung lượng: chuyển sang Parquet còn **giảm** từ 6,2 xuống 3,5 GB. Lưu trữ S3 rẻ hơn nhiều so với công sức tải lại hay mất dấu vết.

**Câu chốt:** "Tầng dữ liệu là bảo hiểm cho những lỗi nhóm em chưa biết sẽ gặp, và nhóm em đã thật sự dùng đến nó."

**Người trả lời:** Hùng.

### Câu 5. Spark chỉ nhanh 3,51 lần trên 8 lõi. Vì sao không đạt 8 lần, và có cách nào làm tốt hơn không?

**Thầy muốn kiểm tra:** nhóm hiểu giới hạn của xử lý song song, hay chỉ báo cáo con số.

**Ý trả lời:**
- Theo định luật Amdahl, phần chạy tuần tự (đọc metadata tệp, lập kế hoạch truy vấn, ghi kết quả) chiếm khoảng **18%**. Phần đó giới hạn tốc độ tối đa dù thêm bao nhiêu lõi.
- Weak scaling còn 61% ở 8 lõi, do chi phí trao đổi dữ liệu giữa các luồng (shuffle).
- Nhóm đo được tối ưu nào có tác dụng: tắt broadcast làm job **chậm 28%**; tắt AQE gần như không ảnh hưởng.
- Hướng cải thiện: giảm shuffle bằng cách phân vùng sớm theo khoá join; trên EMR thêm node thì đỡ tranh chấp bộ nhớ (1 lên 2 node nhanh 1,65 lần).

**Câu chốt:** "Nhóm em không chỉ đo được tốc độ, mà giải thích được vì sao nó dừng ở đó."

**Người trả lời:** Hùng.

### Câu 6. Bảng nhật ký duyệt "chỉ cho thêm" — vì sao phải chặn bằng trigger trong cơ sở dữ liệu mà không chặn ở API?

**Thầy muốn kiểm tra:** nhóm có hiểu về phòng thủ nhiều lớp và trách nhiệm giải trình trong y tế không.

**Ý trả lời:**
- Chặn ở API chỉ chặn được người đi qua API. Người có quyền vào thẳng PostgreSQL, hoặc một đoạn mã lỗi sau này, vẫn sửa xoá được.
- Trigger nằm ngay trong cơ sở dữ liệu, chặn cả UPDATE và DELETE viết tay, nên **dấu vết không thể bị xoá** từ bất kỳ đường nào.
- Dự đoán, ca duyệt và nhật ký được ghi trong **một giao dịch**: hoặc ghi đủ cả ba, hoặc không ghi gì, không có trạng thái nửa vời.
- Trong y tế, câu hỏi "ai đã quyết định gì, lúc nào, dựa trên dự đoán nào" phải luôn trả lời được.

**Câu chốt:** "Nhật ký mà sửa được thì không còn là nhật ký."

**Người trả lời:** Chiến.

### Câu 7. Nếu dữ liệu đầu vào lúc chạy thật được tính khác với lúc huấn luyện thì sao? Nhóm chống lệch giữa huấn luyện và phục vụ thế nào?

**Thầy muốn kiểm tra:** nhóm có biết lỗi training–serving skew, một lỗi rất phổ biến khi đưa mô hình ra thực tế.

**Ý trả lời:**
- API dùng **chính thư viện trustworthy_ai** của bước đánh giá: hiệu chuẩn, gắn cờ, conformal, giải thích đều chạy cùng một mã. Không có bản viết lại.
- Danh sách đặc trưng, ngưỡng và quy tắc gắn cờ nằm **trong gói mô hình**, không được viết cứng trong API.
- API từ chối đầu vào có trường lạ hoặc giá trị vô hạn (lỗi 422). Giá trị nằm ngoài phân phối huấn luyện thì bị gắn cờ OUT_OF_DISTRIBUTION.
- **Giới hạn còn lại:** API nhận đặc trưng đã tổng hợp, chưa nối trực tiếp với hệ thống bệnh án điện tử. Khi tích hợp thật, phần tính đặc trưng cũng phải dùng chung mã với pipeline.

**Câu chốt:** "Chỗ nào có thể dùng chung mã, nhóm em dùng chung; chỗ chưa làm được, nhóm em ghi rõ là hạn chế."

**Người trả lời:** Chiến.

### Câu 8. Hệ thống chịu được bao nhiêu người dùng? Nếu cả bệnh viện dùng thì kiến trúc này có còn đúng không?

**Thầy muốn kiểm tra:** khả năng nhìn xa hơn bản demo.

**Ý trả lời:**
- Dự đoán một ca chỉ là chạy mô hình cây trên một dòng, rất nhẹ. Nút cổ chai sẽ là cơ sở dữ liệu và việc ghi nhật ký, không phải mô hình.
- Vì API **không giữ trạng thái** (mô hình đọc từ S3, dữ liệu ở PostgreSQL), có thể chạy nhiều bản API sau một bộ cân bằng tải mà không cần sửa thiết kế.
- Nhóm đã có sẵn giới hạn tần suất và xác thực ở API.
- **Thừa nhận:** nhóm chưa đo tải phía phục vụ (load test); bản hiện tại là một máy. Mở rộng thật cần PostgreSQL được quản lý (như RDS) và đăng nhập SSO của bệnh viện.

**Câu chốt:** "Thiết kế đã sẵn để mở rộng theo chiều ngang; còn đo tải thực tế là việc tiếp theo."

**Người trả lời:** Chưởng.

---

## Phần B. Dữ liệu và quy trình

### Câu 9. Lỗi troponin làm mất 31,2% phép đo, nhưng mô hình vẫn có chỉ số đẹp. Vậy có thể còn lỗi khác mà nhóm chưa phát hiện không?

**Thầy muốn kiểm tra:** sự trung thực, và nhóm có cơ chế phát hiện lỗi một cách hệ thống hay chỉ gặp may.

**Ý trả lời:**
- **Có thể còn.** Đây chính là bài học lớn nhất của nhóm: chỉ số hiệu năng không đủ để biết dữ liệu đúng.
- Nhóm không dựa vào may mắn mà dựa vào kiểm tra có hệ thống:
  - soát tỷ lệ thiếu từng xét nghiệm so với kỳ vọng lâm sàng;
  - kiểm khoảng giá trị sinh lý;
  - kiểm mỗi đặc trưng truy được về cột nguồn.
- Lỗi troponin được phát hiện chính nhờ bước soát tỷ lệ thiếu, không phải nhờ AUC.
- Sau khi sửa, nhóm thêm test vào CI để lỗi này không thể quay lại.

**Câu chốt:** "Nhóm em không dám nói là hết lỗi, nhưng có quy trình để lỗi lộ ra, và đã chứng minh quy trình đó bắt được lỗi thật."

**Người trả lời:** Chưởng.

### Câu 10. Làm sao chứng minh mô hình không bị rò rỉ thông tin từ tương lai?

**Thầy muốn kiểm tra:** hiểu biết về leakage, lỗi phổ biến nhất trong mô hình y tế dùng hồ sơ bệnh án.

**Ý trả lời:** nhóm chặn rò rỉ ở bốn chỗ.
1. **Mốc dự đoán cố định:** P1 dự đoán tại 24 giờ sau nhập viện; chỉ dùng dữ liệu ghi nhận **trước** mốc đó.
2. **Cột bị cấm:** các cột lộ kết cục như thời điểm tử vong hay loại xuất viện bị loại; cổng A kiểm không có cột cấm trong Gold.
3. **Chia theo bệnh nhân:** cùng một người không thể nằm ở cả train lẫn test.
4. **Cổng nghi ngờ:** ROC-AUC trên 0,95 là cổng B chặn, vì kết quả quá tốt so với y văn thường là dấu hiệu rò rỉ.

Thêm vào đó, tập test bị khoá và chỉ mở đúng một lần ở cuối, nên nhóm không thể vô tình tinh chỉnh theo test.

**Câu chốt:** "Rò rỉ không được chống bằng một lần kiểm tra, mà bằng thiết kế ngay từ đầu."

**Người trả lời:** Khoẻ.

### Câu 11. MIMIC-IV chỉ là dữ liệu một bệnh viện ở Mỹ. Kết quả có ý nghĩa gì với bệnh viện Việt Nam?

**Thầy muốn kiểm tra:** nhóm có nhận thức về giới hạn khả năng khái quát.

**Ý trả lời:**
- **Thừa nhận thẳng:** con số AUC 0,856 **không** chuyển thẳng sang bệnh viện khác được. Dân số, quy trình xét nghiệm và cách ghi chép đều khác.
- Chính thí nghiệm drift của nhóm cho thấy điều đó: **cùng một bệnh viện**, chỉ khác giai đoạn, xác suất đã lệch (O/E 1,26).
- Cái chuyển được là **phương pháp**: khung tám lớp kiểm chứng, quy trình hiệu chuẩn lại, giám sát drift. Đó là những thứ một bệnh viện mới cần để biết mô hình có dùng được ở chỗ họ không.
- Hướng tiếp theo: kiểm định ngoài trên eICU (nhiều bệnh viện); với bệnh viện mới thì hiệu chuẩn lại trên dữ liệu địa phương trước khi dùng.

**Câu chốt:** "Nhóm em không bán một con số AUC, mà bán một quy trình để biết con số đó có còn đúng ở nơi khác không."

**Người trả lời:** Chưởng.

### Câu 12. Vì sao chọn mốc dự đoán là 24 giờ sau nhập viện? Sao không dự đoán ngay lúc nhập viện cho sớm hơn?

**Thầy muốn kiểm tra:** sự đánh đổi giữa thông tin và tính kịp thời trong thiết kế bài toán.

**Ý trả lời:**
- **Đánh đổi:** dự đoán càng sớm thì càng ít dữ liệu. Lúc mới nhập viện, nhiều xét nghiệm then chốt như creatinine, BUN, troponin chưa có kết quả.
- Sau 24 giờ, phần lớn xét nghiệm cơ bản đã có, mà vẫn còn đủ thời gian để can thiệp trong đợt nằm viện.
- Mốc cố định cũng giúp chống rò rỉ: mọi đặc trưng đều được cắt đúng ở một thời điểm rõ ràng.
- Ngay cả ở 24 giờ vẫn có ca thiếu xét nghiệm. Thí nghiệm của nhóm cho thấy ca thiếu thường là ca nhẹ (tử vong 2,5% so với 4,9%), nên hệ thống gắn cờ các ca thiếu xét nghiệm then chốt.

**Câu chốt:** "Mốc 24 giờ là điểm cân bằng giữa đủ thông tin để đúng và đủ sớm để có ích."

**Người trả lời:** Khoẻ.

---

## Phần C. Mô hình và độ tin cậy

### Câu 13. XGBoost chỉ hơn LightGBM 0,002 PR-AUC. Vậy chọn mô hình nào thì có khác gì nhau?

**Thầy muốn kiểm tra:** tư duy thống kê khi so sánh mô hình.

**Ý trả lời:**
- Đúng là 0,002 trên một tập thì quá nhỏ để quyết định. Vì thế nhóm **không** chọn bằng con số đó.
- Luật chọn được viết **trước khi xem kết quả**: bootstrap ghép cặp 1.000 lần, lấy mẫu theo bệnh nhân. Mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy 95% của chênh lệch không chứa 0.
- Ở P1, chênh lệch so với mô hình thay thế là **+0,0079**, khoảng tin cậy [0,0038; 0,0117], không chứa 0, nên việc chọn có căn cứ.
- Nếu khoảng tin cậy chứa 0, luật buộc nhóm chọn mô hình đơn giản hơn.

**Câu chốt:** "Luật chọn viết trước giúp nhóm em không tự lừa mình bằng một con số may mắn."

**Người trả lời:** Khoẻ.

### Câu 14. Dữ liệu mất cân bằng nặng (tử vong chỉ 4,86%), sao nhóm lại không dùng trọng số lớp hay SMOTE?

**Thầy muốn kiểm tra:** hiểu sâu sự khác nhau giữa xếp hạng tốt và xác suất đúng.

**Ý trả lời:**
- Trọng số lớp và SMOTE làm mô hình "tưởng" ca dương phổ biến hơn thực tế, nên **thổi phồng xác suất**.
- Nhóm đã thử: trọng số lớp làm Brier **tăng 2 đến 4 lần**. Bác sĩ có thể thấy 40% trong khi thực tế chỉ khoảng 10%.
- Mất cân bằng là vấn đề của **quyết định**, không phải của **xác suất**. Nhóm xử lý nó ở đúng chỗ:
  - đánh giá bằng PR-AUC thay vì chỉ accuracy;
  - đặt ngưỡng theo F1 và theo độ nhạy tối thiểu 0,80;
  - cắt hàng đợi theo năng lực người duyệt.

**Câu chốt:** "Nhóm em giữ xác suất trung thực, và xử lý mất cân bằng ở bước ra quyết định."

**Người trả lời:** Hà.

### Câu 15. SHAP chỉ giải thích mô hình, không giải thích bệnh. Lấy gì để bác sĩ tin lời giải thích?

**Thầy muốn kiểm tra:** phân biệt giữa "giải thích mô hình" và "nhân quả lâm sàng".

**Ý trả lời:**
- **Đồng ý hoàn toàn:** SHAP cho biết mô hình dựa vào đâu, **không** nói yếu tố đó gây ra bệnh. Nhóm không trình bày nó như quan hệ nhân quả.
- Thứ nhóm kiểm được là lời giải thích có **trung thực với mô hình** và **ổn định** không, qua bốn phép thử:
  1. tính cộng khớp đến 10⁻³;
  2. ổn định giữa năm mô hình (Spearman 0,97);
  3. che năm yếu tố hàng đầu làm dự đoán đổi gấp 6,1 lần so với che ngẫu nhiên;
  4. 35/41 cặp cùng chiều y văn.
- Với các yếu tố ngược chiều, nhóm không giấu mà phân tích: thử ép mô hình đúng chiều y văn thì PR-AUC giảm, chứng tỏ chiều ngược mang thông tin. Có 3 cột creatinine nhóm chưa giải thích được và **đánh dấu cần bác sĩ xác nhận**.

**Câu chốt:** "Lời giải thích là gợi ý để bác sĩ kiểm tra, không phải kết luận thay bác sĩ."

**Người trả lời:** Khoẻ.

### Câu 16. Conformal bảo đảm độ phủ 90%. Bảo đảm đó dựa trên giả định gì, và giả định đó có bị phá không?

**Thầy muốn kiểm tra:** hiểu giới hạn lý thuyết của phương pháp, không chỉ dùng thư viện.

**Ý trả lời:**
- Bảo đảm của conformal dựa trên giả định **dữ liệu hoán đổi được**: dữ liệu mới đến từ cùng phân phối với dữ liệu hiệu chỉnh.
- **Drift phá giả định đó.** Thí nghiệm của nhóm cho thấy dữ liệu các năm sau khác hẳn (AUC phân biệt 0,99), nên độ phủ trên dữ liệu mới không còn được bảo đảm.
- Nhóm dùng Mondrian, tính ngưỡng **riêng cho từng lớp**, để lớp tử vong hiếm không bị bỏ rơi: độ phủ 90,0% lớp sống, 89,8% lớp tử vong.
- Vì vậy conformal phải đi cùng giám sát drift. Khi phát hiện drift, phải hiệu chuẩn lại cả xác suất lẫn ngưỡng conformal.

**Câu chốt:** "Bảo đảm thống kê nào cũng có điều kiện; nhóm em giám sát chính điều kiện đó."

**Người trả lời:** Hà.

### Câu 17. Gắn cờ nhiều quá thì bác sĩ bị quá tải và bỏ qua cảnh báo. Nhóm xử lý "mệt mỏi vì cảnh báo" thế nào?

**Thầy muốn kiểm tra:** góc nhìn hệ thống người–máy, không chỉ thuật toán.

**Ý trả lời:**
- Đây là lý do nhóm **kiểm định từng lý do gắn cờ** thay vì cứ thêm cờ: kết quả ở P1 chỉ 2/6 lý do thật sự tách được ca bị dự đoán kém. Cờ vô ích là nhiễu, làm bác sĩ mất niềm tin.
- Hàng đợi được cắt theo **năng lực người duyệt**, không theo ngưỡng F1: bệnh viện quyết định xem được bao nhiêu phần trăm ca, hệ thống xếp ưu tiên trong phạm vi đó.
- Hiệu quả đo được: xem 10% số ca bắt được **54,9%** ca tử vong; xem 20% bắt được gần 70%.

**Câu chốt:** "Nhóm em thiết kế hệ thống theo sức của con người, chứ không bắt con người theo hệ thống."

**Người trả lời:** Hà.

### Câu 18. Kiểm tra công bằng trên 13 trục nhóm, mà nhóm lại ra kết luận rằng chênh lệch không phải do chủng tộc. Có phải đang biện hộ cho mô hình không?

**Thầy muốn kiểm tra:** sự nghiêm túc khi phân tích công bằng; tránh vừa phát hiện sai vừa che giấu.

**Ý trả lời:**
- Nhóm làm theo ba bước: **đo, lọc nhiễu, tìm nguyên nhân**.
- **Lọc nhiễu:** so hàng chục nhóm cùng lúc chắc chắn có nhóm "khác biệt" do may rủi. Hiệu chỉnh Holm đưa 42 cờ thô còn **6**.
- **Nguyên nhân:** nhóm "chủng tộc UNKNOWN" có tử vong **gấp 3,4 lần**. Đây là ca cấp cứu nặng không kịp ghi thông tin, tức là dấu vết của **quy trình ghi chép**, không phải một nhóm dân số.
- Nhóm **không bỏ qua** chênh lệch đó: nó được ghi vào báo cáo và các ca liên quan được gắn cờ. Với P2, nhóm thừa nhận mô hình kém hơn ở người cao tuổi (0,649 so với 0,717) do rủi ro cạnh tranh với tử vong, và ghi rõ là giới hạn của thiết kế nhãn.

**Câu chốt:** "Tìm ra nguyên nhân không phải để bào chữa, mà để biết phải sửa ở đâu: ở mô hình hay ở dữ liệu."

**Người trả lời:** Chiến.

### Câu 19. Phát hiện drift rồi, tại sao không huấn luyện lại ngay cho chắc?

**Thầy muốn kiểm tra:** tư duy vận hành và chi phí–lợi ích.

**Ý trả lời:**
- Nhóm đã **thử cả ba** trên dữ liệu 2020–2022:
  - giữ nguyên: O/E **1,26**;
  - chỉ hiệu chỉnh lại xác suất: **1,16**;
  - huấn luyện lại: **1,20**.
- Hiệu chỉnh rẻ hơn, nhanh hơn, cần ít nhãn mới hơn, mà lại tốt hơn. Lý do: khả năng xếp hạng vẫn tốt (AUC 0,83); cái hỏng là **tỷ lệ nền** thay đổi (tử vong tăng từ 3,8% lên 8%).
- Huấn luyện lại cần nhiều nhãn mới. Ở P3, nhãn 90 ngày phải chờ ba tháng mới có, nên càng khó.
- Luật trong trang giám sát: lệch xác suất thì hiệu chỉnh; AUC giảm thật mới huấn luyện lại; thiếu nhãn thì thu thêm kết cục trước.

**Câu chốt:** "Biết drift chưa đủ; phải biết loại drift nào thì chữa bằng cách nào, và nhóm em đo được điều đó."

**Người trả lời:** Chiến.

---

## Phần D. Ý nghĩa và trách nhiệm

### Câu 20. Nếu mô hình đánh giá sai và bệnh nhân gặp chuyện, ai chịu trách nhiệm? Hệ thống của nhóm giải quyết điều này thế nào?

**Thầy muốn kiểm tra:** nhận thức đạo đức và vị trí của AI trong y tế. Đây thường là câu cuối của hội đồng.

**Ý trả lời:**
- Nguyên tắc thiết kế: **mô hình không tự kết luận ca nào.** Đóng ca bắt buộc có người duyệt; chuyển sai luồng trả lỗi 409.
- Hệ thống là **công cụ hỗ trợ ưu tiên**, quyết định cuối cùng thuộc về bác sĩ. Hệ thống giúp bác sĩ biết nên nhìn ca nào trước và vì sao.
- Mỗi quyết định được ghi vào nhật ký không sửa xoá được: dự đoán nào, phiên bản mô hình nào, ai duyệt, lúc nào. Khi có sự cố, có đủ dấu vết để xem lại.
- Hệ thống **tự nói ra khi nó không chắc**: cờ độ tin cậy thấp, tập conformal mơ hồ, thiếu xét nghiệm, ngoài phân phối.
- **Thừa nhận:** người duyệt trong dự án chưa phải bác sĩ thật. Trước khi dùng thật cần thử nghiệm lâm sàng và phê duyệt theo quy định.

**Câu chốt:** "Một mô hình y tế tốt không phải mô hình không bao giờ sai, mà là mô hình biết khi nào mình có thể sai và để lại dấu vết khi sai."

**Người trả lời:** Chưởng.

---

## Bảng phân công trả lời

| Người | Câu phụ trách |
|---|---|
| Chưởng | 2, 3, 8, 9, 11, 20 |
| Hùng | 1, 4, 5 |
| Khoẻ | 10, 12, 13, 15 |
| Hà | 14, 16, 17 |
| Chiến | 6, 7, 18, 19 |

**Mẹo:**
- Nếu câu hỏi chạm nhiều phần, người phụ trách trả lời chính, rồi mời bạn khác bổ sung một câu.
- Câu nào có ý "thừa nhận" thì nói phần thừa nhận **trước**, giọng bình tĩnh. Hội đồng đánh giá cao nhóm biết giới hạn của mình.
