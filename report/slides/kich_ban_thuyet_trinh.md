# Kịch bản thuyết trình HeartGuard AI, Nhóm 11

Đây là lời nói hoàn chỉnh cho từng slide, viết để mỗi bạn đọc thành tiếng và tập theo.

- Chữ trong ngoặc vuông *[như thế này]* là chỉ dẫn cách nói, không đọc ra.
- Chữ **in đậm** là chỗ cần nhấn giọng và nói chậm lại.
- Mỗi slide ghi sẵn thời lượng; tổng khoảng 30 phút.

## Hướng dẫn chung cho cả nhóm

1. **Tốc độ:** khoảng 130 từ mỗi phút, chậm hơn lúc nói chuyện bình thường. Đọc tới con số in đậm thì ngừng nửa giây trước khi nói số, để người nghe kịp chú ý.
2. **Nhìn người nghe, không nhìn màn hình.** Chỉ quay lại màn hình khi có chỉ dẫn *[chỉ vào …]*, chỉ xong thì quay lại nhìn thầy cô.
3. **Xưng hô:** gọi "thầy cô", xưng "em" khi nói phần mình làm, xưng "nhóm em" khi nói việc chung.
4. **Mỗi slide đi theo bốn nhịp:** vấn đề là gì → nhóm em làm thế nào → kết quả ra sao → ý nghĩa là gì. Câu cuối mỗi slide luôn là câu chốt ý nghĩa; nói câu đó chậm và rõ nhất.
5. **Chuyển người nói:** người đang nói đọc câu chuyển rồi bước lùi; người sau bước lên và mở đầu bằng "Dạ, em xin trình bày…". Không để khoảng lặng quá 2 giây.
6. **Nếu quên lời:** nhìn câu "→" ở cuối slide, nói lại ý đó bằng lời của mình rồi chuyển tiếp. Không cần thuộc từng chữ; chỉ cần nhớ thứ tự ý và các con số in đậm.
7. **Tập:** mỗi bạn đọc phần của mình to thành tiếng ít nhất ba lần, có bấm giờ. Cả nhóm tập nối một lượt trọn vẹn trước buổi thuyết trình.

## Cách nói để vừa thể hiện khối lượng công việc, vừa cho thấy cái hay, vừa dễ hiểu

Kịch bản bên dưới đã viết theo năm kỹ thuật sau. Khi tập, mỗi bạn kiểm xem phần của mình đã đủ năm điểm chưa.

1. **Nói "nhóm em đã làm gì", không nói "hệ thống có gì".**
   - Đừng nói: "Hệ thống có cổng kiểm tra chất lượng."
   - Nói: "Em viết cổng kiểm tra, và nó đã chặn thật hai sự cố."
   - Động từ chủ động như *em viết, em thử, em đo, em phát hiện, em sửa* chính là cách để thầy thấy khối lượng công việc.
2. **Kể cả cái khó và cái đã thử nhưng không được.** Đây là chỗ thể hiện tâm huyết rõ nhất. Ví dụ trong kịch bản:
   - "em đã thử trọng số lớp nhưng Brier tăng 2 đến 4 lần";
   - "thử bốn cách điền thiếu nhưng không cách nào cứu được";
   - "chỉ hai trong sáu cờ có tác dụng".
   Người nghe tin một nhóm dám nói điều không như ý hơn một nhóm chỉ khoe kết quả đẹp.
3. **Giải thích thuật ngữ bằng một câu đời thường ngay khi nhắc tới.** Ví dụ:
   - "hiệu chuẩn, tức là mô hình nói 30% thì thực tế phải khoảng 30%";
   - "drift, tức là bệnh viện thay đổi theo năm tháng";
   - "broadcast, tức là gửi sẵn bảng nhỏ tới mọi luồng".
   Người không học chuyên sâu vẫn theo kịp.
4. **Mỗi con số đi kèm một phép so sánh,** để người nghe biết số đó lớn hay nhỏ:
   - "54,9%, so với 10% nếu chọn ngẫu nhiên";
   - "gấp 7 lần đoán ngẫu nhiên";
   - "cao hơn thang điểm bác sĩ đang dùng 0,21".
   Số đứng một mình thì không ai nhớ.
5. **Câu cuối mỗi slide là "cái hay" của phần đó,** nói chậm, nhìn thầy cô. Ghép 15 câu cuối lại thành đúng thông điệp của cả dự án: **AUC cao chưa đủ; nhóm em xây hệ thống biết khi nào mình sai, và chứng minh điều đó trên dữ liệu thật.**

**Ba câu nên lặp lại**, ở slide 2, 5, 9 và 15, để cả hội đồng nhớ:
- "AUC không phát hiện được lỗi này."
- "Mô hình không được tự kết luận một ca bệnh."
- "Chạy thật trên dữ liệu thật, hạ tầng thật."

| # | Slide | Người nói | Thời gian |
|---|---|---|---|
| 1 | Trang bìa | Chưởng | 0:40 |
| 2 | Bài toán và yêu cầu | Chưởng | 2:00 |
| 3 | Kiến trúc hệ thống | Chưởng | 2:15 |
| 4 | Data lake trên S3 | Hùng | 2:15 |
| 5 | Lượt chạy và cổng chất lượng | Chưởng | 2:30 |
| 6 | Khả năng mở rộng | Hùng | 2:15 |
| 7 | Huấn luyện và chọn mô hình | Khoẻ | 2:30 |
| 8 | Hiệu chuẩn và ngưỡng | Hà | 2:00 |
| 9 | Khung tám lớp | Chưởng | 1:30 |
| 10 | Gắn cờ và hàng đợi duyệt | Hà | 2:30 |
| 11 | Giải thích dự đoán | Khoẻ | 2:30 |
| 12 | Nhóm bệnh nhân và thiếu dữ liệu | Chiến | 2:15 |
| 13 | Drift và giám sát | Chiến | 2:15 |
| 14 | API dự đoán | Chiến | 2:00 |
| 15 | Kết quả và đóng góp | Chưởng | 1:45 |

---

## Slide 1. Trang bìa

**Chưởng, 40 giây.** *[Đứng giữa, nhìn thầy cô, giọng chắc và rõ.]*

> Dạ, em kính chào thầy cô và các bạn. Em là Đinh Văn Quốc Chưởng, trưởng nhóm 11. Hôm nay nhóm em xin trình bày đề tài số 4: HeartGuard AI, một hệ thống dự đoán nguy cơ **đáng tin cậy** cho bệnh nhân suy tim, xây trên dữ liệu bệnh viện thật MIMIC-IV và pipeline Spark chạy trên AWS.
>
> *[Đưa tay giới thiệu các bạn.]* Nhóm em có năm thành viên: bạn Hùng, bạn Khoẻ, bạn Hà, bạn Chiến và em. Trong **bảy tuần**, nhóm em đã viết khoảng **mười bảy nghìn rưỡi dòng mã**, với **187 bài kiểm thử tự động**, và chạy thật trên hạ tầng AWS gồm S3, EC2 và cụm EMR. Mỗi bạn sẽ trực tiếp trình bày phần mình làm.

---

## Slide 2. Bài toán và các yêu cầu đặt ra

**Chưởng, 2 phút.**

> Trước khi bắt tay vào làm, nhóm em tự hỏi một câu: **mô hình phải như thế nào thì bác sĩ mới dám dùng?**
>
> *[Ngừng một nhịp.]* Hầu hết các bài toán dự đoán chỉ chạy theo chỉ số AUC. Nhưng AUC chỉ cho biết mô hình xếp hạng bệnh nhân có đúng không, chứ không cho biết con số xác suất đưa ra có đáng tin hay không. Vì vậy, bên cạnh độ chính xác, nhóm em đặt thêm ba yêu cầu.
>
> *[Chỉ vào ô đỏ.]* Thứ nhất, **xác suất phải đúng mức.** Nghĩa là nếu mô hình nói một bệnh nhân có nguy cơ 30%, thì trong thực tế khoảng 30% số bệnh nhân như vậy phải thật sự gặp biến cố.
>
> *[Chỉ vào ô xanh tím.]* Thứ hai, **phải giải thích được,** và lời giải thích phải được kiểm chứng, chứ không chỉ vẽ một biểu đồ cho đẹp.
>
> *[Chỉ vào ô xanh lá.]* Thứ ba, **mô hình phải biết giới hạn của chính nó:** nó yếu ở nhóm bệnh nhân nào, giai đoạn nào, và ca nào thì phải nhường cho con người quyết định.
>
> *[Chỉ sang bảng bên phải.]* Nhóm em tự thiết kế ba bài toán trên các bệnh nhân suy tim:
> - P1 là tử vong trong viện, dự đoán tại thời điểm **24 giờ sau khi nhập viện**, với hơn **73 nghìn lượt** nhập viện.
> - P2 là tái nhập viện trong 30 ngày.
> - P3 là tử vong trong 90 ngày.
>
> Mỗi bài đều có một thang điểm lâm sàng mà bác sĩ đang dùng để so sánh.
>
> *[Chỉ vào sáu ô phía dưới.]* Với mỗi bệnh nhân, hệ thống không trả về một con số trơn, mà trả về **một thẻ tin cậy gồm sáu thành phần**: xác suất, mức nguy cơ, độ bất định, tập dự đoán, lý do cần xem lại, và năm yếu tố giải thích bằng tiếng Việt.
>
> *[Nói chậm.]* Nói cách khác, đề tài của nhóm em không chỉ đi tìm mô hình có AUC cao nhất, mà trả lời câu hỏi: **khi nào thì được phép tin mô hình.**

*[Câu chuyển.]* "Để làm được điều đó trên dữ liệu hàng trăm triệu dòng, nhóm em thiết kế kiến trúc như sau."

---

## Slide 3. Kiến trúc hệ thống

**Chưởng, 2 phút 15.**

> Kiến trúc của nhóm em chia hệ thống thành hai nửa, vì hai nửa này có nhu cầu tài nguyên rất khác nhau.
>
> *[Chỉ vào khung bên phải.]* Nửa bên phải là **phần xử lý theo lượt**: pipeline Spark đọc dữ liệu gốc, rồi huấn luyện và kiểm chứng mô hình. Phần này cần rất nhiều bộ nhớ nhưng chỉ chạy vài lần, nên nhóm em chạy trên máy EC2, hoặc bật cụm EMR khi cần rồi tắt ngay để tiết kiệm chi phí.
>
> *[Chỉ vào khung bên trái.]* Nửa bên trái là **phần phục vụ trực tuyến**: trang web, API và cơ sở dữ liệu, đóng gói bằng Docker trên một máy EC2. Phần này phải chạy liên tục nhưng tải nhẹ.
>
> *[Chỉ vào ô Data lake S3 ở giữa, nhấn giọng.]* Quyết định quan trọng nhất là: **hai nửa không bao giờ gọi trực tiếp nhau, mà chỉ gặp nhau ở S3.**
> - Pipeline ghi dữ liệu sạch lên S3.
> - Phần huấn luyện ghi gói mô hình lên S3.
> - API tải gói mô hình về và **kiểm tra mã băm SHA256** trước khi dùng; chỉ cần sai một byte là API từ chối nạp.
>
> Nhờ vậy, nếu phần huấn luyện có hỏng, trang web vẫn chạy bình thường bằng gói mô hình cũ.
>
> *[Chỉ sang sáu nguyên tắc.]* Sáu nguyên tắc bên phải là những điều nhóm em thống nhất từ ngày đầu và giữ suốt dự án. Ví dụ:
> - Dữ liệu bệnh nhân thật **không bao giờ rời khỏi S3**, vì MIMIC-IV có thoả thuận bảo mật dữ liệu.
> - Cùng một mã nguồn phải chạy được trên máy cá nhân, trên EC2 và trên cụm EMR.
>
> Mỗi lần có người đẩy mã lên, GitHub tự chạy **187 bài kiểm thử**.
>
> *[Nói chậm.]* Kết quả là muốn đổi mô hình, nhóm em chỉ cần đổi một biến cấu hình; và nếu có sự cố thì quay lại phiên bản cũ ngay lập tức. **Đây là một hệ thống vận hành được, chứ không chỉ là một notebook.**

*[Câu chuyển.]* "Tiếp theo, em xin mời bạn Hùng trình bày cách nhóm tổ chức dữ liệu trên S3."

---

## Slide 4. Tổ chức data lake trên S3

**Hùng, 2 phút 15.**

> Dạ, em xin trình bày phần tổ chức dữ liệu.
>
> *[Chỉ vào biểu đồ.]* Dữ liệu MIMIC-IV gốc nặng khoảng **10 GB** nén. Riêng bảng sinh hiệu chartevents đã có **433 triệu dòng**, bảng xét nghiệm labevents có **158 triệu dòng**. Với khối lượng này thì không thể mở bằng pandas hay Excel, nên em tổ chức dữ liệu thành các tầng theo kiến trúc medallion; tầng sau được sinh ra từ tầng trước.
>
> *[Chỉ vào từng dòng của bảng.]*
> - **Bronze** giữ nguyên bản gốc và chỉ được đọc. Dù sau này có sai ở đâu, nhóm em vẫn luôn quay về được dữ liệu gốc.
> - **Silver:** em viết job chuyển 11 bảng sang định dạng Parquet, với **kiểu dữ liệu khai báo trước cho từng cột**. Em không để Spark tự đoán kiểu, vì tự đoán vừa chậm vừa dễ sai: ví dụ một cột số có lẫn vài ô chữ sẽ bị đọc thành chuỗi.
> - Bảng xét nghiệm được **chia theo mã xét nghiệm**. Khi chỉ cần 20 loại xét nghiệm, Spark chỉ đọc đúng phần đó, thay vì quét cả 158 triệu dòng.
>
> *[Chỉ vào ô 6,2 → 3,5 GB.]* Chuyển sang Parquet giúp dung lượng giảm từ **6,2 xuống 3,5 GB** và đọc nhanh hơn nhiều.
>
> Tầng **Gold**, là dữ liệu cuối cùng để huấn luyện, chỉ được ghi khi đã qua cổng kiểm tra chất lượng. Bản chia tập và gói mô hình cũng nằm trên S3, có mã băm. Nhờ vậy, mọi con số trong báo cáo đều truy ngược được về đúng phiên bản dữ liệu đã tạo ra nó.
>
> *[Chỉ vào phễu phía dưới.]* Đây là phễu chọn bệnh nhân: từ **546 nghìn lượt nhập viện** của toàn bộ MIMIC-IV, nhóm em lọc theo mã bệnh suy tim, thời gian hợp lệ và tuổi trưởng thành, còn lại **hơn 80 nghìn lượt nhập viện của 31 nghìn bệnh nhân**.
>
> *[Nói chậm.]* Tóm lại, **dữ liệu được tổ chức để đọc nhanh, không thể bị sửa nhầm, và luôn truy được nguồn gốc.**

*[Câu chuyển.]* "Dữ liệu đi qua các tầng này theo từng lượt chạy có kiểm soát; em xin mời anh Chưởng trình bày."

---

## Slide 5. Lượt chạy và cổng chất lượng

**Chưởng, 2 phút 30.**

> Dạ. Mỗi lần chạy trên dữ liệu thật mất vài giờ. Nếu chạy hết rồi mới phát hiện lỗi thì mất trắng cả ngày. Vì vậy nhóm em chia quy trình thành **bốn lượt nối tiếp**.
>
> *[Chỉ lần lượt theo các ô từ trái sang phải.]*
> - Lượt A tạo dữ liệu Gold.
> - Lượt B huấn luyện và kiểm chứng.
> - Lượt C đo hiệu năng.
> - Lượt D mở tập kiểm tra cuối cùng, đúng một lần, rồi đóng gói.
>
> Sau mỗi lượt có một **cổng kiểm tra tự động**; lượt sau chỉ được chạy khi cổng trước đạt. Ví dụ, nếu mô hình có AUC cao bất thường, trên 0,95, thì cổng B nghi có rò rỉ dữ liệu và không cho đi tiếp.
>
> *[Chỉ vào hai ô đỏ bên trái, nhấn giọng.]* Điều em muốn thầy cô chú ý là: các cổng này **đã chặn thật hai sự cố.**
>
> Sự cố thứ nhất, ngày **29 tháng 11**, cổng chặn một lần ghi dữ liệu có đặc trưng không truy được nguồn; dữ liệu cũ được giữ nguyên.
>
> Sự cố thứ hai đáng nói hơn. *[Chỉ vào bảng xét nghiệm.]* Khi soát tỷ lệ dữ liệu thiếu, nhóm em thấy xét nghiệm troponin, là chỉ số tổn thương cơ tim, thiếu nhiều bất thường. Lần ngược về dữ liệu gốc thì ra máy xét nghiệm ghi các kết quả quá thấp dưới dạng chữ, ví dụ "nhỏ hơn 0,01". Phiên bản đầu của pipeline đọc cột số nên hiểu nhầm đó là **chưa làm xét nghiệm**. Kết quả là mất **31,2% số phép đo troponin**.
>
> *[Ngừng một nhịp, nói chậm.]* Và điều quan trọng là: mô hình chạy trên dữ liệu lỗi đó **vẫn có chỉ số rất đẹp. Không có chỉ số hiệu năng nào phát hiện được lỗi này.**
>
> Nhóm em sửa ở phiên bản dữ liệu 1.1, khôi phục được **24.073 phép đo troponin**, và thêm bài kiểm thử tự động để lỗi này không bao giờ quay lại.
>
> Đây là bằng chứng đầu tiên cho thông điệp xuyên suốt của nhóm: **AUC cao chưa đủ; lỗi thật chỉ bị bắt nhờ quy trình kiểm tra.**

*[Câu chuyển.]* "Pipeline này chạy nhanh đến mức nào khi tăng tài nguyên, em xin mời bạn Hùng."

---

## Slide 6. Khả năng mở rộng

**Hùng, 2 phút 15.**

> Dạ. Nhóm em không muốn chỉ nói "Spark nhanh", mà muốn **đo cho thật**. Vì vậy em thiết kế năm phép đo; mỗi cấu hình chạy nhiều lần và lấy giá trị trung vị.
>
> *[Chỉ vào dòng đầu, chữ đỏ.]* Phép đo đầu tiên là đối chứng: em thử đọc bảng xét nghiệm bằng pandas trên một máy 32 GB. Máy **hết bộ nhớ sau 245 giây** và bị dừng. Đây chính là lý do thật sự để dùng Spark.
>
> *[Chỉ vào biểu đồ EC2.]* Thứ hai là strong scaling: giữ nguyên dữ liệu và tăng số lõi từ 1 lên 8. Thời gian giảm từ **678 giây xuống 193 giây**, tức nhanh **3,51 lần**. Không đạt 8 lần vì có những phần bắt buộc chạy tuần tự, như đọc tệp hay ghi kết quả. Theo định luật Amdahl, phần này chiếm khoảng 18%.
>
> Thứ ba là weak scaling: tăng dữ liệu theo số lõi. Hiệu suất còn **61%** ở 8 lõi, do chi phí trao đổi dữ liệu giữa các luồng.
>
> Thứ tư là thí nghiệm bỏ bớt tối ưu, để biết tối ưu nào thật sự có tác dụng. Tắt kỹ thuật broadcast, tức là gửi sẵn bảng nhỏ tới mọi luồng, làm job **chậm đi 28%**.
>
> *[Chỉ vào biểu đồ EMR.]* Thứ năm, trên cụm EMR, tăng từ 1 lên 2 node làm job nhanh **1,65 lần**.
>
> *[Chỉ vào ô Điểm nhấn.]* Và điểm em tâm đắc nhất: **cùng một mã nguồn chạy được trên laptop, trên EC2 và trên cụm EMR, chỉ cần đổi đúng một biến môi trường.**
>
> *[Nói chậm.]* Qua các phép đo này, nhóm em không chỉ chạy được Spark, mà **hiểu và đo được giới hạn của xử lý phân tán.**

*[Câu chuyển.]* "Khi đã có dữ liệu sạch, em xin mời bạn Khoẻ trình bày phần mô hình."

---

## Slide 7. Huấn luyện và chọn mô hình

**Khoẻ, 2 phút 30.**

> Dạ, em xin trình bày phần huấn luyện và chọn mô hình.
>
> Việc đầu tiên em làm là **chia dữ liệu theo bệnh nhân, chứ không theo lượt nhập viện.** Một bệnh nhân có thể nhập viện nhiều lần. Nếu chia theo lượt, cùng một người sẽ vừa nằm trong tập huấn luyện vừa nằm trong tập kiểm tra, và kết quả sẽ đẹp hơn thực tế. Tập kiểm tra được khoá lại và **chỉ mở đúng một lần** ở cuối dự án.
>
> *[Chỉ vào bảng bên trái.]* Em so sánh ba tầng ứng viên:
> - một mốc rất thấp để làm chuẩn;
> - các thang điểm lâm sàng mà bác sĩ đang dùng;
> - ba họ mô hình học máy là hồi quy logistic, XGBoost và LightGBM. Mỗi họ em thử ba cấu hình, trong đó có tinh chỉnh tự động bằng Optuna.
>
> *[Chỉ vào khung luật chọn, nhấn giọng.]* Điểm em muốn nhấn là: **luật chọn mô hình được viết ra trước khi xem kết quả.** Vì trên một tập kiểm tra, XGBoost chỉ hơn LightGBM có **0,002**, một khoảng chênh quá nhỏ để quyết định. Nên em dùng bootstrap ghép cặp **1.000 lần**, lấy mẫu theo bệnh nhân. Mô hình phức tạp hơn chỉ được chọn khi chắc chắn tốt hơn ở mức tin cậy 95%. Kết quả: XGBoost tốt hơn một cách có ý nghĩa thống kê, nên em chọn XGBoost.
>
> *[Chỉ vào bảng kết quả bên phải.]* Đây là kết quả trên tập kiểm tra, đủ bốn nhóm chỉ số mà đề bài yêu cầu. Với bài P1:
> - ROC-AUC đạt **0,856**;
> - PR-AUC đạt 0,344, **gấp 7 lần** đoán ngẫu nhiên;
> - sai số hiệu chuẩn ECE chỉ 0,005.
>
> *[Chỉ vào ô +0,21.]* So với thang điểm lâm sàng GWTG-HF trên cùng bệnh nhân, mô hình của nhóm em cao hơn **0,21 điểm AUC**.
>
> Bài P2 thấp nhất, vì tái nhập viện phụ thuộc nhiều vào yếu tố xã hội không có trong hồ sơ bệnh án.
>
> *[Nói chậm.]* Tóm lại, **mô hình được chọn bằng kiểm định thống kê, chứ không phải bằng một con số may mắn.**

*[Câu chuyển.]* "Mô hình xếp hạng tốt rồi, còn con số xác suất có đúng không, em xin mời bạn Hà."

---

## Slide 8. Hiệu chuẩn và ngưỡng nguy cơ

**Hà, 2 phút.**

> Dạ, em xin trình bày phần hiệu chuẩn xác suất.
>
> Hiệu chuẩn nghĩa là chỉnh lại con số xác suất cho khớp với thực tế. Cái khó là nó rất dễ tự lừa mình: nếu bộ hiệu chuẩn được chấm điểm trên chính dữ liệu nó vừa học, nó sẽ luôn trông hoàn hảo.
>
> *[Chỉ vào chuỗi bốn ô.]* Vì vậy em dùng kỹ thuật **cross-fit**: chia dữ liệu thành năm phần; mỗi lần học trên bốn phần và chấm trên phần còn lại. Em so ba phương pháp, rồi chọn phương pháp tốt nhất để đóng vào gói mô hình.
>
> *[Nhấn giọng.]* Một quyết định quan trọng: **nhóm em không dùng trọng số lớp,** dù đó là cách rất phổ biến khi dữ liệu mất cân bằng. Em đã thử, và trọng số lớp làm sai số Brier **tăng 2 đến 4 lần**. Nghĩa là bác sĩ có thể nhìn thấy nguy cơ 40% trong khi thực tế chỉ khoảng 10%. Với y tế, đó là điều không chấp nhận được.
>
> *[Chỉ vào biểu đồ.]* Kết quả là đường hiệu chuẩn gần như trùng với đường lý tưởng: độ dốc **1,02**, và tỷ số quan sát trên kỳ vọng ở cả ba bài nằm trong khoảng **1,00 đến 1,02**.
>
> *[Chỉ vào ba ô màu.]* Từ xác suất đã hiệu chuẩn, em đặt hai ngưỡng để chia ba mức nguy cơ thấp, trung bình và cao. Ngưỡng trung bình được chọn sao cho vẫn bắt được ít nhất **80% số ca nặng**, để không bỏ sót người bệnh.
>
> *[Nói chậm.]* Nhờ vậy, **con số trên màn hình của bác sĩ là xác suất thật, chứ không chỉ là điểm để xếp hạng.**

*[Câu chuyển.]* "Hiệu chuẩn là một trong tám lớp kiểm chứng của nhóm; em xin mời anh Chưởng trình bày toàn bộ khung này."

---

## Slide 9. Khung độ tin cậy tám lớp

**Chưởng, 1 phút 30.** *[Không đọc bảng; chỉ tay theo cột trái rồi sang cột Kết luận.]*

> Dạ. Đây là phần trung tâm của đề tài nhóm em.
>
> Nhóm em biến chữ "đáng tin cậy" thành **tám giả thuyết lỗi cụ thể**: dữ liệu bị đọc sai, rò rỉ thông tin, so sánh mô hình thiếu căn cứ, xác suất lệch, giải thích sai, bất công giữa các nhóm bệnh nhân, dữ liệu thay đổi theo thời gian, và người duyệt bị quá tải.
>
> Mỗi lớp có một phương pháp kiểm riêng, kết quả đo trên dữ liệu thật, và một thành viên chịu trách nhiệm.
>
> *[Chỉ vào cột Kết luận, nhấn giọng.]* Và kết quả là: **năm trong tám giả thuyết lỗi đã được xác nhận là có thật** trên MIMIC-IV. *[Ngừng một nhịp.]* Trong khi đó, **chỉ số AUC không phát hiện được lỗi nào trong số này.**
>
> Nhóm em không giấu các lỗi đó, mà biến chúng thành thiết kế của hệ thống: cờ cảnh báo, hàng đợi cho người duyệt, và khuyến nghị bảo trì. Các bạn sẽ trình bày những lớp quan trọng nhất.

*[Câu chuyển.]* "Em xin mời bạn Hà trình bày cách hệ thống xử lý những ca kém tin cậy."

---

## Slide 10. Gắn cờ và hàng đợi theo năng lực người duyệt

**Hà, 2 phút 30.**

> Dạ. Nguyên tắc của nhóm em là: **mô hình không bao giờ được tự kết luận một ca bệnh.**
>
> *[Chỉ vào bảng bên trái.]* Mỗi bệnh nhân được kiểm theo **tám lý do gắn cờ**, ví dụ nguy cơ cao, nằm sát ngưỡng, mô hình không chắc chắn, hay thiếu các xét nghiệm then chốt như creatinine và natri. Ca nào bị gắn cờ sẽ được đưa vào hàng đợi cho người duyệt.
>
> Nhưng em không mặc định cờ nào cũng có ích. Em **kiểm tra lại từng cờ**: nhóm ca bị gắn cờ có thật sự bị dự đoán kém hơn không? Kết quả khá bất ngờ: ở bài P1, **chỉ hai trong sáu lý do** thật sự có tác dụng.
>
> Ví dụ, cờ dựa trên độ chênh giữa năm mô hình lại không nhận ra được ca khó. Nên em bổ sung phương pháp **conformal**, cho biết ca nào mô hình không phân định được, với độ tin cậy được bảo đảm ở mức 90% cho cả nhóm sống lẫn nhóm tử vong.
>
> *[Chỉ vào biểu đồ, nói chậm.]* Và đây là con số em muốn thầy cô nhớ. Bác sĩ không thể xem hết mọi ca, nên hàng đợi được sắp theo mức ưu tiên. Trên tập kiểm tra, **khi bác sĩ chỉ cần xem 10% số ca do hệ thống xếp ưu tiên, họ đã bắt được 54,9% số ca tử vong.** *[Chỉ vào đường xám.]* Nếu chọn ngẫu nhiên thì chỉ được 10%. Xem 20% số ca thì bắt được gần 70%.
>
> *[Nói chậm.]* Như vậy, **hệ thống biết lúc nào phải nhường quyết định cho con người, và giúp người duyệt dồn sức vào đúng chỗ.**

*[Câu chuyển.]* "Khi bác sĩ mở một ca, họ sẽ thấy lời giải thích; em xin mời bạn Khoẻ."

---

## Slide 11. Giải thích dự đoán

**Khoẻ, 2 phút 30.**

> Dạ. Với mỗi bệnh nhân, hệ thống đưa ra **năm yếu tố ảnh hưởng nhiều nhất**, viết bằng tiếng Việt, tính bằng phương pháp SHAP.
>
> *[Chỉ vào luồng bốn ô phía trên.]* Một xét nghiệm có nhiều cột, như giá trị đầu, cuối, cao nhất, thấp nhất. Em gộp chúng lại thành một yếu tố, để bác sĩ đọc thấy "creatinine" thay vì bốn cột kỹ thuật.
>
> *[Nhấn giọng.]* Nhưng SHAP vẽ ra chưa chắc đã đúng, nên em kiểm chứng lời giải thích bằng **bốn phép thử**. *[Chỉ lần lượt vào bảng.]*
> 1. **Tính cộng:** tổng các đóng góp phải khớp đúng với dự đoán của mô hình.
> 2. **Ổn định:** năm mô hình huấn luyện riêng phải cho ra danh sách yếu tố gần giống nhau; độ tương quan đạt 0,97.
> 3. **Trung thực:** che năm yếu tố hàng đầu đi thì dự đoán thay đổi **gấp 6,1 lần** so với che ngẫu nhiên, chứng tỏ mô hình thật sự dựa vào các yếu tố đó.
> 4. **Hợp lý lâm sàng:** **35 trên 41** yếu tố tác động đúng chiều như y văn.
>
> *[Chỉ sang bảng bên phải.]* Với những yếu tố ngược chiều, em không bỏ qua mà phân tích từng trường hợp. Ví dụ với bicarbonate: giá trị ban đầu cao chưa nói lên điều gì, **tụt nhanh** mới là dấu hiệu xấu.
>
> *[Chỉ vào bảng dưới.]* Để chắc chắn, em thử ép mô hình phải đúng chiều y văn. Kết quả là độ chính xác giảm. Điều đó chứng tỏ **những chiều ngược kia mang thông tin thật, chứ không phải lỗi.**
>
> *[Nói chậm.]* Với nhóm em, **lời giải thích cũng phải được kiểm chứng như một kết quả khoa học, chứ không chỉ là hình minh hoạ.**

*[Câu chuyển.]* "Mô hình có công bằng với mọi nhóm bệnh nhân không, em xin mời bạn Chiến."

---

## Slide 12. Nhóm bệnh nhân và thiếu dữ liệu

**Chiến, 2 phút 15.**

> Dạ. Một mô hình tốt trên trung bình vẫn có thể kém với một nhóm bệnh nhân nào đó. Nên em đánh giá mô hình trên **13 cách chia nhóm**: giới tính, tuổi, chủng tộc, bảo hiểm, có nằm ICU hay không, và cả các tổ hợp như giới tính với tuổi.
>
> *[Chỉ vào bảng bên trái.]* Khi so hàng chục nhóm cùng lúc, sẽ có nhóm trông khác biệt chỉ do may rủi. Vì vậy em dùng phương pháp hiệu chỉnh Holm để lọc. Trên ba bài, **42 dấu hiệu chênh lệch ban đầu chỉ còn 6**, và cả 6 đều tìm được nguyên nhân.
>
> Ví dụ, nhóm bệnh nhân không ghi chủng tộc có tỷ lệ tử vong **cao gấp 3,4 lần** bình thường. Lý do là các ca cấp cứu nặng thường không kịp ghi đủ thông tin. Vậy đây là dấu hiệu của mức độ bệnh, không phải chuyện chủng tộc.
>
> *[Chỉ sang bảng bên phải.]* Phần thứ hai là thí nghiệm thiếu dữ liệu. Em cố tình che bớt dữ liệu theo nhiều cách khác nhau và phát hiện một điều quan trọng: **ca bị thiếu xét nghiệm thường là ca nhẹ,** tỷ lệ tử vong chỉ 2,5% so với 4,9% chung. Nên khi một ca nặng lại bị thiếu xét nghiệm, mô hình sẽ **đánh giá thấp nguy cơ** của ca đó.
>
> Em thử bốn cách điền dữ liệu thiếu khác nhau nhưng không cách nào khắc phục được. Vì vậy giải pháp của nhóm em là: **luôn gắn cờ** những ca thiếu xét nghiệm quan trọng để bác sĩ xem lại.
>
> *[Nói chậm.]* Như vậy, **mọi chênh lệch đều được đo, được lọc nhiễu, được giải thích, và được biến thành cảnh báo.**

*[Câu chuyển.]* "Dữ liệu còn thay đổi theo thời gian, em xin trình bày tiếp phần giám sát."

---

## Slide 13. Drift và giám sát sau triển khai

**Chiến, 2 phút 15.**

> Bệnh viện thay đổi theo năm tháng: cách mã hoá bệnh đổi, quy trình nhập viện đổi, bệnh nhân cũng khác đi. Hiện tượng này gọi là drift.
>
> *[Chỉ vào khung công thức.]* Em phát hiện drift bằng hai công cụ: chỉ số PSI cho từng đặc trưng, và một mô hình phân loại thử xem nó có phân biệt được dữ liệu cũ và mới không. Với PSI, em không dùng ngưỡng cố định như các tài liệu thường dùng, mà **mô phỏng 50 lần** để tính ngưỡng phù hợp với đúng cỡ dữ liệu, tránh báo động giả.
>
> *[Chỉ vào biểu đồ tỷ lệ tử vong.]* Em làm thí nghiệm: huấn luyện mô hình trên dữ liệu 2008 đến 2013, rồi đem dùng cho các năm sau. Tỷ lệ tử vong thực tế tăng từ khoảng 4% lên 8%.
>
> *[Nhấn giọng.]* Điều thú vị là mô hình phân loại phân biệt được dữ liệu cũ và mới gần như hoàn toàn, AUC **0,99**. Nhưng khả năng xếp hạng của mô hình dự đoán vẫn tốt, AUC **0,83**. Cái bị hỏng là **con số xác suất**: tỷ số quan sát trên dự đoán lên tới **1,26**.
>
> *[Chỉ vào biểu đồ O/E.]* Em so ba cách bảo trì:
> - giữ nguyên mô hình: **1,26**;
> - chỉ hiệu chỉnh lại xác suất: **1,16**;
> - huấn luyện lại từ đầu: **1,20**.
>
> **Cách rẻ nhất lại tốt nhất.**
>
> *[Chỉ vào bảng bên phải.]* Kết quả này được đưa thẳng vào trang giám sát của hệ thống: cứ mỗi 30 ca, hệ thống tự đánh giá và khuyến nghị hiệu chỉnh trước, chỉ huấn luyện lại khi khả năng xếp hạng thật sự giảm.
>
> *[Nói chậm.]* Nhóm em **không chỉ phát hiện drift, mà còn biết phải làm gì khi có drift.**

*[Câu chuyển.]* "Tất cả những phần trên được đưa vào một API chạy thật, em xin trình bày tiếp."

---

## Slide 14. API dự đoán

**Chiến, 2 phút.**

> *[Chỉ vào hàng ô phía trên.]* API của nhóm em có sáu nhóm chức năng: hệ thống, dự đoán, danh sách ca, duyệt ca, giám sát và quản trị.
>
> *[Chỉ vào chuỗi sáu bước.]* Mỗi lần dự đoán, dữ liệu đi qua sáu bước:
> 1. chuẩn hoá đầu vào;
> 2. kiểm tra chất lượng;
> 3. tính xác suất;
> 4. gắn cờ;
> 5. tính tập conformal;
> 6. giải thích.
>
> *[Nhấn giọng.]* Điểm quan trọng là API dùng **chính thư viện mà nhóm em đã dùng để kiểm chứng**, không viết lại. Nhờ vậy, những gì bác sĩ thấy trên web khớp đúng với những gì đã được kiểm chứng ở các slide trước.
>
> *[Chỉ vào vòng đời ca duyệt.]* Mỗi ca có một vòng đời rõ ràng: chờ duyệt, đang duyệt, rồi đã duyệt hoặc chuyển cấp. **Không ca nào được đóng nếu không có người duyệt.**
>
> *[Chỉ sang sơ đồ cơ sở dữ liệu.]* Mọi quyết định được ghi vào bảng nhật ký **chỉ được thêm, không được sửa hay xoá**. Bảng này được bảo vệ bằng trigger ngay trong PostgreSQL, nên kể cả người có quyền truy cập cơ sở dữ liệu cũng không xoá được dấu vết.
>
> Phía trên API là một trang web 10 màn hình cho bác sĩ và người quản trị, đã triển khai thật trên AWS.
>
> *[Nói chậm.]* Nhờ vậy, **kết quả nghiên cứu trở thành một sản phẩm chạy được, có kiểm soát và truy vết được.**

*[Câu chuyển.]* "Em xin mời anh Chưởng tổng kết."

---

## Slide 15. Kết quả, đóng góp và hướng phát triển

**Chưởng, 1 phút 45.** *[Chỉ lần lượt từng dòng con số bên trái.]*

> Dạ, nhóm em xin tóm lại bằng sáu con số:
> - Về **dữ liệu lớn:** Spark nhanh **3,51 lần** khi tăng lên 8 lõi, và quy trình kiểm tra đã khôi phục **hơn 24 nghìn phép đo troponin** mà không chỉ số nào phát hiện ra.
> - Về **mô hình:** AUC **0,856** trên tập kiểm tra chỉ mở một lần, xác suất khớp thực tế ở cả ba bài.
> - Về **độ tin cậy:** **5 trên 8** giả thuyết lỗi được xác nhận mà AUC không hề thấy, và hiệu chỉnh đưa sai lệch giai đoạn mới từ **1,26 về 1,16**.
> - Về **vận hành:** bác sĩ chỉ cần xem **10% số ca** là bắt được **gần 55% ca tử vong**.
>
> *[Chỉ sang khung Hạn chế.]* Nhóm em cũng nhìn thẳng vào hạn chế: dữ liệu chỉ từ một bệnh viện, người duyệt chưa phải bác sĩ thật, và bài tái nhập viện còn thấp. *[Chỉ sang Hướng phát triển.]* Hướng tiếp theo là kiểm định trên bộ dữ liệu eICU của nhiều bệnh viện, và bổ sung dữ liệu xã hội.
>
> *[Nhìn thầy cô, nói chậm.]* Điều nhóm em rút ra sau dự án là: **một mô hình y tế tốt không phải mô hình có AUC cao nhất, mà là mô hình biết khi nào mình sai.**
>
> Nhóm em xin cảm ơn thầy cô đã lắng nghe, và rất mong nhận được câu hỏi và góp ý của thầy cô.

---

## Gợi ý trả lời câu hỏi

Nguyên tắc chung khi trả lời:
- Người phụ trách phần đó trả lời.
- Bắt đầu bằng "Dạ, câu hỏi của thầy về …", trả lời trong khoảng 30 giây.
- Không biết thì nói thật: "Dạ phần này nhóm em chưa làm, nhưng hướng xử lý sẽ là …".

| Câu hỏi | Người trả lời | Ý trả lời |
|---|---|---|
| Vì sao không chỉ dùng AUC? | Chưởng | Lỗi troponin ở slide 5 và drift ở slide 13 đều xảy ra trong khi AUC vẫn tốt. |
| Vì sao chia theo bệnh nhân? | Khoẻ | Một người nhập viện nhiều lần sẽ lọt vào cả tập huấn luyện và tập kiểm tra, làm kết quả đẹp hơn thực tế. |
| Vì sao không dùng trọng số lớp? | Hà | Brier tăng 2 đến 4 lần, xác suất bị thổi phồng. Nhóm xử lý mất cân bằng bằng ngưỡng và PR-AUC. |
| Có thật cần Spark không? | Hùng | Pandas hết bộ nhớ sau 245 giây. Spark cần cho pipeline; phần web thì một máy là đủ. |
| Bài P2 thấp thì sao? | Khoẻ | Tái nhập viện phụ thuộc yếu tố xã hội không có trong dữ liệu, lại cạnh tranh với tử vong. Nhóm ghi rõ đây là hạn chế. |
| Conformal để làm gì? | Hà | Cho biết ca nào mô hình không phân định được, với độ tin cậy bảo đảm 90% ở từng nhóm. |
| Số 54,9% đo trên tập nào? | Hà | Trên tập kiểm tra. Trên tập phát triển là 50,9%; hai số gần nhau chứng tỏ kết quả không bị khớp quá mức. |
| Drift thì xử lý thế nào khi chạy thật? | Chiến | Mỗi 30 ca, hệ thống tự đánh giá và khuyến nghị: hiệu chỉnh nếu chỉ lệch xác suất, huấn luyện lại nếu AUC giảm. |
