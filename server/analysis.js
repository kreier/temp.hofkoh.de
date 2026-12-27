google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(initAnalysis);

var DATA_BASE = window.DATA_BASE || 'server/data/';
var HISTORY_URL = window.HISTORY_URL || 'history.html';
var SVG_NS = 'http://www.w3.org/2000/svg';

var dayRows = [];
var dayMap = {};
var currentMetric = 'avg';

function t(key) {
	return window.i18n ? window.i18n.t(key) : key;
}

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
	if (window.i18n && window.i18n.getLang() === 'en') {
		return str.slice(0, 4) + '-' + str.slice(4, 6) + '-' + str.slice(6, 8);
	}
	return str.slice(6, 8) + '.' + str.slice(4, 6) + '.' + str.slice(0, 4);
}

function fmtSigned(val, decimals) {
	var s = val.toFixed(decimals == null ? 1 : decimals);
	return val > 0 ? '+' + s : s;
}

function lerpColor(c1, c2, ratio) {
	ratio = Math.max(0, Math.min(1, ratio));
	var r = Math.round(c1[0] + (c2[0] - c1[0]) * ratio);
	var g = Math.round(c1[1] + (c2[1] - c1[1]) * ratio);
	var b = Math.round(c1[2] + (c2[2] - c1[2]) * ratio);
	return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function colorForTemp(v, minV, maxV) {
	var ratio = Math.max(0, Math.min(1, (v - minV) / (maxV - minV)));
	if (ratio < 0.25) return lerpColor([18, 44, 180], [92, 164, 240], ratio / 0.25);
	if (ratio < 0.5)  return lerpColor([92, 164, 240], [248, 244, 190], (ratio - 0.25) / 0.25);
	if (ratio < 0.75) return lerpColor([248, 244, 190], [245, 145, 66], (ratio - 0.5) / 0.25);
	return lerpColor([245, 145, 66], [200, 30, 30], (ratio - 0.75) / 0.25);
}

function colorForRange(v) {
	var ratio = Math.max(0, Math.min(1, v / 22));
	if (ratio < 0.5) return lerpColor([232, 245, 233], [255, 193, 7], ratio / 0.5);
	return lerpColor([255, 193, 7], [183, 28, 28], (ratio - 0.5) / 0.5);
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

function renderAll() {
	if (!dayRows.length) return;
	renderHeatmap(currentMetric);
	renderRecords(dayRows);
	drawYoYChart(dayRows);
	renderMonthly(dayRows);
	drawHistogram(dayRows);
	drawRangeChart(dayRows);
}

function initAnalysis() {
	$.getJSON(DATA_BASE + 'summary.json')
		.done(function(rows) {
			dayRows = enrichRows(rows);
			renderAll();

			$('#heatmap-metrics').on('click', '.filter-btn', function() {
				$('#heatmap-metrics .filter-btn').removeClass('active');
				$(this).addClass('active');
				currentMetric = String($(this).data('metric'));
				renderHeatmap(currentMetric);
			});

			if (window.i18n) {
				window.i18n.onChange(renderAll);
			}

			$(window).on('resize', function() {
				drawYoYChart(dayRows);
				renderMonthly(dayRows);
				drawHistogram(dayRows);
				drawRangeChart(dayRows);
			});
		})
		.fail(function() {
			$('#heatmap-container').text(t('ov_load_err'));
		});
}

function colorForMissing(missing) {
	if (!missing || missing <= 0) return '#2a9d4e';
	if (missing <= 5) return lerpColor([209, 240, 179], [250, 204, 21], missing / 5);
	if (missing <= 30) return lerpColor([250, 204, 21], [200, 30, 30], (missing - 5) / 25);
	return '#7f1d1d';
}

function getMetricColor(row, metric) {
	if (metric === 'avg') return colorForTemp(row.avg, -6, 26);
	if (metric === 'min') return colorForTemp(row.min, -10, 20);
	if (metric === 'max') return colorForTemp(row.max, -4, 36);
	if (metric === 'range') return colorForRange(row.range);
	if (metric === 'delta') return row.delta == null ? '#e5e7eb' : colorForDelta(row.delta);
	if (metric === 'missing') return colorForMissing(row.missing);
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
	} else if (metric === 'missing') {
		grad = 'linear-gradient(to right, #2a9d4e, #facc15, #c81e1e, #7f1d1d)';
		low = t('hm_leg_complete');
		high = t('hm_leg_gaps');
	} else {
		grad = 'linear-gradient(to right, #122cb4, #f5f7fa, #c81e1e)';
		low = '-8 °C (' + t('hm_leg_colder') + ')';
		high = '+8 °C (' + t('hm_leg_warmer') + ')';
	}
	$('#heatmap-legend').html(
		'<span>' + low + '</span>' +
		'<span class="legend-bar" style="background:' + grad + ';"></span>' +
		'<span>' + high + '</span>'
	);
}

function svgEl(tag, attrs) {
	var el = document.createElementNS(SVG_NS, tag);
	for (var k in attrs) {
		if (Object.prototype.hasOwnProperty.call(attrs, k)) {
			el.setAttribute(k, attrs[k]);
		}
	}
	return el;
}

function renderHeatmap(metric) {
	var $container = $('#heatmap-container').empty();
	var $tooltip = $('#hm-tooltip');
	var months = t('months');
	var weekdays = t('weekdays');

	var cell = 16;
	var gap = 2.5;
	var step = cell + gap;
	var leftPad = 32;
	var topPad = 20;
	var cols = 53;
	var svgWidth = leftPad + cols * step + 2;
	var svgHeight = topPad + 7 * step + 2;

	// Use the full 53-week calendar grid for every year so:
	// - 2014 (Dec) sits right-aligned directly above Dec 2015
	// - 2016 (Jan-Jul) sits left-aligned directly below Jan-Jul 2015
	var years = [
		{ year: 2014, startMonth: 11, endMonth: 11, label: t('hm_2014') },
		{ year: 2015, startMonth: 0, endMonth: 11, label: t('hm_2015') },
		{ year: 2016, startMonth: 0, endMonth: 6, label: t('hm_2016') }
	];

	years.forEach(function(cfg) {
		var jan1 = new Date(cfg.year, 0, 1);
		var startDow = (jan1.getDay() + 6) % 7; // Mon=0 .. Sun=6
		var gridStart = new Date(jan1.getTime());
		gridStart.setDate(gridStart.getDate() - startDow);

		var activeStart = new Date(cfg.year, cfg.startMonth, 1);
		var activeEnd = new Date(cfg.year, cfg.endMonth + 1, 0);

		var $wrap = $('<div class="heatmap-year"></div>');
		$('<div class="heatmap-year-title"></div>').text(cfg.label).appendTo($wrap);
		var $scroll = $('<div class="heatmap-scroll"></div>');

		var svg = svgEl('svg', {
			'class': 'heatmap-svg',
			viewBox: '0 0 ' + svgWidth + ' ' + svgHeight,
			preserveAspectRatio: 'xMidYMid meet'
		});

		// Weekday labels (Mo, Mi, Fr, So)
		for (var wd = 0; wd < 7; wd += 2) {
			var wt = svgEl('text', {
				x: leftPad - 6,
				y: topPad + wd * step + cell - 3,
				'text-anchor': 'end',
				'font-size': '10.5',
				fill: '#616e7c'
			});
			wt.textContent = weekdays[wd];
			svg.appendChild(wt);
		}

		// Track month column spans for centered month labels
		var cellMeta = {};
		for (var m = cfg.startMonth; m <= cfg.endMonth; m++) {
			var firstOfMonth = new Date(cfg.year, m, 1);
			var lastOfMonth = new Date(cfg.year, m + 1, 0);
			var firstCol = Math.floor(Math.round((firstOfMonth - gridStart) / 86400000) / 7);
			var lastCol = Math.floor(Math.round((lastOfMonth - gridStart) / 86400000) / 7);
			var centerX = leftPad + ((firstCol + lastCol) / 2) * step + cell / 2;
			var mt = svgEl('text', {
				x: centerX,
				y: 12,
				'text-anchor': 'middle',
				'font-size': '11',
				'font-weight': '600',
				fill: '#486581'
			});
			mt.textContent = months[m];
			svg.appendChild(mt);
		}

		// Render equidistant day cells inside activeStart..activeEnd
		for (var d = new Date(activeStart.getTime()); d <= activeEnd; d.setDate(d.getDate() + 1)) {
			var dDiff = Math.round((d - gridStart) / 86400000);
			var col = Math.floor(dDiff / 7);
			var rowIdx = dDiff % 7;
			var x = leftPad + col * step;
			var y = topPad + rowIdx * step;
			var ds = toDateStr(d);
			var row = dayMap[ds];

			cellMeta[col + ',' + rowIdx] = { month: d.getMonth(), x: x, y: y };

			var rect = svgEl('rect', {
				x: x,
				y: y,
				width: cell,
				height: cell,
				rx: 2,
				ry: 2,
				fill: row ? getMetricColor(row, metric) : '#ebedf0',
				'class': row ? 'hm-rect' : 'hm-empty'
			});

			if (!row) {
				var titleNode = svgEl('title', {});
				titleNode.textContent = formatDisplayDate(ds) + ': ' + t('hm_nodata');
				rect.appendChild(titleNode);
			} else {
				(function(dateKey, rEl) {
					rEl.addEventListener('mouseenter', function(e) {
						var r = dayMap[dateKey];
						if (!r) return;
						var html = '<strong>' + formatDisplayDate(r.date) + '</strong><br>' +
							t('hm_tt_min') + ': ' + r.min.toFixed(1) + ' °C · ' +
							t('hm_tt_avg') + ': ' + r.avg.toFixed(1) + ' °C · ' +
							t('hm_tt_max') + ': ' + r.max.toFixed(1) + ' °C<br>' +
							t('hm_tt_range') + ': ' + r.range.toFixed(1) + ' °C';
						if (r.delta != null) {
							html += '<br>' + t('hm_tt_prev') + ': ' + fmtSigned(r.delta, 1) + ' °C';
						}
						if (r.yoy != null) {
							html += '<br>' + t('hm_tt_yoy') + ': ' + fmtSigned(r.yoy, 1) + ' °C';
						}
						if (r.missing != null) {
							html += '<br>' + t('hm_tt_missing') + ': ' + r.missing + '/144';
							if (r.outliers > 0) {
								html += ' (' + t('hm_tt_outliers') + ': ' + r.outliers + ')';
							}
						}
						$tooltip.html(html).show();
						positionTooltip(e, $tooltip);
					});
					rEl.addEventListener('mousemove', function(e) {
						positionTooltip(e, $tooltip);
					});
					rEl.addEventListener('mouseleave', function() {
						$tooltip.hide();
					});
					rEl.addEventListener('click', function() {
						window.location.href = HISTORY_URL + '?date=' + dateKey;
					});
				})(ds, rect);
			}

			svg.appendChild(rect);
		}

		// Draw exact day-level month boundary lines in the gap between months
		var boundaryPath = [];
		for (var key in cellMeta) {
			if (!Object.prototype.hasOwnProperty.call(cellMeta, key)) continue;
			var parts = key.split(',');
			var c = parseInt(parts[0], 10);
			var rw = parseInt(parts[1], 10);
			var info = cellMeta[key];

			// Neighbor to the right (next week, same weekday)
			var right = cellMeta[(c + 1) + ',' + rw];
			if (right && right.month !== info.month) {
				var bx = info.x + cell + gap / 2;
				boundaryPath.push('M' + bx + ',' + (info.y - gap / 2) + 'V' + (info.y + cell + gap / 2));
			}
			// Neighbor below (same week, next weekday)
			var below = cellMeta[c + ',' + (rw + 1)];
			if (below && below.month !== info.month) {
				var by = info.y + cell + gap / 2;
				boundaryPath.push('M' + (info.x - gap / 2) + ',' + by + 'H' + (info.x + cell + gap / 2));
			}
		}

		if (boundaryPath.length > 0) {
			svg.appendChild(svgEl('path', {
				d: boundaryPath.join(' '),
				stroke: '#102a43',
				'stroke-width': '1.25',
				'stroke-linecap': 'square',
				fill: 'none',
				opacity: '0.55',
				'pointer-events': 'none'
			}));
		}

		$scroll.append(svg);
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
		{ label: t('rec_coldest'), val: coldest.min.toFixed(2) + ' °C', meta: linkDay(coldest.date) },
		{ label: t('rec_hottest'), val: hottest.max.toFixed(2) + ' °C', meta: linkDay(hottest.date) },
		{ label: t('rec_big_range'), val: biggestRange.range.toFixed(1) + ' °C', meta: linkDay(biggestRange.date) + ' (' + biggestRange.min.toFixed(1) + '–' + biggestRange.max.toFixed(1) + ' °C)' },
		{ label: t('rec_small_range'), val: smallestRange.range.toFixed(1) + ' °C', meta: linkDay(smallestRange.date) + ' (' + smallestRange.min.toFixed(1) + '–' + smallestRange.max.toFixed(1) + ' °C)' },
		{ label: t('rec_big_rise'), val: biggestRise ? fmtSigned(biggestRise.delta, 1) + ' °C' : '–', meta: biggestRise ? linkDay(biggestRise.date) : '' },
		{ label: t('rec_big_drop'), val: biggestDrop ? fmtSigned(biggestDrop.delta, 1) + ' °C' : '–', meta: biggestDrop ? linkDay(biggestDrop.date) : '' },
		{ label: t('rec_frost'), val: frostDays + ' ' + t('days_word'), meta: t('rec_ice_sub').replace('{n}', String(iceDays)) },
		{ label: t('rec_summer'), val: summerDays + ' ' + t('days_word'), meta: t('rec_hot_sub').replace('{n}', String(hotDays)) }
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
	data.addColumn('string', t('ana_axis_date'));
	data.addColumn('number', '2015');
	data.addColumn('number', '2016');

	keys.forEach(function(md) {
		var label = (window.i18n && window.i18n.getLang() === 'en')
			? md.slice(0, 2) + '-' + md.slice(2, 4)
			: md.slice(2, 4) + '.' + md.slice(0, 2) + '.';
		data.addRow([label, byMd[md].y2015, byMd[md].y2016]);
	});

	var options = {
		chartArea: { left: 56, right: 24, top: 32, bottom: 48 },
		colors: ['#12c', '#d33'],
		lineWidth: 1.8,
		legend: { position: 'top', alignment: 'end' },
		vAxis: { title: t('ana_axis_avg') },
		hAxis: { showTextEvery: 30 },
		focusTarget: 'category'
	};

	new google.visualization.LineChart(document.getElementById('yoy_chart')).draw(data, options);
}

function renderMonthly(rows) {
	var monthsList = t('months');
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
		var label = monthsList[m] + ' ' + y;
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

	var data = new google.visualization.DataTable();
	data.addColumn('string', t('th_month'));
	data.addColumn('number', t('series_min'));
	data.addColumn('number', t('series_avg'));
	data.addColumn('number', t('series_max'));
	months.forEach(function(b) {
		var y = b.ym.slice(2, 4);
		var m = parseInt(b.ym.slice(4, 6), 10) - 1;
		data.addRow([monthsList[m] + ' ' + y, b.min, Math.round(b.avg * 10) / 10, b.max]);
	});

	var options = {
		chartArea: { left: 56, right: 24, top: 32, bottom: 52 },
		colors: ['#12c', '#2a7f2a', '#d33'],
		legend: { position: 'top', alignment: 'end' },
		vAxis: { title: t('axis_temp') },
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
	data.addColumn('string', t('ana_axis_range_bucket'));
	data.addColumn('number', t('th_days'));
	for (var k = minBucket; k < maxBucket; k += 2) {
		data.addRow([k + ' – ' + (k + 2) + '°', counts[k]]);
	}

	var options = {
		chartArea: { left: 56, right: 24, top: 20, bottom: 48 },
		colors: ['#12c'],
		legend: { position: 'none' },
		vAxis: { title: t('ana_hist_y') },
		hAxis: { slantedText: false }
	};
	new google.visualization.ColumnChart(document.getElementById('hist_chart')).draw(data, options);
}

function drawRangeChart(rows) {
	var data = new google.visualization.DataTable();
	data.addColumn('date', t('ana_axis_date'));
	data.addColumn('number', t('m_range'));
	rows.forEach(function(r) {
		data.addRow([parseDateStr(r.date), r.range]);
	});

	var options = {
		chartArea: { left: 56, right: 24, top: 20, bottom: 48 },
		colors: ['#d97706'],
		legend: { position: 'none' },
		vAxis: { title: 'Max − Min (°C)' },
		hAxis: { format: 'MMM yy' }
	};
	new google.visualization.ColumnChart(document.getElementById('range_chart')).draw(data, options);
}
