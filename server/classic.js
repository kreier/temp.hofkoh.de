google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(drawClassicChart);

function parseClassicLog(text) {
	var entries = [];
	var lines = text.trim().split(/\r?\n/);
	for (var i = 1; i < lines.length; i++) {
		var parts = lines[i].trim().split(/\s+/);
		if (parts.length >= 3) {
			var temp = parseFloat(parts[2]);
			if (!isNaN(temp)) {
				entries.push({ date: parts[0], time: parts[1], temp: temp });
			}
		}
	}
	return entries;
}

var DATA_BASE = window.DATA_BASE || 'data/';

function fetchClassicLog(dateStr) {
	return $.ajax({ url: DATA_BASE + dateStr + '.log', dataType: 'text' })
		.then(function(text) { return text; }, function() { return ''; });
}

function t(key) {
	return window.i18n ? window.i18n.t(key) : key;
}

function drawClassicChart() {
	if (typeof uptime_now !== 'undefined') {
		document.getElementById('uptime').textContent = uptime_now;
	}
	if (typeof wlan !== 'undefined') {
		document.getElementById('wlan').textContent = wlan;
	}

	var heuteStr = '20160728';
	var gesternStr = '20160727';

	$.when(fetchClassicLog(heuteStr), fetchClassicLog(gesternStr)).done(function(hText, gText) {
		$('#heute').text(hText || 'Keine Daten für ' + heuteStr);
		$('#gestern').text(gText || 'Keine Daten für ' + gesternStr);

		var hEntries = hText ? parseClassicLog(hText) : [];
		var gEntries = gText ? parseClassicLog(gText) : [];

		if (hEntries.length > 0) {
			var latest = hEntries[hEntries.length - 1];
			document.getElementById('tempea').textContent = latest.date + ' ' + latest.time;
			document.getElementById('tempeb').textContent = latest.temp.toFixed(2);
		} else if (typeof temperatur !== 'undefined') {
			document.getElementById('tempea').textContent = temperatur.slice(0, 14);
			document.getElementById('tempeb').textContent = temperatur.slice(15);
		}

		var rowCount = Math.max(hEntries.length, gEntries.length);
		if (rowCount === 0) {
			return;
		}

		var data = new google.visualization.DataTable();
		data.addColumn('string', t('axis_time'));
		data.addColumn('number', '28.07.2016');
		data.addColumn('number', '27.07.2016');
		data.addRows(rowCount);

		for (var i = 0; i < rowCount; i++) {
			var label = (gEntries[i] && gEntries[i].time) || (hEntries[i] && hEntries[i].time) || '';
			data.setValue(i, 0, label);
			if (hEntries[i]) data.setValue(i, 1, hEntries[i].temp);
			if (gEntries[i]) data.setValue(i, 2, gEntries[i].temp);
		}

		var options = {
			title: t('cls_chart_title'),
			hAxis: { title: t('axis_time'), titleTextStyle: { color: '#333' } },
			vAxis: { title: t('axis_temp') }
		};

		var chart = new google.visualization.AreaChart(document.getElementById('chart_div'));
		chart.draw(data, options);
	});
}

if (window.i18n) {
	window.i18n.onChange(drawClassicChart);
}
