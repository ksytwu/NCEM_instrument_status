//Wait for document to load
$(document).ready(function() {
		//URL to spreadsheet. Read Google Sheets API v4 for details. API key is required.
		var url = "https://sheets.googleapis.com/v4/spreadsheets/1vFCFc8iY_T_sbpf28a53BOJnyu7d_u_KMQ3-bOiANkU/values/Sheet1?key=AIzaSyBecqyRz-4KVKPwskq1ERj9YJNvtJgoJ5k";

		//Known status codes and the CSS class each maps to (see status-* rules in style.css)
		var VALID_STATUS_CODES = ['0', '1', '2', '3'];

		//Build a safe, unique id/class token from a section name (e.g. "JEOL 1400 Cryo" -> "JEOL_1400_Cryo")
		function sectionNameToSlug(sectionName) {
			return sectionName.replace(/[^a-zA-Z0-9_-]+/g, '_');
		}

		$.getJSON(url, function(data) {
			//Check how long the json data
			jsonLength = Object.keys(data.values).length;
			//Read each line of the json data
			for (let step = 2; step < jsonLength; step++) {

				//Check if tool id is not empty
				if (data.values[step][6]) {

					var sectionName = data.values[step][0];
					var sectionClass = sectionNameToSlug(sectionName);

					//Add section name ONCE
					checkToolDOM = document.getElementById(sectionClass);

					if (checkToolDOM == null) {
						$("#tableBody").append('<tr id="'+sectionClass+'" class="table-secondary td-left '+sectionClass+'"><th scope"row" colspan="5">'+sectionName+'</th></tr>');
					}

					//Fall back to a neutral style and log a warning if the sheet has an unrecognized status code
					var statusCode = data.values[step][7];
					if (VALID_STATUS_CODES.indexOf(statusCode) === -1) {
						console.warn('Unrecognized status code "'+statusCode+'" for tool "'+data.values[step][1]+'" (row '+(step+1)+'); defaulting to status-3.');
						statusCode = '3';
					}

					//Populate section with tools
					var mainToolInfo = '<tr id="note-'+data.values[step][6]+'" class="'+sectionClass+'"><td id="'+data.values[step][6]+'">'+data.values[step][1]+'</td><td class="td-center"><p class="equipmentChip status-'+statusCode+'">'+data.values[step][2]+'</p></td><td class="td-center">'+data.values[step][3]+'</td><td class="td-center">'+data.values[step][4]+'</td><td class="td-center">'+data.values[step][5]+'</td></tr>'

					$("."+sectionClass).last().after(mainToolInfo);
				}
			}
			if (data.values[0][1] != null){
				$("#generalAnnouncements").html(' ');
				if (data.values[0][1]) {
					$("#generalAnnouncements").append(' '+data.values[0][1]);
				}
				$("#generalAnnouncements").show()
			}
		}).fail(function(jqXHR, textStatus, errorThrown) {
			console.error('Failed to load instrument status from Google Sheets:', textStatus, errorThrown);
			$("#loading").text('Unable to load instrument status. Please try refreshing the page, or contact the site maintainer if this continues.');
		}).always(function() {
			$("#loading").slideUp('slow');
		});
	});		