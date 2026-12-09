// Khóa học ATmega328P Zero to Hero — 26 Bài Micro-drill: Dự án Bể Khuấy Trộn Chất Lỏng (Nâng cấp Mục 4.5 / Hình 14.7)
window.CourseData = {
  peripherals: [
    { name: "Clock", lessonId: "lesson-1", badge: "accent", basics: "Xung nhịp thạch anh 16 MHz (F_CPU) định nhịp toàn bộ lõi chip.", app: "Tạo gốc thời gian cho Fast PWM, Timer1 CTC đếm chu trình khuấy 10s và Baud UART 9600 bps." },
    { name: "GPIO", lessonId: "lesson-1", badge: "accent", basics: "DDRx, PORTx, PINx điều khiển từng chân 0V/5V ở cấp bit.", app: "Bật tắt LED mô phỏng Bơm nạp (Pump - PB0), đảo chiều CW/CCW và phanh động năng cầu H L293D." },
    { name: "PWM", lessonId: "lesson-9", badge: "cyan", basics: "TCCR0A, TCCR0B, OCR0A băm xung phần cứng 0–100% không tốn CPU.", app: "Khởi động mềm cánh khuấy (Soft-Start tránh văng dịch) và chỉnh 3 cấp tốc độ khuấy qua Enable L293D." },
    { name: "Interrupt", lessonId: "lesson-12", badge: "rose", basics: "EICRA, EIMSK, PCICR, PCMSK2 phản hồi sự kiện phần cứng tức thì.", app: "Nút đa năng INT0 (D2): đang bơm bấm giả lập chạm mức ULS, đang khuấy bấm kích E-Stop phanh gấp." },
    { name: "Timer", lessonId: "lesson-17", badge: "cyan", basics: "Timer1 16-bit chế độ CTC đếm nhịp nền 50 ms chuẩn xác độc lập CPU.", app: "Định thời T1 = 10s (5s quay thuận CW → phanh ngắn → 5s quay nghịch CCW) và khóa chống dội 300 ms." },
    { name: "USART", lessonId: "lesson-22", badge: "purple", basics: "UBRR0, UCSR0B, UDR0 truyền nhận nối tiếp thuần thanh ghi.", app: "Bảng điều khiển PC (S=Start, X=Stop, 1/2/3=tốc độ, R=Reset mẻ) và in trạng thái FSM trực tiếp." },
    { name: "EEPROM", lessonId: "lesson-25", badge: "amber", basics: "EEAR, EEDR, EECR lưu dữ liệu bền vững không mất khi tắt điện.", app: "Lưu tổng số mẻ trộn đã hoàn thành và cấp tốc độ khuấy mặc định qua các lần Reset (từ địa chỉ 0x010)." },
    { name: "ADC (Mở rộng)", lessonId: "lesson-19", badge: "amber", basics: "ADMUX, ADCSRA số hóa điện áp 0–5V thành số 10-bit (0–1023).", app: "Mở rộng tùy chọn: đo nhiệt độ dung dịch TMP36 (A0), chỉnh tốc độ vô cấp (A1) hoặc đo sụt áp VCC nội." },
    { name: "TWI / I2C (Mở rộng)", lessonId: "lesson-23", badge: "green", basics: "TWBR, TWCR, TWDR giao tiếp 2 dây chuẩn 100 kHz có địa chỉ 7-bit.", app: "Mở rộng tùy chọn: hiển thị trạng thái bể (PUMPING / MIXING 10s / Mẻ #) lên LCD 16x2 I2C." },
    { name: "SPI (Mở rộng)", lessonId: "lesson-24", badge: "purple", basics: "SPCR, SPSR, SPDR dịch 1 byte đồng bộ tốc độ cao 1 MHz.", app: "Mở rộng tùy chọn: lái IC 74HC595 hiển thị thanh 8 LED tiến trình 10 giây khuấy trộn." }
  ],

  masterPinout: [
    { avr: "PD0 / PD1", uno: "D0 / D1", peripheral: "USART0 (Cốt lõi)", role: "Bảng điều khiển PC: gửi S (Start), X (Stop), 1/2/3 (Tốc độ), R (Reset mẻ) và xem log FSM" },
    { avr: "PD2 (INT0)", uno: "D2", peripheral: "External Interrupt (Cốt lõi)", role: "1 Nút nhấn đa năng (Pull-up nội): đang bơm → kích cảm biến ULS; đang khuấy → E-STOP phanh gấp" },
    { avr: "PD4 / PD5", uno: "D4 / D5", peripheral: "GPIO Output (Cốt lõi)", role: "IN1, IN2 của cầu H L293D: đảo chiều cánh khuấy Mixer (CW ↔ CCW) và phanh động năng" },
    { avr: "PD6 (OC0A)", uno: "D6", peripheral: "Timer0 Fast PWM (Cốt lõi)", role: "Enable 1,2 của L293D: khởi động mềm Soft-Start và chỉnh 3 cấp tốc độ cánh khuấy Mixer" },
    { avr: "PB0", uno: "D8", peripheral: "GPIO Output (Cốt lõi)", role: "LED Pump (qua trở 220Ω): sáng khi đang bơm nạp chất lỏng vào bể, chớp khi E-Stop" },
    { avr: "PD7 (PCINT23)", uno: "D7", peripheral: "Pin Change Int (Mở rộng)", role: "Tùy chọn: nút dừng khẩn cấp E-Stop vật lý tách riêng nếu muốn dùng 2 nút" },
    { avr: "PB1", uno: "D9", peripheral: "GPIO Input (Mở rộng)", role: "Tùy chọn: nút nhấn rời để nạp lại chu trình khuấy 10s trong các bài thực hành đơn lẻ" },
    { avr: "PB2 / PB3 / PB5", uno: "D10 / D11 / D13", peripheral: "SPI Master (Mở rộng)", role: "Tùy chọn: SS, MOSI, SCK nối IC 74HC595 lái thanh 8 LED tiến trình khuấy trộn" },
    { avr: "PC0 / PC1", uno: "A0 / A1", peripheral: "ADC 10-bit (Mở rộng)", role: "Tùy chọn: cảm biến nhiệt độ dung dịch TMP36 (A0) và biến trở chỉnh tốc độ vô cấp (A1)" },
    { avr: "PC4 / PC5", uno: "A4 / A5", peripheral: "TWI / I2C (Mở rộng)", role: "Tùy chọn: SDA / SCL nối màn hình LCD 16x2 I2C (địa chỉ 0x20) hiển thị trạng thái bể" }
  ],

  lessons: [
    // ================= CHẶNG 1: GPIO TỪNG LỆNH =================
    {
      id: "lesson-1", num: "01", group: "Chặng 1 · GPIO từng lệnh",
      title: "Lệnh DDRB |= (1 << PB5); — Biến chân thành Ngõ ra (Output)",
      shortTitle: "DDRB |= (1 << PB5)",
      peripherals: ["Clock", "GPIO"],
      summary: "Đề bài: Chỉ dùng đúng 1 lệnh DDRB và 1 lệnh PORTB để bật sáng cố định đèn LED chữ L (D13) trên bo Arduino Uno.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>DDRB |= (1 &lt;&lt; PB5);</code></p>
        <p>Thanh ghi <code>DDRB</code> quyết định hướng của 6 chân Cổng B (<code>D8..D13</code>). Ghi số <code>1</code> vào bit 5 (<code>PB5 = D13</code>) để biến nó thành <strong>ngõ ra xuất điện</strong>.</p>`,
      tinkercad: {
        parts: ["1 Arduino Uno R3 (đèn chữ L đã nối sẵn vào D13 / PB5)"],
        wiring: [["Đèn L trên bo Uno", "Nối sẵn vào D13 (PB5)", "Không cần cắm thêm dây"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>

void setup() {
    DDRB  |= (1 << PB5); // ĐỀ BÀI: Đặt PB5 (D13) làm Output
    PORTB |= (1 << PB5); // Xuất 5V làm đèn L sáng cố định
}
void loop() {}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>

int main(void) {
    DDRB  |= (1 << PB5);
    PORTB |= (1 << PB5);
    while (1) {}
}`,
        checks: [
          "Bấm Start Simulation: đèn chữ L màu cam trên bo Arduino sáng liên tục.",
          "Thử xóa dòng DDRB |= (1 << PB5); rồi chạy lại: thấy đèn L tối om (hoặc sáng cực mờ) vì chân chưa được mở ngõ ra Output."
        ]
      },
      quiz: {
        q: "Muốn biến chân D8 (PB0) thành ngõ ra Output, ta sửa lệnh trên thành gì?",
        options: ["DDRB |= (1 << PB0);", "PORTB |= (1 << PB0);", "DDRD |= (1 << PB0);", "PINB |= (1 << PB0);"],
        answer: 0,
        explain: "Chuẩn! D8 là PB0, nên chỉ cần thay PB5 bằng PB0 trong DDRB."
      }
    },

    {
      id: "lesson-2", num: "02", group: "Chặng 1 · GPIO từng lệnh",
      title: "Lệnh PORTB &= ~(1 << PB5); — Tắt chân về 0V & Nhấp nháy",
      shortTitle: "PORTB &= ~(1 << PB5)",
      peripherals: ["Clock", "GPIO"],
      summary: "Đề bài: Dùng lệnh &= ~ kết hợp _delay_ms(300) để làm đèn L nhấp nháy theo nhịp tim (sáng 300ms, tắt 300ms).",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>PORTB &amp;= ~(1 &lt;&lt; PB5);</code></p>
        <p>Dấu <code>~</code> đảo bit 5 từ <code>1</code> thành <code>0</code> (7 bit kia thành <code>1</code>). Khi AND (<code>&amp;=</code>) vào <code>PORTB</code>, chỉ đúng chân <code>PB5</code> bị kéo về <strong>0V</strong>, 7 chân còn lại giữ nguyên.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3"],
        wiring: [["Đèn L trên bo Uno", "Nối sẵn vào D13 (PB5)", "Không cần nối thêm dây"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRB |= (1 << PB5);
}
void loop() {
    PORTB |=  (1 << PB5); // Bật 5V
    _delay_ms(300);
    PORTB &= ~(1 << PB5); // ĐỀ BÀI: Tắt về 0V
    _delay_ms(300);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

int main(void) {
    DDRB |= (1 << PB5);
    while (1) {
        PORTB |=  (1 << PB5); _delay_ms(300);
        PORTB &= ~(1 << PB5); _delay_ms(300);
    }
}`,
        checks: [
          "Đèn L nhấp nháy đều đặn mỗi 0.3 giây.",
          "Thử đổi thành sáng 100ms, tắt 900ms để tạo hiệu ứng chớp báo trạng thái."
        ]
      },
      quiz: {
        q: "Lệnh nào dưới đây TẮT riêng chân PB0 về 0V mà không ảnh hưởng tới PB5 đang sáng?",
        options: ["PORTB = 0;", "PORTB &= ~(1 << PB0);", "PORTB |= (1 << PB0);", "DDRB &= ~(1 << PB0);"],
        answer: 1,
        explain: "Chính xác! Nếu viết PORTB = 0 sẽ tắt luôn cả PB5, còn &= ~(1 << PB0) chỉ tắt đúng bit 0."
      }
    },

    {
      id: "lesson-3", num: "03", group: "Chặng 1 · GPIO từng lệnh",
      title: "Lệnh PORTB ^= (1 << PB0); — Đảo trạng thái LED trong 1 dòng",
      shortTitle: "PORTB ^= (1 << PB0)",
      peripherals: ["GPIO"],
      summary: "Đề bài: Cắm 1 LED ngoài vào chân D8 (PB0). Dùng duy nhất 1 lệnh ^= trong loop() để làm đèn tự chớp tắt mà không cần viết 2 dòng bật/tắt riêng.",
      simulator: "gpio",
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>PORTB ^= (1 &lt;&lt; PB0);</code></p>
        <p>Phép XOR với 1 (<code>^=</code>) tự động <strong>lật ngược</strong> trạng thái hiện tại của bit đó: đang <code>0</code> thành <code>1</code>, đang <code>1</code> thành <code>0</code>. Hãy thử bấm các bit ở mô phỏng bên dưới để thấy trực quan!</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 LED đỏ + 1 Điện trở 220Ω"],
        wiring: [["LED (Anode qua 220Ω)", "D8 (PB0)", "Cathode (chân thẳng) nối GND"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRB |= (1 << PB0); // D8 làm Output
}
void loop() {
    PORTB ^= (1 << PB0); // ĐỀ BÀI: Đảo trạng thái 0 <-> 1
    _delay_ms(400);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

int main(void) {
    DDRB |= (1 << PB0);
    while (1) {
        PORTB ^= (1 << PB0);
        _delay_ms(400);
    }
}`,
        checks: ["LED ở chân D8 tự chớp tắt đều đặn mỗi 0.4 giây chỉ với 1 dòng lệnh PORTB ^= (1 << PB0);."]
      },
      quiz: {
        q: "Nếu chân PB0 đang ở mức 1 (5V), sau khi chạy lệnh PORTB ^= (1 << PB0); nó sẽ thành mức nào?",
        options: ["Vẫn mức 1", "Thành mức 0 (0V)", "Thành 2.5V", "Lỗi biên dịch"],
        answer: 1,
        explain: "Chuẩn! 1 XOR 1 = 0."
      }
    },

    {
      id: "lesson-4", num: "04", group: "Chặng 1 · GPIO từng lệnh",
      title: "Lệnh DDRB &= ~(1<<PB1); PORTB |= (1<<PB1); — Input Pull-up",
      shortTitle: "Input & Pull-up nội",
      peripherals: ["GPIO"],
      summary: "Đề bài: Cắm 1 nút nhấn nối từ D9 (PB1) xuống GND. Cấu hình chân D9 làm Input có điện trở kéo lên nội (Pull-up) và in mức điện áp (1 hoặc 0) ra Serial Monitor.",
      simulator: null,
      theoryHtml: `<p><strong>Cặp lệnh trọng tâm:</strong> <code>DDRB &amp;= ~(1 &lt;&lt; PB1);</code> + <code>PORTB |= (1 &lt;&lt; PB1);</code></p>
        <p>Khi chân là Input (<code>DDR=0</code>), ghi <code>1</code> vào <code>PORTB</code> sẽ bật điện trở kéo lên 5V bên trong chip: chưa bấm nút đọc được <code>1</code>, bấm nút nối GND đọc được <code>0</code>.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 Pushbutton"],
        wiring: [["Nút nhấn", "1 chân vào D9 (PB1), 1 chân vào GND", "Không cần điện trở ngoài"]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    Serial.begin(9600);
    DDRB  &= ~(1 << PB1); // D9 làm Input
    PORTB |=  (1 << PB1); // ĐỀ BÀI: Bật Pull-up nội
}
void loop() {
    // Kiểm tra bit PB1 trong PINB: in ra 1 (nhả) hoặc 0 (bấm)
    uint8_t state = (PINB & (1 << PB1)) ? 1 : 0;
    Serial.println(state);
    delay(200);
}`,
        codeMicrochip: `// Trong Microchip Studio dùng Debug -> I/O -> PORTB để xem bit PINB1 đổi 1 <-> 0 khi kích chân PB1.`,
        checks: [
          "Mở Serial Monitor: khi chưa bấm nút thấy in liên tục số 1.",
          "Bấm giữ nút D9: số trên Serial Monitor lập tức đổi thành 0."
        ]
      },
      quiz: {
        q: "Nếu quên dòng PORTB |= (1 << PB1); khi nối nút nhấn xuống GND, điều gì xảy ra lúc chưa bấm nút?",
        options: ["Chân D9 bị thả nổi (floating), đọc ra 0/1 nhảy loạn xạ do nhiễu", "Nút nhấn bị cháy", "Chip tự reset", "Không có gì khác biệt"],
        answer: 0,
        explain: "Chính xác! Không có Pull-up, chân Input như ăng-ten bắt nhiễu điện trường xung quanh."
      }
    },

    {
      id: "lesson-5", num: "05", group: "Chặng 1 · GPIO từng lệnh",
      title: "Lệnh if (!(PINB & (1 << PB1))) — Bấm nút bật LED",
      shortTitle: "Đọc PINB bật LED",
      peripherals: ["GPIO"],
      summary: "Đề bài: Kết hợp Bài 03 và Bài 04 — giữ nút nhấn D9 thì LED D8 sáng, nhả tay thì LED D8 tắt.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>if (!(PINB &amp; (1 &lt;&lt; PB1)))</code></p>
        <p>Thanh ghi <code>PINB</code> đọc điện áp thực tế. Phép <code>PINB &amp; (1 &lt;&lt; PB1)</code> lọc lấy riêng bit 1; dấu <code>!</code> kiểm tra xem bit đó có đang bằng <code>0</code> (đang bấm nút) hay không.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên LED D8 + Nút nhấn D9"],
        wiring: [["LED D8 & Nút D9", "Giữ nguyên như Bài 03 & 04", ""]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    DDRB  |=  (1 << PB0); // LED D8 Output
    DDRB  &= ~(1 << PB1); // Nút D9 Input
    PORTB |=  (1 << PB1); // Pull-up nội
}
void loop() {
    if (!(PINB & (1 << PB1))) { // ĐỀ BÀI: Đọc PINB
        PORTB |=  (1 << PB0);   // Bấm -> Sáng
    } else {
        PORTB &= ~(1 << PB0);   // Nhả -> Tắt
    }
}`,
        codeMicrochip: `#include <avr/io.h>
int main(void) {
    DDRB |= (1 << PB0); DDRB &= ~(1 << PB1); PORTB |= (1 << PB1);
    while (1) {
        if (!(PINB & (1 << PB1))) PORTB |= (1 << PB0);
        else                      PORTB &= ~(1 << PB0);
    }
}`,
        checks: ["Chưa bấm nút: LED tắt. Bấm giữ nút D9: LED D8 sáng. Nhả nút: LED tắt ngay."]
      },
      quiz: {
        q: "Tại sao đọc nút nhấn phải dùng PINB mà không dùng PORTB?",
        options: ["PORTB là thanh ghi xuất/kéo lên, chỉ có PINB mới đọc được mức điện áp thực tế ở chân chip", "PINB chạy nhanh hơn", "PORTB chỉ dùng cho Cổng D", "Không có lý do gì"],
        answer: 0,
        explain: "Chuẩn xác!"
      }
    },

    // ================= CHẶNG 2: ĐỘNG CƠ DC & CẦU H =================
    {
      id: "lesson-6", num: "06", group: "Chặng 2 · Động cơ DC từng bước",
      title: "Lệnh PORTD |= (1 << PD6); — Mở khóa Enable cầu H L293D",
      shortTitle: "Enable cầu H (PD6)",
      peripherals: ["GPIO"],
      summary: "Đề bài: Lắp IC L293D + Pin 9V + Motor DC. Thử bật/tắt đúng chân Enable (D6) để thấy vai trò công tắc tổng của cầu H.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>PORTD |= (1 &lt;&lt; PD6);</code></p>
        <p>Chân 1 (<code>Enable 1,2</code>) của L293D nối vào <code>D6</code>. Khi <code>D6 = 1</code>, cầu H mở công tắc cho phép điện 9V chạy ra motor; khi <code>D6 = 0</code>, motor bị ngắt điện hoàn toàn.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "IC L293D", "DC Motor with Encoder", "Pin 9V"],
        wiring: [
          ["L293D Chân 16 (trên-trái) / Chân 8 (dưới-phải)", "5V Arduino / +9V Pin", "Nhớ: 16 là 5V, 8 là +9V!"],
          ["L293D Chân 4 & 5", "GND chung (Arduino + Âm Pin 9V)", "Bắt buộc chung Mass"],
          ["L293D Chân 1 (Enable) / Chân 2 (IN1) / Chân 7 (IN2)", "D6 / D4 / D5", "3 dây điều khiển"],
          ["L293D Chân 3 & 6 (Out 1,2)", "Motor Positive & Motor Negative", "2 chân ngoài cùng của cụm motor"]
        ],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |=  (1 << PD4); // IN1 = 1
    PORTD &= ~(1 << PD5); // IN2 = 0
}
void loop() {
    PORTD |=  (1 << PD6); // ĐỀ BÀI: Bật Enable -> Motor quay
    _delay_ms(2000);
    PORTD &= ~(1 << PD6); // Tắt Enable -> Motor thả trôi dừng
    _delay_ms(2000);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    while (1) {
        PORTD |= (1 << PD6);  _delay_ms(2000);
        PORTD &= ~(1 << PD6); _delay_ms(2000);
    }
}`,
        checks: ["Motor quay 2 giây rồi ngừng cấp điện 2 giây theo nhịp bật/tắt chân D6."]
      },
      quiz: {
        q: "Chân 16 (góc trên-trái) của L293D nối nguồn nào?",
        options: ["5V Arduino (nuôi logic IC)", "9V Pin", "GND", "D6"],
        answer: 0,
        explain: "Đúng rồi! Chân 16 nuôi logic (5V), còn Chân 8 nuôi công suất motor (+9V)."
      }
    },

    {
      id: "lesson-7", num: "07", group: "Chặng 2 · Động cơ DC từng bước",
      title: "Đảo chiều Quay thuận / Quay nghịch bằng PD4 và PD5",
      shortTitle: "Đảo chiều CW / CCW",
      peripherals: ["GPIO"],
      summary: "Đề bài: Giữ Enable (D6) luôn bật, chỉ thay đổi 2 bit PD4 (IN1) và PD5 (IN2) để động cơ quay thuận 2 giây rồi đảo sang quay nghịch 2 giây.",
      simulator: null,
      theoryHtml: `<p><strong>Cặp lệnh trọng tâm:</strong></p>
        <ul>
          <li>Quay thuận: <code>PORTD |= (1 &lt;&lt; PD4); PORTD &amp;= ~(1 &lt;&lt; PD5);</code> (<code>IN1=1, IN2=0</code>)</li>
          <li>Quay nghịch: <code>PORTD &amp;= ~(1 &lt;&lt; PD4); PORTD |= (1 &lt;&lt; PD5);</code> (<code>IN1=0, IN2=1</code>)</li>
        </ul>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 06"],
        wiring: [["Không đổi dây", "Giữ nguyên mạch Bài 06", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRD  |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD6); // Bật sẵn Enable
}
void loop() {
    // Quay thuận
    PORTD |=  (1 << PD4); PORTD &= ~(1 << PD5);
    _delay_ms(2000);
    // ĐỀ BÀI: Đảo chiều quay nghịch
    PORTD &= ~(1 << PD4); PORTD |=  (1 << PD5);
    _delay_ms(2000);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD6);
    while (1) {
        PORTD |=  (1 << PD4); PORTD &= ~(1 << PD5); _delay_ms(2000);
        PORTD &= ~(1 << PD4); PORTD |=  (1 << PD5); _delay_ms(2000);
    }
}`,
        checks: ["Số rpm hiển thị trên thân motor đổi từ giá trị dương (+) sang giá trị âm (-) mỗi 2 giây."]
      },
      quiz: {
        q: "Khi IN1=0 và IN2=1 (với Enable=1), động cơ sẽ làm gì?",
        options: ["Đứng yên", "Quay ngược chiều so với lúc IN1=1, IN2=0", "Cháy IC", "Phanh gấp"],
        answer: 1,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-8", num: "08", group: "Chặng 2 · Động cơ DC từng bước",
      title: "Lệnh PORTD |= (1<<PD4) | (1<<PD5); — Phanh động năng",
      shortTitle: "Phanh gấp (Brake)",
      peripherals: ["GPIO"],
      summary: "Đề bài: So sánh sự khác nhau giữa tắt Enable (thả trôi) và đặt IN1=1, IN2=1 (phanh gấp) khi dừng động cơ.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>PORTD |= (1 &lt;&lt; PD4) | (1 &lt;&lt; PD5);</code></p>
        <p>Khi cả <code>IN1=1</code> và <code>IN2=1</code> (với <code>Enable=1</code>), 2 đầu cuộn dây motor bị nối cùng điện thế (ngắn mạch), tạo lực hãm từ trường giúp motor <strong>đứng khựng ngay lập tức</strong> thay vì trôi theo quán tính.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 06"],
        wiring: [["Không đổi dây", "Giữ nguyên mạch Bài 06", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRD  |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD6);
}
void loop() {
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5); // Quay thuận
    _delay_ms(1500);
    PORTD |= (1 << PD4) | (1 << PD5);          // ĐỀ BÀI: Phanh gấp!
    _delay_ms(1500);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6); PORTD |= (1 << PD6);
    while (1) {
        PORTD |= (1 << PD4); PORTD &= ~(1 << PD5); _delay_ms(1500);
        PORTD |= (1 << PD4) | (1 << PD5);          _delay_ms(1500);
    }
}`,
        checks: ["Motor đang quay hết tốc độ thì dừng khựng lại về 0 rpm nhanh hơn hẳn so với lúc tắt Enable ở Bài 06."]
      },
      quiz: {
        q: "Điều kiện để cầu H L293D phanh động năng là gì?",
        options: ["Enable=1, IN1=1, IN2=1", "Enable=0, IN1=0, IN2=0", "Enable=1, IN1=1, IN2=0", "Rút pin 9V"],
        answer: 0,
        explain: "Chuẩn xác!"
      }
    },

    // ================= CHẶNG 3: PWM TỪNG THANH GHI =================
    {
      id: "lesson-9", num: "09", group: "Chặng 3 · PWM từng thanh ghi",
      title: "Lệnh TCCR0A = (1<<COM0A1) | (1<<WGM01) | (1<<WGM00); — Mở Fast PWM",
      shortTitle: "TCCR0A (Fast PWM)",
      peripherals: ["PWM"],
      summary: "Đề bài: Cấu hình thanh ghi TCCR0A để biến chân D6 (OC0A) từ chân bật/tắt thông thường thành chân xuất xung Fast PWM.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>TCCR0A = (1 &lt;&lt; COM0A1) | (1 &lt;&lt; WGM01) | (1 &lt;&lt; WGM00);</code></p>
        <ul>
          <li><code>WGM01=1, WGM00=1</code>: Chọn kiểu đếm <strong>Fast PWM</strong> (đếm 0 → 255).</li>
          <li><code>COM0A1=1</code>: Xuất sóng PWM thuận ra chân <code>D6</code> (<code>OCR0A</code> càng lớn, xung mức cao càng dài).</li>
        </ul>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 06", "Kẹp thêm Oscilloscope vào D6 và GND"],
        wiring: [["Oscilloscope (+ / -)", "D6 và GND", "Chỉnh Time Per Division = 500 µs"]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);

    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00); // ĐỀ BÀI: Cài Fast PWM
    TCCR0B = (1 << CS01) | (1 << CS00);                   // Cấp xung nhịp (Prescaler 64)
    OCR0A  = 128;                                         // 50% độ rộng xung
}
void loop() {}`,
        codeMicrochip: `#include <avr/io.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    OCR0A  = 128;
    while (1) {}
}`,
        checks: ["Oscilloscope hiện sóng vuông đều đặn 50% mức cao, 50% mức thấp; motor quay khoảng một nửa tốc độ tối đa."]
      },
      quiz: {
        q: "Bit COM0A1=1, COM0A0=0 trong TCCR0A có tác dụng gì?",
        options: ["Xuất xung PWM thuận (Non-inverting) ra chân D6", "Tắt Timer0", "Chia xung nhịp cho 64", "Bật ngắt ngoài INT0"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-10", num: "10", group: "Chặng 3 · PWM từng thanh ghi",
      title: "Lệnh TCCR0B = (1 << CS01) | (1 << CS00); — Đổi tần số PWM",
      shortTitle: "TCCR0B (Prescaler)",
      peripherals: ["PWM"],
      summary: "Đề bài: Thử thay đổi các bit CS02:00 trong TCCR0B (chia 8, chia 64, chia 256) và quan sát độ dày/thưa của sóng trên Oscilloscope.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>TCCR0B = (1 &lt;&lt; CS01) | (1 &lt;&lt; CS00);</code></p>
        <p>3 bit <code>CS02, CS01, CS00</code> là bộ chia tốc độ đồng hồ cho Timer0: <code>010</code> = chia 8 (~7.8 kHz), <code>011</code> = chia 64 (~976 Hz), <code>100</code> = chia 256 (~244 Hz), <code>000</code> = dừng Timer.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 09"],
        wiring: [["Oscilloscope", "D6 và GND", "Quan sát khoảng cách giữa các xung thay đổi"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    OCR0A  = 128;
}
void loop() {
    TCCR0B = (1 << CS01) | (1 << CS00); // ĐỀ BÀI 1: Chia 64 (~976 Hz)
    _delay_ms(2000);
    TCCR0B = (1 << CS02);               // ĐỀ BÀI 2: Chia 256 (~244 Hz - sóng thưa gấp 4!)
    _delay_ms(2000);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00); OCR0A = 128;
    while (1) {
        TCCR0B = (1 << CS01) | (1 << CS00); _delay_ms(2000);
        TCCR0B = (1 << CS02);               _delay_ms(2000);
    }
}`,
        checks: ["Trên Oscilloscope (để Time/Div = 1 ms): thấy sóng lúc dày (976 Hz), sau 2 giây giãn thưa ra gấp 4 lần (244 Hz)."]
      },
      quiz: {
        q: "Nếu đặt TCCR0B = 0; (CS02:0 = 000) thì điều gì xảy ra?",
        options: ["Timer0 dừng đếm hoàn toàn", "Timer0 chạy nhanh nhất (16 MHz)", "Motor quay hết tốc độ", "Chip reset"],
        answer: 0,
        explain: "Chính xác! CS = 000 nghĩa là No Clock Source (ngắt nguồn nhịp vào Timer)."
      }
    },

    {
      id: "lesson-11", num: "11", group: "Chặng 3 · PWM từng thanh ghi",
      title: "Lệnh OCR0A = ...; — Tăng giảm tốc độ động cơ mượt 0–255",
      shortTitle: "OCR0A (Chỉnh tốc độ)",
      peripherals: ["PWM"],
      summary: "Đề bài: Viết vòng lặp tăng dần thanh ghi OCR0A từ 0 lên 255 để động cơ khởi động mềm (Soft Start) êm ái.",
      simulator: "pwm",
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>OCR0A = duty;</code></p>
        <p><code>OCR0A</code> đóng vai trò "cần ga" từ <code>0</code> (0%) đến <code>255</code> (100%). Thử kéo thanh trượt ở mô phỏng bên dưới trước khi chạy Tinkercad!</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 09"],
        wiring: [["Không đổi dây", "Giữ nguyên mạch Bài 09", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
}
void loop() {
    // ĐỀ BÀI: Khởi động mềm tăng dần OCR0A từ 0 -> 255
    for (uint8_t v = 0; v < 255; v += 5) {
        OCR0A = v;
        _delay_ms(50);
    }
    _delay_ms(1000);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    while (1) {
        for (uint8_t v = 0; v < 255; v += 5) { OCR0A = v; _delay_ms(50); }
        _delay_ms(1000);
    }
}`,
        checks: ["Trên Oscilloscope thấy độ rộng xung mức cao nở dần từ 0% ra 100%, đồng thời số rpm trên motor tăng từ từ rất êm."]
      },
      quiz: {
        q: "Giá trị tối đa có thể gán cho thanh ghi 8-bit OCR0A là bao nhiêu?",
        options: ["100", "255", "1023", "65535"],
        answer: 1,
        explain: "Chính xác! Thanh ghi 8-bit chứa tối đa 255."
      }
    },

    // ================= CHẶNG 4: INTERRUPT TỪNG THANH GHI =================
    {
      id: "lesson-12", num: "12", group: "Chặng 4 · Ngắt từng thanh ghi",
      title: "Lệnh EICRA = (1 << ISC01); — Chọn kiểu cạnh ngắt cho INT0",
      shortTitle: "EICRA (Chọn cạnh)",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Cắm nút nhấn vào D2 (INT0) và LED vào D8 (PB0). Dùng EICRA cài sườn xuống (1→0) và tự kiểm chứng bằng thanh ghi cờ EIFR (chưa cần viết ISR).",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>EICRA = (1 &lt;&lt; ISC01);</code></p>
        <p><code>EICRA</code> chọn thời điểm kích hoạt cho chân <code>D2</code>: <code>ISC01=1, ISC00=0</code> là bắt <strong>sườn xuống (1 → 0)</strong> khi bấm nút. Mỗi lần có sườn xuống, cờ <code>INTF0</code> trong thanh ghi <code>EIFR</code> sẽ tự bật lên <code>1</code>.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 Nút nhấn (D2 - GND)", "1 LED + 220Ω (D8)"],
        wiring: [["Nút nhấn", "D2 (PD2) và GND", ""], ["LED", "D8 (PB0) qua 220Ω xuống GND", ""]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    DDRB  |=  (1 << PB0); // LED D8
    DDRD  &= ~(1 << PD2); PORTD |= (1 << PD2); // D2 Input Pull-up
    EICRA  =  (1 << ISC01); // ĐỀ BÀI: Bắt sườn xuống (1 -> 0) trên D2
}
void loop() {
    if (EIFR & (1 << INTF0)) { // Kiểm tra cờ phần cứng đã bắt được sườn xuống chưa
        PORTB ^= (1 << PB0);   // Đảo LED D8
        EIFR   = (1 << INTF0); // Ghi 1 để xóa cờ chuẩn bị cho lần bấm sau
    }
}`,
        codeMicrochip: `#include <avr/io.h>
int main(void) {
    DDRB |= (1 << PB0); DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA = (1 << ISC01);
    while (1) {
        if (EIFR & (1 << INTF0)) { PORTB ^= (1 << PB0); EIFR = (1 << INTF0); }
    }
}`,
        checks: ["Mỗi lần bấm nút D2, LED D8 đổi trạng thái ngay (sáng ↔ tắt). Thử đổi sang ISC01|ISC00 (sườn lên): thấy LED chỉ đổi khi bạn NHẢ nút ra!"]
      },
      quiz: {
        q: "Để ngắt INT0 kích hoạt ở SƯỜN LÊN (0 → 1), cần đặt ISC01 và ISC00 bằng mấy?",
        options: ["ISC01=1, ISC00=1", "ISC01=1, ISC00=0", "ISC01=0, ISC00=1", "ISC01=0, ISC00=0"],
        answer: 0,
        explain: "Chính xác! (1 << ISC01) | (1 << ISC00) là Rising Edge."
      }
    },

    {
      id: "lesson-13", num: "13", group: "Chặng 4 · Ngắt từng thanh ghi",
      title: "Lệnh EIMSK = (1 << INT0); sei(); & ISR(INT0_vect)",
      shortTitle: "EIMSK & ISR(INT0)",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Nâng cấp Bài 12 — bật ngắt thực thụ bằng EIMSK + sei() để nút bấm D2 vẫn đảo LED D8 ngay lập tức dù loop() đang ngủ 2 giây.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>EIMSK = (1 &lt;&lt; INT0);</code> + <code>sei();</code></p>
        <p>Khi bật <code>EIMSK</code> và <code>sei()</code>, bạn không cần đứng canh <code>EIFR</code> nữa — CPU tự động nhảy vào hàm <code>ISR(INT0_vect)</code> ngay khoảnh khắc bấm nút!</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 12"],
        wiring: [["Không đổi dây", "Giữ nguyên mạch Bài 12", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <util/delay.h>

ISR(INT0_vect) {
    PORTB ^= (1 << PB0); // Tự chạy tức thì khi bấm nút D2!
}

void setup() {
    DDRB  |=  (1 << PB0) | (1 << PB5);
    DDRD  &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA  =  (1 << ISC01);
    EIMSK  =  (1 << INT0); // ĐỀ BÀI: Bật công tắc INT0
    sei();                 // ĐỀ BÀI: Mở khóa ngắt toàn cục
}
void loop() {
    PORTB ^= (1 << PB5);   // Đèn L chớp cực chậm mỗi 2 giây
    _delay_ms(2000);
}`,
        codeMicrochip: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <util/delay.h>
ISR(INT0_vect) { PORTB ^= (1 << PB0); }
int main(void) {
    DDRB |= (1 << PB0) | (1 << PB5); DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA = (1 << ISC01); EIMSK = (1 << INT0); sei();
    while (1) { PORTB ^= (1 << PB5); _delay_ms(2000); }
}`,
        checks: ["Trong lúc đèn L đứng yên 2 giây, bấm nút D2 thì LED D8 vẫn đảo trạng thái ngay lập tức không bị trễ."]
      },
      quiz: {
        q: "Nếu quên gọi sei(); thì hàm ISR(INT0_vect) có chạy không?",
        options: ["Không chạy, vì công tắc ngắt toàn cục vẫn đang khóa", "Vẫn chạy bình thường", "Chạy chậm hơn 2 lần", "Tự động bật"],
        answer: 0,
        explain: "Chuẩn xác!"
      }
    },

    {
      id: "lesson-14", num: "14", group: "Chặng 4 · Ngắt từng thanh ghi",
      title: "Lệnh cli(); ... sei(); & volatile — Đọc an toàn biến đếm",
      shortTitle: "volatile & Atomic Read",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Đếm số lần bấm nút D2 vào biến 32-bit volatile int32_t clicks và đọc an toàn bằng cli()/sei() để in ra Serial Monitor.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>cli(); copy = clicks; sei();</code></p>
        <p>Chip 8-bit đọc biến 32-bit tốn 4 bước. Tạm tắt ngắt bằng <code>cli()</code> khi copy rồi bật lại bằng <code>sei()</code> ngay lập tức để tránh bị ngắt chen ngang làm hỏng dữ liệu.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 12"],
        wiring: [["Không đổi dây", "Giữ nguyên mạch Bài 12", ""]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile int32_t clicks = 0; // Bắt buộc có volatile

ISR(INT0_vect) { clicks++; }

void setup() {
    Serial.begin(9600);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA = (1 << ISC01); EIMSK = (1 << INT0); sei();
}
void loop() {
    int32_t copy;
    cli(); copy = clicks; sei(); // ĐỀ BÀI: Atomic Read
    Serial.println(copy);
    delay(500);
}`,
        codeMicrochip: `// Giữ nguyên volatile int32_t clicks và cli(); copy = clicks; sei(); trong main().`,
        checks: ["Mở Serial Monitor: mỗi lần bấm nút D2, số in ra tăng thêm 1 (hoặc vài đơn vị do dội phím cơ học)."]
      },
      quiz: {
        q: "Từ khóa volatile báo cho trình biên dịch biết điều gì?",
        options: ["Biến có thể bị thay đổi bất ngờ bởi ISR, luôn phải đọc lại từ RAM", "Biến không thể thay đổi", "Lưu biến vào EEPROM", "Biến chỉ dùng cho số âm"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-15", num: "15", group: "Chặng 4 · Ngắt từng thanh ghi",
      title: "Nút ULS / E-STOP (INT0): Chuyển Bơm → Khuấy & Dừng khẩn cấp",
      shortTitle: "INT0 Cảm biến ULS / E-Stop",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Dùng duy nhất 1 nút nhấn tại D2 (INT0) mô phỏng cảm biến mức ULS: khi đang bơm (LED Pump D8 sáng), bấm D2 lập tức tắt Pump và kích hoạt trạng thái khuấy; bấm lần nữa khi đang khuấy sẽ dừng khẩn cấp.",
      simulator: null,
      theoryHtml: `<p><strong>Ứng dụng INT0 vào Bể Khuấy Trộn Chất Lỏng (Hình 14.7):</strong></p>
        <p>Khi bể đang bơm nạp (<code>PUMPING</code>), bấm nút <code>D2</code> giả lập chất lỏng chạm cảm biến mức trên <code>ULS</code> → ngắt <code>ISR(INT0_vect)</code> dựng cờ <code>btn_event = 1</code> để vòng lặp chính tắt LED <code>Pump</code> và bật cánh khuấy <code>Mixer</code>. Khi đang khuấy (<code>MIXING</code>), bấm lại nút <code>D2</code> sẽ kích <code>E-STOP</code>!</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 Nút nhấn ULS/E-Stop (D2 - GND)", "1 LED Pump (D8 qua trở 220Ω)"],
        wiring: [["Nút ULS / E-Stop", "D2 (PD2) và GND", "Pull-up nội, kích sườn xuống INT0"], ["LED Pump", "D8 (PB0) qua 220Ω xuống GND", "Sáng = PUMPING, Tắt = MIXING / STOP"]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

// 0 = PUMPING (đang bơm), 1 = MIXING (đang khuấy), 2 = E_STOP
volatile uint8_t tank_state = 0;
volatile uint8_t btn_event  = 0;

ISR(INT0_vect) {
    btn_event = 1; // Chỉ dựng cờ nhẹ trong ISR, xử lý chuyển trạng thái ở loop()
}

void setup() {
    Serial.begin(9600);
    DDRB |= (1 << PB0);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA = (1 << ISC01); EIMSK = (1 << INT0); sei();
    PORTB |= (1 << PB0); // Bắt đầu ở trạng thái PUMPING (LED Pump sáng)
    Serial.println("Trang thai: PUMPING (Bam D2 gia lap cham ULS)");
}
void loop() {
    if (btn_event) {
        btn_event = 0;
        delay(250); // Chống dội phím cơ khí
        if (tank_state == 0) {
            tank_state = 1;
            PORTB &= ~(1 << PB0); // Chạm ULS -> tắt LED Pump, chuyển sang MIXING
            Serial.println("Cham ULS! Tat Pump -> Chuyen sang MIXING");
        } else if (tank_state == 1) {
            tank_state = 2;
            Serial.println("E-STOP! Da dung khan cap canh khuay");
        } else {
            tank_state = 0;
            PORTB |= (1 << PB0); // Khởi động lại mẻ bơm mới
            Serial.println("Khoi dong me moi -> PUMPING");
        }
    }
}`,
        codeMicrochip: `// Giữ nguyên ISR(INT0_vect) dựng cờ btn_event và đổi delay(250) bằng khóa chống dội Timer1 ở Bài 26.`,
        checks: ["Lúc đầu LED Pump (D8) sáng (PUMPING). Bấm D2 lần 1: LED tắt, Serial báo chạm ULS chuyển sang MIXING; bấm D2 lần 2: báo E-STOP."]
      },
      quiz: {
        q: "Vì sao trong ISR(INT0_vect) của Bể khuấy trộn ta chỉ dựng cờ btn_event = 1 rồi để vòng lặp chính xử lý?",
        options: ["Giữ ISR chạy cực nhanh (< 2 µs), tránh gọi delay hay in Serial gây treo ngắt", "Vì ISR không đọc được biến toàn cục", "Vì Serial không chạy với INT0", "Để LED sáng hơn"],
        answer: 0,
        explain: "Chính xác! Flag-based ISR là chuẩn thiết kế firmware chuyên nghiệp."
      }
    },

    {
      id: "lesson-16", num: "16", group: "Chặng 4 · Ngắt từng thanh ghi",
      title: "Lệnh PCICR |= (1<<PCIE2); PCMSK2 |= (1<<PCINT23); — E-Stop D7",
      shortTitle: "PCINT2 (E-Stop D7)",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Nối thêm nút E-Stop vào D7 (PD7) và GND. Dùng ngắt PCINT2 để bấm nút là phanh gấp động cơ và bật LED báo lỗi D8 ngay lập tức.",
      simulator: null,
      theoryHtml: `<p><strong>Cặp lệnh trọng tâm:</strong> <code>PCICR |= (1 &lt;&lt; PCIE2);</code> + <code>PCMSK2 |= (1 &lt;&lt; PCINT23);</code></p>
        <p>Vì <code>D2/D3</code> đã dành cho Encoder, chân <code>D7</code> dùng ngắt <strong>PCINT2</strong> (nhóm Cổng D). <code>PCIE2</code> mở nhóm Cổng D, còn <code>PCINT23</code> chọn riêng chân <code>PD7</code>.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 15", "Thêm 1 nút nhấn E-Stop (D7 - GND)", "LED D8"],
        wiring: [["Nút E-Stop", "D7 (PD7) và GND", ""], ["LED báo lỗi", "D8 (PB0) qua 220Ω xuống GND", ""]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t estop = 0;

ISR(PCINT2_vect) {
    if (!(PIND & (1 << PD7))) { // ĐỀ BÀI: Lọc lúc bấm xuống 0
        estop = 1;
        PORTD |= (1 << PD4) | (1 << PD5); // Phanh gấp
        PORTB |= (1 << PB0);              // Sáng LED lỗi
    }
}

void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    DDRB |= (1 << PB0);
    DDRD &= ~(1 << PD7); PORTD |= (1 << PD7);
    PORTD |= (1 << PD6) | (1 << PD4); // Motor quay sẵn

    PCICR  |= (1 << PCIE2);    // Bật nhóm ngắt cổng D
    PCMSK2 |= (1 << PCINT23);  // Chọn chân PD7 (D7)
    sei();
}
void loop() {
    if (estop) { /* Đã khóa an toàn */ }
}`,
        codeMicrochip: `// Thay setup()/loop() bằng int main(void) + while(1).`,
        checks: ["Mới chạy motor quay bình thường. Bấm nút E-Stop (D7): motor dừng khựng tức thì và LED D8 sáng."]
      },
      quiz: {
        q: "Nhóm ngắt PCINT2 quản lý cổng nào của ATmega328P?",
        options: ["Cổng D (D0–D7)", "Cổng B (D8–D13)", "Cổng C (A0–A5)", "Chỉ riêng chân D2"],
        answer: 0,
        explain: "Chính xác! PCIE0 = Port B, PCIE1 = Port C, PCIE2 = Port D."
      }
    },

    // ================= CHẶNG 5: TIMER1 TỪNG THANH GHI =================
    {
      id: "lesson-17", num: "17", group: "Chặng 5 · Timer1 từng thanh ghi",
      title: "Lệnh TCCR1B = (1<<WGM12) | (1<<CS11) | (1<<CS10); — Timer1 CTC",
      shortTitle: "TCCR1B (Timer1 CTC)",
      peripherals: ["Timer"],
      summary: "Đề bài: Cấu hình Timer1 16-bit chế độ CTC (không cần ngắt) để chớp tắt LED D8 chuẩn từng nửa giây mà không dùng _delay_ms().",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>TCCR1B = (1 &lt;&lt; WGM12) | (1 &lt;&lt; CS11) | (1 &lt;&lt; CS10);</code></p>
        <p><code>WGM12=1</code> đặt Timer1 vào chế độ <strong>CTC</strong> (đếm tới <code>OCR1A</code> rồi tự reset về 0). Với Prescaler 64, 500 ms = <code>124,999</code>? Vượt 16-bit (65,535), nên ta dùng Prescaler 256 (<code>CS12=1</code>) với <code>OCR1A = 31249</code> cho đúng 500 ms!</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "LED D8"],
        wiring: [["LED D8", "D8 (PB0) qua 220Ω xuống GND", ""]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    DDRB |= (1 << PB0);
    TCCR1A = 0;
    TCCR1B = (1 << WGM12) | (1 << CS12); // ĐỀ BÀI: CTC, Prescaler = 256
    OCR1A  = 31249;                      // (16MHz / (256 * 2Hz)) - 1 = 500 ms
}
void loop() {
    if (TIFR1 & (1 << OCF1A)) { // Cờ báo đã đếm đủ 500 ms
        TIFR1 = (1 << OCF1A);   // Xóa cờ
        PORTB ^= (1 << PB0);    // Đảo LED D8
    }
}`,
        codeMicrochip: `#include <avr/io.h>
int main(void) {
    DDRB |= (1 << PB0);
    TCCR1A = 0; TCCR1B = (1 << WGM12) | (1 << CS12); OCR1A = 31249;
    while (1) {
        if (TIFR1 & (1 << OCF1A)) { TIFR1 = (1 << OCF1A); PORTB ^= (1 << PB0); }
    }
}`,
        checks: ["LED D8 chớp tắt đều đặn đúng mỗi 0.5 giây mà không hề có lệnh delay() hay _delay_ms()."]
      },
      quiz: {
        q: "Bit WGM12=1 trong TCCR1B đặt Timer1 vào chế độ gì?",
        options: ["CTC (Clear Timer on Compare Match)", "Fast PWM", "Normal", "Tắt Timer1"],
        answer: 0,
        explain: "Chuẩn xác!"
      }
    },

    {
      id: "lesson-18", num: "18", group: "Chặng 5 · Timer1 từng thanh ghi",
      title: "Lệnh TIMSK1 = (1 << OCIE1A); — Định thời khuấy T1 = 10s (CW → CCW)",
      shortTitle: "TIMSK1 Chu trình khuấy 10s",
      peripherals: ["Timer"],
      summary: "Đề bài: Bật ngắt Timer1 mỗi đúng 1 giây (Prescaler = 256, OCR1A = 62499) thay thế rơ-le thời gian T1 (10s) trong Hình 14.7: khuấy thuận CW 5 giây → đảo chiều CCW 5 giây → tự tắt cánh khuấy Mixer.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>OCR1A = 62499; TIMSK1 = (1 &lt;&lt; OCIE1A);</code></p>
        <p>Với thạch anh 16 MHz và Prescaler 256: <code>(16,000,000 / 256) - 1 = 62499</code> → cứ đúng <strong>1.000 giây</strong> ngắt <code>ISR(TIMER1_COMPA_vect)</code> chạy 1 lần để đếm chu trình khuấy <code>T1 = 10s</code> (5s đầu quay thuận CW, 5s sau đảo chiều CCW chống lắng cặn, về 0 tự tắt Mixer).</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Motor Mixer L293D (Bài 06)", "1 Nút nhấn khởi chạy lại mẻ 10s ở D2 (PD2)"],
        wiring: [["Nút ULS / Khởi chạy mẻ", "D2 (PD2) và GND", "Bấm để nạp lại chu trình khuấy T1 = 10 giây"]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t mix_sec = 10; // Thời gian khuấy T1 = 10 giây
volatile uint8_t one_sec_flag = 0;

ISR(TIMER1_COMPA_vect) {
    if (mix_sec > 0) mix_sec--;
    one_sec_flag = 1;
}

void setup() {
    Serial.begin(9600);
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);

    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);

    TCCR1A = 0; TCCR1B = (1 << WGM12) | (1 << CS12); // CTC, Pre=256
    OCR1A  = 62499;         // ĐỀ BÀI: Đúng 1 giây (1 Hz)
    TIMSK1 = (1 << OCIE1A); // ĐỀ BÀI: Bật ngắt Timer1
    sei();
}
void loop() {
    if (!(PIND & (1 << PD2))) { cli(); mix_sec = 10; sei(); } // Bấm D2 nạp lại 10s
    if (one_sec_flag) {
        one_sec_flag = 0;
        if (mix_sec > 5) {
            PORTD |= (1 << PD4); PORTD &= ~(1 << PD5); OCR0A = 180; // 5s đầu: CW
            Serial.print("Khuay thuan CW | con: ");
        } else if (mix_sec > 0) {
            PORTD &= ~(1 << PD4); PORTD |= (1 << PD5); OCR0A = 180; // 5s sau: CCW
            Serial.print("Khuay nghich CCW | con: ");
        } else {
            PORTD |= (1 << PD4) | (1 << PD5); OCR0A = 0;            // Hết 10s: Dừng
            Serial.print("Hoan thanh me khuay | con: ");
        }
        Serial.print(mix_sec); Serial.println(" s");
    }
}`,
        codeMicrochip: `// Thay setup()/loop() bằng int main(void) + while(1).`,
        checks: ["Cánh khuấy Mixer quay thuận từ 10→6s, tự đảo chiều quay nghịch từ 5→1s, về 0s tự dừng. Bấm D2 chạy lại đúng 10 giây!"]
      },
      quiz: {
        q: "Với thạch anh 16 MHz, Prescaler 256, tại sao OCR1A = 62499 lại tạo ra ngắt đúng 1 giây thay thế rơ-le thời gian T1?",
        options: ["Vì (16,000,000 / 256) - 1 = 62,499", "Vì Timer1 đếm tối đa 62499", "Vì 1 giây có 62499 ms", "Vì OCR0A = 255"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    // ================= CHẶNG 6: ADC TỪNG THANH GHI =================
    {
      id: "lesson-19", num: "19", group: "Chặng 6 · ADC từng thanh ghi",
      title: "Lệnh ADMUX = (1 << REFS0); — Đọc cảm biến nhiệt độ TMP36 (A0)",
      shortTitle: "ADMUX & Nhiệt độ TMP36",
      peripherals: ["ADC"],
      summary: "Đề bài: Cắm cảm biến nhiệt độ TMP36 vào A0 (PC0). Dùng ADMUX + ADCSRA đọc điện áp và quy đổi ra độ C (°C) in lên Serial Monitor.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>ADMUX = (1 &lt;&lt; REFS0);</code> (chọn 5V &amp; kênh A0)</p>
        <p>Công thức đổi ADC của cảm biến <code>TMP36</code> ra độ C: <code>mV = (ADC × 5000) / 1023</code> → <code>°C = (mV - 500) / 10</code>.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "Temperature Sensor [TMP36]"],
        wiring: [["TMP36 (nhìn mặt phẳng chữ về phía mình)", "Chân trái → 5V, Chân giữa → A0 (PC0), Chân phải → GND", "Cắm ngược chiều sẽ bị nóng/sai số!"]],
        codeTinkercad: `#include <avr/io.h>

void setup() {
    Serial.begin(9600);
    ADMUX  = (1 << REFS0); // ĐỀ BÀI: Tham chiếu 5V, kênh 0 (A0)
    ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0);
}
void loop() {
    ADCSRA |= (1 << ADSC);
    while (ADCSRA & (1 << ADSC)) {}
    int32_t mV = ((int32_t)ADC * 5000L) / 1023L;
    int32_t tempC = (mV - 500) / 10;
    Serial.print("Nhiet do = "); Serial.print(tempC); Serial.println(" C");
    delay(300);
}`,
        codeMicrochip: `// Giữ nguyên ADMUX và ADCSRA trong main().`,
        checks: ["Click vào TMP36 khi đang mô phỏng và kéo thanh nhiệt độ: Serial Monitor hiện đúng độ C tương ứng."]
      },
      quiz: {
        q: "Ở 25°C, cảm biến TMP36 xuất ra 750 mV. Công thức (750 - 500) / 10 cho kết quả bao nhiêu?",
        options: ["25°C", "75°C", "50°C", "0°C"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-20", num: "20", group: "Chặng 6 · ADC từng thanh ghi",
      title: "Mở rộng ADC: Tự chỉnh tốc độ cánh khuấy (OCR0A) theo nhiệt độ dung dịch",
      shortTitle: "ADC Khuấy Auto theo Nhiệt",
      peripherals: ["ADC", "PWM"],
      summary: "Đề bài mở rộng: Nếu gắn cảm biến nhiệt độ dung dịch TMP36 (A0), dưới 25°C cánh khuấy nghỉ; từ 25°C → 45°C cánh khuấy tăng tốc mượt từ 80 → 255 để giải nhiệt/trộn đều dung dịch.",
      simulator: null,
      theoryHtml: `<p><strong>Logic điều khiển mở rộng cho bể khuấy có gia nhiệt:</strong></p>
        <p>Ánh xạ tuyến tính: nếu <code>tempC &lt; 25</code> thì <code>OCR0A = 0</code>; nếu <code>25..45°C</code> thì <code>OCR0A = 80 + (tempC - 25) * 9</code> (kẹp tối đa <code>255</code>).</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Motor Mixer L293D + TMP36 (A0) — bài mở rộng ADC"],
        wiring: [["Không đổi dây", "Kết hợp mạch Bài 09 và Bài 19", ""]],
        codeTinkercad: `#include <avr/io.h>

int16_t read_temp_c(void) {
    ADMUX = (1 << REFS0);
    ADCSRA |= (1 << ADSC);
    while (ADCSRA & (1 << ADSC)) {}
    return (int16_t)((((int32_t)ADC * 5000L) / 1023L - 500L) / 10L);
}
void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0);
}
void loop() {
    int16_t t = read_temp_c();
    if (t < 25) OCR0A = 0;
    else {
        int16_t pwm = 80 + (t - 25) * 9;
        OCR0A = (pwm > 255) ? 255 : (uint8_t)pwm;
    }
}`,
        codeMicrochip: `// Chuyển setup()/loop() thành int main(void) + while(1).`,
        checks: ["Kéo TMP36 xuống dưới 25°C: cánh khuấy dừng. Kéo lên 30°C → 45°C: cánh khuấy quay nhanh dần rõ rệt!"]
      },
      quiz: {
        q: "Tại sao ở 25°C ta cho OCR0A bắt đầu từ 80 chứ không phải 1?",
        options: ["Vì PWM quá nhỏ (<60) không đủ mô-men thắng lực cản chất lỏng và ma sát tĩnh của động cơ DC", "Vì 80 là giá trị nhỏ nhất của Timer0", "Để tiết kiệm điện", "Để không bị cháy LED"],
        answer: 0,
        explain: "Chính xác! Cánh khuấy trong chất lỏng luôn cần mức PWM tối thiểu để thắng lực cản khởi động."
      }
    },

    {
      id: "lesson-21", num: "21", group: "Chặng 6 · ADC từng thanh ghi",
      title: "Mở rộng ADC1 (A1): Chỉnh tốc độ khuấy vô cấp & Cảnh báo quá nhiệt",
      shortTitle: "ADC1 Chỉnh tay & Quá nhiệt",
      peripherals: ["ADC"],
      summary: "Đề bài mở rộng: Thêm Biến trở vào A1 để chỉnh tốc độ cánh khuấy vô cấp khi ở chế độ tay (MANUAL), đồng thời bật LED D8 cảnh báo nếu dung dịch vượt quá 45°C.",
      simulator: "adc",
      theoryHtml: `<p><strong>Phối hợp 2 kênh ADC (tùy chọn mở rộng bể trộn):</strong> <code>adc_read(0)</code> đọc nhiệt độ dung dịch, <code>adc_read(1)</code> đọc biến trở chỉnh tốc độ khuấy tay.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 20", "Thêm Biến trở nối A1 (tùy chọn)", "Nút D2", "LED D8"],
        wiring: [["Biến trở", "2 chân ngoài 5V & GND; chân giữa A1 (PC1)", ""]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t auto_mode = 1;
ISR(INT0_vect) { auto_mode ^= 1; }

uint16_t adc_read(uint8_t ch) {
    ADMUX = (1 << REFS0) | (ch & 0x07);
    ADCSRA |= (1 << ADSC);
    while (ADCSRA & (1 << ADSC)) {}
    return ADC;
}
void setup() {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6); DDRB |= (1 << PB0);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0);
    EICRA = (1 << ISC01); EIMSK = (1 << INT0); sei();
}
void loop() {
    int16_t t = (int16_t)((((int32_t)adc_read(0) * 5000L) / 1023L - 500L) / 10L);
    if (t > 45) PORTB |= (1 << PB0); else PORTB &= ~(1 << PB0); // Cảnh báo quá nhiệt >45C

    if (auto_mode) {
        if (t < 25) OCR0A = 0;
        else { int16_t p = 80 + (t - 25) * 9; OCR0A = (p > 255) ? 255 : p; }
    } else {
        OCR0A = (uint8_t)(adc_read(1) >> 2); // Chế độ chỉnh tay bằng biến trở A1
    }
}`,
        codeMicrochip: `// Chuyển setup()/loop() thành int main(void) + while(1).`,
        checks: ["Khi AUTO: kéo TMP36 đổi tốc độ cánh khuấy; trên 45°C LED D8 sáng. Bấm D2 sang MANUAL: vặn biến trở A1 chỉnh tốc độ!"]
      },
      quiz: {
        q: "Khi bấm nút D2 sang chế độ chỉnh tay MANUAL, ngoại vi nào quyết định tốc độ cánh khuấy?",
        options: ["Kênh ADC1 (Biến trở A1)", "Cảm biến TMP36", "EEPROM", "SPI"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    // ================= CHẶNG 7: GIAO TIẾP & LƯU TRỮ =================
    {
      id: "lesson-22", num: "22", group: "Chặng 7 · Giao tiếp & Lưu trữ",
      title: "Lệnh UBRR0L = 103; UDR0 = c; — USART0 thuần thanh ghi",
      shortTitle: "USART0 (UART)",
      peripherals: ["USART"],
      summary: "Đề bài: Bỏ hoàn toàn Serial.begin(), dùng thanh ghi UBRR0/UCSR0B/UDR0 nhận lệnh F180 (quay thuận), R120 (quay nghịch), S (phanh) từ máy tính.",
      simulator: null,
      theoryHtml: `<p><strong>Bộ lệnh trọng tâm:</strong> <code>UBRR0L = 103;</code> (9600 baud) + <code>UCSR0B = (1&lt;&lt;RXEN0)|(1&lt;&lt;TXEN0)|(1&lt;&lt;RXCIE0);</code> + <code>UDR0</code>.</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Motor L293D"],
        wiring: [["D0 / D1", "Tự nối USB-UART trên Tinkercad", "Mở Serial Monitor (9600 baud)"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <stdlib.h>

volatile char rx_buf[20]; volatile uint8_t rx_idx = 0, cmd_ready = 0;

ISR(USART_RX_vect) {
    char c = UDR0;
    if (c == '\\r') return;
    if (c == '\\n') { rx_buf[rx_idx] = '\\0'; rx_idx = 0; cmd_ready = 1; }
    else if (rx_idx < 19) rx_buf[rx_idx++] = c;
}
void uart_putc(char c) { while (!(UCSR0A & (1 << UDRE0))) {} UDR0 = c; }
void uart_puts(const char *s) { while (*s) uart_putc(*s++); }

int main(void) {
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    UBRR0H = 0; UBRR0L = 103;
    UCSR0B = (1 << RXEN0) | (1 << TXEN0) | (1 << RXCIE0);
    UCSR0C = (1 << UCSZ01) | (1 << UCSZ00);
    sei();
    uart_puts("UART READY (F180 / R120 / S)\\n");
    while (1) {
        if (cmd_ready) {
            cmd_ready = 0;
            char cmd = rx_buf[0]; int val = atoi((const char *)&rx_buf[1]);
            if (val < 0) val = 0; if (val > 255) val = 255;
            if (cmd == 'F') { PORTD |= (1<<PD4); PORTD &= ~(1<<PD5); OCR0A = val; uart_puts("OK CW\\n"); }
            else if (cmd == 'R') { PORTD &= ~(1<<PD4); PORTD |= (1<<PD5); OCR0A = val; uart_puts("OK CCW\\n"); }
            else if (cmd == 'S') { PORTD |= (1<<PD4)|(1<<PD5); OCR0A = 0; uart_puts("OK STOP\\n"); }
        }
    }
}`,
        codeMicrochip: `// Code trên đã là 100% chuẩn Microchip Studio (int main).`,
        checks: ["Gõ F180 bấm Send -> motor quay thuận; gõ R120 -> quay nghịch; gõ S -> phanh."]
      },
      quiz: {
        q: "Thanh ghi nào chứa byte dữ liệu vừa nhận được hoặc chuẩn bị gửi đi trong USART0?",
        options: ["UDR0", "UBRR0L", "UCSR0A", "TCCR0A"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-23", num: "23", group: "Chặng 7 · Giao tiếp & Lưu trữ",
      title: "Lệnh TWBR = 72; TWCR = ...; — TWI (I2C) hiển thị LCD 16x2",
      shortTitle: "TWI (I2C) & LCD",
      peripherals: ["TWI (I2C)"],
      summary: "Đề bài: Nối LCD 16x2 I2C (chọn Type: PCF8574-based, Address: 32 / 0x20) vào A4/A5 để hiển thị số xung Encoder trực tiếp lên màn hình.",
      simulator: null,
      theoryHtml: `<p><strong>Bộ lệnh trọng tâm:</strong> <code>TWSR = 0; TWBR = 72; TWCR = (1 &lt;&lt; TWEN);</code></p>
        <p>Đưa tốc độ bus I2C về chuẩn 100 kHz, phát START → Địa chỉ (<code>0x20 &lt;&lt; 1</code>) → Dữ liệu → STOP.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "LCD 16 x 2 (I2C) — PCF8574-based, Address 32 (0x20)"],
        wiring: [["LCD VCC / GND", "5V / GND", ""], ["LCD SDA / SCL", "A4 (PC4) / A5 (PC5)", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>
#define LCD_ADDR 0x20

void twi_init(void) { TWSR = 0; TWBR = 72; TWCR = (1 << TWEN); }
void twi_start(void) { TWCR = (1<<TWINT)|(1<<TWSTA)|(1<<TWEN); while (!(TWCR & (1<<TWINT))) {} }
void twi_stop(void)  { TWCR = (1<<TWINT)|(1<<TWSTO)|(1<<TWEN); }
void twi_write(uint8_t d) { TWDR = d; TWCR = (1<<TWINT)|(1<<TWEN); while (!(TWCR & (1<<TWINT))) {} }
void pcf_out(uint8_t b) { twi_start(); twi_write(LCD_ADDR << 1); twi_write(b | 0x08); twi_stop(); }
void lcd_nib(uint8_t n, uint8_t rs) { uint8_t d=(n&0xF0)|(rs?1:0); pcf_out(d|4); _delay_us(1); pcf_out(d&~4); _delay_us(50); }
void lcd_send(uint8_t v, uint8_t rs) { lcd_nib(v&0xF0, rs); lcd_nib(v<<4, rs); }
void lcd_init(void) {
    _delay_ms(50); lcd_nib(0x30,0); _delay_ms(5); lcd_nib(0x30,0); _delay_us(150);
    lcd_nib(0x30,0); lcd_nib(0x20,0); lcd_send(0x28,0); lcd_send(0x0C,0); lcd_send(0x01,0); _delay_ms(2);
}
void lcd_puts(const char *s) { while (*s) lcd_send(*s++, 1); }

int main(void) {
    twi_init(); lcd_init();
    lcd_send(0x80, 0); lcd_puts("ATMEGA328P I2C");
    lcd_send(0xC0, 0); lcd_puts("ZERO TO HERO!");
    while (1) {}
}`,
        codeMicrochip: `// Đổi LCD_ADDR = 0x27 nếu màn hình thực tế dùng địa chỉ 0x27.`,
        checks: ["Màn hình LCD 16x2 I2C sáng đèn nền và hiện rõ 2 dòng chữ 'ATMEGA328P I2C' / 'ZERO TO HERO!'."]
      },
      quiz: {
        q: "Địa chỉ mặc định của LCD I2C PCF8574 trên Tinkercad là bao nhiêu?",
        options: ["0x20 (32)", "0x68", "0xFF", "0x00"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-24", num: "24", group: "Chặng 7 · Giao tiếp & Lưu trữ",
      title: "Lệnh SPDR = val; while (!(SPSR & (1<<SPIF))); — SPI 74HC595",
      shortTitle: "SPI & 74HC595",
      peripherals: ["SPI"],
      summary: "Đề bài: Nối IC 74HC595 vào D10/D11/D13 để dùng SPI phần cứng điều khiển thanh 8 LED chạy dâng dần từ 0 → 8.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>SPDR = val; while (!(SPSR &amp; (1 &lt;&lt; SPIF))) {}</code></p>
        <p>Ghi 1 byte vào <code>SPDR</code>, phần cứng tự đẩy 8 bit ra chân <code>MOSI (D11)</code> đồng bộ xung <code>SCK (D13)</code>, rồi dùng chân Latch <code>SS (D10)</code> chốt ra 8 LED.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "IC 74HC595", "8 LED + 8 Điện trở 220Ω"],
        wiring: [
          ["74HC595 SER(14) / SRCLK(11) / RCLK(12)", "D11 / D13 / D10", "MOSI / SCK / SS"],
          ["74HC595 VCC(16), SRCLR(10) / GND(8), OE(13)", "5V / GND", "Nguồn và cho phép xuất"],
          ["74HC595 Q0..Q7", "8 LED qua 220Ω xuống GND", ""]
        ],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <util/delay.h>

void spi_send(uint8_t v) {
    PORTB &= ~(1 << PB2);
    SPDR = v; // ĐỀ BÀI: Đẩy 1 byte qua SPI
    while (!(SPSR & (1 << SPIF))) {}
    PORTB |= (1 << PB2);
}
void setup() {
    DDRB |= (1 << PB2) | (1 << PB3) | (1 << PB5); PORTB |= (1 << PB2);
    SPCR  = (1 << SPE) | (1 << MSTR) | (1 << SPR0);
}
void loop() {
    for (uint8_t i = 0; i <= 8; i++) {
        spi_send(i == 8 ? 0xFF : ((1 << i) - 1));
        _delay_ms(200);
    }
}`,
        codeMicrochip: `// Chuyển setup()/loop() thành int main(void) + while(1).`,
        checks: ["Thanh 8 LED sáng dâng dần từng bóng từ 0 → 8 rồi lặp lại."]
      },
      quiz: {
        q: "Cờ nào trong SPSR báo hiệu SPI đã truyền xong trọn vẹn 8 bit?",
        options: ["SPIF", "UDRE0", "INTF0", "TOV0"],
        answer: 0,
        explain: "Chính xác!"
      }
    },

    {
      id: "lesson-25", num: "25", group: "Chặng 7 · Giao tiếp & Lưu trữ",
      title: "Lệnh EECR |= (1<<EEMPE); EECR |= (1<<EEPE); — Lưu EEPROM",
      shortTitle: "EEPROM (Lưu bền)",
      peripherals: ["EEPROM"],
      summary: "Đề bài: Mỗi lần bấm nút D9 tăng biến đếm lên 1 và lưu vào EEPROM. Bấm nút RESET trên bo Arduino xem biến đếm có còn nhớ không.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>EECR |= (1 &lt;&lt; EEMPE); EECR |= (1 &lt;&lt; EEPE);</code></p>
        <p>Quy trình ghi an toàn 2 bước giúp EEPROM không bị ghi nhầm khi sụt áp. Nhớ kiểm tra byte đánh dấu (Magic byte) để nhận biết lần chạy đầu tiên.</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 Nút nhấn (D9 - GND)"],
        wiring: [["Nút nhấn", "D9 (PB1) và GND", ""]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <util/delay.h>

uint8_t ee_read(uint16_t a) { while (EECR & (1<<EEPE)) {} EEAR = a; EECR |= (1<<EERE); return EEDR; }
void ee_write(uint16_t a, uint8_t d) {
    while (EECR & (1<<EEPE)) {} EEAR = a; EEDR = d;
    uint8_t s = SREG; cli(); EECR |= (1<<EEMPE); EECR |= (1<<EEPE); SREG = s;
}
uint8_t cnt = 0;
void setup() {
    Serial.begin(9600);
    DDRB &= ~(1 << PB1); PORTB |= (1 << PB1);
    if (ee_read(0) == 0xA5) cnt = ee_read(1);
    else { ee_write(0, 0xA5); ee_write(1, 0); }
    Serial.print("Khoi phuc EEPROM = "); Serial.println(cnt);
}
void loop() {
    if (!(PINB & (1 << PB1))) {
        _delay_ms(40);
        if (!(PINB & (1 << PB1))) {
            cnt++; ee_write(1, cnt);
            Serial.print("Da luu = "); Serial.println(cnt);
            while (!(PINB & (1 << PB1))) {} _delay_ms(40);
        }
    }
}`,
        codeMicrochip: `// Giữ nguyên ee_read() và ee_write().`,
        checks: ["Bấm nút D9 vài lần, sau đó nhấn nút Reset trên Arduino: Serial vẫn in đúng số vừa lưu trước đó!"]
      },
      quiz: {
        q: "Tại sao không được gọi ee_write() liên tục trong loop()?",
        options: ["EEPROM chỉ chịu ~100,000 lần ghi", "EEPROM bị chậm", "Tắt PWM", "Xóa UART"],
        answer: 0,
        explain: "Chuẩn xác!"
      }
    },

    // ================= CHẶNG 8: BÀI TẬP LỚN (BỂ KHUẤY TRỘN CHẤT LỎNG) =================
    {
      id: "lesson-26", num: "26", group: "Chặng 8 · Bài tập lớn (Hero)",
      title: "Tổng hợp Dự án: Bộ điều khiển Bể Khuấy Trộn Chất Lỏng (Nâng cấp Hình 14.7)",
      shortTitle: "BTL: Bể Khuấy Trộn",
      peripherals: ["Clock", "GPIO", "Interrupt", "Timer", "PWM", "USART", "EEPROM"],
      summary: "Đề bài lớn: Số hóa mạch rơ-le Mục 4.5 (Hình 14.7) thành Hệ thống Bể Khuấy Trộn Chất Lỏng chạy trên phần cứng tối giản (1 DC Motor Mixer qua L293D + 1 LED Pump + 1 Nút nhấn INT0 + PC USART0 + EEPROM): khởi động mềm PWM, khuấy đảo chiều CW/CCW 10 giây bằng Timer1 CTC, phanh động năng E-Stop và lưu số mẻ vào EEPROM.",
      simulator: null,
      theoryHtml: `<p><strong>Kiến trúc Máy trạng thái (FSM) cho Bể Khuấy Trộn Chất Lỏng:</strong></p>
        <pre class="ascii-diagram">  [PC USART0 (9600 bps)] ─► Gửi 'S' (Start) / 'X' (Stop) / '1','2','3' (Tốc độ) / 'R' (Reset mẻ)
                                │
  [IDLE] ──('S')──► [PUMPING] (LED Pump D8 SÁNG, Mixer tắt)
                        │
         (Bấm nút D2 INT0 = chạm cảm biến mức ULS)
                        ▼
                    [MIXING] (Tắt LED Pump; Timer1 50ms: Soft-Start PWM → 5s CW → 0.5s Phanh → 5s CCW)
                        │                                    │
               (Đủ 10.5s tự xong)            (Bấm D2 hoặc gửi 'X' bất kỳ lúc nào)
                        ▼                                    ▼
             [DONE → IDLE + EEPROM++]                   [E_STOP]
             (Lưu tổng mẻ tại 0x010)          (Phanh gấp PD4=PD5=1, OCR0A=0, chớp LED D8)</pre>`,
      tinkercad: {
        parts: [
          "1 Arduino Uno R3 (ATmega328P 16 MHz)",
          "1 IC cầu H L293D + 1 Động cơ DC (Mixer) + Nguồn pin 9V (nhớ nối chung GND!)",
          "1 LED + Điện trở 220Ω tại D8 / PB0 (mô phỏng Bơm nạp Pump)",
          "1 Nút nhấn duy nhất nối D2 (PD2 / INT0) và GND (Pull-up nội: ULS / E-Stop)"
        ],
        wiring: [
          ["L293D Enable 1,2 (Chân 1)", "D6 (PD6 / OC0A)", "Timer0 Fast PWM 976 Hz (Soft-Start & 3 cấp tốc độ)"],
          ["L293D IN1 (Chân 2) / IN2 (Chân 7)", "D4 (PD4) / D5 (PD5)", "Đảo chiều cánh khuấy CW ↔ CCW & Phanh động năng"],
          ["LED Pump (+ qua 220Ω)", "D8 (PB0) xuống GND", "Sáng khi bơm nạp (PUMPING), chớp báo lỗi khi E-STOP"],
          ["Nút nhấn ULS / E-STOP", "D2 (PD2 / INT0) và GND", "Đang bơm bấm = chạm ULS; đang khuấy bấm = E-STOP (khóa chống dội 300 ms)"],
          ["Cáp USB (Serial Monitor 9600)", "D0 (RXD) / D1 (TXD)", "Lệnh: S (Start), X (Stop), 1/2/3 (Tốc độ PWM), R (Reset mẻ)"]
        ],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <stdlib.h>

// Địa chỉ EEPROM (tránh 0x000 theo Mục 8.4.2 Datasheet để phòng sụt áp)
#define EE_ADDR_MAGIC  0x010
#define EE_ADDR_SPEED  0x011
#define EE_ADDR_BATCH  0x012
#define EE_MAGIC_VAL   0x5A

// Các trạng thái Máy trạng thái hữu hạn (FSM) của Bể Khuấy Trộn
enum { ST_IDLE = 0, ST_PUMPING, ST_MIXING, ST_ESTOP };

volatile uint8_t  state = ST_IDLE;
volatile uint8_t  tick_50ms = 0;
volatile uint8_t  btn_flag = 0;
volatile uint8_t  lockout_ticks = 0; // Khóa chống dội 300ms (6 x 50ms) giữa ULS và E-STOP
volatile char     rx_cmd = 0;

// Bảng 3 cấp tốc độ khuấy (PWM 0..255): 1=Loãng(130), 2=Vừa(190), 3=Đặc(250)
const uint8_t SPEED_PWM[3] = { 130, 190, 250 };

// Ngắt INT0 (D2): nút đa năng (ULS khi đang bơm, E-STOP phanh gấp khi đang khuấy)
ISR(INT0_vect) {
    if (lockout_ticks > 0) return; // Chống dội cơ khí 300 ms
    if (state == ST_MIXING) {
        // An toàn phần cứng: phanh động năng NGAY TRONG ISR (< 2 us)
        PORTD |= (1 << PD4) | (1 << PD5);
        OCR0A = 0;
        PORTB &= ~(1 << PB0);
        state = ST_ESTOP;
        lockout_ticks = 6;
    } else if (state == ST_PUMPING) {
        btn_flag = 1;
        lockout_ticks = 6;
    }
}

// Timer1 CTC mỗi 50 ms (System Tick 20 Hz)
ISR(TIMER1_COMPA_vect) {
    tick_50ms = 1;
    if (lockout_ticks > 0) lockout_ticks--;
}

// Ngắt nhận lệnh USART0 từ PC (9600 bps, 8N1)
ISR(USART_RX_vect) {
    char c = UDR0;
    if (c != '\\r' && c != '\\n') rx_cmd = c;
}

// ---------- USART0 thuần thanh ghi ----------
void uart_init(void) {
    UBRR0H = 0; UBRR0L = 103; // 9600 bps @ 16 MHz (Bảng 20-6, sai số +0.2%)
    UCSR0B = (1 << RXEN0) | (1 << TXEN0) | (1 << RXCIE0);
    UCSR0C = (1 << UCSZ01) | (1 << UCSZ00); // 8N1
}
void uart_putc(char c) { while (!(UCSR0A & (1 << UDRE0))) {} UDR0 = c; }
void uart_puts(const char *s) { while (*s) uart_putc(*s++); }
void uart_int(uint16_t v) { char b[8]; utoa(v, b, 10); uart_puts(b); }

// ---------- EEPROM thuần thanh ghi (Read-Before-Write Update) ----------
uint8_t ee_read(uint16_t addr) {
    while (EECR & (1 << EEPE)) {}
    EEAR = addr;
    EECR |= (1 << EERE);
    return EEDR;
}
void ee_update(uint16_t addr, uint8_t data) {
    if (ee_read(addr) == data) return; // Chỉ ghi khi khác để bảo vệ 100.000 chu kỳ
    while (EECR & (1 << EEPE)) {}
    EEAR = addr; EEDR = data;
    uint8_t sreg = SREG; cli();
    EECR |= (1 << EEMPE);
    EECR |= (1 << EEPE); // Trong vòng 4 chu kỳ clock
    SREG = sreg;
}

// ---------- Điều khiển cầu H L293D ----------
void mixer_cw(void)    { PORTD |= (1 << PD4);  PORTD &= ~(1 << PD5); }
void mixer_ccw(void)   { PORTD &= ~(1 << PD4); PORTD |=  (1 << PD5); }
void mixer_brake(void) { PORTD |= (1 << PD4) | (1 << PD5); OCR0A = 0; }

int main(void) {
    // 1. GPIO: PD4, PD5, PD6 (L293D), PB0 (LED Pump), PD2 (Nút ULS/E-Stop Pull-up)
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    DDRB |= (1 << PB0);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    mixer_brake();
    PORTB &= ~(1 << PB0);

    // 2. Timer0 Fast PWM Mode 3 (TOP=0xFF, Non-Inverting, Prescaler 64 -> ~976.56 Hz)
    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);
    OCR0A  = 0;

    // 3. Timer1 CTC Mode 4: nhịp 50 ms (16MHz / (64 * 20Hz) - 1 = 12499)
    TCCR1A = 0;
    TCCR1B = (1 << WGM12) | (1 << CS11) | (1 << CS10);
    OCR1A  = 12499;
    TIMSK1 = (1 << OCIE1A);

    // 4. Ngắt ngoài INT0 cạnh xuống (xóa cờ rác EIFR trước khi mở EIMSK)
    EICRA = (1 << ISC01);
    EIFR  = (1 << INTF0);
    EIMSK = (1 << INT0);

    // 5. USART0 & Khôi phục cấu hình từ EEPROM
    uart_init();
    uint8_t speed_lvl = 1; // 0=Cấp 1, 1=Cấp 2, 2=Cấp 3
    uint8_t batch_cnt = 0;
    if (ee_read(EE_ADDR_MAGIC) == EE_MAGIC_VAL) {
        speed_lvl = ee_read(EE_ADDR_SPEED); if (speed_lvl > 2) speed_lvl = 1;
        batch_cnt = ee_read(EE_ADDR_BATCH);
    } else {
        ee_update(EE_ADDR_MAGIC, EE_MAGIC_VAL);
        ee_update(EE_ADDR_SPEED, speed_lvl);
        ee_update(EE_ADDR_BATCH, 0);
    }

    sei(); // Mở ngắt toàn cục sau khi tất cả ngoại vi đã sẵn sàng

    uart_puts("=== BE KHUAY TRON CHAT LONG (ATmega328P - Hinh 14.7) ===\\n");
    uart_puts("Lenh PC: S=Start bom | X=E-Stop | 1/2/3=Toc do | R=Reset me\\n");
    uart_puts("Da phuc hoi EEPROM -> Cap toc do: "); uart_int(speed_lvl + 1);
    uart_puts(" | Tong so me: "); uart_int(batch_cnt); uart_puts("\\n\\n");

    uint16_t mix_ticks = 0; // Đếm nhịp 50 ms trong chu trình T1 (210 ticks = 10.5 s)
    uint8_t  cur_pwm = 0, blink_div = 0, estop_printed = 0;

    while (1) {
        // Xử lý lệnh nhận từ PC qua USART0
        if (rx_cmd) {
            char c = rx_cmd; rx_cmd = 0;
            if ((c == 'S' || c == 's') && (state == ST_IDLE || state == ST_ESTOP)) {
                mixer_brake();
                PORTB |= (1 << PB0); // Bật LED Pump nạp chất lỏng
                state = ST_PUMPING;
                estop_printed = 0;
                lockout_ticks = 6;
                uart_puts("[PUMPING] Dang bom nap dich (LED D8 SANG). Bam nut D2 de gia lap cham ULS...\\n");
            } else if (c == 'X' || c == 'x') {
                mixer_brake();
                PORTB &= ~(1 << PB0);
                state = ST_ESTOP;
                estop_printed = 0;
            } else if (c >= '1' && c <= '3') {
                speed_lvl = (uint8_t)(c - '1');
                ee_update(EE_ADDR_SPEED, speed_lvl);
                uart_puts("[SPEED] Dat cap khuay "); uart_int(speed_lvl + 1);
                uart_puts(" (PWM="); uart_int(SPEED_PWM[speed_lvl]); uart_puts(") - Da luu EEPROM\\n");
            } else if (c == 'R' || c == 'r') {
                batch_cnt = 0; ee_update(EE_ADDR_BATCH, 0);
                uart_puts("[EEPROM] Da dat lai tong so me = 0\\n");
            }
        }

        // Chuyển trạng thái PUMPING -> MIXING khi bấm nút ULS (D2)
        if (btn_flag) {
            btn_flag = 0;
            if (state == ST_PUMPING) {
                PORTB &= ~(1 << PB0); // Ngắt bơm Pump ngay lập tức
                mix_ticks = 0;
                cur_pwm = 60;         // Khởi điểm Soft-Start
                mixer_cw();
                state = ST_MIXING;
                uart_puts("[ULS -> MIXING] Be day! Tat Pump, bat dau khuay T1=10s (5s CW -> 5s CCW)\\n");
            }
        }

        // Xử lý nhịp nền chính xác 50 ms từ Timer1 CTC
        if (tick_50ms) {
            tick_50ms = 0;

            if (state == ST_ESTOP) {
                if (!estop_printed) {
                    estop_printed = 1;
                    uart_puts("[E-STOP] PHANH DONG NANG KHAN CAP! Gui 'S' tu PC de khoi dong lai.\\n");
                }
                if (++blink_div >= 6) { blink_div = 0; PORTB ^= (1 << PB0); } // Chớp LED báo lỗi
            } else if (state == ST_MIXING) {
                uint8_t target_pwm = SPEED_PWM[speed_lvl];
                mix_ticks++;

                if (mix_ticks <= 100) {
                    // 0.0s .. 5.0s: Khởi động mềm Soft-Start & Khuấy thuận CW
                    mixer_cw();
                    if (cur_pwm + 10 < target_pwm) cur_pwm += 10; else cur_pwm = target_pwm;
                    OCR0A = cur_pwm;
                    if (mix_ticks == 1) uart_puts("  -> Pha 1 (0..5s): Soft-Start & Khuay thuan CW\\n");
                } else if (mix_ticks <= 110) {
                    // 5.0s .. 5.5s: Phanh ngắn 0.5s bảo vệ cầu H trước khi đảo chiều
                    mixer_brake();
                    cur_pwm = 60;
                    if (mix_ticks == 101) uart_puts("  -> Pha chuyen tiep (0.5s): Phanh ngan chong soc dong\\n");
                } else if (mix_ticks <= 210) {
                    // 5.5s .. 10.5s: Khởi động mềm & Khuấy nghịch CCW chống lắng cặn
                    mixer_ccw();
                    if (cur_pwm + 10 < target_pwm) cur_pwm += 10; else cur_pwm = target_pwm;
                    OCR0A = cur_pwm;
                    if (mix_ticks == 111) uart_puts("  -> Pha 2 (5s): Soft-Start & Khuay nghich CCW\\n");
                } else {
                    // Hoàn thành chu trình T1 -> Tự dừng & lưu tổng số mẻ vào EEPROM
                    mixer_brake();
                    state = ST_IDLE;
                    batch_cnt++;
                    ee_update(EE_ADDR_BATCH, batch_cnt);
                    uart_puts("[DONE] Hoan thanh me khuay! Tong so me luu EEPROM = ");
                    uart_int(batch_cnt);
                    uart_puts("\\nGui 'S' de bat dau me moi.\\n\\n");
                }
            }
        }
    }
}`,
        codeMicrochip: `// 100% chuẩn AVR-GCC bare-metal (int main) — biên dịch trực tiếp trên Microchip Studio hoặc chạy ngay trên Tinkercad!`,
        checks: [
          "Mở Serial Monitor (9600 baud), gửi 'S': LED Pump (D8) sáng báo trạng thái PUMPING.",
          "Bấm nút nhấn D2 (giả lập chạm cảm biến ULS): LED Pump tắt ngay, động cơ DC Mixer khởi động mềm quay thuận 5s → phanh ngắn 0.5s → đảo chiều quay nghịch 5s → tự dừng và tăng bộ đếm mẻ lưu vào EEPROM.",
          "Thử gửi '1', '2', '3' để đổi tốc độ khuấy (và nhấn Reset xem chip còn nhớ tốc độ & số mẻ trong EEPROM không).",
          "Đang lúc Mixer quay, bấm nút D2 (hoặc gửi 'X'): động cơ phanh đứng ngay lập tức và LED D8 chớp cảnh báo E-STOP."
        ]
      },
      quiz: {
        q: "Trong hệ thống Bể Khuấy Trộn dùng 1 nút nhấn D2 (kiêm ULS và E-STOP), vì sao cần biến lockout_ticks = 6 (300 ms) từ Timer1?",
        options: ["Để chặn dội phím cơ khí ngay sau khi bấm giả lập ULS, tránh ngắt INT0 nổ 2 lần làm hệ thống vừa sang MIXING đã nhảy sang E-STOP", "Để làm động cơ quay nhanh hơn", "Để tăng tốc độ Baud UART", "Vì EEPROM cần chờ 300 ms"],
        answer: 0,
        explain: "Chính xác! Cửa sổ khóa chống dội 300 ms dùng nhịp Timer1 (không dùng delay trong ISR) là kỹ thuật chuẩn của kỹ sư nhúng."
      }
    }
  ]
};
