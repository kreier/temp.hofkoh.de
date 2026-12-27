google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(initOverview);

var DATA_BASE = window.DATA_BASE || 'data/';
var HISTORY_URL = window.HISTORY_URL || 'history.html';
var allDays = [];
var currentYear = 'all';

function parseDateStr(dateStr) {
	var y = parseInt(dateStr.slice(0, 4), 10);
	var m = parseInt(dateStr.slice(4, 6), 10) - 1;
	var d = parseInt(dateStr.slice(6, 8), 10);
	return new Date(y, m, d);
}

function t(key) {
	return window.i18n ? window.i18n.t(key) : key;
}

function formatDisplayDate(dateStr) {
	if (window.i18n && window.i18n.getLang() === 'en') {
		return dateStr.slice(0, 4) + '-' + dateStr.slice(4, 6) + '-' + dateStr.slice(6, 8);
	}
	return dateStr.slice(6, 8) + '.' + dateStr.slice(4, 6) + '.' + dateStr.slice(0, 4);
}

function initOverview() {
	$.getJSON(DATA_BASE + 'summary.json')
		.done(function(rows) {
			allDays = rows;
			renderStats(rows);
			drawOverviewChart(rows);

			$('#year-filters').on('click', '.filter-btn', function() {
				$('#year-filters .filter-btn').removeClass('active');
				$(this).addClass('active');
				currentYear = String($(this).data('year'));
				var filtered = currentYear === 'all'
					? allDays
					: allDays.filter(function(r) { return r.date.slice(0, 4) === currentYear; });
				renderStats(filtered);
				drawOverviewChart(filtered);
			});

			if (window.i18n) {
				window.i18n.onChange(function() {
					var filtered = currentYear === 'all'
						? allDays
						: allDays.filter(function(r) { return r.date.slice(0, 4) === currentYear; });
					renderStats(filtered);
					drawOverviewChart(filtered);
				});
			}

			$(window).on('resize', function() {
				var filtered = currentYear === 'all'
					? allDays
					: allDays.filter(function(r) { return r.date.slice(0, 4) === currentYear; });
				drawOverviewChart(filtered);
			});
		})
		.fail(function() {
			$('#overview_chart').text(t('ov_load_err'));
		});
}

function renderStats(rows) {
	if (!rows || rows.length === 0) {
		return;
	}
	var minRow = rows[0];
	var maxRow = rows[0];
	var avgSum = 0;
	var totalReadings = 0;

	for (var i = 0; i < rows.length; i++) {
		if (rows[i].min < minRow.min) minRow = rows[i];
		if (rows[i].max > maxRow.max) maxRow = rows[i];
		avgSum += rows[i].avg;
		totalReadings += rows[i].count;
	}

	var meanAvg = (avgSum / rows.length).toFixed(1);
	$('#stat-range').text(formatDisplayDate(rows[0].date) + ' – ' + formatDisplayDate(rows[rows.length - 1].date));
	$('#stat-count').text(rows.length + ' / ' + totalReadings.toLocaleString('de-DE'));
	$('#stat-min').html(minRow.min.toFixed(1) + ' °C <span class="stat-sub">' + formatDisplayDate(minRow.date) + '</span>');
	$('#stat-avg').text(meanAvg + ' °C');
	$('#stat-max').html(maxRow.max.toFixed(1) + ' °C <span class="stat-sub">' + formatDisplayDate(maxRow.date) + '</span>');
}

function drawOverviewChart(rows) {
	if (!rows || rows.length === 0) {
		return;
	}

	var data = new google.visualization.DataTable();
	data.addColumn('date', t('ana_axis_date'));
	data.addColumn('number', t('series_max'));
	data.addColumn('number', t('series_avg'));
	data.addColumn('number', t('series_min'));

	var chartRows = rows.map(function(r) {
		return [parseDateStr(r.date), r.max, r.avg, r.min];
	});
	data.addRows(chartRows);

	var options = {
		chartArea: { left: 56, right: 24, top: 24, bottom: 48 },
		colors: ['#d33', '#2a7f2a', '#12c'],
		lineWidth: 1.5,
		legend: { position: 'top', alignment: 'end' },
		hAxis: { format: 'MMM yyyy', gridlines: { color: '#eee' } },
		vAxis: { title: t('axis_temp'), gridlines: { color: '#eee' } },
		focusTarget: 'category'
	};

	var chart = new google.visualization.LineChart(document.getElementById('overview_chart'));
	google.visualization.events.addListener(chart, 'select', function() {
		var selection = chart.getSelection();
		if (selection.length > 0 && selection[0].row != null) {
			var picked = rows[selection[0].row];
			if (picked) {
				window.location.href = HISTORY_URL + '?date=' + picked.date;
			}
		}
	});
	chart.draw(data, options);
}
