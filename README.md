# Easy Events Calendar

**Easy Events Calendar** is a powerful, modern, and flexible WordPress event management and calendar plugin. Create and manage internal events (`eec_events`) or display events imported from third-party plugins in a unified, responsive, and customizable calendar with multiple layout options.

📅 **Supports Events Imported From:**
- Internal Events (`eec_events` custom post type)
- Import Eventbrite Events
- Import Social Events (Facebook Events)
- Import Meetup Events
- WP Event Aggregator
- EventON
- Events Manager

🎨 **Available Views:**
- **Calendar View** – Full interactive month/week/day/list calendar layout.
- **Grid View** – Card-style event listings with responsive grid.
- **List View** – Clean listing format for upcoming events.
- **Row View** – Horizontal list view of upcoming events.
- **Staggered View (Masonry)** – Pinterest-style layout with dynamic heights.
- **Slider View** – Interactive event carousel slider.
- **Mini Calendar** – Compact sidebar calendar view and widget.

---

## ✨ Features

- **Internal Event Management:** Create and manage events directly in WordPress with Categories, Tags, Collections, Venues, and Organizers.
- **Advanced Recurring Events:** Daily, Weekly, Monthly, and Yearly schedules with automatic future event instance generation.
- **Smart Event Discovery (AJAX):** Real-time filtering by Category, Tag, Collection, Venue, Organizer, Date Range, Day, and Time without page reloads (`[eec_events_discovery]`).
- **Single Event Page:** Full event details, featured image, date badge, Event Location Map (with lat/long & address fallback), Related Events, and social sharing.
- **Calendar Export & Sync:** "Add to Calendar" buttons (Google Calendar, Yahoo Calendar, `.ics` download) and a Master iCal Feed URL.
- **Flexible Display Controls:**
  - **Hide Time** option to display only dates across the calendar, widgets, lists, and single event page.
  - **Event Slug** setting to customize the event permalink slug (default: `eec-event`).
  - **Direct Link to Source** option to link directly to Eventbrite, Meetup, Facebook, etc.
  - **Hide Header** option for minimal calendar embeds.
  - **Past Events** fallback option when no upcoming events are available.
- **Widgets, Gutenberg Block & Elementor Support:** Multiple widget styles, Gutenberg block, and shortcodes (`[easy_events_calendar]`, `[eec_events_discovery]`, `[easy_event_calendar_mini]`).

---

## 🚀 Installation

1. Upload the plugin to the `/wp-content/plugins/` directory.
2. Activate the plugin via **Plugins > Installed Plugins**.
3. Go to **Easy Events Calendar > Settings** to configure options.
4. Use `[easy_events_calendar]`, `[eec_events_discovery]`, or `[easy_event_calendar_mini]` in any page, post, or widget.

---

## 🔧 Plugin Settings

- **Event Source** (Internal `eec_events` or third-party event plugins)
- **Default View** (Month, Week, Day, List, Grid, Row, Masonry, Slider)
- **Hide Header**
- **Direct Link to Source**
- **Hide Time** (Display only dates without time)
- **Event Slug** (Default: `eec-event`)
- **Show Filters Bar** & individual filter field toggles (Category, Tag, Venue, Organizer, Collection, Day, Time, Date From, Date To)
- **Events Per Page**
- **Load More Button Text**
- **View Details Button Text**
- **Week Starts On**
- **Master iCal Feed URL**
- **Appearance Colors** (Primary Brand Color, Button Background Color, Button Text Color, Event Title Color)

---

## ❓ FAQ

### Which plugins are supported as event sources?
You can use the built-in **Easy Events** custom post type (`eec_events`), or connect:
- Import Eventbrite Events
- Import Social Events
- Import Meetup Events
- WP Event Aggregator
- EventON
- Events Manager

### Can I customize the appearance and event URLs?
Yes, you can customize brand colors, button labels, layout views, hide event times, enable direct source links, and change the event URL slug from General Settings.

### How do I display the calendar or discovery view?
Use `[easy_events_calendar]` for the calendar, `[eec_events_discovery]` for AJAX-powered event discovery, or `[easy_event_calendar_mini]` for the Mini Calendar.

---

## 🗒️ Changelog

### 1.2.0
- Added "All Day Event" option for events across the admin editor and all frontend views.
- Added "Time Format" (12-Hour / 24-Hour) option in General Settings.
- Fixed single event description to use `the_content()` for Elementor, blocks, and shortcode support.
- Fixed FullCalendar script conflict with third-party FullCalendar plugins.
- Fixed missing datepicker navigation arrow icons and added calendar navigation translation support.

### 1.1.9
- Fixed Mini Calendar not loading due to `hideTime` JavaScript ReferenceError.

### 1.1.8
- Added "Hide Time" option to hide event time across all views.
- Added "Event Slug" option to customize event URLs.

### 1.1.7
- Fixed recurring event dates in widgets and long text overflow in the event description.
- Added date range display support in the single event header for multi-day events.
- Added compatibility support for WordPress 7.2.

### 1.1.6
- Fixed duplicate map display issue on the single event details page.
- Improved map location accuracy with latitude/longitude support and address fallback.

### 1.1.5
- Added Direct link option in "View Details" button.
- Improved sanitization for comma-separated taxonomy slugs.

### 1.1.4
- Added Event location map on the event details page.

### 1.0.0
- Initial release with Calendar, Grid, Row, and Staggered (Masonry) views.

---

## 📄 License

GPLv2 or later  
https://www.gnu.org/licenses/gpl-2.0.html

---

## 🧠 Credits

Crafted with ❤️ by [Xylus Themes](https://xylusthemes.com)
