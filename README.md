# ESP32-C6 Time Display

A simple time display project for ESP32-C6 with a 1.9" ST7789 TFT screen (170x320 pixels).

## Features

- Connects to WiFi automatically
- Syncs time from NTP server
- Displays current time (HH:MM:SS)
- Shows date and day of week
- WiFi status indicator
- Auto-reconnects if WiFi drops
- Updates every second

## Hardware Requirements

- ESP32-C6 DevKit
- 1.9" ST7789 TFT Display (170x320 resolution)
- Connecting wires

## Wiring

Connect the display to the ESP32-C6 as follows:

| Display Pin | ESP32-C6 Pin |
|-------------|--------------|
| VCC         | 3.3V         |
| GND         | GND          |
| MOSI        | GPIO 6       |
| SCLK        | GPIO 7       |
| CS          | GPIO 10      |
| DC          | GPIO 2       |
| RST         | GPIO 3       |
| BL          | GPIO 11      |

*Note: You can modify the pin assignments in `platformio.ini` if your wiring is different.*

## Software Setup

### Prerequisites

- [PlatformIO](https://platformio.org/) installed (VS Code extension or CLI)
- USB cable to connect ESP32-C6 to computer

### Installation

1. Clone this repository
2. Open the project in PlatformIO
3. Edit `src/main.cpp` and update WiFi credentials:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```
4. (Optional) Adjust timezone settings:
   ```cpp
   const long gmtOffset_sec = 0;           // Your GMT offset in seconds
   const int daylightOffset_sec = 0;       // Daylight saving offset
   ```
   Examples:
   - EST: `gmtOffset_sec = -18000` (UTC-5)
   - PST: `gmtOffset_sec = -28800` (UTC-8)
   - CET: `gmtOffset_sec = 3600` (UTC+1)

### Build and Upload

```bash
# Build the project
pio run

# Upload to ESP32-C6
pio run --target upload

# Monitor serial output
pio device monitor
```

Or use the PlatformIO buttons in VS Code.

## Configuration

### Display Settings

If your display has different specifications, modify the build flags in `platformio.ini`:

```ini
-D TFT_WIDTH=170      # Display width
-D TFT_HEIGHT=320     # Display height
```

### Pin Configuration

Modify the GPIO pins in `platformio.ini` under `build_flags`:

```ini
-D TFT_MOSI=6
-D TFT_SCLK=7
-D TFT_CS=10
-D TFT_DC=2
-D TFT_RST=3
-D TFT_BL=11
```

### NTP Server

Change the NTP server in `src/main.cpp` if needed:

```cpp
const char* ntpServer = "pool.ntp.org";  // or "time.google.com", etc.
```

## Troubleshooting

### Display not working
- Check wiring connections
- Verify GPIO pin numbers match your setup
- Ensure display is ST7789 compatible
- Try adjusting `SPI_FREQUENCY` in platformio.ini (lower value if issues)

### WiFi connection fails
- Verify SSID and password are correct
- Check WiFi network is 2.4GHz (ESP32-C6 doesn't support 5GHz)
- Ensure WiFi is in range

### Time not syncing
- Check WiFi connection is stable
- Verify NTP server is accessible
- Check timezone offset settings

## License

MIT License - Feel free to modify and use as needed.
