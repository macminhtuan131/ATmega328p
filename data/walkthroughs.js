// Giải phẫu từng câu lệnh một cho toàn bộ 14 bài học
(() => {
  const map = {
    "lesson-1": [
      ["#define F_CPU 16000000UL", "Báo cho trình biên dịch biết chip chạy thạch anh <strong>16 MHz</strong> (<code>UL</code> = Unsigned Long) để hàm <code>_delay_ms()</code> tính đúng mili-giây."],
      ["#include <avr/io.h>", "Nạp thư viện định nghĩa tên các thanh ghi phần cứng như <code>DDRB</code>, <code>PORTB</code>, <code>PB5</code>..."],
      ["#include <util/delay.h>", "Nạp thư viện chứa hàm tạo trễ <code>_delay_ms(...)</code>."],
      ["DDRB |= (1 << PB5);", "Thanh ghi hướng Cổng B: đẩy số 1 sang trái 5 bit và OR vào <code>DDRB</code> để biến chân <code>PB5</code> (<code>D13</code> — đèn <code>L</code>) thành <strong>Output</strong>, không ảnh hưởng 7 chân còn lại."],
      ["PORTB |= (1 << PB5);", "Ghi bit 5 của <code>PORTB</code> lên <code>1</code> → xuất điện áp <strong>5V</strong> ra chân <code>D13</code> làm đèn <code>L</code> sáng."],
      ["_delay_ms(500);", "Cho CPU tạm dừng tại chỗ đúng <code>500 ms</code> (0.5 giây) để mắt thường kịp nhìn thấy đèn sáng."],
      ["PORTB &= ~(1 << PB5);", "Đảo mặt nạ bit 5 thành <code>0</code> rồi AND vào <code>PORTB</code> → xóa riêng bit 5 về <code>0</code> (xuất <strong>0V</strong>, tắt đèn), giữ nguyên 7 chân khác."],
      ["_delay_ms(500);", "Giữ đèn tắt thêm 0.5 giây trước khi quay lại đầu <code>loop()</code>."]
    ],

    "lesson-2": [
      ["DDRB |= (1 << PB0);", "Đặt chân <code>PB0</code> (<code>D8</code>) làm <strong>Output</strong> để điều khiển bóng LED."],
      ["DDRB &= ~(1 << PB1);", "Xóa bit 1 của <code>DDRB</code> về <code>0</code> → đặt chân <code>PB1</code> (<code>D9</code>) làm <strong>Input</strong> để đọc nút nhấn."],
      ["PORTB |= (1 << PB1);", "Vì <code>PB1</code> đang là Input, ghi <code>1</code> vào <code>PORTB</code> sẽ bật <strong>điện trở kéo lên nội (Pull-up)</strong>: chưa bấm nút = 5V (1), bấm nút nối GND = 0V (0)."],
      ["if (!(PINB & (1 << PB1)))", "Đọc thanh ghi <code>PINB</code> (trạng thái điện áp thực tế), lọc lấy bit <code>PB1</code>. Dấu <code>!</code> kiểm tra xem chân có đang bằng <code>0</code> (đang bấm nút) hay không."],
      ["PORTB |= (1 << PB0);", "Nếu đang bấm nút → xuất 5V bật LED ở <code>D8</code>."],
      ["else PORTB &= ~(1 << PB0);", "Ngược lại (đang nhả nút) → xuất 0V tắt LED ở <code>D8</code>."]
    ],

    "lesson-3": [
      ["DDRB |= (1 << PB0); DDRB &= ~(1 << PB1);", "<code>D8</code> (<code>PB0</code>) làm Output cho LED; <code>D9</code> (<code>PB1</code>) làm Input cho nút nhấn."],
      ["PORTB |= (1 << PB1);", "Bật Pull-up nội cho nút nhấn <code>D9</code>."],
      ["if (!(PINB & (1 << PB1)))", "Phát hiện nút nhấn đang bị kéo xuống GND (mức 0)."],
      ["_delay_ms(30);", "Chờ 30 ms để <strong>chống dội phím</strong> (tránh lò xo nút cơ học rung lắc gây hiểu nhầm thành bấm nhiều lần)."],
      ["if (!(PINB & (1 << PB1)))", "Kiểm tra lại lần 2 sau 30 ms: nếu vẫn bằng 0 thì chắc chắn người dùng đang bấm thật."],
      ["PORTB ^= (1 << PB0);", "Phép <strong>XOR (<code>^=</code>)</strong>: đảo đúng bit <code>PB0</code> (đang 0 thành 1, đang 1 thành 0) mà không đụng tới 7 bit còn lại."],
      ["while (!(PINB & (1 << PB1))) {}", "Đứng chờ tới khi người dùng <strong>nhả tay khỏi nút</strong> (<code>PINB</code> lên lại 1) thì mới đi tiếp, tránh bấm giữ bị đảo liên tục."],
      ["_delay_ms(30);", "Chống dội thêm 30 ms lúc nhả phím."]
    ],

    "lesson-4": [
      ["void motor_cw(void) { PORTD |= (1 << PD4); PORTD &= ~(1 << PD5); }", "Đặt <code>IN1=1, IN2=0</code> trên cầu H L293D → dòng điện chạy xuôi → motor <strong>Quay thuận</strong>."],
      ["void motor_ccw(void) { PORTD &= ~(1 << PD4); PORTD |= (1 << PD5); }", "Đặt <code>IN1=0, IN2=1</code> → đảo cực điện áp → motor <strong>Quay nghịch</strong>."],
      ["void motor_brake(void) { PORTD |= (1 << PD4) | (1 << PD5); }", "Đặt <code>IN1=1, IN2=1</code> → nối ngắn mạch 2 đầu cuộn dây motor tạo lực hãm từ trường → <strong>Phanh gấp</strong>."],
      ["DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);", "Cấu hình cùng lúc 3 chân <code>D4</code> (IN1), <code>D5</code> (IN2), <code>D6</code> (Enable) làm Output."],
      ["PORTD |= (1 << PD6);", "Bật chân <code>Enable 1,2</code> lên 5V (100% công suất) cho phép L293D hoạt động."],
      ["motor_cw(); _delay_ms(1500); motor_brake(); _delay_ms(1000);", "Quay thuận 1.5s → Phanh dừng 1s, sau đó gọi <code>motor_ccw()</code> quay ngược lại."]
    ],

    "lesson-5": [
      ["DDRD |= (1 << PD6);", "Đặt chân <code>PD6</code> (<code>D6 / OC0A</code>) làm Output để xuất xung PWM."],
      ["TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);", "<code>WGM01=1, WGM00=1</code>: chọn chế độ <strong>Fast PWM</strong> (đếm 0→255). <code>COM0A1=1</code>: xuất xung PWM thuận (Non-inverting) ra chân <code>OC0A</code> (<code>D6</code>)."],
      ["TCCR0B = (1 << CS01) | (1 << CS00);", "Chọn hệ số chia xung nhịp <code>Prescaler = 64</code> → tần số PWM = 16MHz / (64 × 256) ≈ <strong>976.5 Hz</strong>."],
      ["OCR0A = 0;", "Ghi độ rộng xung ban đầu = 0 (tắt PWM)."],
      ["PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);", "Chọn chiều quay thuận (<code>IN1=1, IN2=0</code>) cho L293D."],
      ["OCR0A = 80; _delay_ms(2000);", "Thay đổi giá trị thanh ghi so sánh <code>OCR0A</code> (80/255 ≈ 31% → 160/255 ≈ 63% → 255/255 = 100%) để chỉnh tốc độ motor mượt mà."]
    ],

    "lesson-6": [
      ["volatile uint16_t click_count = 0;", "Biến đếm 16-bit dùng chung với <code>ISR</code>. Bắt buộc có <code>volatile</code> để trình biên dịch không tối ưu hóa bỏ qua việc đọc lại từ RAM."],
      ["ISR(INT0_vect) { click_count++; }", "Hàm phục vụ ngắt ngoài <code>INT0</code>: mỗi khi chân <code>D2</code> có sườn xuống, CPU lập tức nhảy vào cộng <code>click_count</code> thêm 1 rồi quay lại chỗ cũ."],
      ["DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);", "Đặt <code>D2</code> (<code>PD2 / INT0</code>) làm Input và bật Pull-up nội."],
      ["EICRA = (1 << ISC01);", "Thanh ghi chọn cạnh ngắt: đặt <code>ISC01=1, ISC00=0</code> → kích hoạt ngắt ở <strong>sườn xuống (1 → 0)</strong> khi bấm nút."],
      ["EIMSK = (1 << INT0);", "Bật công tắc cho phép riêng ngắt <code>INT0</code> hoạt động."],
      ["sei();", "Bật công tắc ngắt toàn cục của CPU (Set Interrupt). Không có dòng này thì không ngắt nào chạy!"],
      ["PORTB ^= (1 << PB0); _delay_ms(2000);", "Vòng lặp chính cố tình ngủ tới 2 giây để chứng minh <code>ISR(INT0_vect)</code> vẫn bắt trúng mọi lần bấm nút."],
      ["cli(); copy = click_count; sei();", "<strong>Atomic Read:</strong> tạm tắt ngắt vài nano-giây để đọc trọn vẹn biến 16-bit (2 byte) mà không bị ngắt chen ngang làm lệch số."]
    ],

    "lesson-7": [
      ["volatile int32_t encoder_ticks = 0;", "Biến 32-bit có dấu (lưu được cả số âm khi quay nghịch) để đếm tổng số xung Encoder."],
      ["ISR(INT0_vect) { if (PIND & (1 << PD3)) encoder_ticks--; else encoder_ticks++; }", "Mỗi khi Kênh A (<code>PD2</code>) lên sườn <code>0→1</code>, liếc đọc Kênh B (<code>PD3</code>): nếu B=1 là quay nghịch (trừ), nếu B=0 là quay thuận (cộng)."],
      ["ISR(PCINT2_vect) { if (!(PIND & (1 << PD7))) { ... } }", "Ngắt thay đổi chân cổng D: lọc đúng lúc chân <code>D7</code> tụt xuống 0 (bấm E-Stop) để khóa cờ <code>estop_flag = 1</code>, ép phanh gấp <code>PD4=PD5=1</code>, đưa <code>OCR0A=0</code> và bật LED <code>PB0</code>."],
      ["int32_t get_ticks_atomic(void)", "Hàm bọc <code>cli()</code> / <code>sei()</code> đọc an toàn biến 32-bit (4 byte) trên CPU 8-bit."],
      ["EICRA = (1 << ISC01) | (1 << ISC00); EIMSK = (1 << INT0);", "Cài <code>INT0</code> bắt <strong>sườn lên (0 → 1)</strong> trên chân <code>D2</code>."],
      ["PCICR |= (1 << PCIE2); PCMSK2 |= (1 << PCINT23);", "Bật nhóm ngắt cổng D (<code>PCIE2</code>) và chỉ mở mặt nạ cho riêng chân <code>PD7</code> (<code>PCINT23</code>)."],
      ["for (uint8_t i = 0; i < 6 && !estop_flag; i++)", "Vừa lặp in tọa độ mỗi 250ms, vừa kiểm tra <code>!estop_flag</code> để thoát ngay lập tức nếu người dùng bấm E-Stop giữa chừng."]
    ],

    "lesson-8": [
      ["#define ENCODER_PPR 192L", "Số xung trên 1 vòng trục ra của động cơ (dùng hậu tố <code>L</code> để ép tính toán 32-bit tránh tràn số)."],
      ["ISR(TIMER1_COMPA_vect) { tick_50ms = 1; }", "Hàm ngắt Timer1 cứ đúng mỗi <strong>50 ms</strong> lại bật cờ <code>tick_50ms = 1</code> rồi thoát ra ngay (giữ ISR siêu ngắn)."],
      ["TCCR1B = (1 << WGM12) | (1 << CS11) | (1 << CS10);", "Cài Timer1 chế độ <strong>CTC</strong> (<code>WGM12=1</code>: đếm tới <code>OCR1A</code> rồi tự reset về 0) với Prescaler = 64."],
      ["OCR1A = 12499;", "Ngưỡng so sánh: <code>(16,000,000 / (64 × 20Hz)) - 1 = 12499</code> → tạo chu kỳ chuẩn 50 ms (20 Hz)."],
      ["TIMSK1 = (1 << OCIE1A);", "Cho phép ngắt khi bộ đếm <code>TCNT1</code> chạm bằng <code>OCR1A</code>."],
      ["int32_t delta = now - prev; prev = now;", "Tính số xung đi được trong đúng 50 ms vừa qua."],
      ["int32_t rpm = (delta * 1200L) / ENCODER_PPR;", "Quy đổi ra vòng/phút: 50 ms nhân 20 ra xung/giây, nhân tiếp 60 ra xung/phút (20×60 = 1200), rồi chia cho số xung/vòng."]
    ],

    "lesson-9": [
      ["ADMUX = (1 << REFS0);", "Chọn điện áp tham chiếu là nguồn <strong>AVCC (5V)</strong> để đo dải điện áp 0V → 5V."],
      ["ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0);", "<code>ADEN=1</code> bật bộ ADC; 3 bit <code>ADPS2:0=111</code> chọn Prescaler = 128 → xung ADC = 16MHz/128 = <strong>125 kHz</strong> (chuẩn datasheet 50–200 kHz)."],
      ["ADMUX = (1 << REFS0) | (ch & 0x07);", "Giữ nguyên tham chiếu 5V và chọn kênh cần đọc (<code>0</code> = A0, <code>1</code> = A1)."],
      ["ADCSRA |= (1 << ADSC);", "Ra lệnh cho bộ ADC bắt đầu chuyển đổi (Start Conversion)."],
      ["while (ADCSRA & (1 << ADSC)) {}", "Chờ tới khi bit <code>ADSC</code> tự tụt về 0 (báo hiệu phần cứng đã chuyển đổi xong)."],
      ["return ADC;", "Đọc trọn vẹn kết quả 10-bit (<code>0..1023</code>) từ cặp thanh ghi <code>ADCL/ADCH</code>."],
      ["if (curr > CURRENT_LIMIT) { ... }", "Nếu dòng tải ở A1 vượt quá ngưỡng 750 (~3.66V) → lập tức phanh motor, đặt <code>OCR0A=0</code> và bật LED cảnh báo <code>PB0</code>."],
      ["OCR0A = (uint8_t)(spd >> 2);", "Dịch phải 2 bit (chia 4) để nén giá trị 10-bit (<code>0..1023</code>) thành 8-bit (<code>0..255</code>) cấp thẳng vào PWM."]
    ],

    "lesson-10": [
      ["ISR(USART_RX_vect) { char c = UDR0; ... }", "Ngắt nhận UART: tự động chạy mỗi khi máy tính gửi tới 1 ký tự. Gom các ký tự vào mảng <code>rx_buf</code> cho tới khi gặp phím Enter (<code>'\\n'</code>) thì bật cờ <code>cmd_ready = 1</code>."],
      ["UBRR0H = 0; UBRR0L = 103;", "Cài tốc độ Baud = <strong>9600 bps</strong> ở 16 MHz theo công thức <code>(16,000,000 / (16 × 9600)) - 1 = 103</code>."],
      ["UCSR0B = (1 << RXEN0) | (1 << TXEN0) | (1 << RXCIE0);", "Bật bộ thu (<code>RXEN0</code>), bộ phát (<code>TXEN0</code>) và ngắt khi có dữ liệu đến (<code>RXCIE0</code>)."],
      ["UCSR0C = (1 << UCSZ01) | (1 << UCSZ00);", "Chọn khung truyền chuẩn <strong>8N1</strong> (8 bit dữ liệu, không Parity, 1 Stop bit)."],
      ["while (!(UCSR0A & (1 << UDRE0))) {}", "Chờ cờ <code>UDRE0</code> lên 1 (thanh ghi đệm phát trống) rồi mới nạp byte mới vào <code>UDR0</code>."],
      ["ltoa(v, b, 10);", "Hàm chuẩn thư viện C (<code>stdlib.h</code>) đổi số nguyên <code>int32_t</code> thành chuỗi ký tự hệ thập phân để gửi qua UART."],
      ["int val = atoi((const char *)&rx_buf[1]);", "Cắt phần số đứng sau chữ cái đầu (ví dụ trong <code>F180</code> sẽ tách lấy số <code>180</code>) để gán cho <code>OCR0A</code>."]
    ],

    "lesson-11": [
      ["TWSR = 0; TWBR = 72; TWCR = (1 << TWEN);", "Khởi tạo TWI (I2C) Master tốc độ chuẩn <strong>100 kHz</strong> (<code>16MHz / (16 + 2×72) = 100 kHz</code>) và bật module TWI."],
      ["TWCR = (1 << TWINT) | (1 << TWSTA) | (1 << TWEN);", "Phát điều kiện <strong>START</strong> lên bus I2C (<code>TWSTA=1</code>) và xóa cờ <code>TWINT</code> bằng cách ghi 1 vào nó."],
      ["while (!(TWCR & (1 << TWINT))) {}", "Chờ phần cứng I2C thực hiện xong thao tác (cờ <code>TWINT</code> tự bật lên 1)."],
      ["TWDR = d; TWCR = (1 << TWINT) | (1 << TWEN);", "Nạp 1 byte vào thanh ghi dữ liệu <code>TWDR</code> rồi kích hoạt truyền đi."],
      ["twi_write(LCD_ADDR << 1);", "Dịch trái địa chỉ 7-bit (<code>0x20</code>) sang 7 bit cao, để bit 0 = <code>0</code> báo hiệu lệnh <strong>Write (Ghi)</strong> tới chip PCF8574."],
      ["lcd_nib(v & 0xF0, rs); lcd_nib(v << 4, rs);", "LCD ở chế độ 4-bit: gửi 4 bit cao trước rồi gửi 4 bit thấp sau, kèm chốt xung chân <code>EN</code> (bit 2) để LCD nhận dữ liệu."],
      ["lcd_send(0xC0, 0);", "Di chuyển con trỏ LCD xuống đầu <strong>dòng 2</strong> (địa chỉ <code>0xC0</code>) để in <code>T:</code> (Ticks) và <code>R:</code> (RPM)."]
    ],

    "lesson-12": [
      ["DDRB |= (1 << PB2) | (1 << PB3) | (1 << PB5);", "Đặt 3 chân cứng của SPI làm Output: <code>PB2</code> (SS/Latch), <code>PB3</code> (MOSI/Data), <code>PB5</code> (SCK/Clock)."],
      ["SPCR = (1 << SPE) | (1 << MSTR) | (1 << SPR0);", "Bật SPI (<code>SPE</code>), chọn chế độ <strong>Master</strong> (<code>MSTR</code>), tốc độ <code>f_osc/16 = 1 MHz</code> (<code>SPR0</code>)."],
      ["PORTB &= ~(1 << PB2);", "Kéo chân <strong>Latch (RCLK)</strong> của 74HC595 xuống mức 0 để chuẩn bị nạp dữ liệu mới."],
      ["SPDR = val;", "Nạp 1 byte vào thanh ghi dữ liệu <code>SPDR</code> — phần cứng SPI tự động đẩy tuần tự 8 bit ra chân MOSI kèm 8 xung Clock."],
      ["while (!(SPSR & (1 << SPIF))) {}", "Chờ cờ <code>SPIF</code> lên 1 báo hiệu đã đẩy xong trọn vẹn 8 bit."],
      ["PORTB |= (1 << PB2);", "Kéo chân Latch lên 1 để chốt cùng lúc 8 bit vừa nhận ra 8 bóng LED."],
      ["uint8_t mask = (lvl == 8) ? 0xFF : ((1 << lvl) - 1);", "Mẹo tạo thanh bargraph: ví dụ <code>lvl = 3</code> → <code>(1 << 3) - 1 = 0b00000111</code> → sáng đúng 3 bóng đầu tiên!"]
    ],

    "lesson-13": [
      ["while (EECR & (1 << EEPE)) {}", "Chờ nếu bộ EEPROM đang bận ghi dữ liệu từ lần trước (<code>EEPE</code> còn bằng 1)."],
      ["EEAR = addr; EECR |= (1 << EERE); return EEDR;", "Đọc 1 byte EEPROM: nạp địa chỉ cần đọc vào <code>EEAR</code>, bật bit <code>EERE</code> (Read Enable), rồi lấy ngay dữ liệu ở <code>EEDR</code>."],
      ["EEAR = addr; EEDR = data;", "Chuẩn bị ghi: nạp địa chỉ ô nhớ (0..1023) vào <code>EEAR</code> và giá trị 1 byte vào <code>EEDR</code>."],
      ["uint8_t sreg = SREG; cli();", "Lưu lại trạng thái ngắt hiện tại rồi tắt ngắt tạm thời (bắt buộc vì quy trình kích ghi EEPROM không được bị ngắt chen ngang)."],
      ["EECR |= (1 << EEMPE); EECR |= (1 << EEPE);", "Bật khóa cho phép ghi (<code>EEMPE</code>) rồi trong vòng 4 chu kỳ máy phải bật ngay <code>EEPE</code> để chip bắt đầu ghi vào bộ nhớ bền."],
      ["SREG = sreg;", "Khôi phục trạng thái ngắt như ban đầu."],
      ["if (eeprom_read_raw(EE_MAGIC_ADDR) == EE_MAGIC_VAL)", "Kiểm tra ô nhớ 0 xem có chứa dấu <code>0xA5</code> không: nếu có là đã từng lưu dữ liệu cũ (khôi phục lại), nếu chưa (máy mới tinh chứa <code>0xFF</code>) thì khởi tạo từ đầu."]
    ],

    "lesson-14": [
      ["typedef enum { ST_IDLE, ST_FEEDING, ST_CUTTING, ST_FAULT } State_t;", "Định nghĩa 4 trạng thái rõ ràng của Máy trạng thái hữu hạn (<strong>FSM</strong>): Chờ → Đang kéo dây → Đang cắt → Khóa lỗi."],
      ["void motor_drive(int16_t u)", "Hàm lái motor có dấu: <code>u > 0</code> quay thuận, <code>u < 0</code> tự động đảo chiều quay nghịch (hỗ trợ PID hãm ngược khi bị lố), <code>u == 0</code> phanh gấp."],
      ["if (adc_read(1) > CURRENT_LIMIT) fault_flag = 1;", "Kiểm tra dòng tải mỗi 50 ms: quá tải là bật cờ lỗi <code>fault_flag</code> ngay lập tức, chuyển máy sang trạng thái <code>ST_FAULT</code>."],
      ["target_ticks = 100 + ((int32_t)adc_read(0) * 500L) / 1023L;", "Khi bấm nút START (<code>D9</code>), đọc biến trở <code>A0</code> để quy đổi thành chiều dài cần kéo từ <code>100 → 600</code> xung."],
      ["int32_t err = target_ticks - pos;", "Tính <strong>sai số vị trí</strong> (còn cách đích bao nhiêu xung nữa)."],
      ["if (err >= -DEADBAND_TICKS && err <= DEADBAND_TICKS)", "Nếu đã vào vùng chết <code>±3 xung</code> → coi như tới đích: phanh motor, bật LED Dao cắt <code>PB0</code> và chuyển sang <code>ST_CUTTING</code> đếm 1 giây (<code>20 × 50ms</code>)."],
      ["integral += (float)err; ... float deriv = (float)err - prev_err;", "Tính khâu Tích phân (có giới hạn <code>±500</code> chống Anti-windup) và khâu Đạo hàm (cảm nhận tốc độ tiến tới đích để hãm sớm)."],
      ["int16_t u = (int16_t)(kp * err + ki * integral + kd * deriv);", "Tổng hợp công thức <strong>PID</strong> ra giá trị PWM điều khiển động cơ."],
      ["if (u > 0 && u < 55) u = 55;", "Bù vùng chết ma sát tĩnh: nếu lực kéo quá nhỏ (<55) motor không nhích nổi, ép tối thiểu 55 để đẩy nốt vài xung cuối vào tâm đích."],
      ["total_cuts++; ee_write(EE_COUNT_ADDR, total_cuts);", "Sau khi cắt xong 1 giây, tắt dao cắt, tăng tổng sản phẩm và lưu bền vào <strong>EEPROM</strong>."]
    ]
  };

  if (window.CourseData && Array.isArray(window.CourseData.lessons)) {
    window.CourseData.lessons.forEach(lesson => {
      if (map[lesson.id]) {
        lesson.walkthrough = map[lesson.id];
      }
    });
  }
})();
