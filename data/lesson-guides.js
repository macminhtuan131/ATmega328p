// Phân tích chuyên sâu kiểu Kỹ sư Lập trình Nhúng cho 26 bài học ATmega328P
// Rút trích kiến thức trực tiếp từ Microchip Datasheet DS40002061B:
// - core: Bản chất phần cứng trong silicon
// - decisions: Tại sao chọn thanh ghi / bit / mode này mà KHÔNG chọn phương án khác cho dự án
// - points: Phân tích từng bit, thanh ghi, công thức kèm trích dẫn Mục / Bảng / Trang
// - pitfalls: Cảnh báo thực chiến rút từ Note / Caution trong Datasheet
window.LessonGuides = {
  "lesson-1": {
    citation: "DS40002061B · Mục 9.1, 14.1, 14.2.1 (Bảng 14-1), 14.4.2–14.4.3 · tr. 36, 85, 92",
    core: [
      "Mỗi chân I/O trên ATmega328P là một tầng đệm CMOS hai chiều (Push-Pull) được điều phối bởi 3 thanh ghi ánh xạ thẳng vào không gian I/O: DDRx (mở khóa tầng lái MOSFET ngõ ra), PORTx (quyết định kéo lên VCC hay kéo xuống GND khi là Output, hoặc bật điện trở Pull-up khi là Input) và PINx (đọc mức logic thực tế trên chân vật lý). Ngay sau khi cấp nguồn hoặc Reset, phần cứng cưỡng bức toàn bộ DDRx = 0x00 và PORTx = 0x00 (trạng thái Input Hi-Z thả nổi) để đảm bảo không có chân nào vô tình xuất điện gây chập mạch ngoại vi khi chip vừa khởi động.",
      "Lệnh DDRB |= (1 << PB5); ghi logic 1 vào bit DDB5, nối tầng lái Output vào chân vật lý 19 (PB5 / D13 trên Arduino Uno). Tiếp theo, PORTB |= (1 << PB5); mở MOSFET kéo lên (P-MOS) đưa chân PB5 lên xấp xỉ VCC (5V), cấp dòng qua điện trở nối sẵn tới LED chữ L. Mọi thao tác ghi thanh ghi I/O đều chốt theo sườn xung nhịp clkI/O (16 MHz trên bo Uno)."
    ],
    decisions: [
      {
        choice: "Dùng mặt nạ bit DDRB |= (1 << PB5) thay vì gán thẳng DDRB = 0x20",
        why: "Cổng B gồm 6 chân khả dụng (PB0..PB5) dùng chung cho nhiều chức năng trong dự án Bể Khuấy Trộn (PB0: LED Pump, PB2/3/5: SPI mở rộng). Nếu gán thẳng DDRB = 0x20, bạn sẽ vô tình xóa cấu hình Output của PB0 và PB2 về 0. Phép OR mặt nạ (|=) chỉ chạm đúng 1 bit đích, và trình biên dịch AVR-GCC còn tối ưu thành duy nhất 1 lệnh hợp ngữ SBI (Set Bit in I/O Register, mất 2 chu kỳ, atomic tuyệt đối cho địa chỉ I/O 0x00..0x1F)."
      },
      {
        choice: "Dùng thanh ghi trực tiếp thay vì pinMode() / digitalWrite()",
        why: "Hàm digitalWrite() của Arduino phải tra 3 bảng ánh xạ trong Flash (PROGMEM), tắt PWM trên chân đó rồi mới ghi thanh ghi, tốn khoảng 50 đến 70 chu kỳ máy (~3.5 µs). Lệnh PORTB |= (1 << PB5); chỉ biên dịch thành 1 lệnh SBI (2 chu kỳ = 125 ns), nhanh gấp ~30 lần và giúp bạn kiểm soát chính xác từng bit theo đúng Datasheet."
      },
      {
        choice: "Giữ chân D13 (PB5) làm bài mở đầu thay vì chiếm chân PD0/PD1",
        why: "Bo Arduino Uno đã hàn sẵn LED L qua bộ đệm op-amp vào chân D13 (PB5) nên bạn kiểm chứng được phần cứng ngay mà không cần cắm dây. Quan trọng hơn, ta tránh đụng vào PD0/PD1 vì hai chân này nối trực tiếp với mạch nạp USB-UART (USART0)."
      }
    ],
    points: [
      { term: "DDRB (Bit DDB5 = 1)", ref: "Bảng 14-1, tr. 85", desc: "Bật tầng lái Push-Pull cho chân PB5. Nếu để DDB5 = 0 mà ghi PORTB5 = 1, chân chỉ nối qua điện trở kéo lên nội 20–50 kΩ (dòng ~100 µA), không đủ lái tải công suất." },
      { term: "PORTB (Bit PORTB5 = 1)", ref: "Mục 14.4.2, tr. 92", desc: "Khi DDB5 = 1, PORTB5 = 1 mở khóa kéo lên 5V; PORTB5 = 0 mở khóa kéo xuống 0V." },
      { term: "Lệnh đơn SBI / CBI (AVR Core)", ref: "Địa chỉ I/O 0x04, 0x05", desc: "DDRB (0x04) và PORTB (0x05) nằm trong vùng 32 thanh ghi I/O thấp (0x00–0x1F), nên thao tác 1 bit bằng |= hoặc &= ~ được AVR-GCC tối ưu thành 1 lệnh máy duy nhất, không bị ngắt cắt ngang." },
      { term: "Miền xung nhịp clkI/O = 16 MHz", ref: "Mục 9.1, Hình 9-1, tr. 36", desc: "Thạch anh 16 MHz nuôi đồng thời lõi CPU, cổng GPIO, Timer và ADC." }
    ],
    pitfalls: [
      "Lỗi kinh điển: chỉ viết PORTB |= (1 << PB5); mà quên DDRB |= (1 << PB5);. Theo Bảng 14-1, cấu hình (DD=0, PORT=1) là Input Pull-up; trên Uno R3 có op-amp đệm nên LED L đôi khi vẫn sáng lờ mờ khiến bạn tưởng code đã đúng, nhưng cắm LED ngoài sẽ tối om.",
      "Hai bit PB6 và PB7 của Cổng B đang nối vào thạch anh ngoài 16 MHz trên bo Uno (XTAL1/XTAL2), không dùng làm chân GPIO thông thường."
    ]
  },

  "lesson-2": {
    citation: "DS40002061B · Mục 14.2.1, 14.2.3 (Bảng 14-1), 14.4.2 · tr. 85, 86, 92",
    core: [
      "Trong mạch Push-Pull CMOS của ATmega328P, tắt một ngõ ra không có nghĩa là ngắt chân thành hở mạch, mà là chủ động kéo chân đó xuống mức GND (0V) qua transistor N-MOS bằng cách giữ DDB5 = 1 và xóa PORTB5 về 0.",
      "Biểu thức PORTB &= ~(1 << PB5); tạo mặt nạ 0b11011111 bằng phép đảo bit (~), sau đó thực hiện AND (&=) để kéo đúng bit 5 về 0 và bảo toàn nguyên vẹn 7 bit còn lại. Khi biên dịch bằng AVR-GCC cho thanh ghi I/O thấp như PORTB (0x05), dòng lệnh này rút gọn thành duy nhất 1 lệnh CBI (Clear Bit in I/O Register)."
    ],
    decisions: [
      {
        choice: "Tắt LED bằng PORTB &= ~(1 << PB5) thay vì chuyển hướng DDRB &= ~(1 << PB5)",
        why: "Nếu bạn xóa DDRB về 0 để tắt đèn, chân PB5 rơi về trạng thái trở kháng cao (Hi-Z / thả nổi). Khi đó điện áp chân không được ghim chắc về 0V, rất dễ bị nhiễu tĩnh điện hoặc điện áp rò làm kích nhầm các tầng mạch công suất (như cầu H L293D hay MOSFET) ở các bài sau. Luôn giữ DDR = 1 và kéo chủ động PORTB = 0."
      },
      {
        choice: "Dùng _delay_ms() ở bài nhập môn GPIO, nhưng KHÔNG dùng trong hệ thống đa nhiệm cuối khóa",
        why: "_delay_ms() là vòng lặp bận (Busy-Wait) giữ chặt CPU đếm chu kỳ máy theo hằng số F_CPU, giúp code bài 02 ngắn gọn dễ kiểm chứng. Tuy nhiên ở dự án Bể Khuấy Trộn (Bài 17–26), ta thay bằng Timer1 CTC để CPU vẫn rảnh tay đọc nút nhấn, ADC, UART và LCD."
      }
    ],
    points: [
      { term: "PORTB &= ~(1 << PB5)", ref: "Mục 14.4.2, tr. 92", desc: "Xóa riêng bit PORTB5 về 0, biên dịch thành lệnh đơn CBI (2 chu kỳ máy = 125 ns ở 16 MHz)." },
      { term: "Quy tắc chuyển Input ↔ Output", ref: "Mục 14.2.3, tr. 86", desc: "Datasheet chỉ rõ khi đổi từ Input thả nổi (00) sang Output HIGH (11), cần đi qua trạng thái trung gian (01 hoặc 10) vì hai thanh ghi DDRx và PORTx không ghi đồng thời trong 1 chu kỳ." },
      { term: "#define F_CPU 16000000UL", ref: "Mục 9.2 & util/delay.h", desc: "Bắt buộc khai báo trước #include <util/delay.h>; nếu sai tần số (ví dụ quên và bị mặc định 1 MHz), thời gian nhấp nháy sẽ sai lệch tới 16 lần." }
    ],
    pitfalls: [
      "Thiếu dấu đảo ~ (viết thành PORTB &= (1 << PB5);) là bug rất khó nhìn ra: nó không tắt PB5 mà lại xóa sạch 7 chân còn lại trong Cổng B về 0.",
      "Gọi _delay_ms(x) với biến động thay vì hằng số biên dịch trên AVR-GCC sẽ kéo theo thư viện số thực floating-point rất nặng Flash (hàng KB)."
    ]
  },

  "lesson-3": {
    citation: "DS40002061B · Mục 14.2.2, 14.4.4 · tr. 85, 92",
    core: [
      "Khi cần đảo trạng thái một chân Output (0 ↔ 1), phép toán C quen thuộc PORTB ^= (1 << PB0); thực chất buộc CPU chạy chuỗi 3 bước Read-Modify-Write: đọc thanh ghi PORTB vào thanh ghi làm việc (IN), XOR với mặt nạ (EOR), rồi ghi ngược lại PORTB (OUT).",
      "Mục 14.2.2 của Datasheet DS40002061B tiết lộ một tính năng phần cứng chuyên dụng cực hay của dòng ATmega328P: mặc dù thanh ghi PINB dùng để đọc, nhưng nếu bạn GHI mức logic 1 vào một bit của PINB (ví dụ PINB = (1 << PINB0);), mạch phần cứng bên trong cổng B sẽ tự động đảo bit PORTB0 tương ứng ngay lập tức bất kể giá trị DDRB."
    ],
    decisions: [
      {
        choice: "Hiểu sự khác nhau giữa PORTB ^= (1 << PB0) và PINB = (1 << PINB0)",
        why: "PORTB ^= (1 << PB0) trực quan, dễ đọc với người mới và chạy tốt khi không có ngắt xen ngang. Nhưng trong hệ thống nhúng phức tạp có nhiều ISR cùng sửa các chân khác nhau trên Cổng B, chuỗi Read-Modify-Write của ^= có nguy cơ bị ISR xen vào giữa lệnh IN và OUT gây ghi đè mất thay đổi (Race Condition). Ngược lại, PINB = (1 << PINB0); là thao tác ghi phần cứng đơn lẻ (1 lệnh OUT / SBI), vừa nhanh hơn vừa an toàn nguyên tử (atomic) tuyệt đối!"
      },
      {
        choice: "Dùng chân PB0 (D8) cho LED cảnh báo ngoài thay vì dùng chung PB5 (D13)",
        why: "Trong bản đồ chân Bể Khuấy Trộn, PB5 (D13) sẽ phải nhường cho xung nhịp SCK của giao tiếp SPI (Bài 24). Vì vậy tách riêng LED cảnh báo quá nhiệt/E-Stop sang PB0 (D8) ngay từ Bài 03 giúp giữ nguyên phần cứng tới tận bài tổng hợp."
      }
    ],
    points: [
      { term: "PORTB ^= (1 << PB0)", ref: "Read-Modify-Write", desc: "Đảo trạng thái bit PB0 bằng phép XOR phần mềm (tốn ~4–5 chu kỳ CPU, không atomic nếu dùng chung cổng với ISR)." },
      { term: "PINB = (1 << PINB0)", ref: "Mục 14.2.2, tr. 85", desc: "Cơ chế Hardware Toggle độc quyền từ Datasheet: ghi 1 vào bit PINxn làm lật bit PORTxn trong đúng 1 thao tác ghi." },
      { term: "Điện trở hạn dòng 220 Ω", ref: "Mục 29.1 (Absolute Max)", desc: "Dòng kéo/nhả khuyến nghị mỗi chân ATmega328P là ≤ 20 mA (tối đa tuyệt đối 40 mA). Với LED đỏ (Vf ≈ 2V) ở nguồn 5V, R = (5 - 2) / 0.013 ≈ 220 Ω." }
    ],
    pitfalls: [
      "Cảnh báo cực nặng khi dùng mẹo PINB: luôn dùng dấu gán thẳng PINB = (1 << PINB0);, TUYỆT ĐỐI KHÔNG viết PINB |= (1 << PINB0);. Vì |= sẽ đọc tất cả các chân đang ở mức HIGH của cổng B rồi ghi số 1 ngược trở lại vào PINB, làm lật hàng loạt mọi chân đang HIGH khác!"
    ]
  },

  "lesson-4": {
    citation: "DS40002061B · Mục 14.2.1 (Bảng 14-1), 14.2.6, 14.4.1 · tr. 85, 88, 91",
    core: [
      "Ngõ vào CMOS của ATmega328P có trở kháng cực lớn (hàng trăm MΩ). Nếu bạn cấu hình chân là Input (DDB1 = 0) mà không nối điện trở định mức, khi nút nhấn ở trạng thái nhả, dây đồng đóng vai trò như một ăng-ten thu nhiễu điện trường 50 Hz hoặc tĩnh điện từ tay người, khiến mức logic nhảy loạn 0/1.",
      "Theo Bảng 14-1 (tr. 85), khi DDxn = 0 và PORTxn = 1 (với bit PUD trong MCUCR = 0), phần cứng đóng công tắc nối một điện trở kéo lên nội (Internal Pull-up, R_pu từ 20 kΩ đến 50 kΩ) từ chân đó lên nguồn VCC. Khi chưa bấm nút, chân ghim chắc ở 5V; khi bấm nút nối xuống GND, dòng chảy qua điện trở chỉ ~0.1–0.25 mA và điện áp chân tụt sạch về 0V."
    ],
    decisions: [
      {
        choice: "Chọn Input Pull-up nội (Active-Low) thay vì gắn điện trở Pull-down ngoài",
        why: "ATmega328P chỉ có sẵn điện trở Pull-up bên trong chip (KHÔNG có Pull-down nội). Dùng Pull-up nội tiết kiệm linh kiện, giảm dây nguồn 5V kéo ra bảng điều khiển (nút nhấn chỉ cần đi dây GND — an toàn hơn nhiều nếu dây vỏ máy bị chạm mass!)."
      },
      {
        choice: "Khi nào KHÔNG nên chỉ dựa vào Pull-up nội 20–50 kΩ?",
        why: "Trên bo mạch nhỏ hoặc Tinkercad, R_pu = 20–50 kΩ hoàn toàn đủ sạch. Nhưng ngoài công nghiệp nếu dây nút nhấn dài > 1 m chạy gần động cơ công suất lớn, trở kháng 50 kΩ quá yếu để chống nhiễu EMI; kỹ sư sẽ gắn thêm điện trở kéo lên ngoài 4.7 kΩ (hoặc 10 kΩ) song song tụ lọc 100 nF xuống GND."
      },
      {
        choice: "Giữ bit PUD = 0 trong thanh ghi MCUCR",
        why: "Bit PUD (Pull-up Disable, Mục 14.4.1) cho phép tắt toàn bộ pull-up nội của cả chip chỉ bằng 1 bit trong các thiết kế tiết kiệm pin đặc biệt. Trong dự án Bể Khuấy Trộn ta dùng nút nhấn Pull-up (ULS / E-Stop) nên luôn giữ PUD = 0 (mặc định sau Reset)."
      }
    ],
    points: [
      { term: "DDRB &= ~(1 << PB1)", ref: "Bảng 14-1, tr. 85", desc: "Đặt chân PB1 (D9) làm Input để đọc trạng thái nút TIMER." },
      { term: "PORTB |= (1 << PB1)", ref: "Bảng 14-1, tr. 85", desc: "Khi DDB1 = 0, ghi 1 vào PORTB1 đóng công tắc điện trở Pull-up nội (20–50 kΩ) lên 5V." },
      { term: "MCUCR (Bit 4: PUD)", ref: "Mục 14.4.1, tr. 91", desc: "Nếu PUD = 1 thì toàn bộ điện trở Pull-up trên mọi cổng đều bị vô hiệu hóa kể cả khi PORTxn = 1." },
      { term: "Xử lý chân bỏ trống (Unconnected)", ref: "Mục 14.2.6, tr. 88", desc: "Datasheet khuyến cáo bật Pull-up cho các chân không nối mạch để tầng đệm CMOS không bị trôi vào vùng điện áp lơ lửng (~2.5V) gây dòng xuyên (shoot-through current) làm nóng chip." }
    ],
    pitfalls: [
      "Chân Input Pull-up đảo logic (Active-Low): thả tay là mức 1 (HIGH), bấm nút là mức 0 (LOW). Rất nhiều sinh viên viết nhầm if (PINB & (1 << PB1)) dẫn tới nút cứ thả ra lại tự chạy."
    ]
  },

  "lesson-5": {
    citation: "DS40002061B · Mục 14.2.4 (Hình 14-4), 14.2.5, 14.4.4 · tr. 87, 92",
    core: [
      "Tín hiệu nút nhấn từ bên ngoài thay đổi hoàn toàn bất đồng bộ so với nhịp thạch anh 16 MHz bên trong chip. Nếu CPU đọc trực tiếp điện áp chân vào đúng sườn xung nhịp, Flip-Flop có thể rơi vào trạng thái siêu ổn định (Metastability — đầu ra lơ lửng giữa 0 và 1 làm treo logic CPU).",
      "Để triệt tiêu rủi ro này, Mục 14.2.4 của Datasheet thiết kế sẵn một bộ đồng bộ hóa gồm 2 tầng D-Flip-Flop nối tiếp (Synchronizer) trước khi đưa dữ liệu vào thanh ghi PINB. Hệ quả vật lý là giá trị đọc được ở PINB luôn trễ từ 0.5 đến 1.5 chu kỳ xung nhịp clkI/O so với sự thay đổi điện áp thật bên ngoài."
    ],
    decisions: [
      {
        choice: "Đọc nút nhấn qua PINB thay vì PORTB, và dùng toán tử & mặt nạ thay vì so sánh bằng ==",
        why: "PORTB chỉ là thanh ghi chốt ngõ ra/pull-up (luôn giữ bit 1 = 1 dù bạn có bấm nút xuống 0V). Chỉ PINB mới phản ánh điện áp thật. Đồng thời, tuyệt đối không viết if (PINB == 0) vì các chân khác trên Cổng B (như PB0, PB2..PB5) có thể đang ở mức 1; phải dùng mặt nạ bit !(PINB & (1 << PB1)) để cô lập đúng 1 chân."
      },
      {
        choice: "Khi nào cần chèn 1 lệnh nop sau khi cấu hình cổng rồi đọc PINx ngay?",
        why: "Mục 14.2.4 (tr. 87) cảnh báo: nếu bạn vừa đổi hướng DDRB hoặc vừa ghi PORTB ở lệnh trên, rồi đọc ngay PINB ở dòng kế tiếp (chỉ cách 1 chu kỳ), tín hiệu chưa kịp đi qua bộ đồng bộ hóa 2 tầng Flip-Flop nên bạn sẽ đọc ra giá trị CŨ! Phải chèn __asm__ __volatile__(\"nop\"); ở giữa."
      },
      {
        choice: "Tại sao nút TIMER (PB1) dùng Polling được còn nút E-Stop (PD7) phải dùng Ngắt?",
        why: "Nút TIMER chỉ là thao tác cộng thêm 10 giây hẹn giờ, người dùng bấm giữ vài trăm mili-giây nên Polling theo nhịp 50 ms vừa nhẹ nhàng vừa tự chống dội phím tốt. Còn nút E-Stop yêu cầu phanh khẩn cấp trong tích tắc kể cả khi CPU đang bận in LCD I2C nên bắt buộc phải dùng ngắt phần cứng."
      }
    ],
    points: [
      { term: "PINB & (1 << PB1)", ref: "Mục 14.4.4, tr. 92", desc: "Trả về 0x02 (khác 0 → true) khi thả nút; trả về 0x00 (false) khi bấm nút kéo chân PB1 xuống GND." },
      { term: "Bộ đồng bộ Synchronizer", ref: "Mục 14.2.4, Hình 14-4, tr. 87", desc: "Mạch 2 tầng chốt đồng bộ tín hiệu ngoài theo clkI/O, gây độ trễ tối đa 1.5 chu kỳ xung nhịp (94 ns ở 16 MHz)." },
      { term: "Chống dội phím (Debounce)", ref: "Thực hành phần cứng", desc: "Tiếp điểm nút nhấn cơ khí nảy trong 5–20 ms; kiểm tra lặp lại sau 20–50 ms giúp 1 lần bấm chỉ cộng đúng 1 lần hẹn giờ." }
    ],
    pitfalls: [
      "Trong chế độ ngủ sâu (Power-down Sleep), xung clkI/O ngừng cấp nên bộ đồng bộ Synchronizer bị khóa — lúc đó chỉ có ngắt mức thấp (Low-level INT0/INT1) hoặc Pin Change Interrupt mới đánh thức được chip (Mục 14.2.4)."
    ]
  },

  "lesson-6": {
    citation: "DS40002061B · Mục 1.1.6 (Hình 1-1), 14.4.8–14.4.10 · tr. 12, 93",
    core: [
      "ATmega328P là chip điều khiển logic 5V với khả năng cấp dòng tối đa ~20 mA khuyến nghị (40 mA tuyệt đối) mỗi chân và tổng dòng cả cổng không vượt quá 200 mA. Động cơ DC mini khi khởi động (stall current) ăn dòng từ 300 mA tới hơn 1 A kèm xung áp cảm ứng ngược hàng chục Volt khi ngắt điện — nối trực tiếp vào chân chip sẽ làm cháy ngay tầng đệm CMOS.",
      "Do đó ta dùng IC cầu H L293D (tích hợp sẵn diode dập xung ngược) làm tầng công suất trung gian. Chân Enable 1,2 của L293D nhận tín hiệu cho phép từ chân PD6 (chân vật lý 12 trên PDIP-28, tương ứng D6 trên Arduino Uno)."
    ],
    decisions: [
      {
        choice: "Nối chân Enable L293D vào PD6 (D6 / OC0A) mà KHÔNG nối vào PD4, PD7 hay PB0",
        why: "Đây là quyết định thiết kế phần cứng đi trước một bước: theo Sơ đồ chân Mục 1.1.6, PD6 có chức năng thay thế là OC0A (ngõ ra PWM phần cứng của Timer0). Ở Bài 06 ta điều khiển PD6 như GPIO bật/tắt 100%, nhưng tới Bài 09 chỉ cần đổi phần mềm sang Fast PWM là điều tốc cánh khuấy Mixer 0–100% mà KHÔNG phải rút ra cắm lại một sợi dây nào!"
      },
      {
        choice: "Dùng Cổng D (PD4, PD5, PD6) gom gọn cụm cầu H và tránh PD0, PD1",
        why: "Gom nhóm tín hiệu động cơ trên cùng một cổng PORTD giúp sau này có thể thao tác đồng bộ nhiều chân (ví dụ phanh gấp cả PD4 và PD5 trong 1 lệnh ghi PORTD duy nhất). Đồng thời tuyệt đối né PD0/PD1 để dành sạch cho USART0 giao tiếp PC."
      }
    ],
    points: [
      { term: "Chân PD6 / OC0A (Pin 12)", ref: "Mục 1.1.6, tr. 12", desc: "Chân GPIO thuộc Cổng D, đồng thời là ngõ ra so sánh kênh A của Timer/Counter0." },
      { term: "DDRD / PORTD / PIND", ref: "Mục 14.4.8–14.4.10, tr. 93", desc: "Nằm ở địa chỉ I/O 0x0A, 0x0B, 0x09 (vùng I/O thấp), hỗ trợ đầy đủ lệnh đơn SBI/CBI." },
      { term: "Tách nguồn động lực & nối chung GND", ref: "Nguyên tắc mạch công suất", desc: "Chân Vcc1 (chân 16 L293D) nối 5V logic, Vcc2 (chân 8) nối nguồn động cơ 9V; bắt buộc nối chung GND của pin 9V với GND Arduino để có chung mốc điện áp 0V." }
    ],
    pitfalls: [
      "Quên nối chung mass (GND) giữa nguồn 9V và Arduino là lỗi khiến 90% mạch L293D trên Tinkercad và thực tế im re dù code đúng hoàn toàn."
    ]
  },

  "lesson-7": {
    citation: "DS40002061B · Mục 14.2.1, 14.2.3, 14.4.8–14.4.9 · tr. 85, 86, 93",
    core: [
      "Cầu H L293D chứa 2 nhánh nửa cầu (Half-H) điều khiển bởi hai chân logic IN1 (PD4 / D4) và IN2 (PD5 / D5). Khi đặt PD4 = 1, PD5 = 0, dòng điện chạy từ OUT1 qua cuộn dây động cơ sang OUT2 làm trục quay thuận (CW). Khi đảo lại PD4 = 0, PD5 = 1, chiều dòng điện đảo ngược làm trục quay nghịch (CCW).",
      "Bằng hai thao tác mặt nạ bit chuẩn mực trên cùng thanh ghi PORTD, CPU thay đổi trạng thái hai chân hướng quay mà giữ nguyên tuyệt đối trạng thái của chân Enable (PD6) và điện trở Pull-up của hai chân nút nhấn ngắt (PD2, PD7)."
    ],
    decisions: [
      {
        choice: "Dùng hai hàm rõ nghĩa motor_cw() / motor_ccw() với mặt nạ bit thay vì ghi trực tiếp PORTD = 0b01010000",
        why: "Trên Cổng D của dự án, chân PD2 (nút MODE) và PD7 (nút E-Stop) đang cần PORTD2 = 1 và PORTD7 = 1 để giữ điện trở Pull-up nội. Nếu bạn gán thẳng PORTD = 0b01010000 để quay thuận, bạn sẽ TẮT SẠCH pull-up của cả 2 nút ngắt khiến hệ thống nhận ngắt giả liên tục!"
      },
      {
        choice: "Nối IN1/IN2 vào PD4/PD5 thay vì dùng hai chân PWM độc lập",
        why: "Lái tốc độ bằng 1 chân PWM ở Enable (PD6) + 2 chân hướng GPIO (PD4, PD5) chỉ tốn đúng 1 kênh PWM (OC0A) của Timer0, giữ nguyên OC0B và toàn bộ Timer1/Timer2 cho các ngoại vi khác."
      }
    ],
    points: [
      { term: "Quay thuận: PD4 = 1, PD5 = 0", ref: "Mục 14.4.8, tr. 93", desc: "PORTD |= (1 << PD4); PORTD &= ~(1 << PD5); — dòng đi từ OUT1 → OUT2." },
      { term: "Quay nghịch: PD4 = 0, PD5 = 1", ref: "Mục 14.4.8, tr. 93", desc: "PORTD &= ~(1 << PD4); PORTD |= (1 << PD5); — dòng đi từ OUT2 → OUT1." },
      { term: "Trình tự tắt trước, bật sau", ref: "An toàn chuyển mạch", desc: "Tắt bit cũ trước khi bật bit mới giúp trạng thái trung gian (00) là phanh động năng nhẹ thay vì xung chuyển tiếp xấu." }
    ],
    pitfalls: [
      "Nếu đảo chiều tức thì khi động cơ đang quay tối đa ở tốc độ cao trên phần cứng thật, sức điện động ngược cộng dồn với nguồn 9V tạo dòng đỉnh gần gấp đôi dòng khởi động, dễ làm sụt áp reset ATmega328P nếu nguồn không đủ tụ lọc."
    ]
  },

  "lesson-8": {
    citation: "DS40002061B · Mục 14.2.1, 14.4.8–14.4.9 · tr. 85, 93",
    core: [
      "Khi cắt nguồn một động cơ DC đang quay (EN = 0), cánh khuấy trong bể có mô-men quán tính tiếp tục quay tự do (Coast) và hoạt động như một máy phát điện nhỏ. Để hãm dừng khẩn cấp khi nhấn E-Stop, ta giữ chân Enable = 1 và kéo đồng thời hai chân điều khiển về cùng mức (IN1 = 1, IN2 = 1 qua lệnh PORTD |= (1 << PD4) | (1 << PD5);).",
      "Lúc này hai đầu cuộn dây động cơ bị nối ngắn mạch qua hai nhánh transistor trên của L293D. Sức điện động cảm ứng sinh ra dòng điện chạy vòng kín tạo mô-men điện từ ngược chiều quay, triệt tiêu động năng rất nhanh (Phanh động năng / Dynamic Brake)."
    ],
    decisions: [
      {
        choice: "Chọn Phanh động năng (EN=1, IN1=IN2=1) cho E-Stop thay vì Thả trôi (EN=0) hay Phanh đảo chiều",
        why: "Thả trôi (EN = 0) để cánh khuấy quay quán tính thêm vài giây gây mất an toàn khi có sự cố. Phanh đảo chiều tức thì lại rất khó canh đúng điểm 0 vòng/phút (nếu quá tay cánh khuấy quay ngược đột ngột!) và ăn dòng nguồn cực lớn. Phanh động năng tự động giảm lực hãm về 0 ngay khi trục dừng hẳn và không tiêu thụ dòng từ nguồn 9V."
      },
      {
        choice: "Gộp mặt nạ PORTD |= (1 << PD4) | (1 << PD5); trong 1 dòng lệnh",
        why: "Khi thao tác 2 bit cùng lúc, trình biên dịch thực hiện 1 phép OR cả 2 bit vào PORTD, đảm bảo cả PD4 và PD5 lên mức HIGH trong cùng một chu kỳ đồng hồ, kích phanh tức thì."
      }
    ],
    points: [
      { term: "PORTD |= (1 << PD4) | (1 << PD5)", ref: "Mục 14.4.8, tr. 93", desc: "Đặt IN1 = HIGH, IN2 = HIGH đồng thời; khi EN = HIGH sẽ kích hoạt chế độ Fast Motor Stop của L293D." },
      { term: "Tắt Enable sau khi đã dừng hẳn", ref: "Thực hành công suất", desc: "Trong ISR E-Stop thực tế, ta phanh gấp rồi hạ OCR0A = 0 để không giữ cầu H đóng công suất kéo dài." }
    ],
    pitfalls: [
      "Hạ OCR0A = 0 (hoặc PORTD &= ~(1 << PD6)) TRƯỚC khi phanh sẽ ngắt tầng ra L293D về Hi-Z, làm mất tác dụng phanh động năng (động cơ biến thành thả trôi)."
    ]
  },

  "lesson-9": {
    citation: "DS40002061B · Mục 15.1, 15.6, 15.7.3, 15.9.1 (Bảng 15-2 đến 15-8) · tr. 102, 108, 114",
    core: [
      "Timer/Counter0 là khối phần cứng đếm 8-bit độc lập hoàn toàn với CPU. Ở chế độ Fast PWM (WGM02:0 = 011, Mode 3 trong Bảng 15-8), bộ đếm TCNT0 tăng đều từ BOTTOM (0x00) đến TOP (0xFF = 255) rồi tự cuộn về 0x00 tạo dạng sóng răng cưa.",
      "Bộ so sánh đầu ra (Output Compare Unit A) liên tục so TCNT0 với thanh ghi ngưỡng OCR0A. Với COM0A1 = 1, COM0A0 = 0 (Non-Inverting Mode, Bảng 15-3), phần cứng tự động dựng chân OC0A (PD6 / D6) lên HIGH tại BOTTOM và kéo về LOW ngay khi TCNT0 == OCR0A. Vì OCR0A có bộ đệm kép (Double Buffering — Mục 15.7.3), mọi giá trị mới bạn ghi vào OCR0A chỉ được chốt nạp vào lúc bộ đếm qua BOTTOM, đảm bảo sóng PWM sạch tuyệt đối không bao giờ bị gãy xung hay sinh gai giả."
    ],
    decisions: [
      {
        choice: "Chọn Mode 3 Fast PWM (TOP = 0xFF) thay vì Mode 7 Fast PWM (TOP = OCR0A)",
        why: "Đây là bẫy Datasheet kinh điển! Ở Mode 7 (WGM02=1, WGM01=1, WGM00=1), thanh ghi OCR0A bị chiếm dụng làm đỉnh TOP quy định tần số, nên bạn KHÔNG THỂ thay đổi Duty Cycle trên chân OC0A được nữa (chỉ toggle sóng vuông 50% hoặc xuất PWM ra kênh B OC0B). Mode 3 cố định TOP = 255 để giải phóng hoàn toàn OCR0A làm thanh ghi chỉnh tốc độ cánh khuấy 0–255 trên OC0A!"
      },
      {
        choice: "Chọn Mode 3 Fast PWM thay vì Mode 1 Phase Correct PWM",
        why: "Mode 1 Phase Correct đếm lên 0 → 255 rồi đếm ngược 255 → 0 nên tần số bị giảm một nửa (chỉ còn 488 Hz ở Prescaler 64, dễ tạo tiếng ù nhỏ hơn trên động cơ DC), trong khi Fast PWM cho tần số gấp đôi (~976.56 Hz). Phase Correct chỉ thực sự cần thiết cho điều khiển cầu H 3 pha đối xứng hoặc mạch biến tần nhạy pha."
      },
      {
        choice: "Chọn Non-Inverting (COM0A1=1, COM0A0=0) thay vì Inverting (COM0A1=1, COM0A0=1)",
        why: "Với Non-Inverting, Duty Cycle tỉ lệ thuận trực tiếp với OCR0A (OCR0A = 0 → dừng, OCR0A = 255 → tối đa 100%), dễ tính toán thuật toán nhiệt độ và an toàn khi khởi động (vì sau Reset OCR0A = 0x00 nên cánh khuấy ở trạng thái tắt thay vì vọt 100% tốc độ làm bắn dung dịch như chế độ Inverting!)."
      }
    ],
    points: [
      { term: "WGM01 = 1, WGM00 = 1 (Mode 3)", ref: "Bảng 15-8, tr. 115", desc: "Fast PWM 8-bit, TOP cố định = 0xFF, cập nhật OCR0A tại BOTTOM, dựng cờ tràn TOV0 tại MAX." },
      { term: "COM0A1 = 1, COM0A0 = 0", ref: "Bảng 15-3, tr. 114", desc: "Clear OC0A on Compare Match, Set OC0A at BOTTOM (Non-Inverting PWM trên PD6)." },
      { term: "Double Buffering (OCR0A)", ref: "Mục 15.7.3, tr. 108", desc: "Ngăn hiện tượng mất Compare Match và xung lỗi khi CPU thay đổi tốc độ cánh khuấy giữa chu kỳ đang chạy." },
      { term: "Bắt buộc DDRD |= (1 << PD6)", ref: "Mục 15.6, tr. 106", desc: "Mạch OC0A ghi đè dữ liệu PORTD6 nhưng KHÔNG tự bật chiều hướng ngõ ra; phải tự cấu hình DDD6 = 1." }
    ],
    pitfalls: [
      "Lưu ý quan trọng từ Mục 15.7.3: ở Fast PWM Non-Inverting, khi OCR0A = 0 vẫn xuất hiện 1 xung kim rất hẹp rộng đúng 1 chu kỳ clock timer (4 µs ở Prescaler 64) tại mỗi đáy BOTTOM. Nếu cần tắt tuyệt đối 0.00% không gợn xung, hãy tạm xóa COM0A1 về 0 và kéo PORTD6 = 0.",
      "Gán thẳng TCCR0A = ... thay vì |= để xóa sạch cấu hình mặc định do bootloader hoặc hàm init() của Arduino để lại."
    ]
  },

  "lesson-10": {
    citation: "DS40002061B · Mục 15.3, 15.7.3, 15.9.2 (Bảng 15-9) · tr. 104, 108, 116",
    core: [
      "Ba bit thấp CS02:0 của thanh ghi TCCR0B chọn nguồn xung nhịp đi vào bộ đếm TCNT0 thông qua bộ chia tần số dùng chung (Prescaler) cho Timer0 và Timer1. Khi CS02:0 = 000 (mặc định sau Reset), đồng hồ bị cắt hẳn nên bộ đếm đứng yên.",
      "Theo công thức Mục 15.7.3 (tr. 108), tần số xung Fast PWM ở Mode 3 là f_OC0A = F_CPU / (N × 256). Tại thạch anh 16 MHz của Arduino Uno, chọn CS02:0 = 011 (N = 64) cho f_PWM = 16.000.000 / (64 × 256) = 976.56 Hz (chu kỳ 1.024 ms)."
    ],
    decisions: [
      {
        choice: "Chọn Prescaler N = 64 (976.56 Hz) thay vì N = 1 (62.5 kHz) hay N = 8 (7.8 kHz)",
        why: "Kỹ sư công suất luôn cân nhắc giữa tổn hao chuyển mạch và tiếng ồn âm thanh: (1) N = 1 (62.5 kHz) vượt trên ngưỡng nghe của tai người nhưng IC cầu H L293D dùng transistor BJT thế hệ cũ có thời gian chuyển mạch chậm (~1–2 µs), băm ở 62.5 kHz sẽ làm L293D nóng rực vì tổn hao chuyển mạch! (2) N = 8 (7.8 kHz) lại rơi đúng vùng 2–8 kHz tai người cực kỳ nhạy cảm, cuộn dây động cơ sẽ rít lên rất chói tai! (3) N = 64 (~977 Hz) là điểm cân bằng vàng cho L293D: chuyển mạch mát, cánh khuấy chạy êm và nhìn rõ trên Oscilloscope Tinkercad."
      },
      {
        choice: "Tại sao KHÔNG chọn N = 256 (244 Hz) hay N = 1024 (61 Hz)?",
        why: "Ở tần số quá thấp như 61 Hz (chu kỳ 16.4 ms), hằng số thời gian điện cảm L/R của động cơ DC mini nhỏ hơn nhiều so với chu kỳ PWM, khiến dòng điện bị ngắt quãng mạnh, cánh khuấy rung giật lạch cạch ở tốc độ thấp."
      },
      {
        choice: "Giữ WGM02 = 0 trong TCCR0B",
        why: "Bit WGM02 nằm ở bit 3 của TCCR0B (tách khỏi WGM01:0 ở TCCR0A). Giữ WGM02 = 0 đảm bảo Timer0 chạy Mode 3 (TOP = 0xFF) chứ không nhảy sang Mode 7 (TOP = OCR0A)."
      }
    ],
    points: [
      { term: "CS02:0 = 000", ref: "Bảng 15-9, tr. 117", desc: "Ngắt xung nhịp — dừng Timer0." },
      { term: "CS02:0 = 001 (N = 1)", ref: "Bảng 15-9, tr. 117", desc: "f_PWM = 62.5 kHz (phù hợp MOSFET rời có gate driver nhanh, không hợp L293D)." },
      { term: "CS02:0 = 010 (N = 8)", ref: "Bảng 15-9, tr. 117", desc: "f_PWM = 7.81 kHz (dễ gây tiếng rít âm thanh từ cuộn dây mô-tơ)." },
      { term: "CS02:0 = 011 (N = 64)", ref: "Bảng 15-9, tr. 117", desc: "TCCR0B = (1 << CS01) | (1 << CS00); cho f_PWM ≈ 976.56 Hz — điểm tối ưu cho L293D." },
      { term: "CS02:0 = 100 / 101 (N = 256 / 1024)", ref: "Bảng 15-9, tr. 117", desc: "244 Hz / 61 Hz — thích hợp cho các ứng dụng nhiệt (điện trở sưởi) hơn là động cơ DC." }
    ],
    pitfalls: [
      "Bit FOC0A/FOC0B (Force Output Compare) trong TCCR0B theo Mục 15.9.2 chỉ hoạt động ở chế độ không phải PWM; khi dùng Fast PWM luôn ghi 0 vào hai bit này."
    ]
  },

  "lesson-11": {
    citation: "DS40002061B · Mục 15.4, 15.7.3–15.7.4, 15.9.3–15.9.7 · tr. 105, 108, 117",
    core: [
      "Khi Timer0 đã chạy Fast PWM, thanh ghi 8-bit OCR0A trực tiếp kiểm soát tỉ lệ thời gian đóng mở của cầu H (Duty Cycle = (OCR0A + 1) / 256). Vì động cơ DC là tải có tính cảm kháng và quán tính cơ, nó đóng vai trò như một bộ lọc thông thấp tự nhiên: điện áp hiệu dụng đặt lên động cơ tỉ lệ tuyến tính với Duty Cycle.",
      "Bạn chỉ cần cập nhật một byte duy nhất (OCR0A = duty;) là tốc độ cánh khuấy thay đổi mượt mà theo 256 bậc mà không cần can thiệp lại vào TCCR0A hay TCCR0B."
    ],
    decisions: [
      {
        choice: "Dùng Timer0 (8-bit) cho PWM cánh khuấy thay vì Timer1 (16-bit) hay Timer2 (8-bit)",
        why: "Bài toán quy hoạch tài nguyên 3 Timer của ATmega328P: (1) Động cơ cánh khuấy DC không cần 65.536 mức PWM (256 mức của 8-bit là dư sức mịn), nên dùng Timer1 16-bit cho PWM là lãng phí cực lớn — ta phải giữ Timer1 làm đồng hồ CTC 50 ms / 1 s chính xác (Bài 17–18). (2) Chân OC2A của Timer2 là PB3 (D11), bị trùng ngay với chân MOSI của SPI (Bài 24). Do đó chọn Timer0 trên OC0A (PD6 / D6) là lựa chọn duy nhất không gây xung đột tài nguyên!"
      },
      {
        choice: "Không ghi trực tiếp vào TCNT0 khi đang đổi tốc độ",
        why: "Mục 15.9.3 lưu ý ghi vào TCNT0 sẽ chặn (block) phép so sánh Compare Match ở chu kỳ clock kế tiếp, dễ tạo 1 chu kỳ xung sai độ rộng. Chỉ cần ghi vào OCR0A và để Double Buffering tự đồng bộ tại BOTTOM."
      }
    ],
    points: [
      { term: "TCNT0 (0x26 / 0x46)", ref: "Mục 15.9.3, tr. 117", desc: "Thanh ghi đếm hiện tại (0..255) tăng lên mỗi nhịp clkT0." },
      { term: "OCR0A (0x27 / 0x47)", ref: "Mục 15.9.4, tr. 117", desc: "Ngưỡng Duty Cycle cho PD6 (OC0A). Ví dụ: 63 (~25%), 127 (~50%), 191 (~75%), 255 (100%)." },
      { term: "Vùng chết khởi động (Deadzone)", ref: "Đặc tính cơ động cơ DC", desc: "Động cơ DC thực tế có ma sát tĩnh nên ở OCR0A < 40–60 thường chưa đủ mô-men để tự quay; khi lập trình khởi động mềm cánh khuấy (Bài 20 & 26) ta ánh xạ tốc độ quay nhỏ nhất bắt đầu từ ~70–80 thay vì 1." }
    ],
    pitfalls: [
      "Nếu bạn dùng lại hàm delay() hoặc millis() của Arduino trên cùng Timer0 mà bạn vừa thay đổi Prescaler của Timer0 (ví dụ đổi khỏi N = 64), toàn bộ hàm millis()/delay() sẽ chạy sai tốc độ. Với bare-metal AVR-GCC dùng _delay_ms() (dựa trên CPU) và Timer1 CTC, ta làm chủ hoàn toàn không bị ảnh hưởng."
    ]
  },

  "lesson-12": {
    citation: "DS40002061B · Mục 13, 13.2.1 (Bảng 13-1, 13-2), 13.2.3 · tr. 79, 80, 81",
    core: [
      "Trong thiết kế nhúng thời gian thực, kiểm tra nút nhấn bằng Polling trong vòng lặp dễ bị bỏ sót nếu CPU đang bận gửi khung LCD I2C hay chờ ADC. Khối ngắt ngoài INT0 tại chân PD2 (D2) sử dụng mạch dò cạnh số chuyên dụng chạy liên tục theo xung nhịp clkI/O: ngay khi thấy sườn điện áp khớp cấu hình trong EICRA, nó tự động chốt cờ INTF0 trong thanh ghi EIFR.",
      "Với nút nhấn nối Pull-up nội xuống GND, lúc nhấn nút điện áp rơi từ 5V xuống 0V (Falling Edge). Cấu hình EICRA = (1 << ISC01); (tức ISC01 = 1, ISC00 = 0 theo Bảng 13-2) yêu cầu phần cứng chỉ phát ngắt duy nhất 1 lần đúng vào thời điểm cạnh xuống này."
    ],
    decisions: [
      {
        choice: "Chọn Falling Edge (ISC01=1, ISC00=0) thay vì Low Level (00), Any Change (01) hay Rising Edge (11)",
        why: "Phân tích cả 4 chế độ trong Bảng 13-2 cho nút nhấn Pull-up: (1) Low Level (00) cực kỳ nguy hiểm cho nút bấm: miễn ngón tay còn giữ nút ở 0V (dù chỉ 0.3 giây), phần cứng bắn ngắt lặp đi lặp lại hàng chục nghìn lần làm CPU không chạy nổi main()! (2) Any Change (01) bắn ngắt cả lúc bấm lẫn lúc nhả, làm chế độ vừa chuyển sang MANUAL đã nhảy ngược về AUTO. (3) Rising Edge (11) bắt người dùng nhả tay ra mới chuyển chế độ (cảm giác trễ). Chỉ Falling Edge (10) phản hồi tức thì đúng lúc bấm xuống và chỉ bắn 1 sự kiện!"
      },
      {
        choice: "Tại sao Low Level (00) vẫn tồn tại trong Datasheet?",
        why: "Vì mạch dò cạnh (Rising/Falling/Any Change) cần xung clkI/O hoạt động. Khi chip ngủ sâu Power-down (clkI/O bị tắt để tiết kiệm xuống vài µA), chỉ chế độ Low Level (bất đồng bộ không cần clock) mới đánh thức được ATmega328P."
      }
    ],
    points: [
      { term: "ISC01 = 1, ISC00 = 0 (Falling)", ref: "Bảng 13-2, tr. 80", desc: "Kích hoạt cờ INTF0 khi chân PD2 chuyển mức từ 1 → 0 (thời điểm bắt đầu nhấn nút)." },
      { term: "EIFR (Bit 0: INTF0)", ref: "Mục 13.2.3, tr. 81", desc: "Cờ báo có sự kiện INT0. Phần cứng tự xóa về 0 khi CPU nhảy vào ISR; nếu muốn xóa chủ động bằng code phải GHI 1 (Write-1-to-Clear: EIFR |= (1 << INTF0);)." },
      { term: "Điều kiện độ rộng xung ngắt", ref: "Mục 13, tr. 79", desc: "Xung trên chân INT0 phải kéo dài hơn 1 chu kỳ xung hệ thống (> 62.5 ns ở 16 MHz) để mạch dò cạnh ghi nhận chắc chắn." }
    ],
    pitfalls: [
      "Note trong Mục 13.2.1 (tr. 80) cảnh báo rõ: việc thay đổi các bit ISC01/ISC00 có thể vô tình làm phần cứng dựng sẵn cờ ngắt giả INTF0 = 1. Quy trình chuẩn kỹ sư: (1) Tắt INT0 trong EIMSK, (2) Cấu hình EICRA, (3) Xóa cờ rác EIFR = (1 << INTF0);, (4) Cuối cùng mới bật EIMSK |= (1 << INT0);."
    ]
  },

  "lesson-13": {
    citation: "DS40002061B · Mục 7.3, 7.7, 12.4 (Bảng 12-6), 13.2.2 · tr. 18, 22, 74, 81",
    core: [
      "ATmega328P áp dụng cơ chế khóa 2 tầng cho toàn bộ 26 nguồn ngắt: khóa riêng từng ngoại vi (bit INT0 trong EIMSK) và khóa tổng toàn chip (bit 7 I trong thanh ghi trạng thái SREG, điều khiển bởi lệnh máy SEI / CLI).",
      "Khi cờ INTF0 = 1, EIMSK.INT0 = 1 và SREG.I = 1 cùng thỏa mãn, phần cứng CPU hoàn tất lệnh đang chạy, đẩy bộ đếm chương trình PC (2 byte) vào Stack, tự động XÓA bit I (SREG.I = 0 để cấm ngắt lồng nhau mặc định), xóa cờ INTF0 rồi nhảy thẳng vào địa chỉ Vector 2 (0x0002 trong Bảng 12-6). Cuối hàm ISR, trình biên dịch sinh lệnh RETI tự khôi phục PC và bật lại SREG.I = 1 (tổng độ trễ vào/ra phần cứng tối thiểu 4 chu kỳ vào + 4 chu kỳ ra)."
    ],
    decisions: [
      {
        choice: "Tại sao phần cứng tách 2 lớp khóa (EIMSK + SREG.I) thay vì chỉ dùng 1 bit?",
        why: "SREG.I cho phép bạn tắt/bật tạm thời TOÀN BỘ ngắt chỉ bằng 1 lệnh máy (cli()/sei()) khi vào đoạn mã nhạy cảm (Atomic Section hoặc ghi EEPROM) mà không làm mất danh sách ngắt nào đang được bật ở từng ngoại vi (EIMSK, PCICR, TIMSK1, UCSR0B)."
      },
      {
        choice: "Tại sao ATmega328P tắt SREG.I mặc định khi đang ở trong ISR (không cho Nested Interrupt)?",
        why: "SRAM của ATmega328P chỉ có 2 KB; nếu cho phép ngắt lồng nhau tự do, vài lần ngắt chồng chéo sẽ đẩy hàng chục thanh ghi r0..r31 vào Stack gây tràn Stack (Stack Overflow) làm hỏng biến toàn cục. Giữ ISR cực ngắn (< vài µs) để các ngắt khác chỉ đợi vài micro-giây rồi chạy nối tiếp theo thứ tự ưu tiên Bảng 12-6 là kiến trúc an toàn nhất."
      }
    ],
    points: [
      { term: "EIMSK = (1 << INT0);", ref: "Mục 13.2.2, tr. 81", desc: "Cho phép nguồn ngắt ngoài INT0 (PD2) gửi yêu cầu tới CPU." },
      { term: "sei() (SREG Bit 7: I)", ref: "Mục 7.3.1, tr. 18", desc: "Mở công tắc ngắt toàn cục — luôn gọi sau khi đã cấu hình xong toàn bộ ngoại vi." },
      { term: "Bảng Vector ngắt (Bảng 12-6)", ref: "Mục 12.4, tr. 74", desc: "Nếu 2 ngắt xảy ra cùng một chu kỳ, vector có địa chỉ nhỏ hơn thắng: INT0 (0x0002) ưu tiên cao hơn PCINT2 (0x000A) và Timer1 COMPA (0x0016)." },
      { term: "Độ trễ phản hồi ngắt", ref: "Mục 7.7.1, tr. 22", desc: "Tối thiểu 4 chu kỳ clock cộng thêm thời gian lưu ngữ cảnh (push thanh ghi) do trình biên dịch sinh ra ở đầu ISR." }
    ],
    pitfalls: [
      "Nếu bật 1 nguồn ngắt trong EIMSK/TIMSK nhưng quên viết hàm ISR(...) tương ứng (hoặc gõ sai tên vector), avr-libc sẽ trỏ vector đó về __bad_interrupt và nhảy thẳng về địa chỉ 0x0000 làm chip tự Reset mỗi khi ngắt xảy ra."
    ]
  },

  "lesson-14": {
    citation: "DS40002061B · Mục 7.3.1, 7.7, 16.3 · tr. 18, 22, 123",
    core: [
      "Khi chia sẻ dữ liệu giữa vòng lặp chính main() và hàm ngắt ISR trên vi điều khiển 8-bit, kỹ sư nhúng phải chặn đứng hai lỗi kinh điển: (1) Trình biên dịch tối ưu hóa sai vì không thấy biến bị đổi trong luồng main(), và (2) Xé dữ liệu nhiều byte (Data Tearing) vì CPU 8-bit không thể đọc/ghi 16-bit hay 32-bit trong một chu kỳ duy nhất.",
      "Ví dụ: biến đếm uint16_t ticks đang là 0x00FF (255). main() vừa đọc xong byte thấp (0xFF) thì ngắt ISR nổ ra, tăng ticks thành 0x0100 (256). Khi quay lại main(), CPU đọc tiếp byte cao mới (0x01) và ghép lại thành 0x01FF (511) — sai lệch nghiêm trọng! Việc tạm tắt ngắt bằng cli(), sao chép nhanh sang biến cục bộ rồi bật lại sei() (hoặc khôi phục SREG) tạo ra vùng truy cập nguyên tử (Atomic Section)."
    ],
    decisions: [
      {
        choice: "Bắt buộc dùng volatile cho MỌI biến chia sẻ với ISR, và bọc cli()/sei() cho biến > 8-bit",
        why: "Với cờ 1-byte (uint8_t), phép đọc đơn lẻ từ SRAM trên AVR đã là 1 lệnh LDS (atomic), nhưng vẫn BẮT BUỘC phải có volatile để trình biên dịch không giữ bản sao cũ trong thanh ghi r24. Với biến 16-bit/32-bit (như biến đếm xung Encoder int32_t hay giá trị hẹn giờ), thiếu khóa nguyên tử sẽ thỉnh thoảng sinh ra số nhảy vọt ngẫu nhiên cực kỳ khó debug."
      },
      {
        choice: "Khi viết hàm thư viện dùng lại nhiều nơi, tại sao nên lưu SREG thay vì gọi cứng sei()?",
        why: "Nếu một hàm tiện ích gọi cli(); ... sei(); mà bản thân hàm đó lại bị gọi từ một nơi đang chủ động tắt ngắt, lệnh sei() ở cuối sẽ vô tình bật ngắt quá sớm! Chuẩn kỹ sư (giống Mục 16.3 Datasheet và macro ATOMIC_BLOCK của <util/atomic.h>) là: uint8_t sreg = SREG; cli(); ... SREG = sreg;."
      }
    ],
    points: [
      { term: "volatile", ref: "Chuẩn C + AVR-GCC -Os", desc: "Báo cho trình biên dịch giá trị biến có thể đổi bất ngờ bởi phần cứng hoặc ISR, cấm tối ưu hóa cache biến vào thanh ghi CPU." },
      { term: "cli() vs sei() timing", ref: "Mục 7.3.1, tr. 18", desc: "Lệnh cli() khóa ngắt NGAY LẬP TỨC (không có ngắt nào chen vào sau nó); lệnh sei() luôn thực thi thêm đúng 1 lệnh kế tiếp rồi mới phục vụ ngắt đang chờ." },
      { term: "Quy tắc thanh ghi 16-bit", ref: "Mục 16.3, tr. 123", desc: "Tất cả thanh ghi 16-bit của Timer1 (TCNT1, OCR1A, ICR1) dùng chung 1 thanh ghi tạm 8-bit (TEMP). Nếu cả main() và ISR đều đọc/ghi thanh ghi 16-bit của Timer1 mà không tắt ngắt, thanh ghi TEMP sẽ bị ghi đè hỏng dữ liệu!" }
    ],
    pitfalls: [
      "Giữ đoạn cli()...sei() ngắn tối đa (chỉ 1–2 lệnh sao chép biến). Đặt hàm in UART hay _delay_ms() bên trong vùng cli() sẽ làm mất xung Timer1 và bỏ lỡ dữ liệu nhận về từ UART."
    ]
  },

  "lesson-15": {
    citation: "DS40002061B · Mục 13.2.1–13.2.3 (Bảng 13-1, 13-2) · tr. 80, 81",
    core: [
      "Trong hệ thống Bể Khuấy Trộn Chất Lỏng (nâng cấp từ Mục 4.5 / Hình 14.7) dùng phần cứng tối giản chỉ 1 nút nhấn vật lý tại PD2 (INT0), nút này đảm nhận hai vai trò theo ngữ cảnh của Máy trạng thái (FSM): khi bể đang bơm nạp (PUMPING), bấm D2 giả lập chất lỏng chạm cảm biến mức trên ULS để tắt bơm và khởi chạy cánh khuấy Mixer; còn khi đang khuấy (MIXING), bấm D2 kích E-STOP phanh động năng ngay lập tức.",
      "Thiết kế chuẩn tách bạch rõ trách nhiệm: hành động an toàn khẩn cấp (phanh cầu H khi đang khuấy) thực hiện tức thì trong ISR (< 2 µs), còn chuyển pha bơm → khuấy và in báo cáo USART chỉ dựng cờ volatile để vòng lặp chính xử lý, đồng thời kết hợp cửa sổ khóa chống dội 300 ms bằng Timer1."
    ],
    decisions: [
      {
        choice: "Bắt buộc có cửa sổ khóa chống dội 300 ms (Timer1 lockout) khi 1 nút kiêm cả ULS và E-STOP",
        why: "Tiếp điểm nút nhấn cơ khí luôn rung nảy trong 10–25 ms. Nếu lúc bấm giả lập chạm ULS (đang PUMPING), ngắt INT0 bị nổ 2 lần liên tiếp trong 15 ms, hệ thống vừa chuyển sang MIXING ở xung đầu sẽ nhảy thẳng sang E-STOP ở xung dội thứ 2! Biến lockout_ticks = 6 (6 × 50 ms = 300 ms) giảm dần trong Timer1 triệt tiêu 100% lỗi này mà không cần dùng _delay_ms()."
      },
      {
        choice: "Dùng kiến trúc Flag-based ISR cho chuyển pha thông thường, chỉ phanh cầu H trực tiếp trong ISR khi E-STOP",
        why: "Gửi log USART hay lưu EEPROM tốn hàng mili-giây; chạy chúng trong ISR sẽ khóa cứng các ngắt khác. Ngược lại, phanh gấp cầu H khi E-STOP chỉ là 3 lệnh ghi thanh ghi phần cứng (< 2 µs) nên thực hiện ngay trong ISR(INT0_vect) đảm bảo an toàn tối đa."
      }
    ],
    points: [
      { term: "volatile uint8_t state;", ref: "Máy trạng thái FSM", desc: "Lưu trạng thái hiện hành (ST_IDLE, ST_PUMPING, ST_MIXING, ST_ESTOP) chia sẻ giữa ISR và main()." },
      { term: "volatile uint8_t lockout_ticks;", ref: "Chống dội không chặn", desc: "Nạp bằng 6 (300 ms) ngay khi nhận nút; ISR bỏ qua mọi sườn dội mới cho tới khi Timer1 trừ về 0." }
    ],
    pitfalls: [
      "Không bao giờ gọi uart_puts() dài hay _delay_ms() bên trong ISR(INT0_vect): giữ ISR siêu gọn là quy tắc sống còn của hệ thống thời gian thực."
    ]
  },

  "lesson-16": {
    citation: "DS40002061B · Mục 13.1, 13.2.4–13.2.8 · tr. 79, 82, 83",
    core: [
      "ATmega328P chỉ có 2 chân ngắt ngoài độc lập (INT0/INT1), nhưng bù lại trang bị khối Pin Change Interrupt phủ gần như toàn bộ 23 chân I/O (PCINT0..7 cho Cổng B, PCINT8..14 cho Cổng C, PCINT16..23 cho Cổng D). Bất kỳ chân nào được mở mặt nạ trong PCMSKx đổi trạng thái (từ 0→1 hoặc 1→0) đều dựng cờ nhóm PCIFx và nhảy vào vector tương ứng.",
      "Với nút dừng khẩn cấp E-Stop nối chân PD7 (D7 = PCINT23, Pull-up nội), ta bật nhóm Cổng D (PCICR |= (1 << PCIE2);) và chọn riêng bit 7 (PCMSK2 |= (1 << PCINT23);). Trong ISR(PCINT2_vect), ta kiểm tra if (!(PIND & (1 << PD7))) để xác nhận đúng cạnh bấm xuống 0V rồi kích phanh động năng cầu H, đặt OCR0A = 0 và bật LED đỏ báo lỗi ngay trong vài micro-giây."
    ],
    decisions: [
      {
        choice: "Dùng PCINT23 (PD7) cho E-Stop thay vì chiếm nốt INT1 (PD3)",
        why: "Giữ trống INT1 (PD3) giúp mạch luôn sẵn sàng mở rộng gắn cảm biến tốc độ cánh khuấy (Tachometer / Encoder) cần dò sườn riêng biệt sau này, đồng thời khai thác đúng thế mạnh của Pin Change Interrupt cho các nút sự kiện khẩn cấp."
      },
      {
        choice: "Phân biệt rõ cơ chế PCINT vs INTx khi viết ISR",
        why: "Khác với INT0 cho phép chọn riêng Falling Edge bằng phần cứng (EICRA), PCINT LUÔN kích hoạt ở cả hai cạnh (lên và xuống) và gom 8 chân chung 1 vector. Vì vậy, kiểm tra lại thanh ghi PIND bên trong ISR(PCINT2_vect) là bước bắt buộc để lọc đúng cạnh nhấn và đúng chân."
      },
      {
        choice: "Tại sao E-Stop lại kích phanh cầu H NGAY TRONG ISR thay vì chỉ dựng cờ chờ main()?",
        why: "Khác với cập nhật màn hình LCD (có thể đợi main()), an toàn phần cứng (Safety Critical) như dừng khẩn cấp E-Stop yêu cầu cắt năng lượng động cơ nhanh nhất có thể (< 2 µs) bằng 3 lệnh ghi thanh ghi trực tiếp (PORTD phanh, OCR0A = 0, PORTB bật LED lỗi), sau đó mới dựng cờ estop_flag = 1 để main() hiển thị thông báo."
      }
    ],
    points: [
      { term: "PCICR |= (1 << PCIE2);", ref: "Mục 13.2.4, tr. 82", desc: "Bật ngắt nhóm 2 (PCINT16..23 thuộc Cổng D, tương ứng vector PCINT2_vect)." },
      { term: "PCMSK2 |= (1 << PCINT23);", ref: "Mục 13.2.6, tr. 83", desc: "Mở riêng mặt nạ cho chân PD7 (D7). Các chân khác trên Cổng D (như PD6 PWM đang nhảy xung liên tục!) để mặt nạ bằng 0 nên KHÔNG gây ngắt." },
      { term: "PCIFR (Bit 2: PCIF2)", ref: "Mục 13.2.5, tr. 82", desc: "Cờ báo ngắt nhóm 2, tự xóa khi vào ISR(PCINT2_vect)." }
    ],
    pitfalls: [
      "Nếu vô tình bật nhầm bit PCINT22 (PD6 — đang xuất xung PWM 976 Hz) trong PCMSK2, mỗi giây ISR(PCINT2_vect) sẽ bị gọi gần 2.000 lần làm nghẽn hệ thống! Luôn chỉ bật đúng bit PCINT23 cho chân E-Stop."
    ]
  },

  "lesson-17": {
    citation: "DS40002061B · Mục 16.1–16.3, 16.9.2, 16.11.1–16.11.2 (Bảng 16-4, 16-5) · tr. 121, 123, 134, 145",
    core: [
      "Timer/Counter1 là bộ định thời 16-bit (đếm 0..65535) có độ chính xác cao nhất trên ATmega328P. Trong chế độ CTC (Clear Timer on Compare Match, Mode 4 trong Bảng 16-4 với WGM13:0 = 0100), phần cứng tự động so sánh TCNT1 với OCR1A và ngay khi bằng nhau sẽ xóa TCNT1 về 0x0000 ở nhịp clock kế tiếp.",
      "Với F_CPU = 16 MHz và bộ chia Prescaler N = 64 (CS11 = 1, CS10 = 1), tần số đếm là 250 kHz (mỗi nhịp = 4 µs). Để tạo chu kỳ định thời chính xác tuyệt đối 50 ms (50.000 µs), ta nạp OCR1A = (50.000 / 4) - 1 = 12.499 (trừ 1 vì bộ đếm tính cả trạng thái 0)."
    ],
    decisions: [
      {
        choice: "Chọn Mode 4 CTC (TOP = OCR1A) thay vì Mode 0 Normal (Overflow) hay _delay_ms(50)",
        why: "(1) Nếu dùng Mode 0 Normal, bạn phải tự tính giá trị nạp trước TCNT1 = 65536 - 12500 và nạp lại thủ công bên trong ISR; nhưng vì độ trễ vào ISR không cố định (nếu đang phục vụ ngắt khác), đồng hồ sẽ bị trôi sai lệch tích lũy dần! CTC xóa về 0 hoàn toàn bằng phần cứng nên sai số chu kỳ bằng 0 tuyệt đối. (2) So với Mode 12 CTC (TOP = ICR1), Mode 4 dùng OCR1A cho phép giữ trống ICR1 nếu sau này cần đo độ rộng xung ngoài (Input Capture)."
      },
      {
        choice: "Chọn Prescaler N = 64 (OCR1A = 12499) cho nhịp 50 ms thay vì N = 1, N = 8 hay N = 1024",
        why: "Kiểm tra toán học theo giới hạn 16-bit (≤ 65535): (1) N = 1 cần 800.000 nhịp (> 65535, tràn!). (2) N = 8 cần 100.000 nhịp (> 65535, vẫn tràn!). (3) N = 1024 cần 781.25 nhịp (ra số thập phân lẻ → phải làm tròn thành 781 gây sai số tích lũy!). (4) N = 64 cho đúng số nguyên chẵn tuyệt đối 12.500 (OCR1A = 12499) — sai số 0.000%!"
      }
    ],
    points: [
      { term: "TCCR1A = 0;", ref: "Mục 16.11.1, tr. 144", desc: "Ngắt ngõ ra OC1A/OC1B (COM1=0) và giữ WGM11 = 0, WGM10 = 0 (rất quan trọng để xóa sạch cài đặt PWM mặc định của Arduino trên Timer1)." },
      { term: "TCCR1B = (1<<WGM12) | (1<<CS11) | (1<<CS10);", ref: "Bảng 16-4 & 16-5, tr. 146", desc: "Chọn Mode 4 CTC (WGM12 = 1) và Prescaler chia 64 (CS11 = 1, CS10 = 1)." },
      { term: "OCR1A = 12499;", ref: "Mục 16.9.2, tr. 134", desc: "Công thức: OCR1A = (F_CPU × T) / N - 1 = (16.000.000 × 0.05) / 64 - 1 = 12499." },
      { term: "Trình tự ghi 16-bit nội bộ", ref: "Mục 16.3, tr. 123", desc: "Phần cứng yêu cầu ghi OCR1AH (byte cao vào TEMP) trước rồi ghi OCR1AL (chốt cả 16 bit cùng lúc); AVR-GCC tự sinh đúng thứ tự khi viết OCR1A = 12499;." }
    ],
    pitfalls: [
      "Rất nhiều người quên viết TCCR1A = 0; khi chạy trên Tinkercad: hàm init() của Arduino đặt sẵn WGM10 = 1 trong TCCR1A (Phase Correct PWM), khiến lệnh TCCR1B |= (1 << WGM12); vô tình biến thành Mode 5 (Fast PWM 8-bit) thay vì Mode 4 CTC 16-bit!"
    ]
  },

  "lesson-18": {
    citation: "DS40002061B · Mục 16.7, 16.11.4–16.11.5, 16.11.8–16.11.9 · tr. 130, 148, 150",
    core: [
      "Khi Timer1 ở chế độ CTC đếm tới giá trị OCR1A, phần cứng đồng thời xóa TCNT1 về 0 và dựng cờ OCF1A trong thanh ghi TIFR1. Khi bật bit cho phép ngắt OCIE1A trong thanh ghi TIMSK1 kèm sei(), CPU nhảy vào hàm ISR(TIMER1_COMPA_vect) đều đặn như một đồng hồ thạch anh chuẩn xác thay thế hoàn toàn rơ-le thời gian cơ khí T1 (10s) trong Hình 14.7.",
      "Từ một nhịp gốc duy nhất (System Tick 50 ms ở Bài 26 hoặc 1 giây ở bài này), ta đồng thời điều phối mọi pha của Bể Khuấy Trộn: tăng mềm PWM Soft-Start mỗi 50 ms, đếm 5s quay thuận CW, chèn 0.5s phanh bảo vệ cầu H, đảo sang 5s quay nghịch CCW, đếm cửa sổ chống dội nút nhấn 300 ms và chớp LED cảnh báo khi E-Stop."
    ],
    decisions: [
      {
        choice: "Dùng 1 Hardware Timer tạo System Tick dùng chung thay vì tốn nhiều Timer riêng cho từng pha khuấy",
        why: "ATmega328P chỉ có 3 Timer (Timer0 đã lái PWM cánh khuấy, Timer2 có chân đụng SPI). Kỹ sư nhúng chuyên nghiệp luôn dùng 1 Timer (Timer1 CTC 50 ms) làm nhịp nền chung (Cooperative Scheduler): chỉ cần một biến đếm mix_ticks là chia cực mượt pha Soft-Start, 5s CW, 0.5s phanh, 5s CCW và 300 ms chống dội phím."
      },
      {
        choice: "Chọn OCR1A = 62499 (Prescaler 256) hoặc 15624 (Prescaler 1024) khi cần nhịp đúng 1 giây thuần túy",
        why: "Với chu kỳ 1.000 s ở 16 MHz: Prescaler 64 cần 250.000 (tràn 16-bit), còn Prescaler 256 (OCR1A = 62499) và Prescaler 1024 (OCR1A = 15624) đều cho số nguyên chẵn chính xác 100%, không sai số."
      }
    ],
    points: [
      { term: "TIMSK1 = (1 << OCIE1A);", ref: "Mục 16.11.8, tr. 150", desc: "Cho phép phát ngắt Compare Match A của Timer1 (Vector 12: TIMER1_COMPA_vect)." },
      { term: "TIFR1 (Bit OCF1A)", ref: "Mục 16.11.9, tr. 150", desc: "Cờ ngắt phần cứng, tự động xóa về 0 khi CPU nhảy vào ISR(TIMER1_COMPA_vect)." },
      { term: "Biến mix_ticks / mix_sec", ref: "Thay thế rơ-le thời gian T1", desc: "Đếm chính xác chu trình khuấy 10s (5s CW → 5s CCW) rồi tự dừng và ghi nhận hoàn thành mẻ." }
    ],
    pitfalls: [
      "Nếu bạn giảm OCR1A xuống nhỏ hơn giá trị TCNT1 hiện tại trong lúc Timer1 đang chạy ở chế độ CTC (không có Double Buffering như PWM!), TCNT1 sẽ trượt qua điểm so sánh và phải đếm hết vòng 65535 mới quay lại 0 — luôn đặt TCNT1 = 0; khi đổi đỉnh OCR1A."
    ]
  },

  "lesson-19": {
    citation: "DS40002061B · Mục 24.1, 24.2, 24.5, 24.9.1 (Bảng 24-3, 24-4) · tr. 247, 251, 257",
    core: [
      "Khối ADC bên trong ATmega328P là bộ chuyển đổi xấp xỉ liên tiếp 10-bit (Successive Approximation ADC) dùng chung một tụ lấy mẫu (Sample-and-Hold 14 pF) kết nối tới 6 chân tương tự PC0..PC5 thông qua bộ dồn kênh tương tự (Analog Multiplexer). Kết quả số 10-bit (0..1023) tuân theo công thức ADC = (V_in × 1024) / V_REF.",
      "Thanh ghi ADMUX quyết định 3 thông số cốt lõi: nguồn điện áp chuẩn V_REF (REFS1:0), kiểu căn lề dữ liệu 10-bit (ADLAR) và kênh ngõ vào đang đo (MUX3:0). Lệnh ADMUX = (1 << REFS0); chọn V_REF = AVCC (~5V), căn phải 10-bit (ADLAR = 0) và nối tụ lấy mẫu tới kênh ADC0 (PC0 / A0 — cảm biến nhiệt độ TMP36)."
    ],
    decisions: [
      {
        choice: "Chọn REFS = AVCC 5V (REFS1=0, REFS0=1) thay vì Internal 1.1V (11) hay External AREF (00)",
        why: "(1) Nếu chọn Internal 1.1V, cảm biến TMP36 (V_out = 0.5V + 0.01V/°C) đạt 1.1V ngay tại 60°C và bị bão hòa kịch trần 1023 ở nhiệt độ cao; đặc biệt biến trở MANUAL (ADC1) kéo từ 0V lên 5V sẽ chạm trần 1023 ngay khi mới vặn 22% hành trình! (2) External AREF (00) đòi hỏi phải hàn thêm IC tạo áp chuẩn ngoài (như TL431). Do đó AVCC (5V) vừa phủ trọn dải 0–5V của cả TMP36 lẫn biến trở, vừa giúp phép đọc biến trở trở nên tỉ lệ (ratiometric) tự triệt tiêu sai số nếu nguồn 5V USB dao động nhẹ."
      },
      {
        choice: "Giữ ADLAR = 0 (căn phải đủ 10-bit) thay vì ADLAR = 1 (căn trái đọc nhanh 8-bit ADCH)",
        why: "Ở tham chiếu 5V, 10-bit (1024 bậc) cho độ phân giải 4.88 mV/bước, tương đương 0.49°C cho TMP36 (đủ mịn để điều tốc khuấy êm). Nếu đặt ADLAR = 1 để lấy gọn 8-bit ADCH (256 bậc), mỗi bước nhảy tới 19.5 mV ≈ 2°C, làm tốc độ cánh khuấy nhảy cục bộ rất thô."
      }
    ],
    points: [
      { term: "REFS1 = 0, REFS0 = 1 (AVCC)", ref: "Bảng 24-3, tr. 257", desc: "Dùng nguồn AVCC (5V) làm điện áp tham chiếu, có tụ lọc 100 nF nối từ chân AREF xuống GND." },
      { term: "MUX3:0 = 0000 (ADC0 / A0)", ref: "Bảng 24-4, tr. 258", desc: "Kết nối cảm biến nhiệt độ TMP36 tại chân PC0 vào khối chuyển đổi ADC." },
      { term: "ADLAR = 0 (Right Adjusted)", ref: "Mục 24.9.1 & 24.9.3, tr. 257, 259", desc: "10-bit kết quả nằm ở ADCL[7:0] và 2 bit thấp của ADCH[1:0], đọc trực tiếp thành số 0..1023 qua thanh ghi ảo ADC." },
      { term: "Công thức TMP36 chính xác", ref: "Mục 24.7, tr. 254", desc: "V_mV = ADC × 5000.0 / 1024.0; Temp_C = (V_mV - 500.0) / 10.0 (tại 25°C cho 750 mV → ADC ≈ 154)." }
    ],
    pitfalls: [
      "Mục 24.5.2 (Caution) cảnh báo nghiêm trọng: khi đã bật REFS0 = 1 (AVCC) hoặc REFS = 1.1V nội, tuyệt đối KHÔNG cấp nguồn điện áp bên ngoài vào chân AREF vì hai nguồn sẽ chập ngắn mạch trực tiếp bên trong chip!"
    ]
  },

  "lesson-20": {
    citation: "DS40002061B · Mục 24.3, 24.4, 24.7, 24.9.2–24.9.3 (Bảng 24-5) · tr. 249, 250, 258",
    core: [
      "Để đạt đủ độ chính xác 10-bit, tụ lấy mẫu nội và mạch so sánh SAR bên trong ATmega328P yêu cầu xung nhịp nuôi ADC (f_ADC) nằm trong dải vàng từ 50 kHz đến 200 kHz (Mục 24.4). Với thạch anh 16 MHz, ta phải bật bộ chia Prescaler bằng 128 (ADPS2:0 = 111 trong ADCSRA) để đạt f_ADC = 16 MHz / 128 = 125 kHz.",
      "Mỗi lần chuyển đổi bình thường tốn đúng 13 chu kỳ clock ADC (~104 µs ở 125 kHz; riêng lần đo đầu tiên sau khi bật ADEN tốn 25 chu kỳ để nạp khởi tạo mạch tương tự). Quá trình đo được kích bằng bit ADSC = 1; khi chuyển đổi xong, phần cứng tự kéo ADSC về 0 và dựng cờ ADIF = 1."
    ],
    decisions: [
      {
        choice: "Chọn Prescaler 128 (f_ADC = 125 kHz) thay vì Prescaler 64 (250 kHz) hay 32 (500 kHz)",
        why: "Ở F_CPU = 16 MHz, Prescaler 64 cho f_ADC = 250 kHz (VƯỢT NGƯỠNG 200 kHz tối đa của Datasheet để đảm bảo đủ 10-bit chính xác). Prescaler 128 là hệ số chia DUY NHẤT ở 16 MHz đưa f_ADC lọt gọn vào giữa khoảng 50–200 kHz (125 kHz), vẫn đạt tốc độ gần 9.600 mẫu/giây — thừa gấp trăm lần nhu cầu đo nhiệt độ dung dịch 20 mẫu/giây của bể khuấy!"
      },
      {
        choice: "Dùng Single Conversion (kích đo từng lần) thay vì Free Running Mode",
        why: "Khi chỉ đo 1 kênh cố định tốc độ cao (như lấy mẫu âm thanh), Free Running chạy rất tốt. Nhưng bài mở rộng ADC của Bể Khuấy Trộn phải đọc LUÂN PHIÊN 2 kênh (ADC0 TMP36 và ADC1 biến trở). Trong Free Running, mẫu mới tự động kích chạy liên tục nên khi bạn đổi kênh MUX rất dễ bị lẫn mẫu cũ của kênh trước sang kênh sau (lệch pha 1 mẫu). Single Conversion kiểm soát chính xác 100% thời điểm đổi kênh và lấy mẫu."
      }
    ],
    points: [
      { term: "ADCSRA = (1<<ADEN) | (1<<ADPS2) | (1<<ADPS1) | (1<<ADPS0);", ref: "Bảng 24-5, tr. 259", desc: "Cấp nguồn khối ADC và chọn hệ số chia 128 → f_ADC = 125 kHz tại 16 MHz." },
      { term: "ADCSRA |= (1 << ADSC); while (ADCSRA & (1 << ADSC));", ref: "Mục 24.9.2, tr. 258", desc: "Bắt đầu đo 1 mẫu và chờ 104 µs cho tới khi phần cứng tự xóa ADSC về 0." },
      { term: "Thứ tự khóa dữ liệu ADCL → ADCH", ref: "Mục 24.9.3, tr. 259", desc: "Datasheet bắt buộc đọc ADCL trước (khóa không cho ADC ghi đè) rồi mới đọc ADCH (mở khóa). Trình biên dịch AVR-GCC tuân thủ chính xác thứ tự này khi bạn đọc thanh ghi 16-bit ADC." }
    ],
    pitfalls: [
      "Nếu bạn đọc cờ ADIF thay vì chờ ADSC về 0 để biết đo xong, nhớ rằng cờ ADIF KHÔNG tự xóa khi dùng Polling — bạn phải tự xóa thủ công bằng cách GHI 1 (ADCSRA |= (1 << ADIF);), nếu quên thì từ lần đo thứ 2 trở đi vòng chờ sẽ thoát ngay lập tức với dữ liệu cũ! Chờ bit ADSC gọn và an toàn hơn hẳn."
    ]
  },

  "lesson-21": {
    citation: "DS40002061B · Mục 24.6, 24.8, 24.9.4–24.9.5 (Bảng 24-6) · tr. 252, 255, 260",
    core: [
      "Bởi toàn bộ 6 chân tương tự A0..A5 dùng chung duy nhất một bộ ADC 10-bit thông qua bộ chuyển mạch MUX, việc chuyển qua lại giữa cảm biến nhiệt độ TMP36 (ADC0 / PC0) và biến trở chỉnh tay MANUAL (ADC1 / PC1) đòi hỏi phải thay thế sạch 4 bit thấp MUX3:0 của thanh ghi ADMUX mà không làm thay đổi 4 bit cao (chứa REFS1:0 và ADLAR).",
      "Đồng thời, các chân PC0..PC5 vốn tích hợp cả tầng đệm ngõ vào số (Digital Input Buffer). Khi chân mang điện áp tương tự lơ lửng quanh vùng 1.5V–3.5V, tầng đệm số này bị dẫn nửa chừng gây tiêu hao dòng và sinh nhiễu chuyển mạch ngược vào kênh ADC. Mục 24.9.5 cung cấp thanh ghi DIDR0 để ngắt hẳn tầng đệm số trên các chân đang làm ngõ vào analog."
    ],
    decisions: [
      {
        choice: "Dùng công thức ADMUX = (ADMUX & 0xF0) | (ch & 0x0F); thay vì ADMUX |= ch;",
        why: "Lỗi kinh điển khi đọc đa kênh: sau khi đo kênh 1 (MUX3:0 = 0001), nếu bạn chuyển về đo kênh 0 bằng ADMUX |= 0;, bit MUX0 vẫn giữ nguyên là 1 nên bạn đọc nhầm kênh 1 mãi! Mặt nạ & 0xF0 xóa sạch 4 bit kênh cũ về 0 trước khi nạp kênh mới, đồng thời bảo toàn nguyên vẹn điện áp chuẩn REFS0."
      },
      {
        choice: "Tắt đệm số bằng DIDR0 |= (1 << ADC0D) | (1 << ADC1D); nhưng KHÔNG tắt ADC4D/ADC5D",
        why: "Chân PC4 (ADC4 / A4) và PC5 (ADC5 / A5) đang dùng làm đường truyền số SDA/SCL cho giao tiếp I2C điều khiển LCD (Bài 23)! Chỉ tắt đệm số trên đúng hai chân analog thuần túy A0 và A1 giúp giảm nhiễu ADC mà không làm hỏng bus I2C."
      }
    ],
    points: [
      { term: "ADMUX = (ADMUX & 0xF0) | (ch & 0x0F);", ref: "Mục 24.9.1, tr. 257", desc: "Chuyển kênh đo an toàn từ ADC0 (TMP36) sang ADC1 (biến trở MANUAL) và ngược lại." },
      { term: "DIDR0 (ADC0D, ADC1D)", ref: "Mục 24.9.5, tr. 261", desc: "Vô hiệu hóa tầng đệm ngõ vào số trên PC0, PC1 để giảm nhiễu và dòng tiêu thụ khi đo điện áp liên tục." },
      { term: "Tổng trở nguồn tối ưu ≤ 10 kΩ", ref: "Mục 24.6.1, tr. 252", desc: "Datasheet thiết kế tụ Sample-and-Hold tối ưu cho nguồn có trở kháng ra ≤ 10 kΩ (biến trở 10 kΩ và TMP36 đều đáp ứng tốt; nếu cảm biến trở kháng cao > 50 kΩ, nên đọc bỏ 1 mẫu đầu sau khi đổi kênh)." }
    ],
    pitfalls: [
      "Khi đã set bit ADC0D = 1 trong DIDR0, đọc thanh ghi số PINC bit 0 sẽ luôn trả về 0 — chỉ bật DIDR0 cho chân chắc chắn dùng làm ADC."
    ]
  },

  "lesson-22": {
    citation: "DS40002061B · Chương 20 (Bảng 20-1, 20-6, Mục 20.6, 20.11) · tr. 179, 183, 195, 199",
    core: [
      "USART0 là bộ truyền nhận nối tiếp phần cứng trên hai chân PD0 (RXD) và PD1 (TXD). Khác với SPI hay I2C, UART không có dây xung nhịp đi kèm (bất đồng bộ), nên cả vi điều khiển và máy tính phải thống nhất chính xác cùng tốc độ Baud (sai số tổng < ±2%) và khung bit (Start bit 0, 8 bit dữ liệu LSB trước, 1 Stop bit 1 — gọi tắt 8N1).",
      "Mạch phát Baud bên trong chia xung hệ thống 16 MHz qua thanh ghi 12-bit UBRR0 theo công thức Bảng 20-1: UBRR0 = (F_CPU / (16 × BAUD)) - 1 (ở chế độ thường U2X0 = 0). Với 9600 bps, UBRR0 = 103 cho tốc độ thực 9615 bps (sai số chỉ +0.16%)."
    ],
    decisions: [
      {
        choice: "Chọn 9600 bps (U2X0 = 0, UBRR0 = 103) thay vì 115200 bps (U2X0 = 0)",
        why: "Tra ngay Bảng 20-6 (tr. 199) của Datasheet ở 16 MHz: nếu bạn chạy 115200 bps ở chế độ thường (U2X0 = 0, UBRR0 = 8), sai số tốc độ lên tới -3.5% — VƯỢT NGƯỠNG lỗi khung UART (~2%) dẫn đến in ra toàn ký tự rác! Muốn chạy 115200 bps ở 16 MHz bắt buộc phải bật chế độ gấp đôi tốc độ U2X0 = 1 (UBRR0 = 16, sai số giảm về +2.1% hoặc dùng thạch anh đặc biệt 14.7456 MHz). Còn 9600 bps với UBRR0 = 103 đạt sai số cực đẹp 0.2%, hoạt động ổn định 100% trên mọi dây cáp và Tinkercad."
      },
      {
        choice: "Chờ cờ UDRE0 (bộ đệm rỗng) khi phát, nhưng ưu tiên ngắt RXCIE0 khi nhận lệnh từ PC",
        why: "Khi gửi (TX), bộ phát có bộ đệm kép nên chờ UDRE0 cho phép nạp byte kế tiếp ngay khi byte trước vừa chuyển sang thanh ghi dịch, không để hở khoảng trống giữa các byte (khác với cờ TXC chỉ báo sau khi byte cuối đã ra hết dây — TXC chỉ dùng khi cần ngắt chiều RS-485 hoặc đi ngủ!). Khi nhận (RX), PC có thể gửi lệnh 'A', 'M', 'S' bất kỳ lúc nào; nếu không dùng ngắt RXCIE0, vòng lặp chính đang bận rất dễ bỏ lỡ ký tự (lỗi Data OverRun DOR0)."
      }
    ],
    points: [
      { term: "UBRR0H = 0; UBRR0L = 103;", ref: "Bảng 20-1 & 20-6, tr. 182, 199", desc: "Tốc độ 9600 bps ở F_CPU = 16 MHz (U2X0 = 0, sai số +0.2%)." },
      { term: "UCSR0B = (1<<RXEN0) | (1<<TXEN0);", ref: "Mục 20.11.3, tr. 201", desc: "Bật bộ thu/phát UART, ghi đè chức năng GPIO trên PD0/PD1. Thêm (1 << RXCIE0) nếu muốn nhận lệnh bằng ngắt USART_RX_vect." },
      { term: "UCSR0C = (1<<UCSZ01) | (1<<UCSZ00);", ref: "Mục 20.11.4, tr. 202", desc: "Asynchronous USART (UMSEL0=00), No Parity (UPM0=00), 1 Stop bit (USBS0=0), 8-bit data (UCSZ0=011)." },
      { term: "while (!(UCSR0A & (1<<UDRE0))); UDR0 = c;", ref: "Mục 20.6.1, tr. 184", desc: "Đảm bảo bộ đệm phát sẵn sàng trước khi nạp ký tự mới vào UDR0." }
    ],
    pitfalls: [
      "Không dùng chung Serial.begin() của Arduino với ISR(USART_RX_vect) viết tay vì Arduino core đã định nghĩa sẵn ISR(USART_RX_vect) gây lỗi biên dịch trùng lặp vector (multiple definition)."
    ]
  },

  "lesson-23": {
    citation: "DS40002061B · Chương 22 (Mục 22.5–22.7, Bảng 22-2, Mục 22.9) · tr. 216, 221, 227, 239",
    core: [
      "TWI (Two-Wire Interface — tên thương mại của I2C trên AVR) dùng hai đường cực thu hở (Open-Drain) SDA (PC4 / A4) và SCL (PC5 / A5) kéo lên 5V qua điện trở Pull-up. Mọi thiết bị trên bus đều được phân biệt bằng địa chỉ 7-bit (module LCD PCF8574 trên Tinkercad thường là 0x20 hoặc 0x27).",
      "Phần cứng TWI hoạt động theo máy trạng thái sự kiện (Event-driven State Machine): sau khi hoàn tất mỗi công đoạn (phát START, gửi SLA+W, gửi 1 byte dữ liệu), TWI tự động kéo giữ đường SCL ở mức thấp (Clock Stretching), dựng cờ TWINT = 1 và ghi mã kết quả vào 5 bit cao của TWSR (Bảng 22-2). Bus chỉ tiếp tục bước tiếp theo khi phần mềm ghi logic 1 vào bit TWINT trong TWCR để xóa cờ."
    ],
    decisions: [
      {
        choice: "Dùng LCD 16×2 qua TWI/I2C (2 dây A4/A5) thay vì nối song song 4-bit / 8-bit trực tiếp",
        why: "Một màn hình LCD 16×2 nối song song 4-bit đã ngốn mất 6 chân GPIO (RS, E, D4..D7), còn 8-bit ngốn tới 10 chân. Với ATmega328P chỉ có 20 chân khả dụng phải gánh đủ 10 ngoại vi (L293D, 2 nút ngắt, nút TIMER, LED, 2 kênh ADC, UART, SPI 74HC595), dùng I2C giải phóng ngay 4–8 chân quý giá mà vẫn mở rộng ghép chung thêm cảm biến áp suất/RTC trên cùng 2 dây A4/A5!"
      },
      {
        choice: "Chọn Standard Mode 100 kHz (TWBR = 72, Prescaler = 1) thay vì Fast Mode 400 kHz (TWBR = 12)",
        why: "IC mở rộng cổng PCF8574 gắn sau màn hình LCD chỉ có tốc độ xung SCL định mức tối đa 100 kHz theo Datasheet của PCF8574; ép chạy 400 kHz trên dây nối breadboard dễ bị méo sườn lên do điện dung ký sinh gây lỗi NACK. Theo công thức Mục 22.5.2: f_SCL = 16 MHz / (16 + 2 × 72 × 1) = 100.000 Hz chuẩn xác."
      }
    ],
    points: [
      { term: "TWBR = 72; TWSR = 0x00;", ref: "Mục 22.5.2 & 22.9.1, tr. 221, 239", desc: "Prescaler = 1 (TWPS1:0 = 00) và TWBR = 72 tạo tần số SCL đúng chuẩn 100 kHz ở 16 MHz." },
      { term: "TWCR = (1<<TWINT)|(1<<TWSTA)|(1<<TWEN);", ref: "Mục 22.9.2, tr. 240", desc: "Xóa cờ TWINT (bằng cách GHI 1), bật TWI và phát điều kiện START ra bus." },
      { term: "TWCR = (1<<TWINT)|(1<<TWSTO)|(1<<TWEN);", ref: "Mục 22.9.2, tr. 240", desc: "Phát điều kiện STOP giải phóng bus (lưu ý sau STOP thì TWINT không dựng lại 1 nên không chờ TWINT sau STOP)." },
      { term: "Kiểm tra mã trạng thái (TWSR & 0xF8)", ref: "Bảng 22-2, tr. 227", desc: "0x08: START OK · 0x18: SLA+W nhận ACK · 0x20: NACK (sai địa chỉ I2C hoặc chưa nối dây) · 0x28: Data nhận ACK." }
    ],
    pitfalls: [
      "Một trong những lỗi treo mạch phổ biến nhất với I2C: nếu thiết bị Slave không phản hồi hoặc dây SDA/SCL bị chập mass, vòng lặp while (!(TWCR & (1 << TWINT))); sẽ treo vĩnh viễn. Trong firmware thương mại, kỹ sư luôn thêm biến đếm timeout để thoát an toàn và reset bus TWI."
    ]
  },

  "lesson-24": {
    citation: "DS40002061B · Chương 19 (Mục 19.3, Bảng 19-2, 19-5, Mục 19.5) · tr. 169, 172, 175",
    core: [
      "SPI (Serial Peripheral Interface) hoạt động như một mạch dịch vòng song công (Full-Duplex) tốc độ cao nối giữa thanh ghi dịch 8-bit của Master (ATmega328P) và thanh ghi dịch của Slave (IC 74HC595 lái thanh 8 LED mức gió). Khi Master ghi 1 byte vào thanh ghi SPDR, bộ tạo xung tự động đánh đúng 8 nhịp trên chân SCK (PB5 / D13) để đẩy lần lượt 8 bit (mặc định MSB trước, DORD = 0) ra chân MOSI (PB3 / D11).",
      "Khi đủ 8 nhịp, cờ SPIF trong thanh ghi SPSR dựng lên 1. Ta kéo chân chốt Latch RCLK (nối vào PB2 / D10) từ LOW lên HIGH để chốt đồng thời toàn bộ 8 bit mới ra 8 chân LED mà không bị hiện tượng nhòe/chớp khi dịch."
    ],
    decisions: [
      {
        choice: "Dùng SPI phần cứng + 74HC595 thay vì 8 chân GPIO trực tiếp hoặc shiftOut() phần mềm",
        why: "8 LED trực tiếp tốn 8 chân GPIO (không thể bố trí trên ATmega328P đang chạy đủ 10 ngoại vi). Còn hàm shiftOut() băm xung bằng phần mềm tốn hàng trăm chu kỳ CPU (~100 µs/byte), trong khi SPI phần cứng ở 1 MHz dịch xong 1 byte chỉ mất đúng 8 µs và chạy song song với CPU!"
      },
      {
        choice: "Chọn SPI Mode 0 (CPOL = 0, CPHA = 0) và tốc độ 1 MHz (SPR0 = 1) thay vì Mode 1/2/3 hay 8 MHz",
        why: "IC 74HC595 lấy mẫu dữ liệu vào thanh ghi dịch ở cạnh LÊN (Rising Edge) của xung nhịp SHCP khi trạng thái nghỉ ở mức thấp — khớp chính xác tuyệt đối với SPI Mode 0 (Bảng 19-2, tr. 174). Tốc độ 1 MHz (F_CPU / 16) vừa đủ siêu nhanh (8 µs cho cả 8 LED) vừa an toàn trên dây breadboard hơn hẳn 8 MHz (dễ dội sóng phản xạ)."
      },
      {
        choice: "Bắt buộc đặt chân SS (PB2 / D10) làm Output dù dùng chân nào làm Latch đi nữa",
        why: "Mục 19.3.2 (tr. 172) quy định một cơ chế phần cứng đặc trưng của AVR: khi ở chế độ SPI Master (MSTR = 1), nếu chân SS (PB2) đang cấu hình là Input và bị kéo xuống mức LOW dù chỉ thoáng qua, phần cứng sẽ coi là có Master khác chiếm bus và TỰ ĐỘNG ép chip tụt về chế độ Slave (xóa MSTR = 0, dựng cờ SPIF) làm hỏng hoàn toàn luồng truyền! Đặt DDRB |= (1 << PB2); và tận dụng ngay PB2 làm chân Latch cho 74HC595 triệt tiêu triệt để lỗi này."
      }
    ],
    points: [
      { term: "SPCR = (1<<SPE) | (1<<MSTR) | (1<<SPR0);", ref: "Mục 19.5.1, Bảng 19-5, tr. 176", desc: "Bật SPI, chế độ Master, MSB trước (DORD=0), Mode 0 (CPOL=0, CPHA=0), xung SCK = F_CPU / 16 = 1 MHz." },
      { term: "SPDR = data; while (!(SPSR & (1<<SPIF)));", ref: "Mục 19.5.2–19.5.3, tr. 177", desc: "Đẩy 1 byte ra MOSI và đợi cờ hoàn tất SPIF. Cờ SPIF tự động được xóa sau khi đọc SPSR rồi truy cập SPDR." },
      { term: "Xung chốt Latch (PB2)", ref: "Giao tiếp 74HC595", desc: "Kéo PB2 xuống LOW trước khi truyền, truyền xong SPDR rồi kéo PB2 lên HIGH để cập nhật tức thời cả 8 LED." }
    ],
    pitfalls: [
      "Nếu quên đặt DDRB cho cả 3 chân MOSI (PB3), SCK (PB5) và SS (PB2) làm Output trước khi bật SPCR, phần cứng SPI sẽ KHÔNG tự kích chiều Output cho MOSI/SCK và thanh 8 LED sẽ tối thui."
    ]
  },

  "lesson-25": {
    citation: "DS40002061B · Mục 8.4, 8.6.1–8.6.3 (Bảng 8-1) · tr. 30, 33, 34",
    core: [
      "ATmega328P sở hữu 1024 byte bộ nhớ EEPROM bất khả biến (Non-Volatile, địa chỉ 0x000..0x3FF), dùng để lưu giữ tổng số mẻ trộn đã hoàn thành và cấp tốc độ cánh khuấy mặc định của Bể Khuấy Trộn ngay cả khi mất điện hoặc nhấn Reset. Mỗi ô nhớ EEPROM chịu được ít nhất 100.000 chu kỳ xóa/ghi và mất khoảng 3.4 ms (ở chế độ mặc định Erase and Write — Bảng 8-1) nhờ bơm điện tích nội bộ.",
      "Nhằm ngăn CPU chạy lỗi làm ghi đè rác vào EEPROM, Mục 8.4.1 áp đặt quy trình mở khóa phần cứng 2 bước nghiêm ngặt trong thanh ghi EECR: sau khi đợi lần ghi trước xong (EEPE == 0) và nạp EEAR + EEDR, phần mềm phải ghi 1 vào bit EEMPE (Master Write Enable) rồi ghi 1 vào EEPE (Write Enable) trong vòng TỐI ĐA 4 chu kỳ xung nhịp kế tiếp."
    ],
    decisions: [
      {
        choice: "Dùng EEPROM nội thay vì lưu vào SRAM hay bộ nhớ chương trình Flash",
        why: "(1) SRAM mất trắng dữ liệu ngay khi mất điện hoặc Reset. (2) Bộ nhớ Flash của ATmega328P chỉ cho phép ghi từ vùng Bootloader (lệnh SPM), buộc phải xóa cả trang 128 byte mỗi lần và tuổi thọ chỉ 10.000 lần. EEPROM nội cho phép ghi lẻ từng byte ngay từ code ứng dụng với tuổi thọ gấp 10 lần (100.000 chu kỳ)."
      },
      {
        choice: "Bắt buộc tắt ngắt (cli) quanh 2 dòng EEMPE → EEPE và dùng kỹ thuật Read-Before-Write (Update)",
        why: "(1) Nếu một ngắt (như Timer1 hay INT0) bất ngờ nổ ra đúng vào khe hở giữa dòng EECR |= (1 << EEMPE); và EECR |= (1 << EEPE);, thời gian nhảy vào ISR vượt xa 4 chu kỳ clock nên bit EEMPE tự tắt và lệnh ghi bị hủy hoàn toàn! (2) Luôn đọc giá trị cũ trong EEPROM trước — chỉ ghi khi giá trị mới THỰC SỰ khác, vừa tránh chờ 3.4 ms vô ích vừa bảo vệ tuổi thọ EEPROM suốt hàng chục năm."
      }
    ],
    points: [
      { term: "while (EECR & (1 << EEPE));", ref: "Mục 8.4.1, tr. 31", desc: "Chờ chu kỳ ghi trước (3.4 ms) hoàn tất trước khi đọc/ghi tiếp. Không được ghi EEAR/EEDR khi EEPE đang bằng 1." },
      { term: "EECR |= (1<<EEMPE); EECR |= (1<<EEPE);", ref: "Mục 8.6.3, tr. 34", desc: "Phải nằm liên tiếp nhau trong khung 4 chu kỳ clock (bọc trong cli() / khôi phục SREG); CPU tạm dừng 2 chu kỳ khi EEPE được kích." },
      { term: "Đọc: EECR |= (1 << EERE); return EEDR;", ref: "Mục 8.6.3, tr. 34", desc: "Đọc EEPROM rất nhanh (CPU dừng 4 chu kỳ rồi có ngay dữ liệu tại EEDR, không tốn 3.4 ms và không bị giới hạn số lần đọc)." },
      { term: "Chống lỗi sụt nguồn (BOD)", ref: "Mục 8.4.2, tr. 32", desc: "Datasheet cảnh báo khi nguồn VCC tụt chậm lúc rút điện, CPU có thể chạy sai lệnh làm hỏng ô nhớ 0x000. Giải pháp: bật Fuse Brown-Out Detector (BOD) và lưu cấu hình Bể Khuấy Trộn bắt đầu từ địa chỉ 0x010." }
    ],
    pitfalls: [
      "Nếu biên dịch ở chế độ không tối ưu (-O0 trên Microchip Studio), trình biên dịch có thể sinh ra hơn 4 chu kỳ máy giữa hai lệnh EEMPE và EEPE khiến hàm tự viết không ghi được EEPROM! Luôn biên dịch ở -Os (hoặc dùng hàm eeprom_update_byte() chuẩn của <avr/eeprom.h> đã viết bằng hợp ngữ tối ưu)."
    ]
  },

  "lesson-26": {
    citation: "DS40002061B · Mục 1 (Hình 1-1), 9.11–9.12.2 (Bảng 9-18), 12.4 (Bảng 12-6) · tr. 12, 46, 74",
    core: [
      "Bài tổng hợp số hóa hoàn chỉnh mạch rơ-le logic Mục 4.5 (Hình 14.7) thành Bộ điều khiển Bể Khuấy Trộn Chất Lỏng chạy ngay trên phần cứng tối giản (1 DC Motor Mixer qua L293D + 1 LED Pump tại D8 + 1 Nút nhấn INT0 tại D2 + PC USART0 + EEPROM) theo kiến trúc Máy trạng thái hữu hạn không chặn (Non-blocking FSM + Event-driven ISR).",
      "So với mạch rơ-le cứng trong sách chỉ đóng/ngắt ON-OFF, giải pháp ATmega328P khai thác trọn vẹn năng lực của DC Motor và cầu H L293D: khởi động mềm Soft-Start tránh văng dung dịch, chọn 3 cấp tốc độ PWM (1/2/3), khuấy đảo chiều tự động (5s thuận CW → 0.5s phanh ngắn chống sốc dòng → 5s nghịch CCW chống lắng cặn), phanh động năng khẩn cấp E-Stop trong dưới 2 µs và đếm mẻ lưu bền trong EEPROM."
    ],
    decisions: [
      {
        choice: "Tại sao dự án Bể Khuấy Trộn tối ưu với 7 ngoại vi cốt lõi trên đúng phần cứng tối giản?",
        why: "Mỗi ngoại vi đều có lý do tồn tại thực sự, không gượng ép linh kiện thừa: Clock 16 MHz làm chuẩn nhịp; GPIO (PB0, PD4/PD5) lái LED Pump và cầu H; Timer0 Fast PWM (PD6/OC0A) làm Soft-Start & 3 cấp tốc độ; INT0 (PD2) xử lý 1 nút đa năng ULS/E-STOP kèm khóa chống dội 300 ms; Timer1 CTC 50 ms thay thế rơ-le thời gian T1 (10s) và điều phối mọi pha; USART0 (9600 bps) làm trạm SCADA trên PC; EEPROM (từ 0x010) lưu tổng mẻ và cấp tốc độ. Các chân A0/A1 (ADC), A4/A5 (I2C LCD) và D10/D11/D13 (SPI 74HC595) luôn để trống sẵn sàng nâng cấp."
      },
      {
        choice: "Trình tự khởi tạo chuẩn công nghiệp trước khi gọi sei()",
        why: "Luôn đưa động cơ về trạng thái phanh an toàn (mixer_brake()) và tắt LED Pump trước, cấu hình Timer0/Timer1, xóa sạch cờ ngắt rác EIFR = (1 << INTF0); rồi mới bật EIMSK, khởi tạo USART0, đọc phục hồi EEPROM và gọi sei() ở bước cuối cùng trước while(1)."
      },
      {
        choice: "Chèn pha phanh ngắn 0.5s giữa 5s quay thuận CW và 5s quay nghịch CCW",
        why: "Đảo chiều trực tiếp khi cánh khuấy đang quay nhanh sẽ cộng dồn sức điện động ngược với nguồn 9V tạo xung dòng rất lớn dễ sụt áp reset ATmega328P hoặc quá nhiệt L293D. Pha phanh 0.5s rồi khởi động mềm lại từ PWM = 60 giúp chuyển chiều cực êm và bền phần cứng."
      }
    ],
    points: [
      { term: "Thứ tự ưu tiên ngắt phần cứng", ref: "Bảng 12-6, tr. 74", desc: "INT0 (0x0002: ULS / E-STOP) > Timer1 COMPA (0x0016: nhịp 50 ms) > USART0 RX (0x0024: lệnh PC). E-STOP luôn có quyền cắt động cơ nhanh nhất." },
      { term: "Khóa chống dội lockout_ticks = 6", ref: "Thiết kế 1 nút an toàn", desc: "Khóa nhận INT0 trong 300 ms ngay sau khi bấm ULS, chặn tuyệt đối trường hợp dội phím cơ khí làm kích nhầm sang E-STOP." },
      { term: "Khả năng mở rộng công nghiệp", ref: "Mục 1, tr. 12", desc: "Khi cần mở rộng đủ 10 ngoại vi, có thể gắn thêm LCD 16×2 I2C (A4/A5), thanh 8 LED SPI 74HC595 (D10/D11/D13), cảm biến nhiệt độ TMP36 (A0) hoặc đọc kênh ADC nội 1.1V Bandgap để giám sát sụt áp VCC." }
    ],
    pitfalls: [
      "Khi test trên Tinkercad: nhớ mở Serial Monitor (chọn 9600 baud), gõ chữ S rồi bấm Send để bật Pump, sau đó mới bấm nút D2 để kích ULS chuyển sang pha khuấy 10 giây; đừng quên nối chung mass (GND) giữa pin 9V động cơ và GND Arduino."
    ]
  }
};
