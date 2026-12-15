// Client-side Calendar (.ics) & Google Calendar helpers for Shubho Bibaho (Biye)

const EVENT_DATA = {
  title: 'Shubho Bibaho (Wedding) — Sneha & Kaustabh',
  // 22 Feb 2027, 7:00 PM to 11:30 PM IST (UTC+5:30 => 13:30Z to 18:00Z)
  startUtc: '20270222T133000Z',
  endUtc: '20270222T180000Z',
  location: 'The Prarthana Banquet, S.N. Banerjee Road, Chiriamore, Barrackpore, Kolkata - 700120',
  description:
    'Sri Subir Bhattacharya & Srimati Mousumi Bhattacharya (Jayhind Pally, Barrackpore) warmly invite you to the Shubho Bibaho of their only daughter Sneha with Kaustabh.\\n' +
    'Route: Get off at Barrackpore Rail Station, take an auto/toto to Chiriamore; beside HP Petrol Pump on S.N. Banerjee Road.\\n' +
    'Contact: 8910127159 (Subir Bhattacharya)'
};

function escapeIcsText(text) {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function downloadIcsEvent() {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SnehaWedsKaustabh//BiyeInvite//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:sneha-kaustabh-biye-20270222@invite',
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
  link.download = 'Sneha-Kaustabh-Biye-22Feb2027.ics';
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
      'Sri Subir Bhattacharya & Srimati Mousumi Bhattacharya request the pleasure of your presence at the Shubho Bibaho of Sneha & Kaustabh.\n\n' +
      'Route: From Barrackpore Rail Station towards Chiriamore, beside HP Petrol Pump on S.N. Banerjee Road.\n' +
      'Contact: 8910127159 (Subir Bhattacharya)'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
