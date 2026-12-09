// Giải thích tiếng Việt dễ hiểu rút trích trực tiếp từ ATmega328P Datasheet (Microchip DS40002061B)
// Mỗi bài gồm: bản chất phần cứng, giải mã bit/công thức có trích nguồn Mục/Bảng/Trang, và lưu ý rút từ Note/Caution.
window.LessonGuides = {
  "lesson-1": {
    citation: "DS40002061B · Mục 9.1, 14.1, 14.2.1 (Bảng 14-1) · tr. 36, 85, 92",
    core: [
      "Mỗi chân I/O của ATmega328P được điều khiển bởi bộ ba thanh ghi DDRx (hướng vào/ra), PORTx (mức điện áp ra hoặc pull-up) và PINx (đọc mức điện áp thực tế trên chân). Khi chip mới cấp nguồn hoặc Reset, toàn bộ bit trong DDRB và PORTB mặc định đều bằng 0 (trạng thái ngõ vào thả nổi, trở kháng cao).",
      "Lệnh DDRB |= (1 << PB5); ghi mức 1 vào bit 5 của thanh ghi DDRB để bật tầng lái ngõ ra (Output Driver) cho chân PB5 (nối sẵn với LED chữ L tại chân D13 trên Arduino Uno). Sau đó, lệnh PORTB |= (1 << PB5); kéo chân này lên mức logic HIGH (5V) làm LED sáng. Toàn bộ các lệnh này đồng bộ theo xung nhịp hệ thống clkCPU / clkI/O (16 MHz trên bo Uno)."
    ],
    points: [
      { term: "DDRB (Bit DDB5 = 1)", ref: "Bảng 14-1, tr. 85", desc: "Chuyển chân PB5 sang chế độ ngõ ra (Output). Nếu để bằng 0, ghi vào PORTB chỉ bật điện trở kéo lên nội rất yếu chứ không cấp dòng lái tải." },
      { term: "PORTB (Bit PORTB5 = 1)", ref: "Mục 14.4.2, tr. 92", desc: "Khi DDB5 = 1, ghi 1 vào PORTB5 xuất điện áp HIGH (~5V); ghi 0 xuất LOW (0V)." },
      { term: "Phép toán |= (1 << PB5)", ref: "C chuẩn AVR-GCC", desc: "Chỉ bật riêng bit 5 lên 1 mà giữ nguyên trạng thái 7 chân còn lại trong cổng B, tránh làm sai lệch chân khác." },
      { term: "Xung nhịp clkCPU & clkI/O", ref: "Mục 9.1, tr. 36", desc: "Bộ dao động thạch anh 16 MHz trên Arduino Uno nuôi trực tiếp lõi CPU và toàn bộ cổng I/O, Timer, ADC." }
    ],
    pitfalls: [
      "Quên cấu hình DDRB trước khi bật PORTB: theo Bảng 14-1, khi DDxn = 0 và PORTxn = 1, chân ở chế độ Input có điện trở kéo lên 20 kΩ đến 50 kΩ nên LED chỉ sáng rất mờ hoặc không sáng.",
      "Gán thẳng DDRB = (1 << PB5); thay vì |= sẽ xóa toàn bộ các bit khác của cổng B về 0."
    ]
  },

  "lesson-2": {
    citation: "DS40002061B · Mục 14.2.1, 14.2.3 (Bảng 14-1) · tr. 85, 86",
    core: [
      "Để tắt đèn LED trên chân PB5 về 0V mà không làm thay đổi 7 chân khác trong cổng B, ta cần xóa duy nhất bit 5 của PORTB về 0. Toán tử đảo bit (~) biến mặt nạ 0b00100000 thành 0b11011111, rồi phép AND (&=) giữ nguyên mọi bit có mặt nạ 1 và ép đúng bit 5 về 0.",
      "Khi kết hợp với _delay_ms(300) của thư viện <util/delay.h>, trình biên dịch AVR-GCC dùng hằng số F_CPU = 16000000UL để tính chính xác số chu kỳ máy cần đợi giữa mỗi lần bật và tắt."
    ],
    points: [
      { term: "PORTB &= ~(1 << PB5)", ref: "Mục 14.4.2, tr. 92", desc: "Xóa duy nhất bit PORTB5 về 0 để tầng lái Output kéo chân PB5 xuống GND (0V)." },
      { term: "Chuyển đổi Input ↔ Output", ref: "Mục 14.2.3, tr. 86", desc: "Datasheet lưu ý khi chuyển giữa trạng thái thả nổi (00) và Output HIGH (11) phải đi qua bước trung gian (Input Pull-up hoặc Output LOW) để tránh xung giả." },
      { term: "#define F_CPU 16000000UL", ref: "Mục 9.2, tr. 37", desc: "Phải khai báo trước #include <util/delay.h> để hàm delay tính đúng thời gian thực theo thạch anh 16 MHz." }
    ],
    pitfalls: [
      "Viết nhầm PORTB = 0; sẽ tắt toàn bộ 6 chân D8..D13 cùng lúc thay vì chỉ tắt chân D13.",
      "Nếu thiếu dấu ~ (viết thành PORTB &= (1 << PB5);), bạn lại đang xóa 7 chân khác về 0 và giữ nguyên PB5."
    ]
  },

  "lesson-3": {
    citation: "DS40002061B · Mục 14.2.2, 14.4.4 · tr. 85, 92",
    core: [
      "Thay vì phải viết 2 nhánh bật và tắt riêng biệt, phép toán XOR (PORTB ^= (1 << PB0);) tự động đảo ngược bit 0 của PORTB: đang 0 chuyển thành 1, đang 1 chuyển thành 0.",
      "Ngoài cách XOR trên phần mềm, mục 14.2.2 của Datasheet còn trang bị một cơ chế phần cứng đặc biệt trên ATmega328P: ghi mức 1 vào bit tương ứng của thanh ghi PINB (ví dụ PINB = (1 << PINB0);) sẽ tự động đảo trạng thái bit PORTB0 chỉ trong đúng 1 chu kỳ xung nhịp mà không cần CPU đọc thanh ghi ra rồi ghi lại."
    ],
    points: [
      { term: "PORTB ^= (1 << PB0)", ref: "C chuẩn AVR-GCC", desc: "CPU đọc PORTB, thực hiện phép XOR với bit 0, rồi ghi ngược vào PORTB (chuỗi đọc-sửa-ghi)." },
      { term: "PINB = (1 << PINB0)", ref: "Mục 14.2.2, tr. 85", desc: "Mẹo phần cứng từ Datasheet: ghi logic 1 vào PINxn sẽ lật bit PORTxn ngay lập tức và an toàn kể cả khi có ngắt xen ngang." },
      { term: "Giới hạn dòng chân I/O", ref: "Mục 29.1, Datasheet", desc: "Luôn mắc nối tiếp điện trở hạn dòng 220 Ω cho LED ngoài trên D8 (PB0) để giữ dòng dưới mức khuyến nghị (~20 mA)." }
    ],
    pitfalls: [
      "Khi dùng PINB |= (1 << PINB0); thay vì PINB = (1 << PINB0);, mọi chân đang ở mức HIGH đọc được từ PINB cũng sẽ bị ghi 1 lại và bị lật trạng thái ngoài ý muốn."
    ]
  },

  "lesson-4": {
    citation: "DS40002061B · Mục 14.2.1 (Bảng 14-1), 14.2.6, 14.4.1 · tr. 85, 88, 91",
    core: [
      "Nếu một chân Input chỉ nối tới nút nhấn mà không có điện trở kéo, lúc chưa bấm nút dây tín hiệu bị hở (thả nổi) và bắt nhiễu điện từ từ môi trường, khiến CPU đọc lúc 0 lúc 1 thất thường.",
      "ATmega328P tích hợp sẵn điện trở kéo lên nguồn VCC (Internal Pull-up, giá trị khoảng 20 kΩ đến 50 kΩ) ngay bên trong mỗi chân. Theo Bảng 14-1, chỉ cần đặt hướng là ngõ vào (DDB1 = 0) đồng thời ghi PORTB1 = 1 để đóng công tắc nối điện trở kéo lên nội này."
    ],
    points: [
      { term: "DDRB &= ~(1 << PB1)", ref: "Bảng 14-1, tr. 85", desc: "Đặt chân PB1 (D9) làm ngõ vào (Input) để đọc tín hiệu từ nút nhấn." },
      { term: "PORTB |= (1 << PB1)", ref: "Bảng 14-1, tr. 85", desc: "Khi DDxn = 0, ghi 1 vào PORTxn kích hoạt điện trở kéo lên nội (Pull-up) giữ chân ổn định ở 5V khi chưa bấm." },
      { term: "Bit PUD trong MCUCR", ref: "Mục 14.4.1, tr. 91", desc: "Bit Pull-up Disable (PUD) mặc định bằng 0 (cho phép pull-up). Nếu set PUD = 1, toàn bộ pull-up nội trên tất cả cổng bị vô hiệu hóa." },
      { term: "Chân không dùng (Unconnected)", ref: "Mục 14.2.6, tr. 88", desc: "Datasheet khuyên bật pull-up nội cho các chân không nối mạch để tránh chân thả nổi gây tăng dòng tiêu thụ." }
    ],
    pitfalls: [
      "Với sơ đồ Input Pull-up nối nút xuống GND, mức logic bị đảo ngược (Active-Low): thả nút đọc ra mức 1 (5V), bấm nút kéo xuống GND đọc ra mức 0 (0V)."
    ]
  },

  "lesson-5": {
    citation: "DS40002061B · Mục 14.2.4, 14.2.5, 14.4.4 · tr. 87, 92",
    core: [
      "Thanh ghi PORTB lưu giá trị bạn muốn xuất ra, còn thanh ghi PINB mới là nơi phản ánh điện áp thực tế đang có ở chân vật lý bên ngoài. Vì vậy, để biết nút nhấn tại PB1 có đang bị nhấn xuống GND hay không, bạn bắt buộc phải đọc từ PINB.",
      "Bên trong mạch ngõ vào của ATmega328P (Mục 14.2.4) có bộ đồng bộ hóa gồm 2 tầng Flip-Flop (Synchronizer) nhằm chống lỗi tín hiệu bất đồng bộ từ bên ngoài. Điều này tạo ra độ trễ từ 0.5 đến 1.5 chu kỳ xung nhịp clkI/O kể từ lúc điện áp chân đổi cho tới lúc CPU đọc thấy."
    ],
    points: [
      { term: "PINB & (1 << PB1)", ref: "Mục 14.4.4, tr. 92", desc: "Lọc riêng bit 1 của thanh ghi PINB: trả về khác 0 nếu nút đang thả (5V), trả về 0 nếu nút đang được bấm xuống GND (0V)." },
      { term: "!(PINB & (1 << PB1))", ref: "Logic Active-Low", desc: "Biểu thức điều kiện đúng (true) khi nút nhấn đang được bấm (mức 0V)." },
      { term: "Bộ đồng bộ hóa Synchronizer", ref: "Mục 14.2.4, Hình 14-4, tr. 87", desc: "Nếu vừa ghi PORTB xong và muốn đọc lại ngay PINB ở lệnh kế tiếp, Datasheet yêu cầu chèn 1 lệnh nop để kịp qua độ trễ đồng bộ." }
    ],
    pitfalls: [
      "Đọc nhầm từ PORTB thay vì PINB: vì PORTB1 đã được set bằng 1 để bật pull-up, phép kiểm tra PORTB & (1 << PB1) sẽ luôn luôn đúng dù bạn có bấm nút hay không."
    ]
  },

  "lesson-6": {
    citation: "DS40002061B · Mục 1.1.6, 14.4.8 đến 14.4.10 · tr. 12, 93",
    core: [
      "Cổng D (PD0..PD7) tương ứng với 8 chân D0..D7 trên Arduino Uno. Trong dự án Quạt Thông minh, ta dành nhóm chân PD4 (IN1), PD5 (IN2) và PD6 (Enable) để điều khiển cầu H L293D lái động cơ DC.",
      "Chân PD6 (chân 12 trên gói PDIP-28) có chức năng phụ là OC0A (ngõ ra PWM của Timer0). Ở bước làm quen này, ta dùng PD6 như một chân GPIO Output bình thường (DDRD |= (1 << PD6); PORTD |= (1 << PD6);) để bật mở khóa cầu H L293D trước khi nâng cấp sang băm xung PWM ở Chặng 3."
    ],
    points: [
      { term: "DDRD / PORTD / PIND", ref: "Mục 14.4.8–14.4.10, tr. 93", desc: "Bộ ba thanh ghi quản lý 8 chân PD0..PD7, hoạt động hoàn toàn giống bộ ba của Cổng B." },
      { term: "Chân PD6 (Pin 12 / D6)", ref: "Mục 1.1.6, Hình 1-1, tr. 12", desc: "Vừa là GPIO PD6 vừa là ngõ ra phần cứng OC0A của Timer0, rất phù hợp để nối vào chân Enable 1,2 của L293D." },
      { term: "PD0 và PD1 (D0 / D1)", ref: "Mục 1.1.6, tr. 12", desc: "Là hai chân RXD và TXD của bộ truyền nhận UART, nên tránh chiếm dụng bằng phép gán thẳng cả byte vào DDRD hoặc PORTD." }
    ],
    pitfalls: [
      "Chân vi điều khiển ATmega328P chỉ chịu được dòng tối đa ~40 mA, tuyệt đối không nối trực tiếp động cơ DC vào chân chip mà phải đi qua IC cầu H L293D và nối chung mass (GND) giữa nguồn 9V động cơ với GND Arduino."
    ]
  },

  "lesson-7": {
    citation: "DS40002061B · Mục 14.2.1, 14.2.3, 14.4.8, 14.4.9 · tr. 85, 86, 93",
    core: [
      "Cầu H L293D đổi chiều dòng điện chạy qua hai cực động cơ dựa vào tổ hợp logic trên hai chân điều khiển IN1 (PD4) và IN2 (PD5): khi IN1 = 1, IN2 = 0 động cơ quay thuận (CW); khi IN1 = 0, IN2 = 1 động cơ quay nghịch (CCW).",
      "Bằng cách kết hợp hai lệnh mặt nạ bit |= và &= ~ trên cùng thanh ghi PORTD, ta đảo chiều quay chính xác mà không hề ảnh hưởng tới chân Enable (PD6) hay chân nút nhấn E-Stop (PD7)."
    ],
    points: [
      { term: "Quay thuận (CW)", ref: "PORTD bit 4 & 5", desc: "Đặt PD4 = 1 và PD5 = 0 bằng PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);." },
      { term: "Quay nghịch (CCW)", ref: "PORTD bit 4 & 5", desc: "Đặt PD4 = 0 và PD5 = 1 bằng PORTD &= ~(1 << PD4); PORTD |= (1 << PD5);." },
      { term: "Trạng thái Output ổn định", ref: "Bảng 14-1, tr. 85", desc: "Cả PD4 và PD5 phải được cấu hình DDD4 = 1 và DDD5 = 1 một lần duy nhất trong hàm khởi tạo." }
    ],
    pitfalls: [
      "Khi đổi chiều quay đột ngột ở tốc độ cao ngoài thực tế, nên dừng ngắn (hoặc hạ PWM) trước khi đảo cực để giảm dòng khởi động ngược trên cầu H."
    ]
  },

  "lesson-8": {
    citation: "DS40002061B · Mục 14.2.1, 14.4.8, 14.4.9 · tr. 85, 93",
    core: [
      "Một động cơ DC đang quay có quán tính cơ học lớn. Nếu bạn chỉ ngắt chân Enable (PD6 = 0), hai đầu cuộn dây bị hở mạch nên rô-to tiếp tục quay theo quán tính (thả trôi / Coast) khá lâu mới dừng.",
      "Ngược lại, khi giữ Enable = 1 và đặt đồng thời cả hai chân cầu H lên cùng một mức điện áp (IN1 = 1 và IN2 = 1 qua lệnh PORTD |= (1 << PD4) | (1 << PD5);), hai đầu động cơ bị nối tắt qua các transistor của L293D. Sức điện động cảm ứng sinh ra dòng hãm ngược chiều quay giúp động cơ dừng khẩn cấp ngay lập tức (Phanh động năng / Active Brake)."
    ],
    points: [
      { term: "PORTD |= (1 << PD4) | (1 << PD5)", ref: "Mục 14.4.8, tr. 93", desc: "Gộp mặt nạ hai bit bằng toán tử OR (|) để bật cả PD4 và PD5 lên mức HIGH trong cùng một lệnh ghi thanh ghi, tránh độ trễ lệch pha." },
      { term: "Phân biệt Brake và Coast", ref: "Ứng dụng L293D", desc: "EN = 1, IN1 = IN2 là phanh gấp (dùng cho nút E-Stop); EN = 0 là thả trôi tự nhiên." }
    ],
    pitfalls: [
      "Nếu quên bật chân Enable (PD6 = 0) thì việc set cả PD4 và PD5 lên 1 không tạo tác dụng phanh vì các nhánh transistor đầu ra của L293D đang ở trạng thái trở kháng cao."
    ]
  },

  "lesson-9": {
    citation: "DS40002061B · Mục 15.1, 15.6, 15.7.3, 15.9.1 (Bảng 15-2 đến 15-8) · tr. 102, 108, 114",
    core: [
      "Timer/Counter0 là bộ đếm phần cứng 8-bit chạy độc lập với CPU (đếm liên tục từ 0 đến 255 rồi tự quay lại 0). Ở chế độ Fast PWM (WGM01 = 1, WGM00 = 1, WGM02 = 0), thanh ghi đếm TCNT0 tăng dần từng nhịp và liên tục so sánh với ngưỡng OCR0A.",
      "Khi chọn chế độ ngõ ra Non-Inverting (COM0A1 = 1, COM0A0 = 0), phần cứng tự động kéo chân OC0A (PD6 / D6) lên mức HIGH lúc TCNT0 bắt đầu từ BOTTOM (0) và kéo xuống LOW ngay khi TCNT0 chạm OCR0A. Nhờ vậy, độ rộng xung (Duty Cycle) tỉ lệ thuận trực tiếp với giá trị OCR0A mà CPU không tốn chu kỳ nào để tự bật tắt chân."
    ],
    points: [
      { term: "WGM01 = 1, WGM00 = 1", ref: "Bảng 15-8, tr. 115", desc: "Chọn Mode 3 (Fast PWM), đỉnh đếm TOP cố định tại 0xFF (255), cập nhật OCR0A tại BOTTOM." },
      { term: "COM0A1 = 1, COM0A0 = 0", ref: "Bảng 15-3, tr. 114", desc: "Chế độ Non-Inverting: xóa OC0A về 0 khi Compare Match, đặt lại về 1 tại BOTTOM (giá trị OCR0A càng lớn thì xung HIGH càng rộng)." },
      { term: "Cơ chế Double Buffering", ref: "Mục 15.7.3, tr. 108", desc: "Khi bạn ghi giá trị mới vào OCR0A, phần cứng giữ tạm trong bộ đệm và chỉ nạp vào bộ so sánh lúc bộ đếm về BOTTOM để xung PWM không bị gãy hoặc nháy gai." },
      { term: "Ghi đè chức năng chân OC0A", ref: "Mục 15.6, tr. 106", desc: "Dù COM0A1 đã nối Timer0 ra chân PD6, bạn vẫn BẮT BUỘC phải đặt DDRD |= (1 << PD6); để bật tầng lái Output cho chân đó." }
    ],
    pitfalls: [
      "Trường hợp đặc biệt ở Fast PWM (Mục 15.7.3): khi OCR0A = 0, chân OC0A vẫn lóe lên 1 xung kim cực hẹp (1 chu kỳ clock timer) tại BOTTOM. Muốn tắt quạt hoàn toàn 0%, hãy ngắt COM0A1 hoặc kéo chân về LOW."
    ]
  },

  "lesson-10": {
    citation: "DS40002061B · Mục 15.3, 15.7.3, 15.9.2 (Bảng 15-9) · tr. 104, 108, 116",
    core: [
      "Nếu không cấp xung nhịp cho Timer0 (ba bit CS02:0 trong TCCR0B đều bằng 0), bộ đếm TCNT0 đứng yên và chân OC0A không hề ra xung dù bạn đã cấu hình xong TCCR0A và OCR0A.",
      "Ba bit CS02, CS01, CS00 trong TCCR0B chọn hệ số chia tần số (Prescaler N = 1, 8, 64, 256 hoặc 1024) từ xung hệ thống 16 MHz. Theo công thức Mục 15.7.3, tần số sóng Fast PWM là f_OC0A = F_CPU / (N × 256). Với CS01 = 1, CS00 = 1 (N = 64), ta thu được f_PWM = 16.000.000 / (64 × 256) ≈ 976.56 Hz (chu kỳ ~1.024 ms), vừa đủ mượt cho động cơ DC và dễ quan sát trên Oscilloscope."
    ],
    points: [
      { term: "CS02:0 = 000", ref: "Bảng 15-9, tr. 117", desc: "Dừng nguồn xung (Timer/Counter0 tắt hoàn toàn)." },
      { term: "CS02:0 = 001 (N = 1)", ref: "Bảng 15-9, tr. 117", desc: "Không chia tần: f_PWM = 16 MHz / 256 = 62.5 kHz." },
      { term: "CS02:0 = 011 (N = 64)", ref: "Bảng 15-9, tr. 117", desc: "Chọn bằng TCCR0B = (1 << CS01) | (1 << CS00); cho f_PWM ≈ 976.56 Hz." },
      { term: "CS02:0 = 101 (N = 1024)", ref: "Bảng 15-9, tr. 117", desc: "Chia 1024 cho f_PWM ≈ 61 Hz (tần số thấp, động cơ có thể nghe tiếng rè)." }
    ],
    pitfalls: [
      "Trên Tinkercad hoặc Arduino core, hàm init() của Arduino tự cấu hình sẵn một số bit trong TCCR0A/B cho millis(). Do đó nên gán thẳng dấu = (thay vì |=) khi thiết lập chế độ Timer để xóa sạch cấu hình cũ."
    ]
  },

  "lesson-11": {
    citation: "DS40002061B · Mục 15.4, 15.7.3, 15.7.4, 15.9.3–15.9.7 · tr. 105, 108, 117",
    core: [
      "Khi Timer0 đã chạy Fast PWM trên chân OC0A (PD6), tốc độ động cơ DC được điều khiển mượt mà chỉ bằng một phép gán duy nhất vào thanh ghi 8-bit OCR0A (từ 0 đến 255). Điện áp trung bình cấp cho động cơ tỉ lệ với Duty Cycle ≈ (OCR0A + 1) / 256.",
      "Ngoài Fast PWM (răng cưa một chiều, đếm 0 → 255 rồi nhảy về 0), Mục 15.7.4 của Datasheet còn giới thiệu Phase Correct PWM (đếm lên 0 → 255 rồi đếm ngược 255 → 0), tạo xung đối xứng tốt hơn cho điều khiển động cơ chính xác nhưng tần số giảm một nửa: f = F_CPU / (N × 510)."
    ],
    points: [
      { term: "TCNT0 (0x26 / 0x46)", ref: "Mục 15.9.3, tr. 117", desc: "Thanh ghi chứa giá trị đếm hiện tại 8-bit của Timer0." },
      { term: "OCR0A (0x27 / 0x47)", ref: "Mục 15.9.4, tr. 117", desc: "Ngưỡng so sánh kênh A quyết định độ rộng xung PWM tại chân PD6 (OC0A). Ví dụ OCR0A = 127 tương đương ~50% công suất." },
      { term: "OCR0B (0x28 / 0x48)", ref: "Mục 15.9.5, tr. 118", desc: "Ngưỡng so sánh kênh B độc lập xuất ra chân PD5 (OC0B) nếu kích hoạt COM0B." },
      { term: "TIMSK0 & TIFR0", ref: "Mục 15.9.6–15.9.7, tr. 118", desc: "Cho phép và theo dõi 3 cờ ngắt Timer0: tràn TOV0, so sánh khớp OCF0A và OCF0B." }
    ],
    pitfalls: [
      "Thay đổi OCR0A trong vòng lặp rất an toàn vì chế độ PWM tự bật Double Buffering, nhưng tránh ghi trực tiếp vào TCNT0 khi Timer đang chạy vì có thể làm bỏ qua điểm Compare Match của chu kỳ hiện tại."
    ]
  },

  "lesson-12": {
    citation: "DS40002061B · Mục 13, 13.2.1 (Bảng 13-1, 13-2), 13.2.3 · tr. 79, 80, 81",
    core: [
      "Nếu dùng vòng lặp while(1) kèm _delay_ms() để kiểm tra nút nhấn (Polling), CPU sẽ bỏ lỡ cú bấm nút trong lúc đang bận chờ delay. Ngắt ngoài INT0 tại chân PD2 (D2) giải quyết triệt để vấn đề này bằng mạch dò cạnh phần cứng hoạt động liên tục song song với CPU.",
      "Thanh ghi EICRA (External Interrupt Control Register A) dùng cặp bit ISC01 và ISC00 để quy định chính xác loại sự kiện điện áp nào trên chân PD2 sẽ dựng cờ ngắt INTF0. Với nút nhấn nối Pull-up nội xuống GND, lúc bấm nút điện áp rơi từ 5V xuống 0V (sườn xuống / Falling Edge), tương ứng ISC01 = 1 và ISC00 = 0."
    ],
    points: [
      { term: "ISC01 = 0, ISC00 = 0", ref: "Bảng 13-2, tr. 80", desc: "Mức thấp (Low Level) trên INT0 liên tục yêu cầu ngắt khi chân giữ ở 0V." },
      { term: "ISC01 = 0, ISC00 = 1", ref: "Bảng 13-2, tr. 80", desc: "Bất kỳ thay đổi logic nào (cả sườn lên lẫn sườn xuống) đều kích ngắt." },
      { term: "ISC01 = 1, ISC00 = 0", ref: "Bảng 13-2, tr. 80", desc: "Sườn xuống (Falling Edge, 5V → 0V): lý tưởng cho nút nhấn dùng điện trở pull-up nội." },
      { term: "ISC01 = 1, ISC00 = 1", ref: "Bảng 13-2, tr. 80", desc: "Sườn lên (Rising Edge, 0V → 5V): thường dùng khi đọc xung Encoder hoặc cảm biến xuất mức cao." },
      { term: "Thanh ghi cờ EIFR (INTF0)", ref: "Mục 13.2.3, tr. 81", desc: "Phần cứng dựng INTF0 = 1 khi thấy cạnh phù hợp và tự xóa về 0 khi CPU nhảy vào ISR. Muốn xóa thủ công bằng phần mềm, phải GHI 1 (EIFR |= (1 << INTF0);)." }
    ],
    pitfalls: [
      "Mục 13.2.1 (Note) cảnh báo: khi thay đổi các bit ISC01/ISC00, phần cứng có thể tự dựng cờ ngắt giả INTF0. Nên cấu hình EICRA trước khi bật bit INT0 trong EIMSK, hoặc xóa cờ EIFR |= (1 << INTF0); trước khi mở ngắt."
    ]
  },

  "lesson-13": {
    citation: "DS40002061B · Mục 7.3, 7.7, 12.4 (Bảng 12-6), 13.2.2 · tr. 18, 22, 74, 81",
    core: [
      "Để một ngắt ngoài thực sự đánh thức CPU và nhảy vào hàm phục vụ ngắt ISR(INT0_vect), cần mở đủ 2 lớp khóa theo đúng thứ tự: khóa cục bộ của riêng ngoại vi INT0 (bit INT0 = 1 trong thanh ghi EIMSK) và khóa ngắt toàn cục của CPU (bit 7 I trong thanh ghi trạng thái SREG, bật bằng lệnh sei()).",
      "Khi sự kiện xảy ra, phần cứng tự động lưu địa chỉ lệnh đang chạy vào ngăn xếp (Stack), tự động tắt bit I trong SREG để không bị ngắt khác cắt ngang, nhảy thẳng đến địa chỉ Vector 2 (0x0002, INT0_vect theo Bảng 12-6), thực thi xong lệnh RETI rồi tự bật lại bit I và quay về tiếp tục chương trình chính."
    ],
    points: [
      { term: "EIMSK = (1 << INT0);", ref: "Mục 13.2.2, tr. 81", desc: "Mở mặt nạ cho phép ngắt ngoài số 0 (chân PD2 / D2)." },
      { term: "sei() (SREG Bit 7 = I)", ref: "Mục 7.3.1, tr. 18", desc: "Bật cờ Global Interrupt Enable trong thanh ghi SREG. Nếu quên gọi sei(), không một ISR nào được chạy." },
      { term: "Bảng Vector ngắt (Bảng 12-6)", ref: "Mục 12.4, tr. 74", desc: "Địa chỉ Vector càng nhỏ thì độ ưu tiên càng cao: RESET (1) > INT0 (2) > INT1 (3) > PCINT0..2 (4..6) > Timer." },
      { term: "Hàm ISR(INT0_vect)", ref: "avr/interrupt.h", desc: "Viết thật ngắn gọn (chỉ tăng biến đếm hoặc dựng cờ), tuyệt đối không đặt _delay_ms() hay in UART dài bên trong ISR." }
    ],
    pitfalls: [
      "Viết sai chính tả tên vector (ví dụ INT0_vec thiếu chữ t) khiến AVR-GCC không báo lỗi biên dịch mà sinh ra cảnh báo và tự reset chip mỗi khi bấm nút."
    ]
  },

  "lesson-14": {
    citation: "DS40002061B · Mục 7.3.1, 7.7, 16.3 · tr. 18, 22, 123",
    core: [
      "Hai lỗi âm thầm nguy hiểm nhất khi dùng ngắt trên vi điều khiển 8-bit là tối ưu hóa biến của trình biên dịch và xé dữ liệu nhiều byte (Data Tearing).",
      "Thứ nhất, nếu biến được sửa bên trong ISR mà không khai báo từ khóa volatile, trình biên dịch AVR-GCC (-Os) tưởng biến đó không bao giờ đổi trong main() nên giữ mãi giá trị cũ trong thanh ghi CPU. Thứ hai, ATmega328P là chip 8-bit nên việc đọc một biến 16-bit (uint16_t) hoặc 32-bit (int32_t) phải tách thành 2 đến 4 lệnh đọc byte liên tiếp; nếu ngắt chen vào đúng giữa chừng, giá trị đọc được sẽ bị ghép sai nửa cũ nửa mới. Do đó cần tắt ngắt tạm thời bằng cli(), chép nhanh sang biến cục bộ rồi bật lại bằng sei() (Atomic Read)."
    ],
    points: [
      { term: "Từ khóa volatile", ref: "Quy tắc AVR-GCC + ISR", desc: "Ép CPU luôn đọc/ghi biến trực tiếp từ SRAM mỗi lần truy cập thay vì lưu đệm (cache) trong thanh ghi r0..r31." },
      { term: "Khối cli(); ... sei();", ref: "Mục 7.3.1 & 16.3, tr. 18, 123", desc: "Bảo vệ thao tác đọc biến nhiều byte hoặc đọc thanh ghi 16-bit (TCNT1, OCR1A) để không bị ISR làm hỏng giữa chừng." },
      { term: "Độ trễ 1 lệnh của SEI", ref: "Mục 7.3.1, tr. 18", desc: "Theo Datasheet, sau lệnh sei(), CPU luôn thực thi xong thêm 1 lệnh kế tiếp rồi mới phục vụ ngắt đang chờ; còn cli() có hiệu lực ngay lập tức." }
    ],
    pitfalls: [
      "Khối Atomic càng dài thì độ trễ phản hồi ngắt càng tăng. Chỉ bao quanh đúng 1 dòng sao chép biến (ví dụ cli(); copy = shared_var; sei();), tuyệt đối không đặt hàm in Serial hay delay vào bên trong."
    ]
  },

  "lesson-15": {
    citation: "DS40002061B · Mục 13.2.1 đến 13.2.3 (Bảng 13-1, 13-2) · tr. 80, 81",
    core: [
      "Áp dụng kiến thức INT0 vào dự án Quạt Thông minh: nút nhấn MODE nối chân PD2 (D2) dùng ngắt sườn xuống (ISC01 = 1, ISC00 = 0) để lật cờ volatile uint8_t auto_mode giữa hai chế độ AUTO (chạy theo nhiệt độ) và MANUAL (chỉnh tay bằng biến trở) ngay tức thì.",
      "Vì tiếp điểm cơ khí của nút nhấn luôn bị rung nảy trong vài mili-giây khi bấm (bouncing), một lần nhấn có thể tạo ra nhiều sườn xuống liên tiếp. Trong bài này ta kết hợp cờ trạng thái gọn nhẹ trong ISR và kiểm soát chống rung hợp lý ở vòng lặp chính."
    ],
    points: [
      { term: "Cấu hình PD2 (INT0)", ref: "Bảng 14-1 & 13-2, tr. 80, 85", desc: "Đặt PD2 làm Input có pull-up nội (DDRD &= ~(1<<PD2); PORTD |= (1<<PD2);) và chọn sườn xuống trên EICRA." },
      { term: "Mẫu thiết kế Flag-based ISR", ref: "Thực hành tốt AVR", desc: "ISR chỉ làm 1 việc duy nhất là đổi biến cờ volatile (auto_mode ^= 1; hoặc mode_changed = 1;), để vòng lặp main() cập nhật LCD, LED và PWM." }
    ],
    pitfalls: [
      "Không bao giờ gọi _delay_ms(50) bên trong ISR để chống dội phím vì lúc đó mọi ngắt khác (Timer1, E-Stop, UART) đều bị khóa cứng."
    ]
  },

  "lesson-16": {
    citation: "DS40002061B · Mục 13.1, 13.2.4 đến 13.2.8 · tr. 79, 82, 83",
    core: [
      "ATmega328P chỉ có 2 chân ngắt ngoài chuyên dụng (INT0 ở PD2 và INT1 ở PD3), nhưng gần như mọi chân I/O còn lại đều hỗ trợ Pin Change Interrupt (PCINT0..PCINT23), chia làm 3 nhóm tương ứng 3 cổng B, C và D.",
      "Khác với INT0, Pin Change Interrupt luôn kích hoạt ở CẢ HAI CẠNH (cả lúc bấm xuống 0V lẫn lúc nhả lên 5V) và các chân trong cùng cổng D dùng chung một vector PCINT2_vect. Vì vậy bên trong ISR(PCINT2_vect), bạn phải kiểm tra lại PIND & (1 << PD7) để biết chính xác nút E-Stop (PCINT23 / D7) vừa bị nhấn xuống mức 0V, từ đó phanh gấp động cơ và hạ OCR0A = 0 ngay lập tức."
    ],
    points: [
      { term: "PCICR |= (1 << PCIE2);", ref: "Mục 13.2.4, tr. 82", desc: "Bật nhóm ngắt thay đổi trạng thái chân số 2 (quản lý 8 chân PCINT16..PCINT23 thuộc Cổng D)." },
      { term: "PCMSK2 |= (1 << PCINT23);", ref: "Mục 13.2.6, tr. 83", desc: "Chọn riêng chân PD7 (D7 = PCINT23) được phép tạo ngắt trong nhóm Cổng D." },
      { term: "PCIFR (Bit PCIF2)", ref: "Mục 13.2.5, tr. 82", desc: "Cờ báo ngắt của nhóm Cổng D, tự động xóa khi CPU vào ISR(PCINT2_vect)." },
      { term: "Kiểm tra mức trong ISR", ref: "Mục 13.1, tr. 79", desc: "Viết if (!(PIND & (1 << PD7))) để chỉ kích hoạt E-Stop lúc nút nhấn kéo xuống 0V, bỏ qua sườn lên lúc thả tay." }
    ],
    pitfalls: [
      "Bật PCIE2 trong PCICR nhưng quên mở mặt nạ bit PCINT23 trong PCMSK2 là lỗi phổ biến nhất khiến ngắt E-Stop không chạy."
    ]
  },

  "lesson-17": {
    citation: "DS40002061B · Mục 16.1, 16.3, 16.9.2, 16.11.1–16.11.2 (Bảng 16-4, 16-5) · tr. 121, 123, 134, 145",
    core: [
      "Timer0 chỉ đếm tối đa 255 (8-bit) nên khó tạo các khoảng thời gian dài như 50 ms hay 1 giây chính xác. Timer/Counter1 là bộ đếm 16-bit (đếm từ 0 đến 65535), rất lý tưởng để làm đồng hồ nhịp chuẩn cho hệ thống.",
      "Ở chế độ CTC (Clear Timer on Compare Match, Mode 4 trong Bảng 16-4: WGM12 = 1), TCNT1 tự động xóa về 0 ngay khi chạm đúng giá trị đỉnh lưu trong OCR1A. Với F_CPU = 16 MHz và bộ chia Prescaler N = 64 (CS11 = 1, CS10 = 1), mỗi nhịp đếm dài 4 µs; muốn tạo chu kỳ đúng 50 ms (= 50.000 µs), ta đặt OCR1A = (50000 / 4) - 1 = 12499."
    ],
    points: [
      { term: "TCCR1B = (1<<WGM12) | (1<<CS11) | (1<<CS10);", ref: "Bảng 16-4 & 16-5, tr. 146", desc: "Bật chế độ CTC (TOP = OCR1A) và cấp xung nhịp chia 64 (250 kHz) cho Timer1." },
      { term: "Công thức đỉnh CTC", ref: "Mục 16.9.2, tr. 134", desc: "OCR1A = (F_CPU / (N × f_target)) - 1. Phải trừ 1 vì bộ đếm bắt đầu đếm từ 0." },
      { term: "Truy cập thanh ghi 16-bit", ref: "Mục 16.3, tr. 123", desc: "Datasheet quy định thanh ghi 16-bit dùng thanh ghi tạm TEMP chung: khi ghi phải ghi byte cao trước, khi đọc phải đọc byte thấp trước (AVR-GCC tự lo việc này khi bạn viết OCR1A = 12499;, nhưng vẫn cần tắt ngắt nếu ISR cũng đụng tới thanh ghi 16-bit của Timer1)." }
    ],
    pitfalls: [
      "Bit WGM12 nằm trong thanh ghi TCCR1B (khác với WGM10, WGM11 nằm ở TCCR1A). Đặt nhầm WGM12 sang TCCR1A sẽ làm Timer1 chạy ở Normal Mode thay vì CTC."
    ]
  },

  "lesson-18": {
    citation: "DS40002061B · Mục 16.7, 16.11.4, 16.11.5, 16.11.8, 16.11.9 · tr. 130, 148, 150",
    core: [
      "Khi Timer1 chạy CTC và đếm chạm OCR1A (sau đúng 50 ms hoặc 1 giây), phần cứng dựng cờ OCF1A trong thanh ghi TIFR1. Nếu bạn bật bit OCIE1A trong thanh ghi TIMSK1 và mở ngắt toàn cục sei(), CPU sẽ nhảy vào ISR(TIMER1_COMPA_vect) đều đặn đúng từng nhịp đồng hồ mà không hề bị ảnh hưởng bởi các công việc khác trong main().",
      "Trong dự án Quạt Thông minh, bộ nhịp Timer1 CTC này vừa dùng để lấy mẫu nhiệt độ đều đặn mỗi 50 ms, vừa đếm đủ 20 lần (20 × 50 ms = 1 giây) để trừ đồng hồ hẹn giờ tắt quạt từng giây chính xác."
    ],
    points: [
      { term: "TIMSK1 = (1 << OCIE1A);", ref: "Mục 16.11.8, tr. 150", desc: "Cho phép phát ngắt mỗi khi TCNT1 khớp với OCR1A." },
      { term: "OCR1A = 15624 (chu kỳ 1 giây)", ref: "Mục 16.9.2, tr. 134", desc: "Với F_CPU = 16 MHz và Prescaler 1024 (CS12=1, CS10=1): 16.000.000 / 1024 - 1 = 15624." },
      { term: "ISR(TIMER1_COMPA_vect)", ref: "Bảng 12-6, tr. 74", desc: "Vector ngắt số 12 phục vụ Compare Match A của Timer1; cờ OCF1A được phần cứng tự động xóa khi vào hàm." }
    ],
    pitfalls: [
      "Ghi giá trị OCR1A vượt quá 65535 sẽ bị tràn 16-bit (wrap-around) dẫn đến sai chu kỳ thời gian. Ví dụ chu kỳ 1 giây với Prescaler 64 cần 250.000 (vượt 65535), nên bắt buộc phải dùng Prescaler 256 (62499) hoặc 1024 (15624)."
    ]
  },

  "lesson-19": {
    citation: "DS40002061B · Mục 24.1, 24.2, 24.5, 24.9.1 (Bảng 24-3, 24-4) · tr. 247, 251, 257",
    core: [
      "Bộ chuyển đổi tương tự sang số (ADC) bên trong ATmega328P có độ phân giải 10-bit (xấp xỉ liên tiếp SAR), chuyển điện áp liên tục từ 0V đến V_REF thành số nguyên từ 0 đến 1023 theo công thức ADC = (V_in × 1024) / V_REF.",
      "Thanh ghi ADMUX chịu trách nhiệm chọn hai thứ quan trọng nhất: nguồn điện áp tham chiếu V_REF (hai bit REFS1:0) và kênh ngõ vào tương tự đang đọc (bốn bit MUX3:0). Lệnh ADMUX = (1 << REFS0); chọn điện áp tham chiếu là AVCC (~5V có tụ lọc ở chân AREF) và kênh ADC0 (chân PC0 / A0 nối cảm biến nhiệt độ TMP36)."
    ],
    points: [
      { term: "REFS1 = 0, REFS0 = 1", ref: "Bảng 24-3, tr. 257", desc: "Chọn AVCC làm điện áp tham chiếu (~5V trên Arduino Uno). Không bao giờ nối nguồn ngoài vào chân AREF khi đang bật chế độ này." },
      { term: "MUX3:0 = 0000..0101", ref: "Bảng 24-4, tr. 258", desc: "Chọn kênh đơn ADC0 (A0) đến ADC5 (A5). Giá trị 0000 tương ứng đọc cảm biến TMP36 tại chân PC0 / A0." },
      { term: "Công thức nhiệt độ TMP36", ref: "Ứng dụng ADC0", desc: "V_out (mV) = ADC × (5000.0 / 1024.0), sau đó Nhiệt độ (°C) = (V_out - 500) / 10." },
      { term: "Đổi kênh đo (Mục 24.5)", ref: "Mục 24.5, tr. 251", desc: "Khi đổi REFS hoặc kênh MUX, Datasheet lưu ý nên chờ chuyển đổi hiện tại hoàn tất hoặc bỏ kết quả đầu tiên nếu vừa đổi nguồn tham chiếu." }
    ],
    pitfalls: [
      "Đặt nhầm REFS1 = 1, REFS0 = 1 sẽ chọn tham chiếu nội 1.1V thay vì 5V, làm mọi điện áp trên 1.1V (tương đương > 60°C với TMP36) đều bị bão hòa kịch trần 1023."
    ]
  },

  "lesson-20": {
    citation: "DS40002061B · Mục 24.3, 24.4, 24.7, 24.9.2–24.9.3 (Bảng 24-5) · tr. 249, 250, 258",
    core: [
      "Để đạt đủ độ chính xác 10-bit tối đa, mục 24.4 của Datasheet quy định cực kỳ chặt chẽ: xung nhịp nuôi bộ ADC (f_ADC) phải nằm trong khoảng 50 kHz đến 200 kHz. Với F_CPU = 16 MHz, ta phải đặt bộ chia Prescaler bằng 128 (ADPS2 = 1, ADPS1 = 1, ADPS0 = 1 trong ADCSRA) để có f_ADC = 16 MHz / 128 = 125 kHz.",
      "Mỗi lần đo bình thường mất 13 chu kỳ clock ADC (~104 µs ở 125 kHz; lần đo đầu tiên sau khi bật ADEN mất 25 chu kỳ để khởi tạo mạch tương tự). Ta kích đo bằng cách set bit ADSC = 1, chờ phần cứng tự kéo ADSC về 0, rồi đọc kết quả 10-bit từ thanh ghi ADC (tự động ghép ADCL và ADCH theo đúng thứ tự)."
    ],
    points: [
      { term: "ADEN = 1 (ADCSRA bit 7)", ref: "Mục 24.9.2, tr. 258", desc: "Cấp nguồn và kích hoạt khối phần cứng ADC." },
      { term: "ADPS2:0 = 111 (Chia 128)", ref: "Bảng 24-5, tr. 259", desc: "Đưa xung nhịp 16 MHz xuống 125 kHz, nằm gọn giữa dải chuẩn 50–200 kHz." },
      { term: "ADSC = 1 và chờ xong", ref: "Mục 24.9.2, tr. 258", desc: "Ghi ADSC = 1 để bắt đầu chuyển đổi; chờ while (ADCSRA & (1 << ADSC)); cho đến khi bit tự về 0." },
      { term: "Thứ tự đọc ADCL → ADCH", ref: "Mục 24.9.3, tr. 259", desc: "Bắt buộc đọc ADCL trước để khóa dữ liệu và đọc ADCH sau để mở khóa; trong AVR-GCC, đọc biểu thức ADC (16-bit) sẽ tự đảm bảo đúng thứ tự này." }
    ],
    pitfalls: [
      "Chọn Prescaler quá nhỏ (ví dụ chia 2 hoặc chia 4 ở 16 MHz cho f_ADC = 4–8 MHz) khiến tụ lấy mẫu Sample-and-Hold không kịp nạp, kết quả ADC sai lệch nặng."
    ]
  },

  "lesson-21": {
    citation: "DS40002061B · Mục 24.6, 24.8, 24.9.4–24.9.5 (Bảng 24-6) · tr. 252, 255, 260",
    core: [
      "ATmega328P chỉ có 1 lõi ADC duy nhất dùng chung cho nhiều chân thông qua bộ chuyển mạch đa kênh (Multiplexer). Để đọc luân phiên cả cảm biến nhiệt độ TMP36 (kênh ADC0 / A0) lẫn biến trở chỉnh tay (kênh ADC1 / A1), ta viết một hàm adc_read(uint8_t ch) xóa 4 bit thấp MUX3:0 của ADMUX rồi OR với số kênh mới trước khi kích ADSC.",
      "Ngoài ra, Mục 24.9.5 cung cấp thanh ghi DIDR0 (Digital Input Disable Register 0): khi tắt bộ đệm ngõ vào số trên các chân đang dùng làm ngõ vào tương tự (DIDR0 |= (1 << ADC0D) | (1 << ADC1D);), ta giảm nhiễu chuyển mạch số và tiết kiệm điện năng cho bộ ADC."
    ],
    points: [
      { term: "ADMUX = (ADMUX & 0xF0) | (ch & 0x0F);", ref: "Mục 24.9.1, tr. 257", desc: "Giữ nguyên cấu hình điện áp tham chiếu REFS1:0 (4 bit cao) và thay đổi sạch sẽ kênh đo MUX3:0 (4 bit thấp)." },
      { term: "DIDR0 (ADC0D, ADC1D)", ref: "Mục 24.9.5, tr. 261", desc: "Ngắt tầng đệm digital ở các chân A0, A1 khi đo điện áp analog nhằm hạn chế nhiễu." },
      { term: "ADCSRB (ADTS2:0)", ref: "Bảng 24-6, tr. 260", desc: "Chọn nguồn tự động kích đo (Free Running, Timer0/1 Compare Match...) khi bật chế độ Auto Trigger." }
    ],
    pitfalls: [
      "Nếu không xóa 4 bit thấp của ADMUX trước khi đổi kênh (chỉ viết ADMUX |= ch;), khi chuyển từ kênh 1 về kênh 0 thì bit MUX0 vẫn kẹt ở 1 và bạn vẫn đọc nhầm kênh 1 mãi."
    ]
  },

  "lesson-22": {
    citation: "DS40002061B · Chương 20 (Bảng 20-1, 20-6, 20-7, Mục 20.11) · tr. 179, 183, 195",
    core: [
      "USART0 là bộ truyền nhận nối tiếp bất đồng bộ (UART) phần cứng trên hai chân PD0 (RXD / D0) và PD1 (TXD / D1), giúp ATmega328P gửi dữ liệu nhiệt độ lên Serial Monitor/Plotter và nhận lệnh điều khiển từ PC mà không cần thư viện Serial của Arduino.",
      "Với F_CPU = 16 MHz, chế độ tốc độ thường (U2X0 = 0), công thức tính thanh ghi chia tốc độ Baud (Bảng 20-1) là UBRR0 = (F_CPU / (16 × BAUD)) - 1. Để đạt 9600 bps, ta nạp UBRR0 = 103 (sai số chỉ 0.2%, nằm rất sâu trong giới hạn cho phép ±2%). Khung truyền tiêu chuẩn 8N1 (8 bit dữ liệu, không chẵn lẻ, 1 bit Stop) tương ứng UCSZ01 = 1, UCSZ00 = 1 trong UCSR0C (giá trị mặc định sau Reset là 0x06)."
    ],
    points: [
      { term: "UBRR0H = 0; UBRR0L = 103;", ref: "Bảng 20-1 & 20-6, tr. 182, 199", desc: "Thiết lập tốc độ truyền 9600 bps ở xung nhịp 16 MHz (U2X0 = 0)." },
      { term: "UCSR0B = (1<<RXEN0) | (1<<TXEN0);", ref: "Mục 20.11.3, tr. 201", desc: "Bật bộ thu (RX) và bộ phát (TX); có thể thêm RXCIE0 để kích ngắt ngay khi PC gửi ký tự xuống." },
      { term: "UCSR0C = (1<<UCSZ01) | (1<<UCSZ00);", ref: "Mục 20.11.4, tr. 202", desc: "Cấu hình khung truyền bất đồng bộ 8-bit dữ liệu, 1 stop bit, không parity (8N1)." },
      { term: "Chờ UDRE0 trước khi ghi UDR0", ref: "Mục 20.6.1, tr. 184", desc: "Luôn chờ while (!(UCSR0A & (1 << UDRE0))); đảm bảo bộ đệm phát đã rỗng rồi mới nạp byte tiếp theo vào UDR0." }
    ],
    pitfalls: [
      "Nếu không chờ cờ UDRE0 mà ghi liên tiếp nhiều ký tự vào UDR0, dữ liệu sau sẽ đè mất byte trước đang nằm trong bộ đệm."
    ]
  },

  "lesson-23": {
    citation: "DS40002061B · Chương 22 (Mục 22.5–22.7, Bảng 22-2, Mục 22.9) · tr. 216, 221, 239",
    core: [
      "TWI (Two-Wire Interface, tương thích hoàn toàn chuẩn I2C) chỉ dùng 2 đường dây kéo lên nguồn là SDA (PC4 / A4) và SCL (PC5 / A5) để giao tiếp với màn hình LCD 16×2 I2C (module PCF8574 địa chỉ 0x20 hoặc 0x27) và nhiều thiết bị khác nhờ cơ chế đánh địa chỉ 7-bit.",
      "Bộ TWI trong ATmega328P hoạt động theo từng bước trạng thái (State Machine): mỗi khi bạn ra lệnh gửi START, gửi địa chỉ Slave hay gửi 1 byte dữ liệu qua TWDR, bạn ghi cờ TWINT = 1 vào TWCR để khởi chạy phần cứng, chờ phần cứng dựng lại TWINT = 1 báo xong, rồi kiểm tra mã trạng thái ở 5 bit cao của thanh ghi TWSR (Bảng 22-2)."
    ],
    points: [
      { term: "TWBR = 72; (TWSR prescaler = 1)", ref: "Mục 22.5.2, tr. 221", desc: "Theo công thức f_SCL = F_CPU / (16 + 2 × TWBR × Prescaler), tại 16 MHz ta đạt chuẩn I2C 100 kHz: 16.000.000 / (16 + 144) = 100 kHz." },
      { term: "TWCR (TWINT, TWSTA, TWSTO, TWEN)", ref: "Mục 22.9.2, tr. 240", desc: "Ghi 1 vào TWINT để XÓA cờ và cho phép phần cứng chạy bước kế tiếp (START, truyền byte hoặc STOP)." },
      { term: "TWDR (Data Register)", ref: "Mục 22.9.4, tr. 241", desc: "Chứa byte địa chỉ SLA+W (addr << 1) hoặc byte dữ liệu truyền/nhận trên bus SDA." },
      { term: "Mã trạng thái TWSR & 0xF8", ref: "Bảng 22-2, tr. 227", desc: "Kiểm tra thành công: 0x08 (START xong), 0x18 (SLA+W nhận ACK), 0x28 (Data nhận ACK)." }
    ],
    pitfalls: [
      "Quên ghi (1 << TWINT) vào TWCR ở mỗi bước (hoặc xóa nhầm bit TWEN) sẽ khiến bus TWI treo mãi mãi trong vòng lặp chờ while (!(TWCR & (1 << TWINT)));."
    ]
  },

  "lesson-24": {
    citation: "DS40002061B · Chương 19 (Mục 19.3, Bảng 19-2, 19-5, Mục 19.5) · tr. 169, 175",
    core: [
      "SPI (Serial Peripheral Interface) là giao tiếp đồng bộ tốc độ rất cao hoạt động như hai thanh ghi dịch 8-bit nối vòng với nhau giữa Master (ATmega328P) và Slave (IC dịch bit 74HC595 lái thanh 8 LED báo tốc độ gió). SPI dùng 3 dây chính: MOSI (PB3 / D11), SCK (PB5 / D13) và chân chốt/chọn chip SS (PB2 / D10).",
      "Sau khi cấu hình Master (SPE = 1, MSTR = 1 trong SPCR), chỉ cần ghi 1 byte vào thanh ghi SPDR là phần cứng tự động tạo 8 xung clock trên SCK để đẩy trọn 8 bit ra chân MOSI. Khi truyền xong, cờ SPIF trong SPSR bật lên 1, ta kéo chân chốt Latch (SS) lên cao để cập nhật đồng loạt cả 8 bóng LED."
    ],
    points: [
      { term: "SPCR = (1<<SPE) | (1<<MSTR) | (1<<SPR0);", ref: "Mục 19.5.1, Bảng 19-5, tr. 176", desc: "Bật SPI, chọn chế độ Master và tốc độ xung SCK = F_CPU / 16 = 1 MHz." },
      { term: "SPDR = val; & chờ SPIF", ref: "Mục 19.5.2–19.5.3, tr. 177", desc: "Ghi vào SPDR khởi chạy quá trình dịch 8 bit; chờ while (!(SPSR & (1 << SPIF))); cho tới khi cờ hoàn tất bật lên." },
      { term: "Vai trò sống còn của chân SS (PB2)", ref: "Mục 19.3.2, tr. 172", desc: "Theo Datasheet, khi hoạt động ở chế độ Master, chân SS (PB2 / D10) BẮT BUỘC phải đặt làm Output. Nếu để Input mà chân này vô tình bị kéo xuống LOW, phần cứng sẽ tự ép chip tụt xuống chế độ Slave (MSTR tự xóa về 0)." }
    ],
    pitfalls: [
      "Chân SCK (PB5 / D13) dùng chung với LED chữ L trên bo Uno. Khi truyền SPI tốc độ cao, LED chữ L trên bo sẽ sáng mờ hoặc chớp theo xung clock là hoàn toàn bình thường."
    ]
  },

  "lesson-25": {
    citation: "DS40002061B · Mục 8.4, 8.6.1 đến 8.6.3 (Bảng 8-1) · tr. 30, 33, 34",
    core: [
      "Khác với SRAM sẽ mất sạch dữ liệu khi tắt nguồn hay nhấn Reset, ATmega328P tích hợp sẵn 1024 byte bộ nhớ EEPROM bền vững (địa chỉ 0x000 đến 0x3FF, tuổi thọ 100.000 chu kỳ ghi/xóa). Ta dùng EEPROM để lưu lại chế độ AUTO/MANUAL và ngưỡng nhiệt độ cài đặt của Quạt Thông minh.",
      "Để chống việc CPU chạy lỗi ghi đè bậy làm hỏng EEPROM, Mục 8.4 của Datasheet áp đặt một trình tự bảo vệ nghiêm ngặt: chờ xong lần ghi trước (EEPE == 0), nạp địa chỉ (EEAR) và dữ liệu (EEDR), bật bit mở khóa EEMPE = 1 rồi BẮT BUỘC bật EEPE = 1 trong vòng tối đa 4 chu kỳ xung nhịp kế tiếp (nên tạm tắt ngắt cli() ở đúng 2 lệnh này)."
    ],
    points: [
      { term: "EEAR (10-bit) & EEDR (8-bit)", ref: "Mục 8.6.1–8.6.2, tr. 33", desc: "Chứa địa chỉ ô nhớ cần đọc/ghi (0..1023) và byte dữ liệu tương ứng." },
      { term: "Cửa sổ 4 clock (EEMPE → EEPE)", ref: "Mục 8.4.1 & 8.6.3, tr. 31, 34", desc: "Sau khi ghi EEMPE = 1, phần cứng tự xóa EEMPE sau 4 chu kỳ CPU. Nếu ghi EEPE = 1 chậm hơn 4 chu kỳ (hoặc bị ngắt chen vào giữa), lệnh ghi sẽ bị hủy bỏ." },
      { term: "Đọc EEPROM (EERE = 1)", ref: "Mục 8.6.3, tr. 34", desc: "Chờ EEPE == 0, nạp địa chỉ EEAR, bật EERE = 1 (CPU tạm dừng 4 chu kỳ) rồi đọc ngay kết quả tại EEDR." },
      { term: "Thời gian ghi & tuổi thọ", ref: "Bảng 8-1, tr. 34", desc: "Mỗi thao tác xóa và ghi 1 byte mất khoảng 3.4 ms. Chỉ ghi khi giá trị thực sự thay đổi (Update) để tránh mòn EEPROM." }
    ],
    pitfalls: [
      "Đặt lệnh ghi EEPROM liên tục trong vòng lặp loop() không có điều kiện kiểm tra thay đổi sẽ làm cháy giới hạn 100.000 lần ghi của ô nhớ chỉ sau vài phút."
    ]
  },

  "lesson-26": {
    citation: "DS40002061B · Mục 1, 9.11–9.12.2 (Bảng 9-18), 12.4 (Bảng 12-6) · tr. 12, 46, 74",
    core: [
      "Bài tổng hợp ghép toàn bộ 10 ngoại vi của ATmega328P vào một kiến trúc phần mềm nhúng không chặn (non-blocking) hoàn chỉnh cho hệ thống Quạt Làm mát Thông minh, không sử dụng bất kỳ hàm Arduino hay vòng lặp delay dài nào làm đơ hệ thống.",
      "Toàn bộ sơ đồ chân tuân thủ bảng phân bổ không xung đột (Mục 1): Clock 16 MHz làm gốc nhịp (có thể chia động qua CLKPR ở Mục 9.12.2 nếu cần tiết kiệm năng lượng); Timer1 CTC định chu kỳ lấy mẫu 50 ms và đếm hẹn giờ 1 giây; INT0 (PD2) và PCINT2 (PD7) giữ ưu tiên cao nhất theo Bảng Vector ngắt 12-6 để đổi chế độ và phanh khẩn cấp tức thì; ADC đọc luân phiên TMP36 và biến trở; Timer0 Fast PWM lái quạt; LCD I2C (TWI), thanh 8 LED (SPI) và PC (USART0) đồng bộ hiển thị; EEPROM ghi nhớ cấu hình qua các lần tắt mở điện."
    ],
    points: [
      { term: "Kiến trúc Super-Loop + ISR", ref: "Tổng hợp Bảng 12-6, tr. 74", desc: "Ngắt chỉ dựng cờ và xử lý an toàn khẩn cấp (E-Stop phanh gấp cầu H), còn vòng lặp chính xử lý tính toán, LCD I2C, SPI và UART." },
      { term: "Độ ưu tiên Vector ngắt", ref: "Bảng 12-6, tr. 74", desc: "INT0 (Vector 2) và PCINT2 (Vector 6) luôn được ưu tiên phục vụ trước Timer1 (Vector 12) và USART (Vector 19)." },
      { term: "CLKPR (System Clock Prescaler)", ref: "Mục 9.12.2, Bảng 9-18, tr. 47", desc: "Thanh ghi cho phép hạ tần số xung hệ thống bằng phần mềm (cũng dùng trình tự mở khóa CLKPCE trong 4 chu kỳ giống EEPROM)." },
      { term: "Kiểm soát toàn mạch", ref: "Mục 1, tr. 12", desc: "Kiểm tra lại toàn bộ 11 nhóm chân trên bảng Master Pinout: 0 chân bị trùng chức năng giữa GPIO, PWM, INT, ADC, UART, I2C và SPI." }
    ],
    pitfalls: [
      "Khi tích hợp đủ 10 ngoại vi, hãy khởi tạo từng ngoại vi xong xuôi (GPIO, PWM, INT0, PCINT2, Timer1, ADC, UART, TWI, SPI, nạp cấu hình EEPROM) rồi mới gọi sei() ở bước cuối cùng trước khi vào while(1) để tránh ngắt nổ ra khi mạch chưa sẵn sàng."
    ]
  }
};
