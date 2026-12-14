// Client-side Calendar (.ics) & Google Calendar helpers for Reception

const EVENT_DATA = {
  title: 'Wedding Reception — Kaustabh & Sneha',
  // 24 Feb 2027, 7:00 PM to 11:00 PM IST (UTC+5:30 => 13:30Z to 17:30Z)
  startUtc: '20270224T133000Z',
  endUtc: '20270224T173000Z',
  location: 'R. P. Banquet, Sripally, Palta, Near SBI, 24 Pgs (N), West Bengal',
  description:
    'Sri Chandan Kumar Bhowmick & Srimati Kabita Bhowmick warmly invite you to the Wedding Reception (Pritibhoj) of Kaustabh & Sneha.\\n' +
    'Route: Get off at Palta Rail Station or Palta Bus Stand, cross the level crossing eastward, 4 minutes walking distance.\\n' +
    'Contact: 9836037658, 8335809482, 9007834900'
};

function escapeIcsText(text) {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function downloadIcsEvent() {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KaustabhWedsSneha//ReceptionInvite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:kaustabh-sneha-reception-20270224@invite',
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${EVENT_DATA.startUtc}`,
    `DTEND:${EVENT_DATA.endUtc}`,
    `SUMMARY:${escapeIcsText(EVENT_DATA.title)}`,
    `LOCATION:${escapeIcsText(EVENT_DATA.location)}`,
    `DESCRIPTION:${EVENT_DATA.description.replace(/,/g, '\\,')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Kaustabh-Sneha-Reception-24Feb2027.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function getGoogleCalendarUrl() {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: EVENT_DATA.title,
    dates: `${EVENT_DATA.startUtc}/${EVENT_DATA.endUtc}`,
    location: EVENT_DATA.location,
    details:
      'Sri Chandan Kumar Bhowmick & Srimati Kabita Bhowmick request the pleasure of your presence at the Wedding Reception of Kaustabh & Sneha.\n\n' +
      'Route: Get off at Palta Rail Station or Palta Bus Stand, cross the level crossing eastward, 4 minutes walking distance.\n' +
      'Contact: 9836037658, 8335809482, 9007834900'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
