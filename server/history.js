google.charts.load('current', {'packages':['corechart']});
google.charts.setOnLoadCallback(drawHistoryChart);

function formatDate(date) {
	var year = String(date.getFullYear());
	var month = String(date.getMonth() + 1).padStart(2, '0');
	var day = String(date.getDate()).padStart(2, '0');
	return year + month + day;
}

function formatDisplayDate(date) {
	return date.getDate() + '. ' + (date.getMonth() + 1) + '. ' + date.getFullYear();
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

function getSelectedDate() {
	var params = new URLSearchParams(window.location.search);
	var param = params.get('date');
	if (param && /^\d{8}$/.test(param)) {
		var y = parseInt(param.slice(0, 4), 10);
		var m = parseInt(param.slice(4, 6), 10) - 1;
		var d = parseInt(param.slice(6, 8), 10);
		return new Date(y, m, d);
	}
	// Default to a date present in server/data/
	return new Date(2015, 0, 1);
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
	$('#prev-day').attr('href', '?date=' + prevStr);
	$('#next-day').attr('href', '?date=' + nextStr);

	$.when(fetchLog(currentStr), fetchLog(prevStr)).done(function(hText, gText) {
		$('#heute').text(hText || 'Keine Daten für ' + currentStr);
		$('#gestern').text(gText || 'Keine Daten für ' + prevStr);

		var hEntries = hText ? parseLog(hText) : [];
		var gEntries = gText ? parseLog(gText) : [];
		var rowCount = Math.max(hEntries.length, gEntries.length);

		if (rowCount === 0) {
			return;
		}

		var data = new google.visualization.DataTable();
		data.addColumn('string', 'Uhrzeit');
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
			title: 'Temperaturverlauf in Hofkoh',
			hAxis: { title: 'Uhrzeit', titleTextStyle: { color: '#333' } },
			vAxis: { title: 'Temperature in Celsius' }
		};

		var chart = new google.visualization.AreaChart(document.getElementById('chart_div'));
		chart.draw(data, options);
	});
}