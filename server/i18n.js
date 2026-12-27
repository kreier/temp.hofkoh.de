(function(window) {
	var STORAGE_KEY = 'hofkoh_lang';

	var dict = {
		de: {
			// Nav
			nav_overview: 'Überblick',
			nav_explorer: 'Tagesansicht',
			nav_analysis: 'Analyse',
			nav_classic: 'Klassik 2013',
			nav_docs: 'Hardware & Doku',

			// Common
			footer_copy: '© 2009–2026 Matthias Kreier · v2.0.2',
			footer_classic: '© 2009–2020 Matthias Kreier · v2.0.2',
			months: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
			months_full: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
			weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],

			// Overview (index.html)
			ov_title: 'Temperatur in Hofkoh (2014–2016)',
			ov_header: 'Messdaten aus Hofkoh',
			ov_subtitle: 'WR703N mit OpenWRT als Server für 1-Wire (2014–2016)',
			ov_intro: 'Historische Außentemperaturdaten aus Hofkoh (Niedersachsen), automatisch gemessen alle 10 Minuten mit einem TP-Link TL-WR703N, OpenWRT, DS9490R und DS18S20.',
			stat_range: 'Zeitraum',
			stat_count: 'Tage / Messwerte',
			stat_min: 'Minimum',
			stat_avg: 'Durchschnitt',
			stat_max: 'Maximum',
			ov_chart_title: 'Temperaturverlauf (Tages-Min / Mittel / Max)',
			filter_all: 'Alle',
			ov_hint: 'Klicke auf einen Tag im Diagramm, um die 10-Minuten-Messwerte in der Tagesansicht zu öffnen.',
			ov_load_err: 'Konnte data/summary.json nicht laden.',
			ov_card_day_title: 'Tagesansicht',
			ov_card_day_desc: 'Detailansicht eines einzelnen Tages im 10-Minuten-Raster im Vergleich zum Vortag, inklusive Rohdaten-Logs.',
			ov_card_day_btn: 'Tagesansicht öffnen',
			ov_card_ana_title: 'Analyse & Heatmap',
			ov_card_ana_desc: 'Kalender-Heatmap aller 1,5 Jahre, Frost-/Sommertage, Tagesschwankungen, Monatsstatistik und Jahresvergleich 2015 vs. 2016.',
			ov_card_ana_btn: 'Analyse öffnen',
			ov_card_cls_title: 'Klassik 2013 UI',
			ov_card_cls_desc: 'Die ursprüngliche Oberfläche von 2013–2016 mit reparierten Bibliotheken und archivierten Messdaten vom 28.12.2014.',
			ov_card_cls_btn: 'Klassik UI ansehen',
			ov_card_doc_title: 'Hardware & Dokumentation',
			ov_card_doc_desc: 'Bauanleitung, OpenWRT-Skripte, Schaltplan-PDF sowie der Hardware-Vergleich WR703N (2013) vs. ESP8266 (2020).',
			ov_card_doc_btn: 'Hardware & Doku',
			series_max: 'Max (°C)',
			series_avg: 'Mittel (°C)',
			series_min: 'Min (°C)',
			axis_temp: 'Temperatur (°C)',

			// Day Explorer (history.html)
			hist_title: 'Tagesansicht – Historische Temperatur in Hofkoh',
			hist_header: 'Historische Messdaten aus Hofkoh',
			hist_subtitle: '10-Minuten-Messwerte im Tagesvergleich (2014–2016)',
			hist_prev: '‹ früher',
			hist_next: 'später ›',
			hist_pick: 'Datum wählen:',
			hist_quick: 'Schnellauswahl:',
			hist_last: 'Letzter Tag',
			hist_ny15: 'Neujahr 2015',
			hist_ny16: 'Neujahr 2016',
			hist_first: 'Erster Tag',
			hist_coldest: 'Kältester Tag',
			hist_hottest: 'Wärmster Tag',
			hist_readings: 'Messwerte',
			hist_raw_sel: 'Rohdaten: ausgewählter Tag',
			hist_raw_prev: 'Rohdaten: Vortag',
			hist_no_data: 'Keine Messdaten für diesen Tag vorhanden.',
			hist_no_data_for: 'Keine Daten für ',
			hist_chart_prefix: 'Temperaturverlauf in Hofkoh – ',
			axis_time: 'Uhrzeit',

			// Analysis (analysis.html)
			ana_title: 'Analyse & Heatmap – Temperatur in Hofkoh',
			ana_header: 'Analyse & Heatmap',
			ana_subtitle: 'Saisonaler Verlauf, Rekorde, Tagesschwankungen & Jahresvergleich (2014–2016)',
			ana_hm_title: 'Kalender-Heatmap (Wochen × Wochentage)',
			ana_hm_hint: 'Gleichmäßig ausgerichtete Jahreskalender (Monatsgrenzen exakt markiert) machen Dezember 2014–2015 sowie Jan–Jul 2015–2016 direkt vergleichbar. Überfahre einen Tag für Details oder klicke ihn an.',
			m_avg: 'Mittelwert',
			m_min: 'Minimum',
			m_max: 'Maximum',
			m_range: 'Tagesspanne',
			m_delta: 'Δ zum Vortag',
			m_missing: 'Messlücken',
			hm_2014: '2014 (Dezember)',
			hm_2015: '2015 (vollständig)',
			hm_2016: '2016 (Januar – Juli)',
			hm_nodata: 'keine Daten',
			hm_tt_min: 'Min',
			hm_tt_avg: 'Mittel',
			hm_tt_max: 'Max',
			hm_tt_range: 'Spanne',
			hm_tt_prev: 'Δ Vortag',
			hm_tt_yoy: 'Δ Vorjahr',
			hm_tt_missing: 'Fehlend',
			hm_tt_outliers: 'Ausreißer entfernt',
			hm_leg_colder: 'kälter',
			hm_leg_warmer: 'wärmer',
			hm_leg_complete: '0 fehlend (144/144)',
			hm_leg_gaps: '≥ 30 fehlend',
			ana_rec_title: 'Rekorde, Extreme & Kennzahlen',
			rec_coldest: 'Kältester Messwert',
			rec_hottest: 'Wärmster Messwert',
			rec_big_range: 'Größte Tagesspanne',
			rec_small_range: 'Kleinste Tagesspanne',
			rec_big_rise: 'Stärkster Tagesanstieg',
			rec_big_drop: 'Stärkster Tagesabfall',
			rec_frost: 'Frosttage (Min < 0 °C)',
			rec_ice_sub: 'davon {n} Eistage (Max < 0 °C)',
			rec_summer: 'Sommertage (Max ≥ 25 °C)',
			rec_hot_sub: 'davon {n} Hitzetage (Max ≥ 30 °C)',
			days_word: 'Tage',
			ana_yoy_title: 'Jahresvergleich: 2015 vs. 2016 (Tagesmittel)',
			ana_yoy_hint: 'Überlagerung der Tagesmittelwerte nach Kalendertag (Januar–Dezember 2015 vs. Januar–Juli 2016).',
			ana_month_title: 'Monatsübersicht & Vergleich zum Vorjahr',
			th_month: 'Monat',
			th_days: 'Tage',
			th_min: 'Min (°C)',
			th_avg: 'Mittel (°C)',
			th_max: 'Max (°C)',
			th_range: 'Ø Spanne (°C)',
			th_frost: 'Frosttage',
			th_summer: 'Sommertage',
			th_yoy: 'Δ zum Vorjahr',
			ana_hist_title: 'Verteilung der Tagesmittel (2 °C-Schritte)',
			ana_hist_y: 'Anzahl Tage',
			ana_range_title: 'Tagesspanne (Max − Min) im Verlauf',
			ana_axis_avg: 'Tagesmittel (°C)',
			ana_axis_date: 'Datum',
			ana_axis_range_bucket: 'Bereich (°C)',

			// Classic
			cls_title: 'Klassik UI – Sonne und Temperatur in Hofkoh',
			cls_header: 'Messdaten aus Hofkoh',
			cls_subtitle: 'WR703N mit OpenWRT als Server für 1wire',
			cls_intro: 'Die folgenden Daten wurden automatisch mit einem Server auf OpenWRT und 1Wire erstellt und auf diese Website hochgeladen. Sie sind nur zur privaten Verwendung vorgesehen. (Archiv-Ansicht: 28.12.2014)',
			cls_bar: 'Temperatur der letzten Stunde (Archiv: 28.12.2014)',
			cls_dt: 'Datum und Zeit:',
			cls_temp: 'Temperatur:',
			cls_info: 'Information',
			cls_btn: 'Historische Messwerte (Tagesansicht)',
			cls_today: 'heute (28.12.2014):',
			cls_yesterday: 'gestern (27.12.2014):',
			cls_chart_title: 'Temperaturverlauf in Hofkoh (Klassik 2013 UI)',

			// Docs
			doc_title: 'Hardware & Dokumentation – temp.hofkoh.de',
			doc_header: 'Hardware & Dokumentation',
			doc_subtitle: 'temp.hofkoh.de – Aufbau, Sensoren und Software (2013–2026)',
			doc_s1_title: '2013 – 2016: Station in Hofkoh (Niedersachsen)',
			doc_s1_btn: 'info.pdf öffnen',
			doc_s1_p1: 'Die Messstation lief von 2013 bis 2016 in Hofkoh und veröffentlichte alle 10 Minuten die Außentemperatur ins Web. Aus den archivierten Logs stehen 592 gültige Tage (83.746 Messwerte) vom 12.12.2014 bis 28.07.2016 direkt in der Weboberfläche bereit.',
			doc_s1_hint: 'Eine detaillierte Beschreibung der OpenWRT-Skripte befindet sich im Ordner <a href="https://github.com/kreier/temp.hofkoh.de/tree/main/software">software/</a> auf GitHub. Das ursprüngliche Website-Archiv liegt unter <a href="server2013/">server2013/</a>.',
			doc_s2_title: 'Hardware 2013 vs. 2020',
			doc_th_feat: 'Merkmal',
			doc_s2_p1: '2020 wurde das Projekt für Ho Chi Minh City mit einem ESP8266 und LM35 neu aufgebaut:',
			doc_row_cost: 'Kosten (ca.)',
			doc_row_cost_2020: '3,77 € (93 % günstiger)',
			doc_row_arch: 'Architektur',
			doc_row_clk: 'Taktfrequenz',
			doc_s3_title: 'Originale Firmware-Links (2015, EOL)'
		},
		en: {
			// Nav
			nav_overview: 'Overview',
			nav_explorer: 'Day Explorer',
			nav_analysis: 'Analysis',
			nav_classic: 'Classic 2013 UI',
			nav_docs: 'Hardware & Docs',

			// Common
			footer_copy: '© 2009–2026 Matthias Kreier · v2.0.2',
			footer_classic: '© 2009–2020 Matthias Kreier · v2.0.2',
			months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
			months_full: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
			weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],

			// Overview
			ov_title: 'Temperature in Hofkoh (2014–2016)',
			ov_header: 'Measurements from Hofkoh',
			ov_subtitle: 'WR703N running OpenWRT as a 1-Wire server (2014–2016)',
			ov_intro: 'Historic outdoor temperature data from Hofkoh (Lower Saxony, Germany), automatically measured every 10 minutes with a TP-Link TL-WR703N, OpenWRT, DS9490R, and DS18S20.',
			stat_range: 'Date Range',
			stat_count: 'Days / Readings',
			stat_min: 'Minimum',
			stat_avg: 'Average',
			stat_max: 'Maximum',
			ov_chart_title: 'Temperature History (Daily Min / Avg / Max)',
			filter_all: 'All',
			ov_hint: 'Click any day on the chart to inspect its 10-minute readings in the Day Explorer.',
			ov_load_err: 'Could not load data/summary.json.',
			ov_card_day_title: 'Day Explorer',
			ov_card_day_desc: '10-minute detail view of a single day compared to the previous day, including collapsible raw logs.',
			ov_card_day_btn: 'Open Day Explorer',
			ov_card_ana_title: 'Analysis & Heatmap',
			ov_card_ana_desc: 'Calendar heatmap across 1.5 years, frost/summer days, daily swings, monthly stats, and 2015 vs. 2016 comparison.',
			ov_card_ana_btn: 'Open Analysis',
			ov_card_cls_title: 'Classic 2013 UI',
			ov_card_cls_desc: 'The original 2013–2016 interface restored with updated libraries and archived data from 2014-12-28.',
			ov_card_cls_btn: 'View Classic UI',
			ov_card_doc_title: 'Hardware & Documentation',
			ov_card_doc_desc: 'Build notes, OpenWRT scripts, PDF documentation, and the hardware comparison WR703N (2013) vs. ESP8266 (2020).',
			ov_card_doc_btn: 'Hardware & Docs',
			series_max: 'Max (°C)',
			series_avg: 'Avg (°C)',
			series_min: 'Min (°C)',
			axis_temp: 'Temperature (°C)',

			// Day Explorer
			hist_title: 'Day Explorer – Historic Temperature in Hofkoh',
			hist_header: 'Historic Measurements from Hofkoh',
			hist_subtitle: '10-minute readings compared day by day (2014–2016)',
			hist_prev: '‹ earlier',
			hist_next: 'later ›',
			hist_pick: 'Select date:',
			hist_quick: 'Quick jump:',
			hist_last: 'Latest day',
			hist_ny15: 'New Year 2015',
			hist_ny16: 'New Year 2016',
			hist_first: 'First day',
			hist_coldest: 'Coldest day',
			hist_hottest: 'Hottest day',
			hist_readings: 'Readings',
			hist_raw_sel: 'Raw data: selected day',
			hist_raw_prev: 'Raw data: previous day',
			hist_no_data: 'No measurements available for this day.',
			hist_no_data_for: 'No data for ',
			hist_chart_prefix: 'Temperature in Hofkoh – ',
			axis_time: 'Time',

			// Analysis
			ana_title: 'Analysis & Heatmap – Temperature in Hofkoh',
			ana_header: 'Analysis & Heatmap',
			ana_subtitle: 'Seasonal trends, extremes, daily swings & year-over-year comparison (2014–2016)',
			ana_hm_title: 'Calendar Heatmap (Weeks × Weekdays)',
			ana_hm_hint: 'Aligned calendar grids with exact month-boundary lines let you compare Dec 2014–2015 and Jan–Jul 2015–2016 directly. Hover a day for details or click to open it.',
			m_avg: 'Average',
			m_min: 'Minimum',
			m_max: 'Maximum',
			m_range: 'Daily Range',
			m_delta: 'Δ vs. prev. day',
			m_missing: 'Missing data',
			hm_2014: '2014 (December)',
			hm_2015: '2015 (full year)',
			hm_2016: '2016 (January – July)',
			hm_nodata: 'no data',
			hm_tt_min: 'Min',
			hm_tt_avg: 'Avg',
			hm_tt_max: 'Max',
			hm_tt_range: 'Range',
			hm_tt_prev: 'Δ prev. day',
			hm_tt_yoy: 'Δ last year',
			hm_tt_missing: 'Missing',
			hm_tt_outliers: 'Outliers removed',
			hm_leg_colder: 'colder',
			hm_leg_warmer: 'warmer',
			hm_leg_complete: '0 missing (144/144)',
			hm_leg_gaps: '≥ 30 missing',
			ana_rec_title: 'Records, Extremes & Metrics',
			rec_coldest: 'Coldest reading',
			rec_hottest: 'Hottest reading',
			rec_big_range: 'Largest daily swing',
			rec_small_range: 'Smallest daily swing',
			rec_big_rise: 'Biggest day-to-day rise',
			rec_big_drop: 'Biggest day-to-day drop',
			rec_frost: 'Frost days (Min < 0 °C)',
			rec_ice_sub: 'incl. {n} ice days (Max < 0 °C)',
			rec_summer: 'Summer days (Max ≥ 25 °C)',
			rec_hot_sub: 'incl. {n} hot days (Max ≥ 30 °C)',
			days_word: 'days',
			ana_yoy_title: 'Year-over-Year: 2015 vs. 2016 (Daily Avg)',
			ana_yoy_hint: 'Overlay of daily average temperatures by calendar day (Jan–Dec 2015 vs. Jan–Jul 2016).',
			ana_month_title: 'Monthly Summary & Year-over-Year Comparison',
			th_month: 'Month',
			th_days: 'Days',
			th_min: 'Min (°C)',
			th_avg: 'Avg (°C)',
			th_max: 'Max (°C)',
			th_range: 'Avg Range (°C)',
			th_frost: 'Frost days',
			th_summer: 'Summer days',
			th_yoy: 'Δ vs. last year',
			ana_hist_title: 'Distribution of Daily Averages (2 °C bins)',
			ana_hist_y: 'Days',
			ana_range_title: 'Daily Temperature Range (Max − Min)',
			ana_axis_avg: 'Daily Avg (°C)',
			ana_axis_date: 'Date',
			ana_axis_range_bucket: 'Range (°C)',

			// Classic
			cls_title: 'Classic UI – Sun and Temperature in Hofkoh',
			cls_header: 'Measurements from Hofkoh',
			cls_subtitle: 'WR703N with OpenWRT as 1-Wire server',
			cls_intro: 'The following data was automatically recorded with an OpenWRT and 1-Wire server and uploaded to this website. For private use only. (Archived view: 2014-12-28)',
			cls_bar: 'Temperature of the last hour (Archive: 2014-12-28)',
			cls_dt: 'Date and time:',
			cls_temp: 'Temperature:',
			cls_info: 'Information',
			cls_btn: 'Historic measurements (Day Explorer)',
			cls_today: 'today (2014-12-28):',
			cls_yesterday: 'yesterday (2014-12-27):',
			cls_chart_title: 'Temperature in Hofkoh (Classic 2013 UI)',

			// Docs
			doc_title: 'Hardware & Documentation – temp.hofkoh.de',
			doc_header: 'Hardware & Documentation',
			doc_subtitle: 'temp.hofkoh.de – Build, sensors, and software (2013–2026)',
			doc_s1_title: '2013 – 2016: Station in Hofkoh (Lower Saxony)',
			doc_s1_btn: 'Open info.pdf',
			doc_s1_p1: 'The station ran from 2013 to 2016 in Hofkoh, publishing the outdoor temperature every 10 minutes. From the archived logs, 592 valid days (83,746 measurements) from 2014-12-12 to 2016-07-28 are available directly in the web UI.',
			doc_s1_hint: 'Detailed documentation of the OpenWRT scripts is in the <a href="https://github.com/kreier/temp.hofkoh.de/tree/main/software">software/</a> folder on GitHub. The original website archive is in <a href="server2013/">server2013/</a>.',
			doc_s2_title: 'Hardware 2013 vs. 2020',
			doc_th_feat: 'Feature',
			doc_s2_p1: 'In 2020, the project was rebuilt for Ho Chi Minh City using an ESP8266 and LM35:',
			doc_row_cost: 'Cost (approx.)',
			doc_row_cost_2020: '€3.77 (93% cheaper)',
			doc_row_arch: 'Architecture',
			doc_row_clk: 'Clock speed',
			doc_s3_title: 'Original Firmware Links (2015, EOL)'
		}
	};

	function detectLang() {
		try {
			var params = new URLSearchParams(window.location.search);
			var qp = params.get('lang');
			if (qp === 'de' || qp === 'en') {
				localStorage.setItem(STORAGE_KEY, qp);
				return qp;
			}
			var saved = localStorage.getItem(STORAGE_KEY);
			if (saved === 'de' || saved === 'en') return saved;
		} catch (e) {}
		return 'de';
	}

	var lang = detectLang();
	var listeners = [];

	function t(key) {
		return (dict[lang] && dict[lang][key] !== undefined) ? dict[lang][key] : (dict.de[key] || key);
	}

	function applyDOM() {
		document.documentElement.lang = lang;
		var nodes = document.querySelectorAll('[data-i18n]');
		for (var i = 0; i < nodes.length; i++) {
			nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
		}
		var htmlNodes = document.querySelectorAll('[data-i18n-html]');
		for (var j = 0; j < htmlNodes.length; j++) {
			htmlNodes[j].innerHTML = t(htmlNodes[j].getAttribute('data-i18n-html'));
		}
		var titleEl = document.querySelector('title[data-i18n]');
		if (titleEl) document.title = t(titleEl.getAttribute('data-i18n'));

		var btns = document.querySelectorAll('.lang-btn');
		for (var k = 0; k < btns.length; k++) {
			if (btns[k].getAttribute('data-lang') === lang) {
				btns[k].classList.add('active');
			} else {
				btns[k].classList.remove('active');
			}
		}
	}

	function setLang(next) {
		if (next !== 'de' && next !== 'en') return;
		lang = next;
		try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
		applyDOM();
		for (var i = 0; i < listeners.length; i++) {
			try { listeners[i](lang); } catch (e) {}
		}
	}

	function onChange(cb) {
		if (typeof cb === 'function') listeners.push(cb);
	}

	function initSwitcher() {
		var btns = document.querySelectorAll('.lang-btn');
		for (var i = 0; i < btns.length; i++) {
			btns[i].addEventListener('click', function() {
				setLang(this.getAttribute('data-lang'));
			});
		}
		applyDOM();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initSwitcher);
	} else {
		initSwitcher();
	}

	window.i18n = {
		t: t,
		getLang: function() { return lang; },
		setLang: setLang,
		onChange: onChange,
		applyDOM: applyDOM
	};
})(window);
