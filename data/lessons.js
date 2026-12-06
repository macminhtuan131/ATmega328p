// Khóa học ATmega328P Zero to Hero — 26 Bài Micro-drill: Dự án Quạt Làm mát Thông minh (10 Ngoại vi)
window.CourseData = {
  peripherals: [
    { name: "Clock", lessonId: "lesson-1", badge: "accent", basics: "Xung nhịp 16 MHz (F_CPU) định nhịp toàn bộ chip.", app: "Định thời gian _delay_ms, tần số PWM, Timer1 hẹn giờ 1s và Baud UART." },
    { name: "GPIO", lessonId: "lesson-1", badge: "accent", basics: "DDRx, PORTx, PINx điều khiển từng chân 0V/5V.", app: "Điều khiển chiều/phanh cầu H L293D, bật LED quá nhiệt, đọc nút TIMER." },
    { name: "PWM", lessonId: "lesson-9", badge: "cyan", basics: "TCCR0A, TCCR0B, OCR0A băm xung 0–100%.", app: "Điều chỉnh tốc độ quạt DC mượt mà từ 0% đến 100% qua chân Enable L293D." },
    { name: "Interrupt", lessonId: "lesson-12", badge: "rose", basics: "EICRA, EIMSK, PCICR, PCMSK2 xử lý sự kiện tức thì.", app: "Nút MODE đổi AUTO/MANUAL (INT0) và nút dừng khẩn cấp E-Stop (PCINT2)." },
    { name: "Timer", lessonId: "lesson-17", badge: "cyan", basics: "Timer1 16-bit chế độ CTC đếm chuẩn xác độc lập CPU.", app: "Tạo nhịp 50 ms đọc cảm biến & đồng hồ đếm ngược hẹn giờ tắt quạt từng giây." },
    { name: "ADC", lessonId: "lesson-19", badge: "amber", basics: "ADMUX, ADCSRA đọc điện áp 0–5V thành số 0–1023.", app: "Đọc cảm biến nhiệt độ TMP36 (A0) và biến trở chỉnh tốc độ tay (A1)." },
    { name: "USART", lessonId: "lesson-22", badge: "purple", basics: "UBRR0, UCSR0B, UDR0 truyền nhận UART không cần Serial.", app: "Nhận lệnh PC (A, M, T30, S) & vẽ đồ thị nhiệt độ trên Serial Plotter." },
    { name: "TWI (I2C)", lessonId: "lesson-23", badge: "green", basics: "TWBR, TWCR, TWDR giao tiếp 2 dây có địa chỉ.", app: "Hiển thị Nhiệt độ (°C), Chế độ, % Gió và Timer lên màn hình LCD 16x2 I2C." },
    { name: "SPI", lessonId: "lesson-24", badge: "purple", basics: "SPCR, SPSR, SPDR truyền 1 byte tốc độ cao.", app: "Lái IC 74HC595 hiển thị thanh 8 LED vạch tốc độ gió trực quan." },
    { name: "EEPROM", lessonId: "lesson-25", badge: "amber", basics: "EEAR, EEDR, EECR lưu dữ liệu không mất khi tắt điện.", app: "Lưu chế độ AUTO/MANUAL và ngưỡng nhiệt độ cài đặt qua các lần Reset." }
  ],

  masterPinout: [
    { avr: "PD0 / PD1", uno: "D0 / D1", peripheral: "USART0 (RX/TX)", role: "Giao tiếp PC, nhận lệnh & vẽ đồ thị Serial Plotter" },
    { avr: "PD2 (INT0)", uno: "D2", peripheral: "External Interrupt", role: "Nút nhấn MODE — chuyển chế độ AUTO ↔ MANUAL" },
    { avr: "PD4 / PD5", uno: "D4 / D5", peripheral: "GPIO Output", role: "IN1, IN2 của cầu H L293D (quay quạt / phanh dừng)" },
    { avr: "PD6 (OC0A)", uno: "D6", peripheral: "Timer0 Fast PWM", role: "Enable 1,2 của L293D — chỉnh tốc độ quạt 0–100%" },
    { avr: "PD7 (PCINT23)", uno: "D7", peripheral: "Pin Change Interrupt", role: "Nút E-STOP (Dừng khẩn cấp mức thấp, Pull-up nội)" },
    { avr: "PB0", uno: "D8", peripheral: "GPIO Output", role: "LED cảnh báo quá nhiệt (>45°C) hoặc lỗi E-Stop" },
    { avr: "PB1", uno: "D9", peripheral: "GPIO Input", role: "Nút nhấn TIMER — bấm để hẹn thêm 10 giây tắt quạt" },
    { avr: "PB2 / PB3 / PB5", uno: "D10 / D11 / D13", peripheral: "SPI Master", role: "SS, MOSI, SCK nối IC 74HC595 lái thanh 8 LED mức gió" },
    { avr: "PC0 (ADC0)", uno: "A0", peripheral: "ADC 10-bit", role: "Cảm biến nhiệt độ TMP36 (trái 5V, giữa A0, phải GND)" },
    { avr: "PC1 (ADC1)", uno: "A1", peripheral: "ADC 10-bit", role: "Biến trở chỉnh tốc độ quạt bằng tay khi ở chế độ MANUAL" },
    { avr: "PC4 / PC5", uno: "A4 / A5", peripheral: "TWI (I2C)", role: "SDA / SCL nối màn hình LCD 16x2 I2C (địa chỉ 0x20)" }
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
      title: "Nút MODE (INT0): Đổi chế độ AUTO ↔ MANUAL tức thì",
      shortTitle: "INT0 Đổi Mode AUTO/MAN",
      peripherals: ["Interrupt"],
      summary: "Đề bài: Dùng nút nhấn D2 (INT0) để chuyển qua lại giữa chế độ AUTO (LED D8 tắt) và MANUAL (LED D8 sáng) bất cứ lúc nào.",
      simulator: null,
      theoryHtml: `<p><strong>Ứng dụng INT0 vào Quạt Thông minh:</strong></p>
        <p>Mỗi lần người dùng bấm nút <code>MODE</code> ở chân <code>D2</code>, ngắt <code>ISR(INT0_vect)</code> lập tức đảo biến cờ <code>auto_mode ^= 1;</code> (<code>1</code> = Tự động theo nhiệt độ, <code>0</code> = Chỉnh tay bằng biến trở).</p>`,
      tinkercad: {
        parts: ["Arduino Uno R3", "1 Nút nhấn MODE (D2 - GND)", "1 LED D8"],
        wiring: [["Nút MODE", "D2 (PD2) và GND", ""], ["LED báo MANUAL", "D8 (PB0) qua 220Ω xuống GND", "Sáng = MANUAL, Tắt = AUTO"]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t auto_mode = 1; // 1 = AUTO, 0 = MANUAL

ISR(INT0_vect) {
    auto_mode ^= 1; // ĐỀ BÀI: Đảo chế độ ngay khi bấm nút D2
}

void setup() {
    Serial.begin(9600);
    DDRB |= (1 << PB0);
    DDRD &= ~(1 << PD2); PORTD |= (1 << PD2);
    EICRA = (1 << ISC01); EIMSK = (1 << INT0); sei();
}
void loop() {
    if (auto_mode) PORTB &= ~(1 << PB0);
    else           PORTB |=  (1 << PB0);
    Serial.println(auto_mode ? "Che do: AUTO" : "Che do: MANUAL");
    delay(300);
}`,
        codeMicrochip: `// Giữ nguyên ISR(INT0_vect) và cấu hình EICRA/EIMSK.`,
        checks: ["Bấm nút D2: LED D8 bật/tắt đổi trạng thái và Serial Monitor đổi ngay giữa AUTO và MANUAL."]
      },
      quiz: {
        q: "Trong lệnh auto_mode ^= 1;, nếu auto_mode đang bằng 1 thì kết quả sau lệnh là mấy?",
        options: ["0", "1", "2", "255"],
        answer: 0,
        explain: "Chính xác! 1 XOR 1 = 0, dùng để đảo chế độ cực gọn."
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
      title: "Lệnh TIMSK1 = (1 << OCIE1A); — Hẹn giờ tắt quạt từng giây",
      shortTitle: "TIMSK1 Hẹn giờ tắt quạt",
      peripherals: ["Timer"],
      summary: "Đề bài: Bật ngắt Timer1 mỗi đúng 1 giây (Prescaler = 256, OCR1A = 62499) để làm đồng hồ đếm ngược 10 giây rồi tự tắt quạt DC.",
      simulator: null,
      theoryHtml: `<p><strong>Lệnh trọng tâm hôm nay:</strong> <code>OCR1A = 62499; TIMSK1 = (1 &lt;&lt; OCIE1A);</code></p>
        <p>Với thạch anh 16 MHz và Prescaler 256: <code>(16,000,000 / 256) - 1 = 62499</code> → cứ đúng <strong>1.000 giây</strong> ngắt <code>ISR(TIMER1_COMPA_vect)</code> chạy 1 lần để trừ biến <code>timer_sec--</code> cho đến 0 thì tắt quạt!</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Motor L293D (Bài 06)", "Thêm nút TIMER ở D9 (PB1) để hẹn lại 10 giây"],
        wiring: [["Nút TIMER", "D9 (PB1) và GND", "Bấm để đặt hẹn giờ 10 giây"]],
        codeTinkercad: `#include <avr/io.h>
#include <avr/interrupt.h>

volatile uint8_t timer_sec = 10; // Hẹn giờ 10 giây
volatile uint8_t one_sec_flag = 0;

ISR(TIMER1_COMPA_vect) {
    if (timer_sec > 0) timer_sec--;
    one_sec_flag = 1;
}

void setup() {
    Serial.begin(9600);
    DDRD |= (1 << PD4) | (1 << PD5) | (1 << PD6);
    PORTD |= (1 << PD4); PORTD &= ~(1 << PD5);
    DDRB &= ~(1 << PB1); PORTB |= (1 << PB1);

    TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00);
    TCCR0B = (1 << CS01) | (1 << CS00);

    TCCR1A = 0; TCCR1B = (1 << WGM12) | (1 << CS12); // CTC, Pre=256
    OCR1A  = 62499;         // ĐỀ BÀI: Đúng 1 giây (1 Hz)
    TIMSK1 = (1 << OCIE1A); // ĐỀ BÀI: Bật ngắt Timer1
    sei();
}
void loop() {
    if (!(PINB & (1 << PB1))) { cli(); timer_sec = 10; sei(); } // Bấm D9 nạp lại 10s
    if (one_sec_flag) {
        one_sec_flag = 0;
        OCR0A = (timer_sec > 0) ? 180 : 0; // Còn giờ -> quay, hết giờ -> tắt!
        Serial.print("Hen gio con: "); Serial.print(timer_sec); Serial.println(" s");
    }
}`,
        codeMicrochip: `// Thay setup()/loop() bằng int main(void) + while(1).`,
        checks: ["Quạt quay trong khi Serial đếm ngược 10 → 9 → ... → 0 s; về 0 quạt tự tắt. Bấm nút D9 quạt quay lại 10 giây!"]
      },
      quiz: {
        q: "Với thạch anh 16 MHz, Prescaler 256, tại sao OCR1A = 62499 lại tạo ra ngắt đúng 1 giây?",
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
      title: "Tự động chỉnh tốc độ quạt (OCR0A) theo nhiệt độ TMP36",
      shortTitle: "Quạt Auto theo Nhiệt độ",
      peripherals: ["ADC", "PWM"],
      summary: "Đề bài: Dưới 25°C quạt tắt; từ 25°C → 45°C quạt tự động tăng tốc mượt từ 80 → 255 theo nhiệt độ.",
      simulator: null,
      theoryHtml: `<p><strong>Logic điều khiển tự động:</strong></p>
        <p>Ánh xạ tuyến tính: nếu <code>tempC &lt; 25</code> thì <code>OCR0A = 0</code>; nếu <code>25..45°C</code> thì <code>OCR0A = 80 + (tempC - 25) * 9</code> (kẹp tối đa <code>255</code>).</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Motor L293D + TMP36 (A0)"],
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
        checks: ["Kéo TMP36 xuống dưới 25°C: quạt tắt hẳn. Kéo lên 30°C → 45°C: quạt quay nhanh dần rõ rệt!"]
      },
      quiz: {
        q: "Tại sao ở 25°C ta cho OCR0A bắt đầu từ 80 chứ không phải 1?",
        options: ["Vì PWM quá nhỏ (<60) không đủ lực thắng ma sát tĩnh để cánh quạt quay", "Vì 80 là giá trị nhỏ nhất của Timer0", "Để tiết kiệm điện", "Để không bị cháy LED"],
        answer: 0,
        explain: "Chính xác! Động cơ DC luôn cần một mức PWM tối thiểu để khởi động."
      }
    },

    {
      id: "lesson-21", num: "21", group: "Chặng 6 · ADC từng thanh ghi",
      title: "Đọc kênh ADC1 (A1) — Chỉnh tay MANUAL & Cảnh báo quá nhiệt",
      shortTitle: "ADC1 Manual & Quá nhiệt",
      peripherals: ["ADC"],
      summary: "Đề bài: Thêm Biến trở vào A1 để chỉnh tốc độ khi ở chế độ MANUAL (nút D2), đồng thời nếu nhiệt độ > 45°C sẽ bật LED cảnh báo quá nhiệt D8.",
      simulator: "adc",
      theoryHtml: `<p><strong>Phối hợp 2 kênh ADC:</strong> <code>adc_read(0)</code> đọc nhiệt độ phòng, <code>adc_read(1)</code> đọc biến trở vặn tay. Thử kéo 2 thanh trượt ở mô phỏng bên dưới!</p>`,
      tinkercad: {
        parts: ["Giữ nguyên mạch Bài 20", "Thêm Biến trở nối A1", "Nút MODE D2", "LED D8"],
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
    if (t > 45) PORTB |= (1 << PB0); else PORTB &= ~(1 << PB0); // Quá nhiệt >45C

    if (auto_mode) {
        if (t < 25) OCR0A = 0;
        else { int16_t p = 80 + (t - 25) * 9; OCR0A = (p > 255) ? 255 : p; }
    } else {
        OCR0A = (uint8_t)(adc_read(1) >> 2); // Chế độ MANUAL: vặn biến trở A1
    }
}`,
        codeMicrochip: `// Chuyển setup()/loop() thành int main(void) + while(1).`,
        checks: ["Khi AUTO: vặn TMP36 chỉnh tốc độ; trên 45°C LED D8 sáng. Bấm nút D2 sang MANUAL: vặn biến trở A1 chỉnh tốc độ quạt!"]
      },
      quiz: {
        q: "Khi bấm nút D2 sang chế độ MANUAL, ngoại vi nào quyết định tốc độ quạt?",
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

    // ================= CHẶNG 8: BÀI TẬP LỚN (QUẠT THÔNG MINH) =================
    {
      id: "lesson-26", num: "26", group: "Chặng 8 · Bài tập lớn (Hero)",
      title: "Tổng hợp 10 Ngoại vi: Hệ thống Quạt Làm mát Thông minh",
      shortTitle: "BTL: Quạt Thông minh",
      peripherals: ["Clock", "GPIO", "Interrupt", "Timer", "PWM", "ADC", "USART", "TWI (I2C)", "SPI", "EEPROM"],
      summary: "Đề bài lớn: Ghép toàn bộ 25 bài lệnh lẻ thành Hệ thống Quạt Thông minh hoàn chỉnh: tự chỉnh tốc độ theo nhiệt độ TMP36, chế độ AUTO/MANUAL (INT0), hẹn giờ tắt (Timer1), LCD I2C, thanh 8 LED SPI, điều khiển UART, cảnh báo quá nhiệt, E-Stop và lưu EEPROM.",
      simulator: null,
      theoryHtml: `<p><strong>Kiến trúc ghép 25 bài lệnh thành Hệ thống Quạt Thông minh:</strong></p>
        <pre class="ascii-diagram">  [TMP36 (A0)] ──► (AUTO: 25..45°C → PWM 80..255) ──► [Quạt DC (L293D - D6)]
  [Biến trở (A1)]► (MANUAL: 0..1023 → PWM 0..255)  ──┘       │
  [Nút D2 INT0]  ► Đổi AUTO ↔ MANUAL + Lưu EEPROM            ├──► [8 LED SPI (74HC595)]
  [Nút D9]       ► Hẹn giờ +10 giây (Timer1 đếm ngược 1s)    └──► [LCD I2C (A4/A5) + UART]
  [Nút D7 PCINT2 / Nhiệt > 45°C] ──► Khóa E-Stop / Bật LED cảnh báo D8</pre>`,
      tinkercad: {
        parts: ["Toàn bộ linh kiện theo tab 'Sơ đồ chân chuẩn' (0 xung đột chân)"],
        wiring: [["Lắp theo tab 'Sơ đồ chân chuẩn'", "Nối tiếp từ Bài 01–25", "Lệnh Serial: A (Auto), M (Manual), T30 (Đặt ngưỡng 30°C), S (Tắt khẩn cấp), C (Xóa lỗi)"]],
        codeTinkercad: `#define F_CPU 16000000UL
#include <avr/io.h>
#include <avr/interrupt.h>
#include <util/delay.h>
#include <stdlib.h>

#define LCD_ADDR 0x20
#define EE_MAGIC 0xC4

volatile uint8_t auto_mode = 1, estop_flag = 0, tick_100ms = 0;
volatile uint16_t timer_sec = 0;
volatile char rx_buf[16]; volatile uint8_t rx_idx = 0, cmd_ready = 0;

ISR(INT0_vect) { auto_mode ^= 1; }
ISR(PCINT2_vect) { if (!(PIND & (1 << PD7))) { estop_flag = 1; PORTD |= (1<<PD4)|(1<<PD5); OCR0A = 0; } }
ISR(TIMER1_COMPA_vect) { tick_100ms = 1; }
ISR(USART_RX_vect) {
    char c = UDR0; if (c == '\\r') return;
    if (c == '\\n') { rx_buf[rx_idx] = '\\0'; rx_idx = 0; cmd_ready = 1; }
    else if (rx_idx < 15) rx_buf[rx_idx++] = c;
}

void uart_init(void) { UBRR0H = 0; UBRR0L = 103; UCSR0B = (1<<RXEN0)|(1<<TXEN0)|(1<<RXCIE0); UCSR0C = (1<<UCSZ01)|(1<<UCSZ00); }
void uart_putc(char c) { while (!(UCSR0A & (1<<UDRE0))) {} UDR0 = c; }
void uart_puts(const char *s) { while (*s) uart_putc(*s++); }
void uart_int(int32_t v) { char b[12]; ltoa(v, b, 10); uart_puts(b); }

void adc_init(void) { ADMUX = (1<<REFS0); ADCSRA = (1<<ADEN)|(1<<ADPS2)|(1<<ADPS1)|(1<<ADPS0); }
uint16_t adc_read(uint8_t ch) { ADMUX = (1<<REFS0)|(ch&7); ADCSRA |= (1<<ADSC); while (ADCSRA & (1<<ADSC)) {} return ADC; }

void spi_init(void) { DDRB |= (1<<PB2)|(1<<PB3)|(1<<PB5); PORTB |= (1<<PB2); SPCR = (1<<SPE)|(1<<MSTR)|(1<<SPR0); }
void spi_bar(uint8_t lvl) { uint8_t m = (lvl >= 8) ? 0xFF : ((1 << lvl) - 1); PORTB &= ~(1<<PB2); SPDR = m; while (!(SPSR & (1<<SPIF))) {} PORTB |= (1<<PB2); }

uint8_t ee_read(uint16_t a) { while (EECR & (1<<EEPE)) {} EEAR = a; EECR |= (1<<EERE); return EEDR; }
void ee_write(uint16_t a, uint8_t d) { while (EECR & (1<<EEPE)) {} EEAR = a; EEDR = d; uint8_t s = SREG; cli(); EECR |= (1<<EEMPE); EECR |= (1<<EEPE); SREG = s; }

void twi_init(void) { TWSR = 0; TWBR = 72; TWCR = (1<<TWEN); }
void twi_start(void) { TWCR = (1<<TWINT)|(1<<TWSTA)|(1<<TWEN); while (!(TWCR & (1<<TWINT))) {} }
void twi_stop(void)  { TWCR = (1<<TWINT)|(1<<TWSTO)|(1<<TWEN); }
void twi_write(uint8_t d) { TWDR = d; TWCR = (1<<TWINT)|(1<<TWEN); while (!(TWCR & (1<<TWINT))) {} }
void pcf_out(uint8_t b) { twi_start(); twi_write(LCD_ADDR<<1); twi_write(b|0x08); twi_stop(); }
void lcd_nib(uint8_t n, uint8_t rs) { uint8_t d=(n&0xF0)|(rs?1:0); pcf_out(d|4); _delay_us(1); pcf_out(d&~4); _delay_us(50); }
void lcd_cmd(uint8_t c) { lcd_nib(c&0xF0,0); lcd_nib(c<<4,0); }
void lcd_dat(uint8_t c) { lcd_nib(c&0xF0,1); lcd_nib(c<<4,1); }
void lcd_puts(const char *s) { while (*s) lcd_dat(*s++); }
void lcd_int(int32_t v) { char b[12]; ltoa(v,b,10); lcd_puts(b); }
void lcd_init(void) { _delay_ms(50); lcd_nib(0x30,0); _delay_ms(5); lcd_nib(0x30,0); _delay_us(150); lcd_nib(0x30,0); lcd_nib(0x20,0); lcd_cmd(0x28); lcd_cmd(0x0C); lcd_cmd(0x01); _delay_ms(2); }

int main(void) {
    DDRD |= (1<<PD4)|(1<<PD5)|(1<<PD6);
    DDRD &= ~((1<<PD2)|(1<<PD7)); PORTD |= (1<<PD2)|(1<<PD7);
    DDRB |= (1<<PB0); DDRB &= ~(1<<PB1); PORTB |= (1<<PB1);

    EICRA = (1<<ISC01); EIMSK = (1<<INT0);
    PCICR |= (1<<PCIE2); PCMSK2 |= (1<<PCINT23);
    TCCR0A = (1<<COM0A1)|(1<<WGM01)|(1<<WGM00); TCCR0B = (1<<CS01)|(1<<CS00);
    // Timer1 CTC 100 ms (16MHz / (64 * 10Hz) - 1 = 24999)
    TCCR1A = 0; TCCR1B = (1<<WGM12)|(1<<CS11)|(1<<CS10); OCR1A = 24999; TIMSK1 = (1<<OCIE1A);
    uart_init(); adc_init(); spi_init(); twi_init(); lcd_init(); sei();

    uint8_t temp_thresh = 25;
    if (ee_read(0) == EE_MAGIC) { auto_mode = ee_read(1); temp_thresh = ee_read(2); }
    else { ee_write(0, EE_MAGIC); ee_write(1, 1); ee_write(2, 25); }

    uint8_t last_mode = auto_mode, sec_div = 0, ui_div = 0, btn_lock = 0, timer_on = 0;
    uart_puts("=== QUAT THONG MINH (10 NGOAI VI) ===\\nLenh: A, M, T30, S, C\\n");

    while (1) {
        if (cmd_ready) {
            cmd_ready = 0; char c = rx_buf[0];
            if (c == 'A' || c == 'a') auto_mode = 1;
            else if (c == 'M' || c == 'm') auto_mode = 0;
            else if (c == 'T' || c == 't') { int v = atoi((const char *)&rx_buf[1]); if (v >= 15 && v <= 40) { temp_thresh = (uint8_t)v; ee_write(2, temp_thresh); } }
            else if (c == 'S' || c == 's') estop_flag = 1;
            else if (c == 'C' || c == 'c') { estop_flag = 0; timer_on = 0; PORTB &= ~(1<<PB0); }
        }
        if (tick_100ms) {
            tick_100ms = 0;
            // Nut TIMER D9 (+10s)
            if (!(PINB & (1<<PB1))) { if (!btn_lock) { timer_sec += 10; timer_on = 1; btn_lock = 1; } } else btn_lock = 0;
            if (++sec_div >= 10) { sec_div = 0; if (timer_on && timer_sec > 0) timer_sec--; }

            // Luu EEPROM neu che do thay doi
            if (auto_mode != last_mode) { last_mode = auto_mode; ee_write(1, auto_mode); }

            int16_t tempC = (int16_t)((((int32_t)adc_read(0) * 5000L) / 1023L - 500L) / 10L);
            uint8_t pwm = 0;

            if (estop_flag || (timer_on && timer_sec == 0)) {
                PORTD |= (1<<PD4)|(1<<PD5); OCR0A = 0;
                if (estop_flag) PORTB |= (1<<PB0); else PORTB &= ~(1<<PB0);
            } else {
                PORTD |= (1<<PD4); PORTD &= ~(1<<PD5);
                if (tempC > 45) PORTB |= (1<<PB0); else PORTB &= ~(1<<PB0);
                if (auto_mode) {
                    if (tempC >= temp_thresh) { int16_t p = 80 + (tempC - temp_thresh) * 9; pwm = (p > 255) ? 255 : (uint8_t)p; }
                } else {
                    pwm = (uint8_t)(adc_read(1) >> 2);
                }
                OCR0A = pwm;
            }
            spi_bar((uint8_t)(((uint16_t)OCR0A * 8) / 255));

            if (++ui_div >= 3) {
                ui_div = 0; lcd_cmd(0x80);
                if (estop_flag) { lcd_puts("E-STOP DA KHOA! "); }
                else {
                    lcd_puts("T:"); lcd_int(tempC); lcd_puts("C ");
                    lcd_puts(auto_mode ? "AUTO " : "MAN  ");
                    lcd_puts("N:"); lcd_int(temp_thresh); lcd_puts(" ");
                }
                lcd_cmd(0xC0);
                lcd_puts("GIO:"); lcd_int((OCR0A * 100L) / 255); lcd_puts("% ");
                lcd_puts("H:"); lcd_int(timer_sec); lcd_puts("s   ");
                uart_int(tempC); uart_putc(','); uart_int((OCR0A * 100L) / 255); uart_putc('\\n');
            }
        }
    }
}`,
        codeMicrochip: `// 100% chuẩn AVR-GCC — biên dịch thẳng trên Microchip Studio!`,
        checks: [
          "Ở chế độ AUTO: kéo cảm biến TMP36 tăng từ 25°C lên 45°C, quạt quay nhanh dần, thanh 8 LED SPI sáng dâng theo mức gió, LCD hiện T:..C AUTO.",
          "Bấm nút MODE (D2): chuyển sang MAN, vặn biến trở A1 chỉnh tốc độ quạt bằng tay; bấm Reset vẫn nhớ chế độ cuối trong EEPROM.",
          "Bấm nút TIMER (D9): cộng thêm 10 giây đếm ngược trên LCD; bấm E-Stop (D7): quạt phanh dừng ngay lập tức."
        ]
      },
      quiz: {
        q: "Trong hệ thống Quạt Thông minh, tại sao ta lưu auto_mode và temp_thresh vào EEPROM mỗi khi chúng thay đổi?",
        options: ["Để khi mất điện hoặc nhấn Reset, quạt vẫn nhớ chế độ và ngưỡng nhiệt cũ", "Để làm quạt quay nhanh hơn", "Để tăng tốc độ Serial", "Vì RAM không lưu được số"],
        answer: 0,
        explain: "Chính xác!"
      }
    }
  ]
};
