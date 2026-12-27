google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(initHistory);

var DATA_BASE = window.DATA_BASE || 'data/';
var DEFAULT_DATE = '20141228';
var MIN_DATE = '2014-12-12';
var MAX_DATE = '2016-07-28';

function formatDate(date) {
	var year = String(date.getFullYear());
	var month = String(date.getMonth() + 1).padStart(2, '0');
	var day = String(date.getDate()).padStart(2, '0');
	return year + month + day;
}

function formatInputDate(date) {
	var year = String(date.getFullYear());
	var month = String(date.getMonth() + 1).padStart(2, '0');
	var day = String(date.getDate()).padStart(2, '0');
	return year + '-' + month + '-' + day;
}

function t(key) {
	return window.i18n ? window.i18n.t(key) : key;
}

function formatDisplayDate(date) {
	if (window.i18n && window.i18n.getLang() === 'en') {
		return formatInputDate(date);
	}
	return date.getDate() + '. ' + (date.getMonth() + 1) + '. ' + date.getFullYear();
}

function parseParamDate(str) {
	var y = parseInt(str.slice(0, 4), 10);
	var m = parseInt(str.slice(4, 6), 10) - 1;
	var d = parseInt(str.slice(6, 8), 10);
	return new Date(y, m, d);
}

function parseLog(text) {
	var entries = [];
	var lines = text.trim().split(/\r?\n/);
	for (var i = 1; i < lines.length; i++) {
		var parts = lines[i].trim().split(/\s+/);
		if (parts.length >= 3) {
			var temp = parseFloat(parts[2]);
			if (!isNaN(temp)) {
				entries.push({ time: parts[1], temp: temp });
			}
		}
	}
	return entries;
}

function fetchLog(dateStr) {
	return $.ajax({ url: DATA_BASE + dateStr + '.log', dataType: 'text' })
		.then(function(text) { return text; }, function() { return ''; });
}

function getSelectedDate() {
	var params = new URLSearchParams(window.location.search);
	var param = params.get('date');
	if (param && /^\d{8}$/.test(param)) {
		return parseParamDate(param);
	}
	return parseParamDate(DEFAULT_DATE);
}

function initHistory() {
	$('#date-picker').on('change', function() {
		var val = $(this).val();
		if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
			window.location.search = '?date=' + val.replace(/-/g, '');
		}
	});

	$('#quick-jumps').on('click', '.filter-btn', function() {
		var target = String($(this).data('date'));
		window.location.search = '?date=' + target;
	});

	// Populate hottest/coldest quick-jump buttons from summary.json
	$.getJSON(DATA_BASE + 'summary.json').done(function(rows) {
		if (!rows || rows.length === 0) return;
		var coldest = rows[0];
		var hottest = rows[0];
		for (var i = 1; i < rows.length; i++) {
			if (rows[i].min < coldest.min) coldest = rows[i];
			if (rows[i].max > hottest.max) hottest = rows[i];
		}
		var $coldBtn = $('<button type="button" class="filter-btn extreme-btn"></button>')
			.attr('data-date', coldest.date)
			.appendTo('#quick-jumps');
		var $hotBtn = $('<button type="button" class="filter-btn extreme-btn"></button>')
			.attr('data-date', hottest.date)
			.appendTo('#quick-jumps');
		function labelExtremes() {
			$coldBtn.text(t('hist_coldest') + ' (' + coldest.min.toFixed(1) + ' °C)');
			$hotBtn.text(t('hist_hottest') + ' (' + hottest.max.toFixed(1) + ' °C)');
		}
		labelExtremes();
		if (window.i18n) window.i18n.onChange(labelExtremes);
	});

	if (window.i18n) window.i18n.onChange(drawHistoryChart);
	drawHistoryChart();
}

function renderDayStats(entries) {
	if (!entries || entries.length === 0) {
		$('#day-min, #day-avg, #day-max, #day-count').text('–');
		return;
	}
	var minT = entries[0].temp;
	var maxT = entries[0].temp;
	var sum = 0;
	for (var i = 0; i < entries.length; i++) {
		if (entries[i].temp < minT) minT = entries[i].temp;
		if (entries[i].temp > maxT) maxT = entries[i].temp;
		sum += entries[i].temp;
	}
	$('#day-min').text(minT.toFixed(2) + ' °C');
	$('#day-avg').text((sum / entries.length).toFixed(2) + ' °C');
	$('#day-max').text(maxT.toFixed(2) + ' °C');
	$('#day-count').text(String(entries.length));
}

function drawHistoryChart() {
	var currentDate = getSelectedDate();
	var prevDate = new Date(currentDate.getTime());
	prevDate.setDate(prevDate.getDate() - 1);
	var nextDate = new Date(currentDate.getTime());
	nextDate.setDate(nextDate.getDate() + 1);

	var currentStr = formatDate(currentDate);
	var prevStr = formatDate(prevDate);
	var nextStr = formatDate(nextDate);

	$('#datum').text(formatDisplayDate(currentDate));
	$('#date-picker').val(formatInputDate(currentDate));
	$('#label-heute').text(formatDisplayDate(currentDate));
	$('#label-gestern').text(formatDisplayDate(prevDate));

	$('#prev-day').attr('href', '?date=' + prevStr);
	$('#next-day').attr('href', '?date=' + nextStr);
	if (formatInputDate(currentDate) <= MIN_DATE) {
		$('#prev-day').addClass('disabled').removeAttr('href');
	}
	if (formatInputDate(currentDate) >= MAX_DATE) {
		$('#next-day').addClass('disabled').removeAttr('href');
	}

	$.when(fetchLog(currentStr), fetchLog(prevStr)).done(function(hText, gText) {
		$('#heute').text(hText || t('hist_no_data_for') + currentStr);
		$('#gestern').text(gText || t('hist_no_data_for') + prevStr);

		var hEntries = hText ? parseLog(hText) : [];
		var gEntries = gText ? parseLog(gText) : [];
		renderDayStats(hEntries);

		var rowCount = Math.max(hEntries.length, gEntries.length);
		if (rowCount === 0) {
			$('#chart_div').text(t('hist_no_data'));
			return;
		}

		var data = new google.visualization.DataTable();
		data.addColumn('string', t('axis_time'));
		data.addColumn('number', formatDisplayDate(currentDate));
		data.addColumn('number', formatDisplayDate(prevDate));
		data.addRows(rowCount);

		for (var i = 0; i < rowCount; i++) {
			var timeLabel = (gEntries[i] && gEntries[i].time) || (hEntries[i] && hEntries[i].time) || '';
			data.setValue(i, 0, timeLabel);
			if (hEntries[i]) {
				data.setValue(i, 1, hEntries[i].temp);
			}
			if (gEntries[i]) {
				data.setValue(i, 2, gEntries[i].temp);
			}
		}

		var options = {
			title: t('hist_chart_prefix') + formatDisplayDate(currentDate),
			chartArea: { left: 56, right: 24, top: 48, bottom: 52 },
			colors: ['#d33', '#12c'],
			legend: { position: 'top', alignment: 'end' },
			hAxis: { title: t('axis_time'), titleTextStyle: { color: '#333' } },
			vAxis: { title: t('axis_temp') },
			focusTarget: 'category'
		};

		var chart = new google.visualization.AreaChart(document.getElementById('chart_div'));
		chart.draw(data, options);
	});
}
