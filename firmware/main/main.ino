/*
 * ═══════════════════════════════════════════════════════════
 *  AI POCKET — Enhanced Home Screen + Category Selection
 * ═══════════════════════════════════════════════════════════
 *
 *  Features:
 *    • Bright OLED home screen with clock, date & greeting
 *    • Category picker before recording (Idea/Note/Reminder/Other)
 *    • Streaming audio — no RAM buffer limit
 *
 *  Single-Button Flow:
 *    HOME ──[single press]──▶ CATEGORY_SELECT
 *    CATEGORY_SELECT ──[single press]──▶ move cursor ▼
 *    CATEGORY_SELECT ──[double press]──▶ RECORDING
 *    RECORDING ──[any press]──▶ STOP → FINISHING → WAITING → HOME
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <driver/i2s.h>

// ════════════════════════════════════════════════════
//  CONFIGURATION
// ════════════════════════════════════════════════════

// OLED
#define SCREEN_WIDTH    128
#define SCREEN_HEIGHT   64
#define OLED_RESET      -1

// Pins
#define BUTTON_PIN      4
#define LED_PIN         2

// I2S Microphone (INMP441)
#define I2S_WS          26
#define I2S_SCK         32
#define I2S_SD          33
#define I2S_PORT        I2S_NUM_0
#define SAMPLE_RATE     16000
#define BUFFER_SIZE     512
#define MAX_RECORD_SEC  30

// User
#define USER_NAME       "Nashit"

// Button timing
#define DOUBLE_PRESS_WINDOW  350   // ms to wait for second press

// ════════════════════════════════════════════════════
//  GLOBALS
// ════════════════════════════════════════════════════

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// ── Audio ──
int32_t  rawBuffer32[BUFFER_SIZE];
int16_t  audioBuffer16[BUFFER_SIZE];
uint32_t totalSamplesRecorded = 0;

// ── State Machine ──
enum State { HOME, CATEGORY_SELECT, RECORDING, FINISHING, WAITING_RESPONSE };
State currentState = HOME;

// ── Categories ──
const char* categories[]  = { "Idea", "Note", "Reminder", "Other" };
const int   NUM_CATEGORIES = 4;
int    catIndex         = 0;
String selectedCategory = "";

// ── Button ──
enum BtnEvent { BTN_NONE, BTN_SINGLE, BTN_DOUBLE };

// ── Clock (basic — starts from compile time) ──
int  baseHour, baseMinute, baseSecond;
int  baseDay,  baseMonth,  baseYear;
unsigned long bootMillis;

// ── Display refresh timer ──
unsigned long lastRefresh = 0;

// ════════════════════════════════════════════════════
//  BASIC CLOCK  (compile-time + millis offset)
// ════════════════════════════════════════════════════

void initClock() {
  // __TIME__ = "HH:MM:SS"
  sscanf(__TIME__, "%d:%d:%d", &baseHour, &baseMinute, &baseSecond);

  // __DATE__ = "Mmm DD YYYY"  (e.g. "Jun 19 2026")
  char mon[4];
  sscanf(__DATE__, "%3s %d %d", mon, &baseDay, &baseYear);

  const char* names[] = {"Jan","Feb","Mar","Apr","May","Jun",
                          "Jul","Aug","Sep","Oct","Nov","Dec"};
  baseMonth = 1;
  for (int i = 0; i < 12; i++) {
    if (strncmp(mon, names[i], 3) == 0) { baseMonth = i + 1; break; }
  }

  bootMillis = millis();
}

// Returns current hour (0-23), minute, second
void getTime(int &h, int &m, int &s) {
  unsigned long elapsed = (millis() - bootMillis) / 1000;
  unsigned long total   = (unsigned long)baseHour * 3600
                        + (unsigned long)baseMinute * 60
                        + (unsigned long)baseSecond
                        + elapsed;
  total %= 86400;               // wrap every 24 h
  h = total / 3600;
  m = (total % 3600) / 60;
  s = total % 60;
}

// Day-of-week (Tomohiko Sakamoto)
const char* getDOW() {
  static const int t[] = {0,3,2,5,0,3,5,1,4,6,2,4};
  int y = baseYear, m = baseMonth, d = baseDay;
  if (m < 3) y--;
  int dow = (y + y/4 - y/100 + y/400 + t[m-1] + d) % 7;
  const char* days[] = {"Sun","Mon","Tue","Wed","Thu","Fri","Sat"};
  return days[dow];
}

// Month short name
const char* getMonthName() {
  const char* mn[] = {"Jan","Feb","Mar","Apr","May","Jun",
                      "Jul","Aug","Sep","Oct","Nov","Dec"};
  return mn[baseMonth - 1];
}

// ════════════════════════════════════════════════════
//  BUTTON — single / double press detection
// ════════════════════════════════════════════════════

BtnEvent checkButton() {
  static int           clickCount     = 0;
  static unsigned long firstClickTime = 0;
  static bool          prevReading    = HIGH;
  static unsigned long debounceStamp  = 0;

  bool reading = digitalRead(BUTTON_PIN);
  BtnEvent ev  = BTN_NONE;

  // Falling edge (debounced)
  if (reading == LOW && prevReading == HIGH
      && (millis() - debounceStamp > 80)) {
    debounceStamp = millis();
    clickCount++;
    if (clickCount == 1) firstClickTime = millis();
  }
  prevReading = reading;

  // Evaluate after the double-press window expires
  if (clickCount > 0 && (millis() - firstClickTime > DOUBLE_PRESS_WINDOW)) {
    ev = (clickCount >= 2) ? BTN_DOUBLE : BTN_SINGLE;
    clickCount = 0;
  }
  return ev;
}

// ════════════════════════════════════════════════════
//  DISPLAY — all screens
// ════════════════════════════════════════════════════
//
//  Bright mode: display.invertDisplay(true) is set in
//  setup(), so buffer-WHITE becomes screen-BLACK and
//  buffer-BLACK becomes screen-WHITE (bright).
//
//  In practice:
//    • Default clear = bright white background
//    • WHITE-filled rects → dark accent bars
//    • WHITE text in dark bars → appears light
//    • Normal WHITE text on clear bg → appears dark
//
// ────────────────────────────────────────────────────

// ── HOME SCREEN ─────────────────────────────────────
void showHomeScreen() {
  int h, m, s;
  getTime(h, m, s);

  // 12-hour format
  int  h12   = h % 12;  if (h12 == 0) h12 = 12;
  bool isPM  = (h >= 12);

  char timeBuf[12];
  snprintf(timeBuf, sizeof(timeBuf), "%d:%02d %s", h12, m, isPM ? "PM" : "AM");

  char dateBuf[16];
  snprintf(dateBuf, sizeof(dateBuf), "%s, %s %d", getDOW(), getMonthName(), baseDay);

  display.clearDisplay();

  // ── Dark header bar (time + date) ──
  display.fillRect(0, 0, 128, 15, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 4);
  display.print(timeBuf);
  int dw = strlen(dateBuf) * 6;
  display.setCursor(124 - dw, 4);
  display.print(dateBuf);

  // ── Greeting (centered) ──
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  char greet[32];
  snprintf(greet, sizeof(greet), "Hello, %s!", USER_NAME);
  int gw = strlen(greet) * 6;
  display.setCursor((128 - gw) / 2, 24);
  display.print(greet);

  // ── Thin divider ──
  display.drawLine(24, 35, 104, 35, SSD1306_WHITE);

  // ── Hint ──
  const char* hint = "Press to Record";
  int hw = strlen(hint) * 6;
  display.setCursor((128 - hw) / 2, 42);
  display.print(hint);

  // ── Dark bottom bar ──
  display.fillRect(0, 55, 128, 9, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  const char* brand = "AI POCKET";
  int bw = strlen(brand) * 6;
  display.setCursor((128 - bw) / 2, 56);
  display.print(brand);

  display.display();
}

// ── CATEGORY SELECTION ──────────────────────────────
void showCategoryScreen() {
  display.clearDisplay();

  // Header
  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 3);
  display.print("WHAT IS THIS?");

  // List items
  for (int i = 0; i < NUM_CATEGORIES; i++) {
    int y = 18 + i * 11;

    if (i == catIndex) {
      // Highlighted row
      display.fillRect(0, y - 1, 128, 11, SSD1306_WHITE);
      display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
      display.setCursor(6, y);
      display.print("> ");
    } else {
      display.setTextColor(SSD1306_WHITE);
      display.setCursor(6, y);
      display.print("  ");
    }
    display.print(categories[i]);
  }

  // Bottom hint
  display.fillRect(0, 55, 128, 9, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setCursor(8, 56);
  display.print("[x2] Select");

  display.display();
}

// ── RECORDING ───────────────────────────────────────
void showRecordingScreen(int seconds) {
  display.clearDisplay();

  // Header — category + elapsed time
  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 3);
  display.print("REC [");
  display.print(selectedCategory);
  display.print("]");

  char secBuf[8];
  snprintf(secBuf, sizeof(secBuf), "%ds", seconds);
  int sw = strlen(secBuf) * 6;
  display.setCursor(124 - sw, 3);
  display.print(secBuf);

  // Animated recording dot (pulses between sizes)
  display.setTextColor(SSD1306_WHITE);
  int radius = (millis() % 1000 < 500) ? 6 : 4;
  display.fillCircle(64, 32, radius, SSD1306_WHITE);

  // Label
  const char* lbl = "Recording...";
  int lw = strlen(lbl) * 6;
  display.setCursor((128 - lw) / 2, 44);
  display.print(lbl);

  // Bottom hint
  display.fillRect(0, 55, 128, 9, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  const char* stop = "Press to Stop";
  int stw = strlen(stop) * 6;
  display.setCursor((128 - stw) / 2, 56);
  display.print(stop);

  display.display();
}

// ── WAITING / PROCESSING ────────────────────────────
void showWaitingScreen() {
  display.clearDisplay();

  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 3);
  display.print("PROCESSING");

  display.setTextColor(SSD1306_WHITE);

  // Animated dots
  int dots = (millis() / 400) % 4;
  char dotStr[] = "    ";
  for (int i = 0; i < dots; i++) dotStr[i] = '.';

  display.setCursor(24, 30);
  display.print("PC thinking");
  display.print(dotStr);

  display.display();
}

// ── AI RESPONSE ─────────────────────────────────────
void showResponseScreen(const String &text) {
  display.clearDisplay();

  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 3);
  display.print("AI SAYS:");

  display.setTextColor(SSD1306_WHITE);
  int len = text.length();
  int y   = 20;
  for (int start = 0; start < len && y < 54; start += 21) {
    display.setCursor(4, y);
    display.print(text.substring(start, min(start + 21, len)));
    y += 10;
  }

  display.display();
}

// ── ERROR ───────────────────────────────────────────
void showErrorScreen() {
  display.clearDisplay();

  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(4, 3);
  display.print("ERROR");

  display.setTextColor(SSD1306_WHITE);
  const char* msg = "Try again";
  int mw = strlen(msg) * 6;
  display.setCursor((128 - mw) / 2, 30);
  display.print(msg);

  display.display();
}

// ════════════════════════════════════════════════════
//  RECORDING HELPERS
// ════════════════════════════════════════════════════

void startRecording() {
  currentState        = RECORDING;
  totalSamplesRecorded = 0;

  // Send start marker + category to PC
  Serial.print("STREAM_START:");
  Serial.println(selectedCategory);
  Serial.flush();
  delay(20);

  showRecordingScreen(0);
  digitalWrite(LED_PIN, HIGH);
}

void streamAudioChunk() {
  size_t bytesRead = 0;
  i2s_read(I2S_PORT, rawBuffer32, sizeof(rawBuffer32), &bytesRead, portMAX_DELAY);

  if (bytesRead > 0) {
    int samplesRead = bytesRead / 4;
    for (int i = 0; i < samplesRead; i++) {
      audioBuffer16[i] = (int16_t)(rawBuffer32[i] >> 16);
    }

    totalSamplesRecorded += samplesRead;
    uint32_t sendBytes    = samplesRead * 2;

    Serial.print("CHUNK:");
    Serial.println(sendBytes);
    Serial.flush();
    Serial.write((uint8_t*)audioBuffer16, sendBytes);
    Serial.flush();
  }

  // Refresh display periodically
  if (millis() - lastRefresh > 200) {
    lastRefresh = millis();
    showRecordingScreen(totalSamplesRecorded / SAMPLE_RATE);
  }

  // Safety auto-stop
  if (totalSamplesRecorded >= (uint32_t)MAX_RECORD_SEC * SAMPLE_RATE) {
    currentState = FINISHING;
  }
}

void finishRecording() {
  Serial.print("STREAM_END:");
  Serial.println(totalSamplesRecorded);
  Serial.flush();

  currentState = WAITING_RESPONSE;
  showWaitingScreen();
}

void checkPCResponse() {
  if (!Serial.available()) return;

  String resp = Serial.readStringUntil('\n');
  resp.trim();

  if (resp.startsWith("TEXT:")) {
    showResponseScreen(resp.substring(5));
    digitalWrite(LED_PIN, HIGH);
    delay(3000);
    resetToHome();
  } else if (resp == "ERROR") {
    showErrorScreen();
    delay(2000);
    resetToHome();
  }
}

void resetToHome() {
  currentState        = HOME;
  totalSamplesRecorded = 0;
  selectedCategory    = "";
  showHomeScreen();
}

// ════════════════════════════════════════════════════
//  SETUP
// ════════════════════════════════════════════════════

void setup() {
  Serial.begin(921600);
  delay(1000);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);

  // ── OLED ──
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED_FAIL");
  } else {
    Serial.println("OLED_OK");
  }

  // Bright background: invert the display
  // (buffer BLACK → screen WHITE, buffer WHITE → screen BLACK)
  display.invertDisplay(true);

  // ── I2S Microphone ──
  i2s_config_t i2s_cfg = {
    .mode             = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),
    .sample_rate      = SAMPLE_RATE,
    .bits_per_sample  = I2S_BITS_PER_SAMPLE_32BIT,
    .channel_format   = I2S_CHANNEL_FMT_ONLY_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_I2S,
    .intr_alloc_flags = 0,
    .dma_buf_count    = 8,
    .dma_buf_len      = BUFFER_SIZE,
    .use_apll         = false,
    .tx_desc_auto_clear = false,
    .fixed_mclk       = 0
  };

  i2s_pin_config_t pin_cfg = {
    .bck_io_num   = I2S_SCK,
    .ws_io_num    = I2S_WS,
    .data_out_num = I2S_PIN_NO_CHANGE,
    .data_in_num  = I2S_SD
  };

  i2s_driver_install(I2S_PORT, &i2s_cfg, 0, NULL);
  i2s_set_pin(I2S_PORT, &pin_cfg);
  Serial.println("I2S_OK");

  // ── Clock ──
  initClock();

  // ── Start on Home ──
  currentState = HOME;
  showHomeScreen();
  Serial.println("READY");
}

// ════════════════════════════════════════════════════
//  MAIN LOOP
// ════════════════════════════════════════════════════

void loop() {
  BtnEvent btn = checkButton();

  switch (currentState) {

    // ── HOME ────────────────────────────────────────
    case HOME:
      // Refresh clock every second
      if (millis() - lastRefresh > 1000) {
        lastRefresh = millis();
        showHomeScreen();
      }
      // Gentle LED heartbeat
      digitalWrite(LED_PIN, millis() % 2000 < 100);
      // Single press → category screen
      if (btn == BTN_SINGLE) {
        catIndex = 0;
        currentState = CATEGORY_SELECT;
        showCategoryScreen();
      }
      break;

    // ── CATEGORY SELECT ─────────────────────────────
    case CATEGORY_SELECT:
      digitalWrite(LED_PIN, LOW);
      if (btn == BTN_SINGLE) {
        catIndex = (catIndex + 1) % NUM_CATEGORIES;
        showCategoryScreen();
      } else if (btn == BTN_DOUBLE) {
        selectedCategory = categories[catIndex];
        startRecording();
      }
      break;

    // ── RECORDING ───────────────────────────────────
    case RECORDING:
      streamAudioChunk();
      if (btn == BTN_SINGLE || btn == BTN_DOUBLE) {
        currentState = FINISHING;
      }
      break;

    // ── FINISHING ────────────────────────────────────
    case FINISHING:
      finishRecording();
      break;

    // ── WAITING FOR PC ──────────────────────────────
    case WAITING_RESPONSE:
      if (millis() - lastRefresh > 500) {
        lastRefresh = millis();
        showWaitingScreen();
      }
      digitalWrite(LED_PIN, millis() % 500 < 250);
      checkPCResponse();
      break;
  }
}
