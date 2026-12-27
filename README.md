# temp.hofkoh.de

This project measures the outdoor temperature in Hofkoh. Results are published and visualized in the web.

![GitHub License](https://img.shields.io/github/license/kreier/temp.hofkoh.de)
![GitHub Release](https://img.shields.io/github/v/release/kreier/temp.hofkoh.de)

## 2013 - 2016

It ran from 2013 to 2016 and collected data of lower Saxony.

![example](documentation/screenshot2014.jpg)

Detailed description in [software](software).

## Documentation 2013

I created a pdf document that documents all building and programming steps for this project. It can be found in the [documentation](https://github.com/kreier/temp.hofkoh.de/blob/main/documentation/info.pdf) folder.

## Live Historic Data Viewer (v2.0.2)

The archived 10-minute temperature readings from Hofkoh (December 2014 to July 2016: **2014-12-12 to 2016-07-28**, 592 valid days, 83,746 measurements; min **−8.81 °C**, avg **9.92 °C**, max **36.12 °C**) extracted from `server2013/data.7z` are published in a unified bilingual (DE / EN, defaulting to German) UI:

- [Overview (Landing Page)](index.html) – daily min / avg / max chart with year filters and summary statistics
- [Day Explorer](history.html) – 10-minute comparison chart (selected day vs. previous day), date picker, and expandable raw logs
- [Analysis & Heatmap](analysis.html) – stacked calendar heatmaps (avg, min, max, daily range, day-over-day change), extremes, monthly YoY table, histogram, and 2015 vs. 2016 overlay
- [Classic 2013 UI](classic/) – the original 2013–2016 look restored with updated libraries and archived data
- [Hardware & Docs](docs.html) – hardware comparison, photos, and PDF documentation in the same style

## New station in Ho Chi Minh City

In 2020 it was updated to Ho Chi Minh City. And with an ESP8266 and LM35 the station costs only 3.77 € compared to 53.39 € for WR703N and DS18S20 with DS9490R OneWire USB adapter.

## Hardware documentation 2020

In 2013 (priced in 2020 USD):

- TP-Link WR703N ([at aliexpress 2020](https://www.aliexpress.com/item/32871332539.html)) for 34.25 USD
- DS18S20 ([DS18B20](https://icdayroi.com/ds18b20) for 22.000₫ = 0.95 USD)
- DS9490R OneWire USB adapter ([DS9490R USB:1-Wire RJ11 Adapter](https://www.aliexpress.com/item/32295178029.html)) for 27.50 USD
- **Total (2013 setup): 62.70 USD** *(original 2013 EUR cost: 53.39 €)*

In 2020:

- ESP8266 ([Arduino ESP8266 NodeMcu Lua WIFI V3](https://icdayroi.com/arduino-nodemcu-lua-wifi-v3) for 78.000₫ = 3.38 USD)
- LM35 ([LM35DZ/NOPB](https://icdayroi.com/lm35dz-nopb) for 20.000₫ = 0.87 USD)
- **Total (2020 setup): 4.25 USD** *(~93% less; 2019 EUR cost: 3.77 €)*

![ESP8266](documentation/2020_esp8266.jpg)

## Hardware comparison 2026

| Feature | TL-WR703N (2013) | ESP8266 (2020) |
|:---|:---:|:---:|
| CPU | Atheros AR9331 | Tensilica L106 |
| Architecture | MIPS 24Kc | Xtensa |
| CPU frequency | 400 MHz | 160 MHz |
| RAM | 32,768 kByte (32 MByte) | 160 kByte |
| Flash | 4 MByte | 4 MByte |
| WLAN | 802.11 b/g/n | 802.11 b/g/n |
| Kernel / SDK | Linux 3.3.8 (OpenWRT) | NonOS / RTOS SDK |
| Release | 2012-08-21 | 2014-08 |

## Releases

- **v1.0** (July 2020) – Initial documented release of the 2013–2016 Hofkoh station, `software/` scripts, `server2013/` archive, and ESP8266 hardware comparison.
- **v2.0.0** (December 2026) – Removed hardcoded FTP credentials, extracted all historic logs (2014-12-12 to 2016-07-28), promoted the unified web UI to the root with Overview, Day Explorer, Analysis & Heatmap, Classic 2013 UI, Hardware & Docs, and DE/EN language switch.
- **v2.0.1** (December 2026) – Full-width responsive SVG heatmaps with centered month labels, stacked full-width distribution and range charts, updated hardware sums and comparison table.
- **v2.0.2** (December 2026) – Removed 759 `85 °C` DS18S20 reset and 16 `127.875 °C` bus-error outliers from `server/data/*.log` (preserving `server2013/data.7z`), added **Messlücken / Missing data** equipment-health heatmap mode and tooltip stats, and defaulted Day Explorer and Classic 2013 UI to `2014-12-28`.

## Original Firmware

This is from 2015, support ended a while ago: 

- TP-Link - https://www.tp-link.com/us/support/download/tl-wr702n/#Firmware
- OpenWRT - https://openwrt.org/toh/tp-link/tl-wr703n
- https://oldwiki.archive.openwrt.org/toh/tp-link/tl-wr702n

