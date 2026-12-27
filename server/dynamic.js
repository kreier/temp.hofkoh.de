google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(drawChart);

function formatDate(date) {
	var year = String(date.getFullYear());
	var month = String(date.getMonth() + 1).padStart(2, '0');
	var day = String(date.getDate()).padStart(2, '0');
	return year + month + day;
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
	return $.ajax({ url: 'data/' + dateStr + '.log', dataType: 'text' })
		.then(function(text) { return text; }, function() { return ''; });
}

function drawChart() {
	// Daten aus der data.js einfügen
	document.getElementById('tempea').textContent = temperatur.slice(0, 14);
	document.getElementById('tempeb').textContent = temperatur.slice(15);
	document.getElementById('uptime').textContent = uptime_now;
	document.getElementById('wlan').textContent = wlan;

	var heuteDate = new Date();
	var gesternDate = new Date(heuteDate.getTime());
	gesternDate.setDate(gesternDate.getDate() - 1);

	var heuteStr = formatDate(heuteDate);
	var gesternStr = formatDate(gesternDate);

	$.when(fetchLog(heuteStr), fetchLog(gesternStr)).done(function(hText, gText) {
		$('#heute').text(hText || 'Keine Daten für ' + heuteStr);
		$('#gestern').text(gText || 'Keine Daten für ' + gesternStr);

		var hEntries = hText ? parseLog(hText) : [];
		var gEntries = gText ? parseLog(gText) : [];
		var rowCount = Math.max(hEntries.length, gEntries.length);

		if (rowCount === 0) {
			return;
		}

		var data = new google.visualization.DataTable();
		data.addColumn('string', 'Uhrzeit');
		data.addColumn('number', 'heute');
		data.addColumn('number', 'gestern');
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
			title: 'Temperaturverlauf in Hofkoh',
			hAxis: { title: 'Uhrzeit', titleTextStyle: { color: '#333' } },
			vAxis: { title: 'Temperature in Celsius' }
		};

		var chart = new google.visualization.AreaChart(document.getElementById('chart_div'));
		chart.draw(data, options);
	});
}