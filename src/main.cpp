#include <Arduino.h>
#include <WiFi.h>
#include <TFT_eSPI.h>
#include <time.h>

// WiFi credentials - UPDATE THESE WITH YOUR NETWORK
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// NTP Server settings
const char* ntpServer = "pool.ntp.org";
const long gmtOffset_sec = 0;           // GMT offset in seconds (e.g., -18000 for EST)
const int daylightOffset_sec = 0;       // Daylight saving offset in seconds (e.g., 3600 for +1 hour)

// Display object
TFT_eSPI tft = TFT_eSPI();

// Display dimensions
const int screenWidth = 170;
const int screenHeight = 320;

// Colors
#define BACKGROUND TFT_BLACK
#define TIME_COLOR TFT_WHITE
#define DATE_COLOR TFT_CYAN
#define STATUS_COLOR TFT_GREEN

// Variables
bool timeInitialized = false;

void connectToWiFi() {
  tft.fillScreen(BACKGROUND);
  tft.setTextColor(TFT_WHITE, BACKGROUND);
  tft.setTextSize(2);
  tft.setCursor(10, 50);
  tft.println("Connecting");
  tft.setCursor(10, 80);
  tft.println("to WiFi...");

  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    tft.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());

    tft.fillScreen(BACKGROUND);
    tft.setCursor(10, 50);
    tft.setTextColor(STATUS_COLOR, BACKGROUND);
    tft.println("WiFi OK!");
    delay(1000);
  } else {
    Serial.println("\nWiFi connection failed!");
    tft.fillScreen(BACKGROUND);
    tft.setCursor(10, 50);
    tft.setTextColor(TFT_RED, BACKGROUND);
    tft.println("WiFi Failed!");
    tft.setCursor(10, 80);
    tft.setTextSize(1);
    tft.println("Check credentials");
  }
}

void initTime() {
  Serial.println("Initializing time from NTP server...");
  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);

  // Wait for time to be set
  struct tm timeinfo;
  int attempts = 0;
  while (!getLocalTime(&timeinfo) && attempts < 10) {
    Serial.print(".");
    delay(1000);
    attempts++;
  }

  if (attempts < 10) {
    timeInitialized = true;
    Serial.println("\nTime initialized successfully!");
  } else {
    Serial.println("\nFailed to initialize time!");
  }
}

void displayTime() {
  if (!timeInitialized) {
    return;
  }

  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    Serial.println("Failed to obtain time");
    tft.fillScreen(BACKGROUND);
    tft.setTextColor(TFT_RED, BACKGROUND);
    tft.setTextSize(2);
    tft.setCursor(10, 100);
    tft.println("Time Error!");
    return;
  }

  // Clear screen
  tft.fillScreen(BACKGROUND);

  // Format and display time (HH:MM:SS)
  char timeStr[10];
  strftime(timeStr, sizeof(timeStr), "%H:%M:%S", &timeinfo);

  tft.setTextColor(TIME_COLOR, BACKGROUND);
  tft.setTextSize(3);
  int timeWidth = strlen(timeStr) * 18; // Approximate width
  int timeX = (screenWidth - timeWidth) / 2;
  tft.setCursor(timeX, 100);
  tft.println(timeStr);

  // Format and display date
  char dateStr[30];
  strftime(dateStr, sizeof(dateStr), "%B %d, %Y", &timeinfo);

  tft.setTextColor(DATE_COLOR, BACKGROUND);
  tft.setTextSize(1);
  int dateWidth = strlen(dateStr) * 6;
  int dateX = (screenWidth - dateWidth) / 2;
  tft.setCursor(dateX, 160);
  tft.println(dateStr);

  // Display day of week
  char dayStr[15];
  strftime(dayStr, sizeof(dayStr), "%A", &timeinfo);

  tft.setTextColor(STATUS_COLOR, BACKGROUND);
  tft.setTextSize(2);
  int dayWidth = strlen(dayStr) * 12;
  int dayX = (screenWidth - dayWidth) / 2;
  tft.setCursor(dayX, 190);
  tft.println(dayStr);

  // Display WiFi status indicator
  tft.setTextSize(1);
  tft.setCursor(5, 5);
  if (WiFi.status() == WL_CONNECTED) {
    tft.setTextColor(STATUS_COLOR, BACKGROUND);
    tft.print("WiFi: OK");
  } else {
    tft.setTextColor(TFT_RED, BACKGROUND);
    tft.print("WiFi: --");
  }

  // Print to serial as well
  Serial.printf("%s - %s %s\n", timeStr, dayStr, dateStr);
}

void setup() {
  // Initialize serial
  Serial.begin(115200);
  delay(100);
  Serial.println("\n\nESP32-C6 Time Display Starting...");

  // Initialize display
  tft.init();
  tft.setRotation(0); // Portrait mode
  tft.fillScreen(BACKGROUND);

  // Turn on backlight
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);

  // Show startup message
  tft.setTextColor(TFT_WHITE, BACKGROUND);
  tft.setTextSize(2);
  tft.setCursor(20, 100);
  tft.println("ESP32-C6");
  tft.setCursor(10, 130);
  tft.println("Time Display");
  delay(2000);

  // Connect to WiFi
  connectToWiFi();

  // Initialize time if WiFi connected
  if (WiFi.status() == WL_CONNECTED) {
    initTime();
  }

  // Initial display
  displayTime();
}

void loop() {
  // Update display every second
  static unsigned long lastUpdate = 0;
  unsigned long currentMillis = millis();

  if (currentMillis - lastUpdate >= 1000) {
    lastUpdate = currentMillis;
    displayTime();
  }

  // Reconnect WiFi if disconnected
  static unsigned long lastWiFiCheck = 0;
  if (currentMillis - lastWiFiCheck >= 30000) { // Check every 30 seconds
    lastWiFiCheck = currentMillis;
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("WiFi disconnected, reconnecting...");
      connectToWiFi();
      if (WiFi.status() == WL_CONNECTED) {
        initTime();
      }
    }
  }

  delay(10); // Small delay to prevent watchdog issues
}
