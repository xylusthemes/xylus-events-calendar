(function ($) {
	'use strict';

	var activeFilters = {
		category: [],
		tag: [],
		venue: [],
		organizer: [],
		collection: [],
		day: [],
		time: [],
		date_from: '',
		date_to: ''
	};
	var calendar;

	/**
	 * All of the code for your admin-facing JavaScript source
	 * should reside in this file.
	 *
	 * Note: It has been assumed you will write jQuery code here, so the
	 * $ function reference has been prepared for usage within the scope
	 * of this function.
	 *
	 * This enables you to define handlers, for when the DOM is ready:
	 *
	 * $(function() {
	 *
	 * });
	 *
	 * When the window is loaded:
	 *
	 * $( window ).load(function() {
	 *
	 * });
	 *
	 * ...and/or other possibilities.
	 *
	 * Ideally, it is not considered best practise to attach more than a
	 * single DOM-ready or window-load handler for a particular page.
	 * Although scripts in the WordPress core, Plugins and Themes may be
	 * practising this, we should strive to set a better example in our own work.
	 */

	jQuery(document).ready(function ($) {
		var calendarEl = document.getElementById('xylusec-calendar');
		const defaultView = xylusec_ajax?.shortcode_atts?.layout || xylusec_ajax?.xylusec_options?.xylusec_default_view || 'month';
		const weekStart = parseInt(xylusec_ajax?.xylusec_options?.xylusec_week_start ?? 0);
		const hideTime = xylusec_ajax?.xylusec_options?.xylusec_hide_time === 'yes';
		const is24h = !!xylusec_ajax?.is_24h;
		const i18n = xylusec_ajax?.i18n || {};
		const fullCalendarViews = { month: 'dayGridMonth', week: 'timeGridWeek', day: 'timeGridDay', list: 'listMonth', };

		if (calendarEl) {

			const FC = window.XylusecFullCalendar || window.FullCalendar;
			calendar = new FC.Calendar(calendarEl, {
				initialView: fullCalendarViews[defaultView] || 'dayGridMonth',
				locale: xylusec_ajax?.locale || 'en',
				firstDay: weekStart,
				displayEventTime: !hideTime,
				eventDisplay: 'auto',
				headerToolbar: {
					left: 'prev,next today',
					center: 'title',
					right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
				},
				buttonText: {
					today: i18n.today || 'Today',
					month: i18n.month || 'Month',
					week: i18n.week || 'Week',
					day: i18n.day || 'Day',
					list: i18n.list || 'List'
				},
				buttonHints: {
					prev: i18n.prev || 'Previous',
					next: i18n.next || 'Next',
					today: i18n.today || 'Today'
				},
				height: 'auto',
				contentHeight: 'auto',
				fixedWeekCount: false,
				views: {
					dayGridMonth: {
						buttonText: i18n.month || 'Month',
						dayMaxEventRows: true,
					},
					timeGridWeek: {
						buttonText: i18n.week || 'Week',
						allDaySlot: true
					},
					timeGridDay: {
						buttonText: i18n.day || 'Day',
						allDaySlot: true
					},
					listMonth: {
						buttonText: i18n.list || 'List',
						noEventsContent: i18n.no_events || 'No events to display'
					}
				},
				eventTimeFormat: {
					hour: '2-digit',
					minute: '2-digit',
					hour12: !is24h,
					meridiem: is24h ? false : 'short'
				},
				events: function (fetchInfo, successCallback, failureCallback) {
					const startTimestamp = Math.floor(fetchInfo.start.getTime() / 1000);
					const endTimestamp = Math.floor((fetchInfo.end.getTime() - 1) / 1000);
					$.ajax({
						url: xylusec_ajax.ajaxurl,
						data: {
							action: 'xylusec_get_events',
							start: startTimestamp,
							end: endTimestamp,
							nonce: xylusec_ajax.nonce,
							shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
							category: activeFilters.category.join(','),
							tag: activeFilters.tag.join(','),
							venue: activeFilters.venue.join(','),
							organizer: activeFilters.organizer.join(','),
							collection: activeFilters.collection.join(','),
							day: activeFilters.day.join(','),
							time: activeFilters.time.join(','),
							date_from: activeFilters.date_from,
							date_to: activeFilters.date_to
						},
						type: 'GET',
						success: function (response) {
							successCallback(response);
						},
						error: function (error) {
							failureCallback(error);
						}
					});
				},
				eventDidMount: function (info) {
					const dotEl = info.el.querySelector('.fc-daygrid-event-dot');
					if (dotEl) {
						dotEl.remove();
					}

					if (info.el) {
						info.el.style.backgroundColor = info.event.backgroundColor || '#f0f0f0';
						info.el.style.color = info.event.textColor || '#000';
						info.el.style.border = 'none';
						info.el.style.borderRadius = '6px';
					}

					const tooltip = document.createElement('div');
					const imageUrl = info.event.extendedProps.image ? info.event.extendedProps.image.replace(/^http:\/\//i, 'https://') : '';
					tooltip.className = 'xylusec-event-tooltip';
					tooltip.style.display = 'none'; // Hide by default
					tooltip.innerHTML = `
						${imageUrl && info.event.url ? `<a href="${info.event.url}" target="_blank"><img src="${imageUrl}" alt="${info.event.title}"></a>` : (imageUrl ? `<img src="${imageUrl}" alt="${info.event.title}">` : '')}
						<div class="xylusec-event-date">${info.event.extendedProps.formattedDate || ''}</div>
						${info.event.url ? `<h4 class="tooltip-title-click"><a href="${info.event.url}" target="_blank">${info.event.title}</a></h4>` : `<h4 class="tooltip-title-click">${info.event.title}</h4>`}
						${info.event.extendedProps.description ? `<p>${info.event.extendedProps.description.substring(0, 150)}${info.event.extendedProps.description.length > 150 ? '…' : ''}</p>` : ''}
					`;
					document.body.appendChild(tooltip);

					const popupOverlay = document.createElement('div');
					popupOverlay.className = 'xylusec-event-popup-overlay';
					popupOverlay.innerHTML = `
						<div class="xylusec-event-popup">
							<span class="close-popup">&times;</span>
							${info.event.url ? `<h2><a href="${info.event.url}" target="_blank">${info.event.title}</a></h2>` : `<h2>${info.event.title}</h2>`}
							${imageUrl && info.event.url ? `<a href="${info.event.url}" target="_blank"><img src="${imageUrl}" alt=""></a>` : (imageUrl ? `<img src="${imageUrl}" alt="">` : '')}
							${info.event.extendedProps.description ? `<p>${info.event.extendedProps.description}</p>` : ''}
						</div>
					`;

					const calendarContainer = document.getElementById('xylusec-calendar');
					if (calendarContainer && calendarContainer.parentNode) {
						calendarContainer.parentNode.insertBefore(popupOverlay, calendarContainer.nextSibling);
					}

					let isTooltipHovered = false;
					let isEventHovered = false;

					const showTooltip = () => {
						const rect = info.el.getBoundingClientRect();

						// Temporarily show to calculate dimensions
						tooltip.style.display = 'block';
						tooltip.style.visibility = 'hidden';
						tooltip.style.opacity = '0';

						const ttHeight = tooltip.offsetHeight;
						const ttWidth = tooltip.offsetWidth;
						const padding = 15;

						const viewport = {
							width: window.innerWidth,
							height: window.innerHeight,
							scrollY: window.scrollY || window.pageYOffset
						};

						// Space analysis
						const space = {
							bottom: viewport.height - rect.bottom,
							top: rect.top,
							right: viewport.width - rect.right,
							left: rect.left
						};

						let pos = { top: 0, left: 0 };
						let placement = 'bottom';

						// Best-fit selection logic
						if (space.bottom >= ttHeight + 20) {
							placement = 'bottom';
						} else if (space.top >= ttHeight + 20) {
							placement = 'top';
						} else if (space.right >= ttWidth + 20) {
							placement = 'right';
						} else if (space.left >= ttWidth + 20) {
							placement = 'left';
						} else {
							// Fallback to side with maximum available space
							const maxSpace = Math.max(space.top, space.bottom, space.left, space.right);
							if (maxSpace === space.bottom) placement = 'bottom';
							else if (maxSpace === space.top) placement = 'top';
							else if (maxSpace === space.left) placement = 'left';
							else placement = 'right';
						}

						// Coordinate calculation
						if (placement === 'bottom' || placement === 'top') {
							pos.left = rect.left + (rect.width / 2) - (ttWidth / 2);
							pos.top = (placement === 'bottom') ? (rect.bottom + viewport.scrollY + 10) : (rect.top + viewport.scrollY - ttHeight - 10);
						} else {
							pos.top = rect.top + viewport.scrollY + (rect.height / 2) - (ttHeight / 2);
							pos.left = (placement === 'right') ? (rect.right + 10) : (rect.left - ttWidth - 10);
						}

						// Viewport containment: Clamp to screen edges
						pos.left = Math.max(padding, Math.min(pos.left, viewport.width - ttWidth - padding));
						pos.top = Math.max(viewport.scrollY + padding, Math.min(pos.top, viewport.scrollY + viewport.height - ttHeight - padding));

						tooltip.style.left = `${pos.left}px`;
						tooltip.style.top = `${pos.top}px`;
						tooltip.style.visibility = 'visible';
						tooltip.style.opacity = '1';
					};

					const hideTooltip = () => {
						if (!isTooltipHovered && !isEventHovered) {
							tooltip.style.display = 'none';
							tooltip.style.opacity = '0';
							tooltip.style.visibility = 'hidden';
						}
					};

					info.el.addEventListener('mouseenter', () => {
						isEventHovered = true;
						showTooltip();
					});
					info.el.addEventListener('mouseleave', () => {
						isEventHovered = false;
						setTimeout(hideTooltip, 100); // small delay
					});
					tooltip.addEventListener('mouseenter', () => {
						isTooltipHovered = true;
					});
					tooltip.addEventListener('mouseleave', () => {
						isTooltipHovered = false;
						setTimeout(hideTooltip, 100); // small delay
					});
				},
				eventClick: function (info) {
					info.jsEvent.preventDefault();
					if (info.event.url) {
						window.open(info.event.url, '_blank');
					}
				}
			});

			if (!fullCalendarViews.hasOwnProperty(defaultView)) {
				setTimeout(() => {
					const customButton = document.querySelector(`.fc-button-${defaultView}`);
					if (customButton) customButton.click();
				}, 100); // slight delay to ensure buttons are rendered
			}

			calendar.render();

			document.getElementById('xylusec-search-events').addEventListener('click', function () {
				const searchTerm = document.getElementById('xylusec-search').value.toLowerCase();
				const events = document.querySelectorAll('.fc-event');
				events.forEach(event => {
					const eventTitle = event.querySelector('.fc-xylusec-event-title')?.textContent.toLowerCase() || '';
					event.style.display = eventTitle.includes(searchTerm) ? '' : 'none';
				});
			});

			document.getElementById('xylusec-search').addEventListener('keypress', function (e) {
				if (e.key === 'Enter') {
					e.preventDefault();
					document.getElementById('xylusec-search-events').click();
				}
			});
		}

		const buttonBgColor = xylusec_ajax?.xylusec_options?.xylusec_button_color || '#2c3e50';
		const buttonTextColor = xylusec_ajax?.xylusec_options?.xylusec_text_color || '#FFFFFF';

		setTimeout(() => {
			// 1. FullCalendar default buttons (exclude mini calendar which has its own light pill styling)
			document.querySelectorAll('#xylusec-calendar .fc-button').forEach(btn => {
				btn.style.backgroundColor = buttonBgColor;
				btn.style.color = buttonTextColor;
				btn.style.borderColor = buttonBgColor;

				// Update SVG fill color inside the button
				btn.querySelectorAll('svg').forEach(svg => {
					svg.style.fill = buttonTextColor;
				});
			});

			// 2. Custom "Search" button
			const searchBtn = document.querySelector('#xylusec-search-events');
			if (searchBtn) {
				searchBtn.style.backgroundColor = buttonBgColor;
				searchBtn.style.color = buttonTextColor;
				searchBtn.style.border = `1px solid ${buttonBgColor}`;
				searchBtn.style.borderRadius = '5px';

				// If it contains SVG icons, update fill as well
				searchBtn.querySelectorAll('svg').forEach(svg => {
					svg.style.fill = buttonTextColor;
				});
			}

			// 3. Custom View Buttons in .xylusec-custom-buttons-container
			document.querySelectorAll('.xylusec-custom-buttons-container .fc-button').forEach(btn => {
				btn.style.backgroundColor = buttonBgColor;
				btn.style.color = buttonTextColor;
				btn.style.borderColor = buttonBgColor;
				btn.style.border = 'none';

				// Update SVG fill color inside the button
				btn.querySelectorAll('svg').forEach(svg => {
					svg.style.fill = buttonTextColor;
				});
			});

			// 4. :focus box-shadow for consistent styling
			const styleTag = document.createElement('style');
			styleTag.textContent = `
				#xylusec-calendar-container .fc .fc-button-primary:not(:disabled).fc-button-active:focus,
				#xylusec-calendar-container .fc .fc-button-primary:not(:disabled):active:focus,
				#xylusec-calendar-container .xylusec-custom-buttons-container .fc-button:focus {
				box-shadow: 0 0 0 0.2rem ${buttonBgColor}80;
				outline: none;
				}
			`;
			document.head.appendChild(styleTag);

			document.querySelectorAll('.xylusec-load-spinner').forEach(spinner => {
				spinner.style.setProperty('--_g', `no-repeat radial-gradient(farthest-side, ${buttonBgColor}80 90%, #0000)`);
			});
			document.documentElement.style.setProperty('--spinner-color', `${buttonBgColor}80`);

			const activeBgColor = buttonBgColor.replace(/#(\w\w)(\w\w)(\w\w)/, (_, r, g, b) =>
				`#${Math.round(parseInt(r, 16) * 0.7).toString(16).padStart(2, '0')}${Math.round(parseInt(g, 16) * 0.7).toString(16).padStart(2, '0')}${Math.round(parseInt(b, 16) * 0.7).toString(16).padStart(2, '0')}`
			);

			const style = document.createElement('style');
			style.textContent = `
				.fc-button.fc-active, 
				.fc-button.fc-button-active {
					background-color: ${activeBgColor} !important;
					border-color: ${activeBgColor} !important;
				}
				.xylusec-filter-pill-btn.has-selections {
					background-color: ${buttonBgColor} !important;
					color: ${buttonTextColor} !important;
					border-color: ${buttonBgColor} !important;
				}
				.xylusec-filter-pill-btn.has-selections svg {
					fill: ${buttonTextColor} !important;
				}
			`;
			document.head.appendChild(style);

		}, 100);

		// 1. Click on a filter pill to toggle its dropdown
		$(document).on('click', '.xylusec-filter-pill-btn', function (e) {
			e.preventDefault();
			e.stopPropagation();
			var $wrap = $(this).closest('.xylusec-filter-pill-wrap');
			var $dropdown = $wrap.find('.xylusec-filter-dropdown');

			// Close all other dropdowns
			$('.xylusec-filter-dropdown').not($dropdown).hide();
			$('.xylusec-filter-pill-wrap').not($wrap).removeClass('is-open');

			// Toggle current dropdown
			$dropdown.toggle();
			$wrap.toggleClass('is-open');
		});

		// Close dropdowns when clicking outside
		$(document).on('click', function (e) {
			if (!$(e.target).closest('.xylusec-filter-pill-wrap').length) {
				$('.xylusec-filter-dropdown').hide();
				$('.xylusec-filter-pill-wrap').removeClass('is-open');
			}
		});

		// Prevent closing dropdown when clicking inside it
		$(document).on('click', '.xylusec-filter-dropdown', function (e) {
			e.stopPropagation();
		});

		// 2. Search inside dropdown
		$(document).on('keyup input', '.xylusec-dropdown-search', function () {
			var query = $(this).val().toLowerCase();
			var $options = $(this).closest('.xylusec-filter-dropdown').find('.xylusec-dropdown-option');
			$options.each(function () {
				var text = $(this).text().toLowerCase();
				if (text.indexOf(query) > -1) {
					$(this).removeClass('hidden');
				} else {
					$(this).addClass('hidden');
				}
			});
		});

		// 3. Option selection changed
		$(document).on('change', '.xylusec-dropdown-option input[type="checkbox"]', function () {
			var $checkbox = $(this);
			var name = $checkbox.attr('name'); // category, tag, venue, organizer, collection, day, time
			var $wrap = $checkbox.closest('.xylusec-filter-pill-wrap');

			// Recalculate values for this name
			var selectedVals = [];
			var selectedLabels = [];
			$wrap.find('input[type="checkbox"]:checked').each(function () {
				selectedVals.push($(this).val());
				selectedLabels.push($(this).data('label') || $(this).val());
			});

			activeFilters[name] = selectedVals;

			// Update Pill text / label styling
			var $labelSpan = $wrap.find('.pill-label');
			var originalLabel = $labelSpan.data('original-label') || $labelSpan.text();
			if (!$labelSpan.data('original-label')) {
				$labelSpan.data('original-label', originalLabel);
			}

			if (selectedVals.length > 0) {
				$wrap.find('.xylusec-filter-pill-btn').addClass('has-selections');
				if (selectedVals.length === 1) {
					$labelSpan.text(selectedLabels[0]);
				} else {
					$labelSpan.text(originalLabel + ' (' + selectedVals.length + ')');
				}
			} else {
				$wrap.find('.xylusec-filter-pill-btn').removeClass('has-selections');
				$labelSpan.text(originalLabel);
			}

			// Trigger reload
			triggerFilterReload();
		});

		// 4. Custom date input changed
		$(document).on('change', '.xylusec-date-input', function () {
			var name = $(this).attr('name'); // date_from or date_to
			var val = $(this).val();
			var $wrap = $(this).closest('.xylusec-filter-pill-wrap');

			activeFilters[name] = val;

			var $labelSpan = $wrap.find('.pill-label');
			var originalLabel = $labelSpan.data('original-label') || $labelSpan.text();
			if (!$labelSpan.data('original-label')) {
				$labelSpan.data('original-label', originalLabel);
			}

			if (val) {
				$wrap.find('.xylusec-filter-pill-btn').addClass('has-selections');
				$labelSpan.text(val);
			} else {
				$wrap.find('.xylusec-filter-pill-btn').removeClass('has-selections');
				$labelSpan.text(originalLabel);
			}

			// Trigger reload
			triggerFilterReload();
		});

		// 5. Clear button click
		$(document).on('click', '.xylusec-filter-clear-btn', function (e) {
			e.preventDefault();

			// Clear activeFilters object
			activeFilters = {
				category: [],
				tag: [],
				venue: [],
				organizer: [],
				collection: [],
				day: [],
				time: [],
				date_from: '',
				date_to: ''
			};

			// Uncheck all checkboxes and clear search boxes
			$('.xylusec-filter-dropdown input[type="checkbox"]').prop('checked', false);
			$('.xylusec-dropdown-search').val('');
			$('.xylusec-dropdown-option').removeClass('hidden');

			// Reset date inputs
			$('.xylusec-date-input').val('');

			// Reset all labels & classes
			$('.xylusec-filter-pill-wrap').each(function () {
				var $wrap = $(this);
				$wrap.find('.xylusec-filter-pill-btn').removeClass('has-selections');
				var $labelSpan = $wrap.find('.pill-label');
				var originalLabel = $labelSpan.data('original-label');
				if (originalLabel) {
					$labelSpan.text(originalLabel);
				}
			});

			// Trigger reload
			triggerFilterReload();
		});

		let filterReloadTimeout;
		function triggerFilterReload() {
			clearTimeout(filterReloadTimeout);
			filterReloadTimeout = setTimeout(() => {
				// Refetch/reload FullCalendar
				if (calendar) {
					calendar.refetchEvents();
				}
				// Trigger grid/row/staggered/slider reloads
				$(document).trigger('xylusec_collection_changed');
			}, 600);
		}
	});


	/** grid view js start */
	jQuery(document).ready(function ($) {
		const calendarWrapper = $('#xylusec-calendar');
		const gridWrapper = $('#xylusec-grid-view-container');

		let rowPage = 1;
		let gridKeyword = '';
		let isLoading = false;
		let triedPastEvents = false;
        let isPastMode = false;

		function fetchEvents(reset = false, past = false) {
			if (isLoading) return;

			isLoading = true;
			$('#load-more-events').hide();
			$('.xylusec-load-spinner').show();

			$.ajax({
				url: xylusec_ajax.ajaxurl,
				type: 'POST',
				data: {
					action: 'xylusec_load_more_events',
					paged: reset ? 1 : rowPage,
					keyword: gridKeyword,
					nonce: xylusec_ajax.nonce,
					shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
					past: (past || isPastMode) ? 1 : 0, // extra param for past events
					category: activeFilters.category.join(','),
					tag: activeFilters.tag.join(','),
					venue: activeFilters.venue.join(','),
					organizer: activeFilters.organizer.join(','),
					collection: activeFilters.collection.join(','),
					day: activeFilters.day.join(','),
					time: activeFilters.time.join(','),
					date_from: activeFilters.date_from,
					date_to: activeFilters.date_to
				},
				success: function (response) {
					if (reset) {
						$('.xylusec-event-grid-container').html(response);
						rowPage = 2;
                        // Handle header display
                        if (past) {
                            gridWrapper.find('.xylusec-past-events-header').css('display', 'flex');
                            isPastMode = true;
                        } else {
                            gridWrapper.find('.xylusec-past-events-header').hide();
                        }
					} else {
						$('.xylusec-event-grid-container').append(response);
						rowPage++;
					}

					if (!response.trim()) {
						if (!past && !triedPastEvents && reset) {
							triedPastEvents = true;
                            isLoading = false; // Reset lock to allow the fallback request
							fetchEvents(true, true);
						} else {
							$('#load-more-events').hide();
							$('.xylusec-no-events').show();
						}
					} else {
						$('.xylusec-no-events').hide();
						if (response.indexOf('xylusec-last-page-item') !== -1) {
							$('#load-more-events').hide();
						} else {
							$('#load-more-events').show();
						}
					}

					isLoading = false;
					$('.xylusec-load-spinner').hide();
				}
			});
		}

		// Load more row events
		$('#load-more-events').on('click', function () {
            triedPastEvents = isPastMode;
			fetchEvents(false);
		});

		// Search row events
		$('#xylusec-search-events').on('click', function () {
			if ($('.fc-button-grid').hasClass('fc-active')) {
				gridKeyword = $('#xylusec-search').val().trim();
				triedPastEvents = false;
                isPastMode = false;
                gridWrapper.find('.xylusec-past-events-header').hide();
				fetchEvents(true);
			}
		});

		// Show Row View
		$('.fc-button-grid').on('click', function () {
			$('#xylusec-calendar, #xylusec-row-view-container, #xylusec-grid-staggered-view-container, #xylusec-slider-view-container, #xylusec-slider-past-header').hide();
			gridWrapper.show();
			gridKeyword = $('#xylusec-search').val().trim();
			triedPastEvents = false;
            isPastMode = false;
            gridWrapper.find('.xylusec-past-events-header').hide();
			fetchEvents(true);
		});

		// Back to Month View
		$('.fc-button-month').on('click', function () {
			$('#xylusec-grid-view-container, #xylusec-row-view-container, #xylusec-grid-staggered-view-container, #xylusec-slider-view-container, #xylusec-slider-past-header').hide();
			calendarWrapper.show();
		});

		$(document).on('xylusec_collection_changed', function (e, col) {
			if (gridWrapper.is(':visible')) {
				triedPastEvents = false;
				isPastMode = false;
				gridWrapper.find('.xylusec-past-events-header').hide();
				fetchEvents(true);
			}
		});
	});
	/** grid view js end */


	/** row view js start */
	jQuery(document).ready(function ($) {
		const calendarWrapper = $('#xylusec-calendar');
		const rowWrapper = $('#xylusec-row-view-container');

		let rowPage = 1;
		let rowKeyword = '';
		let isLoading = false;
        let triedPastEvents = false;
        let isPastMode = false;

		function fetchRowEvents(reset = false, past = false) {
			if (isLoading) return;

			isLoading = true;
			$('#load-more-row-events').hide();
			$('.xylusec-load-spinner').show();

			$.ajax({
				url: xylusec_ajax.ajaxurl,
				type: 'POST',
				data: {
					action: 'xylusec_load_more_row_events',
					paged: reset ? 1 : rowPage,
					keyword: rowKeyword,
					nonce: xylusec_ajax.nonce,
					shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
                    past: (past || isPastMode) ? 1 : 0,
					category: activeFilters.category.join(','),
					tag: activeFilters.tag.join(','),
					venue: activeFilters.venue.join(','),
					organizer: activeFilters.organizer.join(','),
					collection: activeFilters.collection.join(','),
					day: activeFilters.day.join(','),
					time: activeFilters.time.join(','),
					date_from: activeFilters.date_from,
					date_to: activeFilters.date_to
				},
				success: function (response) {
					if (reset) {
						$('.xylusec-event-row-container').html(response);
						rowPage = 2; // Set to page 2 after reset
                        if (past) {
                            rowWrapper.find('.xylusec-past-events-header').css('display', 'flex');
                            isPastMode = true;
                        } else {
                            rowWrapper.find('.xylusec-past-events-header').hide();
                        }
					} else {
						$('.xylusec-event-row-container').append(response);
						rowPage++;
					}

					if (!response.trim()) {
						if (!past && !triedPastEvents && reset) {
                            triedPastEvents = true;
                            isLoading = false; // Reset lock to allow the fallback request
                            fetchRowEvents(true, true);
                        } else {
                            $('#load-more-row-events').hide();
						    $('.xylusec-no-events').show();
                        }
					} else {
						$('.xylusec-no-events').hide();
						if (response.indexOf('xylusec-last-page-item') !== -1) {
							$('#load-more-row-events').hide();
						} else {
							$('#load-more-row-events').show();
						}
					}
					isLoading = false;
					$('.xylusec-load-spinner').hide();
				}
			});
		}

		// Load more row events
		$('#load-more-row-events').on('click', function () {
            triedPastEvents = isPastMode;
			fetchRowEvents(false);
		});

		// Search row events
		$('#xylusec-search-events').on('click', function () {
			if ($('.fc-button-row').hasClass('fc-active')) {
				rowKeyword = $('#xylusec-search').val().trim();
                triedPastEvents = false;
                isPastMode = false;
                rowWrapper.find('.xylusec-past-events-header').hide();
				fetchRowEvents(true);
			}
		});

		// Show Row View
		$('.fc-button-row').on('click', function () {
			$('#xylusec-calendar, #xylusec-grid-view-container, #xylusec-grid-staggered-view-container, #xylusec-slider-view-container, #xylusec-slider-past-header').hide();
			rowWrapper.show();
			rowKeyword = $('#xylusec-search').val().trim();
            triedPastEvents = false;
            isPastMode = false;
            rowWrapper.find('.xylusec-past-events-header').hide();
			fetchRowEvents(true); // This will reset to page 1
		});

		// Back to Month View
		$('.fc-button-month').on('click', function () {
			$('#xylusec-grid-view-container, #xylusec-row-view-container, #xylusec-grid-staggered-view-container, #xylusec-slider-view-container, #xylusec-slider-past-header').hide();
			calendarWrapper.show();
		});

		$(document).on('xylusec_collection_changed', function (e, col) {
			if (rowWrapper.is(':visible')) {
				triedPastEvents = false;
				isPastMode = false;
				rowWrapper.find('.xylusec-past-events-header').hide();
				fetchRowEvents(true);
			}
		});

		// Mini Calendar Widget initialization
		const miniCalendarEl = document.getElementById('xylusec-mini-calendar-widget');
		if (miniCalendarEl) {
			const weekStart = parseInt(xylusec_ajax?.xylusec_options?.xylusec_week_start ?? 0);
			const hideTime = xylusec_ajax?.xylusec_options?.xylusec_hide_time === 'yes';
			const i18n = xylusec_ajax?.i18n || {};
			const FC = window.XylusecFullCalendar || window.FullCalendar;
			var miniCalendar = new FC.Calendar(miniCalendarEl, {
				initialView: 'dayGridMonth',
				locale: xylusec_ajax?.locale || 'en',
				firstDay: weekStart,
				displayEventTime: !hideTime,
				eventDisplay: 'auto',
				headerToolbar: {
					left: 'prev',
					center: 'title',
					right: 'next'
				},
				buttonHints: {
					prev: i18n.prev || 'Previous',
					next: i18n.next || 'Next'
				},
				height: 'auto',
				fixedWeekCount: false,
				dayHeaderContent: function (arg) {
					return arg.text.substring(0, 2);
				},
				events: function (fetchInfo, successCallback, failureCallback) {
					const startTimestamp = Math.floor(fetchInfo.start.getTime() / 1000);
					const endTimestamp = Math.floor((fetchInfo.end.getTime() - 1) / 1000);
					$.ajax({
						url: xylusec_ajax.ajaxurl,
						data: {
							action: 'xylusec_get_events',
							start: startTimestamp,
							end: endTimestamp,
							nonce: xylusec_ajax.nonce,
							shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts)
						},
						type: 'GET',
						success: function (response) {
							successCallback(response);
						},
						error: function (error) {
							failureCallback(error);
						}
					});
				},
				dateClick: function (info) {
					// Highlight selected date
					$('#xylusec-mini-calendar-widget .fc-daygrid-day').removeClass('xylusec-active-date');
					$(info.dayEl).addClass('xylusec-active-date');

					// Fetch events for this specific date
					fetchMiniEvents(info.dateStr, info.dateStr, false);
				},
				datesSet: function (info) {
					const activeDate = info.view.currentStart;
					const now = new Date();

					const isActiveMonthCurrent = (activeDate.getFullYear() === now.getFullYear() && activeDate.getMonth() === now.getMonth());

					let dateStr;

					if (isActiveMonthCurrent) {
						const year = now.getFullYear();
						const month = String(now.getMonth() + 1).padStart(2, '0');
						const day = String(now.getDate()).padStart(2, '0');
						dateStr = `${year}-${month}-${day}`;
					} else {
						const year = activeDate.getFullYear();
						const month = String(activeDate.getMonth() + 1).padStart(2, '0');
						dateStr = `${year}-${month}-01`;
					}

					setTimeout(() => {
						$('#xylusec-mini-calendar-widget .fc-daygrid-day').removeClass('xylusec-active-date');
						$(`#xylusec-mini-calendar-widget .fc-daygrid-day[data-date="${dateStr}"]`).addClass('xylusec-active-date');
					}, 50);

					fetchMiniEvents(dateStr, dateStr, true);
				}
			});
			miniCalendar.render();
		}

		function fetchMiniEvents(dateFrom, dateTo, isMonthLoad = false) {
			const container = $('.xylusec-mini-event-row-container');
			const spinner = $('.xylusec-mini-spinner-main');
			const noEvents = $('.xylusec-mini-no-events');
			const i18n = xylusec_ajax?.i18n || {};

			spinner.show();
			noEvents.hide();

			if (isMonthLoad) {
				container.html('<div class="xylusec-mini-placeholder-message">' + (i18n.loading_month || 'Loading events for this month...') + '</div>');
			} else {
				const loadingDateMsg = (i18n.loading_date || 'Loading events for %s...').replace('%s', dateFrom);
				container.html('<div class="xylusec-mini-placeholder-message">' + loadingDateMsg + '</div>');
			}

			$.ajax({
				url: xylusec_ajax.ajaxurl,
				type: 'POST',
				data: {
					action: 'xylusec_load_more_row_events',
					paged: 1,
					nonce: xylusec_ajax.nonce,
					shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
					date_from: dateFrom,
					date_to: dateTo
				},
				success: function (response) {
					spinner.hide();
					if (response.trim()) {
						container.html(response);
						container.find('.xylusec-load-more-wrap').hide();
					} else {
						container.html('');
						if (isMonthLoad) {
							noEvents.text(i18n.no_events_month || 'No events available for this month.');
						} else {
							noEvents.text(i18n.no_events_date || 'No events available on this date.');
						}
						noEvents.show();
					}
				},
				error: function () {
					spinner.hide();
					container.html('<div class="xylusec-mini-placeholder-message">' + (i18n.error_loading || 'Error loading events. Please try again.') + '</div>');
				}
			});
		}

		// Make entire mini event row card clickable
		$(document).on('click', '.xylusec-mini-events-list .xylusec-event-row', function (e) {
			if ($(e.target).is('a') || $(e.target).closest('a').length) {
				return;
			}
			const link = $(this).find('.xylusec-event-title a').attr('href');
			if (link) {
				window.location.href = link;
			}
		});
	});
	/** row view js end */

	/** staggered view start */
	jQuery(document).ready(function ($) {
		const staggeredWrapper = $('#xylusec-grid-staggered-view-container');
		const calendarWrapper = $('#xylusec-calendar');

		let staggeredPage = 1;
		let staggeredKeyword = '';
		let isLoadingStaggered = false;
        let triedPastEvents = false;
        let isPastMode = false;

		var $grid = $('.xylusec-event-grid-staggered-container').masonry({
			itemSelector: '.xylusec-event-card-staggered',
			percentPosition: true
		});

		function fetchStaggeredEvents(reset = false, past = false) {
			if (isLoadingStaggered) return;

			isLoadingStaggered = true;
			$('#load-more-grid-staggered-events').hide();
			$('.xylusec-load-spinner').show();

			$.ajax({
				url: xylusec_ajax.ajaxurl,
				type: 'POST',
				data: {
					action: 'xylusec_load_more_staggered_events',
					paged: reset ? 1 : staggeredPage,
					keyword: staggeredKeyword,
					nonce: xylusec_ajax.nonce,
					shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
                    past: (past || isPastMode) ? 1 : 0,
					category: activeFilters.category.join(','),
					tag: activeFilters.tag.join(','),
					venue: activeFilters.venue.join(','),
					organizer: activeFilters.organizer.join(','),
					collection: activeFilters.collection.join(','),
					day: activeFilters.day.join(','),
					time: activeFilters.time.join(','),
					date_from: activeFilters.date_from,
					date_to: activeFilters.date_to
				},
				success: function (response) {
					if (reset) {
						$('.xylusec-event-grid-staggered-container').html(response);
						$grid.masonry('reloadItems').masonry();
						staggeredPage = 2;
                        if (past) {
                            staggeredWrapper.find('.xylusec-past-events-header').css('display', 'flex');
                            isPastMode = true;
                        } else {
                            staggeredWrapper.find('.xylusec-past-events-header').hide();
                        }
					} else {
						var $items = $(response);
						$('.xylusec-event-grid-staggered-container').append($items);
						$grid.masonry('appended', $items);
						staggeredPage++;
					}

					if (!response.trim()) {
						if (!past && !triedPastEvents && reset) {
                            triedPastEvents = true;
                            isLoadingStaggered = false; // Reset lock to allow the fallback request
                            fetchStaggeredEvents(true, true);
                        } else {
                            $('#load-more-grid-staggered-events').hide();
						    $('.xylusec-no-events').show();
                        }
					} else {
						$('.xylusec-no-events').hide();
						if (response.indexOf('xylusec-last-page-item') !== -1) {
							$('#load-more-grid-staggered-events').hide();
						} else {
							$('#load-more-grid-staggered-events').show();
						}
					}
					isLoadingStaggered = false;
					$('.xylusec-load-spinner').hide();
				}
			});
		}

		// Load more
		$('#load-more-grid-staggered-events').on('click', function () {
            triedPastEvents = isPastMode;
			fetchStaggeredEvents(false);
		});

		// Search
		$('#xylusec-search-events').on('click', function () {
			if ($('.fc-button-staggered').hasClass('fc-active')) {
				staggeredKeyword = $('#xylusec-search').val().trim();
                triedPastEvents = false;
                isPastMode = false;
                staggeredWrapper.find('.xylusec-past-events-header').hide();
				fetchStaggeredEvents(true);
			}
		});

		// Show Staggered View
		$('.fc-button-staggered').on('click', function () {
			$('#xylusec-calendar, #xylusec-grid-view-container, #xylusec-row-view-container, #xylusec-slider-view-container, #xylusec-slider-past-header').hide();
			staggeredWrapper.show();
			staggeredKeyword = $('#xylusec-search').val().trim();
            triedPastEvents = false;
            isPastMode = false;
            staggeredWrapper.find('.xylusec-past-events-header').hide();
			fetchStaggeredEvents(true);
		});

		// Month View
		$('.fc-button-month').on('click', function () {
			$('#xylusec-grid-view-container, #xylusec-row-view-container, #xylusec-slider-view-container, #xylusec-grid-staggered-view-container, #xylusec-slider-past-header').hide();
			calendarWrapper.show();
		});

		$(document).on('xylusec_collection_changed', function (e, col) {
			if (staggeredWrapper.is(':visible')) {
				triedPastEvents = false;
				isPastMode = false;
				staggeredWrapper.find('.xylusec-past-events-header').hide();
				fetchStaggeredEvents(true);
			}
		});
	});
	/** staggered view end */

	/** slider view start */
	jQuery(document).ready(function ($) {
		const wrapper = $('.xylusec-event-slider-container');
		const sliderContainer = $('#xylusec-slider-view-container');
		let slideIndex = 0;
		let page = 1;
		let isLoading = false;
		let noMoreEvents = false;
		let sliderKeyword = ($('#xylusec-search').val() || '').trim();
        let triedPastEvents = false;
        let isPastMode = false;

		// Load events by AJAX
		function fetchSlides(reset = false, past = false) {
			if (isLoading) return;
			isLoading = true;
			if (reset) {
				$('.xylusec-load-spinner').show();
				$('.xylusec-slider-arrow-main').hide();
				$('.xylusec-event-slider-container').hide();
			}

			$.ajax({
				url: xylusec_ajax.ajaxurl,
				type: 'POST',
				data: {
					action: 'xylusec_load_more_slider_events',
					paged: (reset ? 1 : page),
					keyword: sliderKeyword,
					nonce: xylusec_ajax.nonce,
					shortcode_atts: JSON.stringify(xylusec_ajax.shortcode_atts),
                    past: (past || isPastMode) ? 1 : 0,
					category: activeFilters.category.join(','),
					tag: activeFilters.tag.join(','),
					venue: activeFilters.venue.join(','),
					organizer: activeFilters.organizer.join(','),
					collection: activeFilters.collection.join(','),
					day: activeFilters.day.join(','),
					time: activeFilters.time.join(','),
					date_from: activeFilters.date_from,
					date_to: activeFilters.date_to
				},
				success: function (resp) {
					const trimmed = $.trim(resp);

					if (reset) {
						if (trimmed) {
							wrapper.html(trimmed);
							slideIndex = 0;
							page = 2;
							noMoreEvents = false;
                            if (past) {
                                $('#xylusec-slider-past-header, #xylusec-slider-past-header .xylusec-past-events-header').css('display', 'flex');
                                isPastMode = true;
                            } else {
                                $('#xylusec-slider-past-header, #xylusec-slider-past-header .xylusec-past-events-header').hide();
                            }

							wrapper.find('.xylusec-slider-slide')
								.removeClass('active')
								.eq(0).addClass('active');
							$('.xylusec-no-events').hide();

							$('.xylusec-event-slider-container').show();
							$('.xylusec-slider-arrow-main').show();
						} else {
                            if (!past && !triedPastEvents) {
                                triedPastEvents = true;
                                isLoading = false; // Allow second request
                                fetchSlides(true, true);
                                return;
                            }
							wrapper.html('');
							page = 1;
							noMoreEvents = true;
							$('.xylusec-event-slider-container').hide();
							$('.xylusec-slider-arrow-main').hide();
							$('.xylusec-no-events').show();

						}
					}
					else if (trimmed) {
						wrapper.append(trimmed);
						page++;
					}
					else {
						noMoreEvents = true;
					}
					isLoading = false;
					$('.xylusec-load-spinner').hide();
				}
			});
		}

		// Show slide by index
		function showSlide(index) {
			const slides = $('.xylusec-slider-slide');
			if (!slides.length) return;

			if (index === slides.length - 1 && !noMoreEvents) {
				fetchSlides(false);
			}

			if (index >= slides.length) {
				index = 0;
			}
			if (index < 0) index = 0;

			slideIndex = index;
			$('.xylusec-slider-slide').removeClass('active').eq(index).addClass('active');
		}

		// Append arrow buttons if not exists
		if (!$('.xylusec-slider-arrow').length) {
			sliderContainer.prepend(
				'<div class="xylusec-slider-arrow-main">' +
				'<div><span class="xylusec-event-button xylusec-slider-arrow left">&#10094;</span></div>' +
				'<div><span class="xylusec-event-button xylusec-slider-arrow right">&#10095;</span></div>' +
				'</div>'
			);
		}

		// Manual navigation
		$('.xylusec-slider-arrow.left').on('click', () => showSlide(slideIndex - 1));
		$('.xylusec-slider-arrow.right').on('click', () => showSlide(slideIndex + 1));

		setInterval(() => {
			showSlide(slideIndex + 1);
		}, 5000);

		// Show slider view
		$('.fc-button-slider').on('click', function () {
			$('#xylusec-calendar, #xylusec-grid-view-container, #xylusec-row-view-container, #xylusec-grid-staggered-view-container').hide();
			sliderContainer.show();
			sliderKeyword = $('#xylusec-search').val().trim();
            triedPastEvents = false;
            isPastMode = false;
            $('#xylusec-slider-past-header, #xylusec-slider-past-header .xylusec-past-events-header').hide();
			fetchSlides(true);
		});

		// Search row events
		$('#xylusec-search-events').on('click', function () {
			if ($('.fc-button-slider').hasClass('fc-active')) {
				sliderKeyword = $('#xylusec-search').val().trim();
                triedPastEvents = false;
                isPastMode = false;
                $('#xylusec-slider-past-header, #xylusec-slider-past-header .xylusec-past-events-header').hide();
				fetchSlides(true);
			}
		});

		// Back to month view
		$('.fc-button-month').on('click', function () {
			sliderContainer.hide();
            $('#xylusec-slider-past-header').hide();
			$('#xylusec-calendar').show();
		});

		$(document).on('xylusec_collection_changed', function (e, col) {
			if (sliderContainer.is(':visible')) {
				triedPastEvents = false;
				isPastMode = false;
				$('#xylusec-slider-past-header, #xylusec-slider-past-header .xylusec-past-events-header').hide();
				fetchSlides(true);
			}
		});
	});
	/** slider view end */

	jQuery(document).ready(function ($) {
		$(document).on('click', '.fc-timeGridWeek-button', function () {
			setTimeout(() => {
				$('#xylusec-calendar').css({
					display: 'block',
					minHeight: '500px'
				});
				calendar.updateSize(); // Ensures layout recalculates
			}, 100);
		});
	});

	$('.xylusec-c-button').on('click', function () {
		$('.fc-button').removeClass('fc-active');
		$(this).addClass('fc-active');
	});

})(jQuery);


