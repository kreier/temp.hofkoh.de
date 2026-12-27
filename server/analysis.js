google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(initAnalysis);

var DATA_BASE = window.DATA_BASE || 'server/data/';
var HISTORY_URL = window.HISTORY_URL || 'history.html';
var MONTH_NAMES = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
var WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

var dayRows = [];
var dayMap = {};
var currentMetric = 'avg';

function toDateStr(d) {
	return String(d.getFullYear()) +
		String(d.getMonth() + 1).padStart(2, '0') +
		String(d.getDate()).padStart(2, '0');
}

function parseDateStr(str) {
	return new Date(
		parseInt(str.slice(0, 4), 10),
		parseInt(str.slice(4, 6), 10) - 1,
		parseInt(str.slice(6, 8), 10)
	);
}

function formatDisplayDate(str) {
	return str.slice(6, 8) + '.' + str.slice(4, 6) + '.' + str.slice(0, 4);
}

function fmtSigned(val, decimals) {
	var s = val.toFixed(decimals == null ? 1 : decimals);
	return val > 0 ? '+' + s : s;
}

function lerpColor(c1, c2, t) {
	t = Math.max(0, Math.min(1, t));
	var r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
	var g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
	var b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
	return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function colorForTemp(v, minV, maxV) {
	// Deep blue -> light blue -> pale yellow -> orange -> red
	var t = Math.max(0, Math.min(1, (v - minV) / (maxV - minV)));
	if (t < 0.25) return lerpColor([18, 44, 180], [92, 164, 240], t / 0.25);
	if (t < 0.5)  return lerpColor([92, 164, 240], [248, 244, 190], (t - 0.25) / 0.25);
	if (t < 0.75) return lerpColor([248, 244, 190], [245, 145, 66], (t - 0.5) / 0.25);
	return lerpColor([245, 145, 66], [200, 30, 30], (t - 0.75) / 0.25);
}

function colorForRange(v) {
	var t = Math.max(0, Math.min(1, v / 22));
	if (t < 0.5) return lerpColor([232, 245, 233], [255, 193, 7], t / 0.5);
	return lerpColor([255, 193, 7], [183, 28, 28], (t - 0.5) / 0.5);
}

function colorForDelta(v) {
	var clamped = Math.max(-8, Math.min(8, v));
	if (clamped < 0) return lerpColor([18, 44, 180], [245, 247, 250], (clamped + 8) / 8);
	return lerpColor([245, 247, 250], [200, 30, 30], clamped / 8);
}

function enrichRows(rows) {
	dayMap = {};
	for (var i = 0; i < rows.length; i++) {
		var r = rows[i];
		r.range = Math.round((r.max - r.min) * 100) / 100;
		dayMap[r.date] = r;
	}
	for (var j = 0; j < rows.length; j++) {
		var row = rows[j];
		var dt = parseDateStr(row.date);

		var prevDt = new Date(dt.getTime());
		prevDt.setDate(prevDt.getDate() - 1);
		var prevRow = dayMap[toDateStr(prevDt)];
		row.prev = prevRow || null;
		row.delta = prevRow ? Math.round((row.avg - prevRow.avg) * 100) / 100 : null;

		var lastYearStr = String(dt.getFullYear() - 1) + row.date.slice(4);
		var lyRow = dayMap[lastYearStr];
		row.lastYear = lyRow || null;
		row.yoy = lyRow ? Math.round((row.avg - lyRow.avg) * 100) / 100 : null;
	}
	return rows;
}

function initAnalysis() {
	$.getJSON(DATA_BASE + 'summary.json')
		.done(function(rows) {
			dayRows = enrichRows(rows);
			renderHeatmap(currentMetric);
			renderRecords(dayRows);
			drawYoYChart(dayRows);
			renderMonthly(dayRows);
			drawHistogram(dayRows);
			drawRangeChart(dayRows);

			$('#heatmap-metrics').on('click', '.filter-btn', function() {
				$('#heatmap-metrics .filter-btn').removeClass('active');
				$(this).addClass('active');
				currentMetric = String($(this).data('metric'));
				renderHeatmap(currentMetric);
			});

			$(window).on('resize', function() {
				drawYoYChart(dayRows);
				renderMonthly(dayRows);
				drawHistogram(dayRows);
				drawRangeChart(dayRows);
			});
		})
		.fail(function() {
			$('#heatmap-container').text('Konnte data/summary.json nicht laden.');
		});
}

function getMetricColor(row, metric) {
	if (metric === 'avg') return colorForTemp(row.avg, -6, 26);
	if (metric === 'min') return colorForTemp(row.min, -10, 20);
	if (metric === 'max') return colorForTemp(row.max, -4, 36);
	if (metric === 'range') return colorForRange(row.range);
	if (metric === 'delta') return row.delta == null ? '#e5e7eb' : colorForDelta(row.delta);
	return '#e5e7eb';
}

function renderLegend(metric) {
	var grad = '';
	var low = '';
	var high = '';
	if (metric === 'avg') {
		grad = 'linear-gradient(to right, #122cb4, #5ca4f0, #f8f4be, #f59142, #c81e1e)';
		low = '-6 °C'; high = '26 °C';
	} else if (metric === 'min') {
		grad = 'linear-gradient(to right, #122cb4, #5ca4f0, #f8f4be, #f59142, #c81e1e)';
		low = '-10 °C'; high = '20 °C';
	} else if (metric === 'max') {
		grad = 'linear-gradient(to right, #122cb4, #5ca4f0, #f8f4be, #f59142, #c81e1e)';
		low = '-4 °C'; high = '36 °C';
	} else if (metric === 'range') {
		grad = 'linear-gradient(to right, #e8f5e9, #ffc107, #b71c1c)';
		low = '0 °C'; high = '22 °C';
	} else {
		grad = 'linear-gradient(to right, #122cb4, #f5f7fa, #c81e1e)';
		low = '-8 °C (kälter)'; high = '+8 °C (wärmer)';
	}
	$('#heatmap-legend').html(
		'<span>' + low + '</span>' +
		'<span class="legend-bar" style="background:' + grad + ';"></span>' +
		'<span>' + high + '</span>'
	);
}

function renderHeatmap(metric) {
	var $container = $('#heatmap-container').empty();
	var years = [
		{ year: 2014, startMonth: 11, endMonth: 11, label: '2014 (Dezember)' },
		{ year: 2015, startMonth: 0, endMonth: 11, label: '2015 (vollständig)' },
		{ year: 2016, startMonth: 0, endMonth: 6, label: '2016 (Januar – Juli)' }
	];

	var $tooltip = $('#hm-tooltip');

	years.forEach(function(cfg) {
		var firstDay = new Date(cfg.year, cfg.startMonth, 1);
		var lastDay = new Date(cfg.year, cfg.endMonth + 1, 0);

		// Align to Monday of the first week
		var startDow = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6
		var cursor = new Date(firstDay.getTime());
		cursor.setDate(cursor.getDate() - startDow);

		var weeks = [];
		while (cursor <= lastDay) {
			var week = [];
			for (var d = 0; d < 7; d++) {
				week.push(new Date(cursor.getTime()));
				cursor.setDate(cursor.getDate() + 1);
			}
			weeks.push(week);
		}

		var $wrap = $('<div class="heatmap-year"></div>');
		$('<div class="heatmap-year-title"></div>').text(cfg.label).appendTo($wrap);
		var $scroll = $('<div class="heatmap-scroll"></div>');
		var $table = $('<table class="heatmap-table"></table>');

		// Month labels header
		var $thead = $('<thead><tr><th></th></tr></thead>');
		var $hrow = $thead.find('tr');
		var lastMonth = -1;
		weeks.forEach(function(w) {
			var ref = w.find(function(dt) { return dt >= firstDay && dt <= lastDay && dt.getDate() <= 7; });
			var $th = $('<th></th>');
			if (ref && ref.getMonth() !== lastMonth) {
				$th.text(MONTH_NAMES[ref.getMonth()]);
				lastMonth = ref.getMonth();
			}
			$hrow.append($th);
		});
		$table.append($thead);

		var $tbody = $('<tbody></tbody>');
		for (var dow = 0; dow < 7; dow++) {
			var $tr = $('<tr></tr>');
			$('<td class="heatmap-weekday"></td>').text(dow % 2 === 0 ? WEEKDAYS[dow] : '').appendTo($tr);
			weeks.forEach(function(w) {
				var dt = w[dow];
				var $td = $('<td></td>');
				if (dt < firstDay || dt > lastDay) {
					$('<span class="hm-cell outside"></span>').appendTo($td);
				} else {
					var ds = toDateStr(dt);
					var row = dayMap[ds];
					if (!row) {
						$('<span class="hm-cell empty"></span>')
							.attr('title', formatDisplayDate(ds) + ': keine Daten')
							.appendTo($td);
					} else {
						$('<span class="hm-cell"></span>')
							.css('background-color', getMetricColor(row, metric))
							.data('date', ds)
							.on('mouseenter', function(e) {
								var r = dayMap[$(this).data('date')];
								if (!r) return;
								var html = '<strong>' + formatDisplayDate(r.date) + '</strong><br>' +
									'Min: ' + r.min.toFixed(1) + ' °C · Mittel: ' + r.avg.toFixed(1) + ' °C · Max: ' + r.max.toFixed(1) + ' °C<br>' +
									'Spanne: ' + r.range.toFixed(1) + ' °C';
								if (r.delta != null) {
									html += '<br>Δ Vortag: ' + fmtSigned(r.delta, 1) + ' °C';
								}
								if (r.yoy != null) {
									html += '<br>Δ Vorjahr: ' + fmtSigned(r.yoy, 1) + ' °C';
								}
								$tooltip.html(html).show();
								positionTooltip(e, $tooltip);
							})
							.on('mousemove', function(e) {
								positionTooltip(e, $tooltip);
							})
							.on('mouseleave', function() {
								$tooltip.hide();
							})
							.on('click', function() {
								window.location.href = HISTORY_URL + '?date=' + $(this).data('date');
							})
							.appendTo($td);
					}
				}
				$tr.append($td);
			});
			$tbody.append($tr);
		}

		$table.append($tbody);
		$scroll.append($table);
		$wrap.append($scroll);
		$container.append($wrap);
	});

	renderLegend(metric);
}

function positionTooltip(e, $tooltip) {
	var left = e.clientX + 12;
	var top = e.clientY + 12;
	if (left + 250 > window.innerWidth) left = e.clientX - 240;
	if (top + 110 > window.innerHeight) top = e.clientY - 100;
	$tooltip.css({ left: left + 'px', top: top + 'px' });
}

function renderRecords(rows) {
	var coldest = rows[0], hottest = rows[0];
	var biggestRange = rows[0], smallestRange = rows[0];
	var biggestDrop = null, biggestRise = null;
	var frostDays = 0, iceDays = 0, summerDays = 0, hotDays = 0;

	rows.forEach(function(r) {
		if (r.min < coldest.min) coldest = r;
		if (r.max > hottest.max) hottest = r;
		if (r.range > biggestRange.range) biggestRange = r;
		if (r.range < smallestRange.range) smallestRange = r;
		if (r.delta != null) {
			if (!biggestDrop || r.delta < biggestDrop.delta) biggestDrop = r;
			if (!biggestRise || r.delta > biggestRise.delta) biggestRise = r;
		}
		if (r.min < 0) frostDays++;
		if (r.max < 0) iceDays++;
		if (r.max >= 25) summerDays++;
		if (r.max >= 30) hotDays++;
	});

	function linkDay(ds) {
		return '<a href="' + HISTORY_URL + '?date=' + ds + '">' + formatDisplayDate(ds) + '</a>';
	}

	var items = [
		{ label: 'Kältester Messwert', val: coldest.min.toFixed(2) + ' °C', meta: linkDay(coldest.date) },
		{ label: 'Wärmster Messwert', val: hottest.max.toFixed(2) + ' °C', meta: linkDay(hottest.date) },
		{ label: 'Größte Tagesspanne', val: biggestRange.range.toFixed(1) + ' °C', meta: linkDay(biggestRange.date) + ' (' + biggestRange.min.toFixed(1) + '–' + biggestRange.max.toFixed(1) + ' °C)' },
		{ label: 'Kleinste Tagesspanne', val: smallestRange.range.toFixed(1) + ' °C', meta: linkDay(smallestRange.date) + ' (' + smallestRange.min.toFixed(1) + '–' + smallestRange.max.toFixed(1) + ' °C)' },
		{ label: 'Stärkster Tagesanstieg', val: biggestRise ? fmtSigned(biggestRise.delta, 1) + ' °C' : '–', meta: biggestRise ? linkDay(biggestRise.date) : '' },
		{ label: 'Stärkster Tagesabfall', val: biggestDrop ? fmtSigned(biggestDrop.delta, 1) + ' °C' : '–', meta: biggestDrop ? linkDay(biggestDrop.date) : '' },
		{ label: 'Frosttage (Min < 0 °C)', val: frostDays + ' Tage', meta: 'davon ' + iceDays + ' Eistage (Max < 0 °C)' },
		{ label: 'Sommertage (Max ≥ 25 °C)', val: summerDays + ' Tage', meta: 'davon ' + hotDays + ' Hitzetage (Max ≥ 30 °C)' }
	];

	var $grid = $('#records-grid').empty();
	items.forEach(function(it) {
		$('<div class="record-item"></div>')
			.append($('<div class="record-label"></div>').text(it.label))
			.append($('<div class="record-value"></div>').text(it.val))
			.append($('<div class="record-meta"></div>').html(it.meta))
			.appendTo($grid);
	});
}

function drawYoYChart(rows) {
	var byMd = {};
	rows.forEach(function(r) {
		var y = r.date.slice(0, 4);
		var md = r.date.slice(4);
		if (y !== '2015' && y !== '2016') return;
		if (!byMd[md]) byMd[md] = { y2015: null, y2016: null };
		if (y === '2015') byMd[md].y2015 = r.avg;
		if (y === '2016') byMd[md].y2016 = r.avg;
	});

	var keys = Object.keys(byMd).sort();
	var data = new google.visualization.DataTable();
	data.addColumn('string', 'Datum');
	data.addColumn('number', '2015');
	data.addColumn('number', '2016');

	keys.forEach(function(md) {
		var label = md.slice(2, 4) + '.' + md.slice(0, 2) + '.';
		data.addRow([label, byMd[md].y2015, byMd[md].y2016]);
	});

	var options = {
		chartArea: { left: 56, right: 24, top: 32, bottom: 48 },
		colors: ['#12c', '#d33'],
		lineWidth: 1.8,
		legend: { position: 'top', alignment: 'end' },
		vAxis: { title: 'Tagesmittel (°C)' },
		hAxis: { showTextEvery: 30 },
		focusTarget: 'category'
	};

	new google.visualization.LineChart(document.getElementById('yoy_chart')).draw(data, options);
}

function renderMonthly(rows) {
	var buckets = {};
	rows.forEach(function(r) {
		var ym = r.date.slice(0, 6);
		if (!buckets[ym]) {
			buckets[ym] = { ym: ym, count: 0, min: r.min, max: r.max, avgSum: 0, rangeSum: 0, frost: 0, summer: 0 };
		}
		var b = buckets[ym];
		b.count++;
		if (r.min < b.min) b.min = r.min;
		if (r.max > b.max) b.max = r.max;
		b.avgSum += r.avg;
		b.rangeSum += r.range;
		if (r.min < 0) b.frost++;
		if (r.max >= 25) b.summer++;
	});

	var months = Object.keys(buckets).sort().map(function(ym) {
		var b = buckets[ym];
		b.avg = b.avgSum / b.count;
		b.avgRange = b.rangeSum / b.count;
		return b;
	});

	// Table
	var $tbody = $('#monthly-table tbody').empty();
	months.forEach(function(b) {
		var y = parseInt(b.ym.slice(0, 4), 10);
		var m = parseInt(b.ym.slice(4, 6), 10) - 1;
		var prevKey = String(y - 1) + b.ym.slice(4, 6);
		var prev = buckets[prevKey];
		var yoyHtml = '–';
		if (prev) {
			var diff = b.avg - (prev.avgSum / prev.count);
			var cls = diff >= 0 ? 'delta-pos' : 'delta-neg';
			yoyHtml = '<span class="' + cls + '">' + fmtSigned(diff, 1) + ' °C</span>';
		}
		var label = MONTH_NAMES[m] + ' ' + y;
		$tbody.append(
			'<tr>' +
			'<td>' + label + '</td>' +
			'<td>' + b.count + '</td>' +
			'<td>' + b.min.toFixed(1) + '</td>' +
			'<td><strong>' + b.avg.toFixed(1) + '</strong></td>' +
			'<td>' + b.max.toFixed(1) + '</td>' +
			'<td>' + b.avgRange.toFixed(1) + '</td>' +
			'<td>' + b.frost + '</td>' +
			'<td>' + b.summer + '</td>' +
			'<td>' + yoyHtml + '</td>' +
			'</tr>'
		);
	});

	// Chart
	var data = new google.visualization.DataTable();
	data.addColumn('string', 'Monat');
	data.addColumn('number', 'Min (°C)');
	data.addColumn('number', 'Mittel (°C)');
	data.addColumn('number', 'Max (°C)');
	months.forEach(function(b) {
		var y = b.ym.slice(2, 4);
		var m = parseInt(b.ym.slice(4, 6), 10) - 1;
		data.addRow([MONTH_NAMES[m] + ' ' + y, b.min, Math.round(b.avg * 10) / 10, b.max]);
	});

	var options = {
		chartArea: { left: 56, right: 24, top: 32, bottom: 52 },
		colors: ['#12c', '#2a7f2a', '#d33'],
		legend: { position: 'top', alignment: 'end' },
		vAxis: { title: 'Temperatur (°C)' },
		focusTarget: 'category'
	};
	new google.visualization.ColumnChart(document.getElementById('monthly_chart')).draw(data, options);
}

function drawHistogram(rows) {
	var minBucket = -6;
	var maxBucket = 26;
	var counts = {};
	for (var b = minBucket; b < maxBucket; b += 2) counts[b] = 0;

	rows.forEach(function(r) {
		var bucket = Math.floor(r.avg / 2) * 2;
		if (bucket < minBucket) bucket = minBucket;
		if (bucket >= maxBucket) bucket = maxBucket - 2;
		counts[bucket]++;
	});

	var data = new google.visualization.DataTable();
	data.addColumn('string', 'Bereich (°C)');
	data.addColumn('number', 'Tage');
	for (var k = minBucket; k < maxBucket; k += 2) {
		data.addRow([k + ' bis ' + (k + 2) + '°', counts[k]]);
	}

	var options = {
		chartArea: { left: 48, right: 16, top: 20, bottom: 56 },
		colors: ['#12c'],
		legend: { position: 'none' },
		vAxis: { title: 'Anzahl Tage' },
		hAxis: { slantedText: true, slantedTextAngle: 45 }
	};
	new google.visualization.ColumnChart(document.getElementById('hist_chart')).draw(data, options);
}

function drawRangeChart(rows) {
	var data = new google.visualization.DataTable();
	data.addColumn('date', 'Datum');
	data.addColumn('number', 'Tagesspanne (°C)');
	rows.forEach(function(r) {
		data.addRow([parseDateStr(r.date), r.range]);
	});

	var options = {
		chartArea: { left: 48, right: 16, top: 20, bottom: 48 },
		colors: ['#d97706'],
		legend: { position: 'none' },
		vAxis: { title: 'Max − Min (°C)' },
		hAxis: { format: 'MMM yy' }
	};
	new google.visualization.ColumnChart(document.getElementById('range_chart')).draw(data, options);
}
