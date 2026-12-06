// Ánh xạ chính xác 100% từng bài học sang các mục nguyên văn của ATmega328P Datasheet (DS40002061B)
(() => {
  const dsMap = {
    "lesson-1": [
      { chapter: "ch-clock", sections: ["9.1", "9.2"], label: "9.1–9.2 Clock Systems & Clock Sources (clkCPU, clkI/O, Default Clock)", figurePages: [36] },
      { chapter: "ch-gpio", sections: ["14.1", "14.2.1", "14.4.2", "14.4.3"], label: "14.1, 14.2.1 Configuring the Pin (Table 14-1) & 14.4.2–14.4.3 PORTB, DDRB", figurePages: [85] }
    ],
    "lesson-2": [
      { chapter: "ch-gpio", sections: ["14.2.1", "14.2.3", "14.4.2", "14.4.3"], label: "14.2.1, 14.2.3 Switching Between Input and Output (Table 14-1) & PORTB, DDRB", figurePages: [85] }
    ],
    "lesson-3": [
      { chapter: "ch-gpio", sections: ["14.2.2", "14.4.4"], label: "14.2.2 Toggling the Pin (Ghi 1 vào PINxn để đảo phần cứng) & 14.4.4 PINB", figurePages: [] }
    ],
    "lesson-4": [
      { chapter: "ch-gpio", sections: ["14.2.1", "14.2.6", "14.4.1", "14.4.2", "14.4.3"], label: "14.2.1 (Table 14-1 Pull-up), 14.2.6 Unconnected Pins & 14.4.1 MCUCR (bit PUD)", figurePages: [85] }
    ],
    "lesson-5": [
      { chapter: "ch-gpio", sections: ["14.2.4", "14.2.5", "14.4.4"], label: "14.2.4 Reading the Pin Value (Synchronizer + NOP 1 chu kỳ), 14.2.5 & 14.4.4 PINB", figurePages: [87] }
    ],
    "lesson-6": [
      { chapter: "ch-pinout", sections: ["1.1.6"], label: "1.1.6 Port D (PD7:0) Pin Descriptions & Sơ đồ chân PDIP", figurePages: [12] },
      { chapter: "ch-gpio", sections: ["14.4.8", "14.4.9", "14.4.10"], label: "14.4.8–14.4.10 PORTD, DDRD, PIND Register Descriptions", figurePages: [] }
    ],
    "lesson-7": [
      { chapter: "ch-gpio", sections: ["14.2.1", "14.2.3", "14.4.8", "14.4.9"], label: "14.2.1, 14.2.3 & 14.4.8–14.4.9 PORTD, DDRD", figurePages: [] }
    ],
    "lesson-8": [
      { chapter: "ch-gpio", sections: ["14.2.1", "14.4.8", "14.4.9"], label: "14.2.1 Output Driver & 14.4.8–14.4.9 PORTD, DDRD", figurePages: [] }
    ],
    "lesson-9": [
      { chapter: "ch-timer0", sections: ["15.1", "15.2", "15.6", "15.7.3", "15.9.1"], label: "15.1–15.2, 15.6, 15.7.3 Fast PWM Mode & 15.9.1 TCCR0A (Toàn bộ Tables 15-2..15-8 & Notes)", figurePages: [102, 108] }
    ],
    "lesson-10": [
      { chapter: "ch-timer0", sections: ["15.3", "15.9.2"], label: "15.3 Timer/Counter Clock Sources & 15.9.2 TCCR0B (Table 15-9 Clock Select)", figurePages: [] }
    ],
    "lesson-11": [
      { chapter: "ch-timer0", sections: ["15.4", "15.5", "15.7.1", "15.7.2", "15.7.4", "15.9.3", "15.9.4", "15.9.5", "15.9.6", "15.9.7"], label: "15.4–15.5, 15.7.1–15.7.4 Modes & 15.9.3–15.9.7 TCNT0, OCR0A, OCR0B, TIMSK0, TIFR0", figurePages: [110, 111] }
    ],
    "lesson-12": [
      { chapter: "ch-ext-int", sections: ["13", "13.2.1", "13.2.3"], label: "13 External Interrupts, 13.2.1 EICRA (Tables 13-1, 13-2) & 13.2.3 EIFR", figurePages: [79] }
    ],
    "lesson-13": [
      { chapter: "ch-cpu", sections: ["7.3", "7.7"], label: "7.3 Status Register (SREG — Bit 7 I) & 7.7 Reset and Interrupt Handling", figurePages: [18] },
      { chapter: "ch-int-vectors", sections: ["12.4"], label: "12.4 Interrupt Vectors in ATmega328 and ATmega328P (Table 12-6 đầy đủ)", figurePages: [] },
      { chapter: "ch-ext-int", sections: ["13.2.2"], label: "13.2.2 EIMSK – External Interrupt Mask Register", figurePages: [] }
    ],
    "lesson-14": [
      { chapter: "ch-cpu", sections: ["7.3.1", "7.7"], label: "7.3.1 SREG (Bit I — CLI/SEI 1-instruction delay) & 7.7 Interrupt Handling", figurePages: [] },
      { chapter: "ch-timer1", sections: ["16.3"], label: "16.3 Accessing 16-bit Registers (Quy tắc đọc/ghi nguyên tử Atomic Access & C Code Example)", figurePages: [] }
    ],
    "lesson-15": [
      { chapter: "ch-ext-int", sections: ["13.2.1", "13.2.2", "13.2.3"], label: "13.2.1–13.2.3 EICRA (Tables 13-1, 13-2), EIMSK & EIFR", figurePages: [] }
    ],
    "lesson-16": [
      { chapter: "ch-ext-int", sections: ["13.1", "13.2.4", "13.2.5", "13.2.6", "13.2.7", "13.2.8"], label: "13.1 Pin Change Interrupt Timing & 13.2.4–13.2.8 PCICR, PCIFR, PCMSK2/1/0", figurePages: [79] }
    ],
    "lesson-17": [
      { chapter: "ch-timer1", sections: ["16.1", "16.2", "16.3", "16.9.2", "16.11.1", "16.11.2"], label: "16.1–16.3, 16.9.2 CTC Mode & 16.11.1–16.11.2 TCCR1A/B (Full Table 16-4 & Table 16-5)", figurePages: [121, 134] }
    ],
    "lesson-18": [
      { chapter: "ch-timer1", sections: ["16.7", "16.11.4", "16.11.5", "16.11.8", "16.11.9"], label: "16.7 Output Compare Units & 16.11.4–16.11.9 TCNT1, OCR1A, TIMSK1, TIFR1", figurePages: [138] }
    ],
    "lesson-19": [
      { chapter: "ch-adc", sections: ["24.1", "24.2", "24.5", "24.9.1"], label: "24.1–24.2, 24.5 Changing Channel/Reference & 24.9.1 ADMUX (Tables 24-3 & 24-4)", figurePages: [247] }
    ],
    "lesson-20": [
      { chapter: "ch-adc", sections: ["24.3", "24.4", "24.7", "24.9.2", "24.9.3"], label: "24.3–24.4 Prescaling (50–200 kHz) & Conversion Timing, 24.7, 24.9.2 ADCSRA (Table 24-5) & 24.9.3 ADCL/ADCH", figurePages: [250] }
    ],
    "lesson-21": [
      { chapter: "ch-adc", sections: ["24.6", "24.8", "24.9.4", "24.9.5"], label: "24.6 ADC Noise Canceler, 24.8 Temperature Measurement, 24.9.4 ADCSRB (Table 24-6) & 24.9.5 DIDR0", figurePages: [] }
    ],
    "lesson-22": [
      { chapter: "ch-usart", sections: ["20.1", "20.3", "20.4", "20.5", "20.6", "20.7", "20.10", "20.11"], label: "Chapter 20 USART0 (Baud Equations Table 20-1, Init/Tx/Rx C Code, 16MHz Baud Table & All Registers)", figurePages: [179, 183] }
    ],
    "lesson-23": [
      { chapter: "ch-twi", sections: ["22.1", "22.2", "22.3", "22.5", "22.6", "22.7.1", "22.9"], label: "Chapter 22 TWI/I2C (Bus, Frame Format, Master Transmitter Status Table 22-2 & All Registers)", figurePages: [216, 221] }
    ],
    "lesson-24": [
      { chapter: "ch-spi", sections: ["*"], label: "Complete Chapter 19 SPI (SS Pin Functionality, Data Modes Table 19-2, SPCR/SPSR/SPDR & Table 19-5)", figurePages: [169, 175] }
    ],
    "lesson-25": [
      { chapter: "ch-eeprom", sections: ["8.4", "8.6.1", "8.6.2", "8.6.3"], label: "8.4 EEPROM Data Memory (Write Sequence, Corruption Prevention, C Code) & 8.6.1–8.6.3 EEAR/EEDR/EECR (Table 8-1)", figurePages: [] }
    ],
    "lesson-26": [
      { chapter: "ch-pinout", sections: ["1"], label: "Section 1 Pin Configurations & Descriptions", figurePages: [12] },
      { chapter: "ch-clock", sections: ["9.11", "9.12.2"], label: "9.11–9.12.2 System Clock Prescaler (CLKPR & Table 9-18)", figurePages: [] },
      { chapter: "ch-int-vectors", sections: ["12.4"], label: "12.4 Complete ATmega328P Interrupt Vector Table (Table 12-6)", figurePages: [] }
    ]
  };

  if (window.CourseData && Array.isArray(window.CourseData.lessons)) {
    window.CourseData.lessons.forEach(lesson => {
      if (dsMap[lesson.id]) {
        lesson.datasheetRefs = dsMap[lesson.id];
      }
    });
  }
})();
