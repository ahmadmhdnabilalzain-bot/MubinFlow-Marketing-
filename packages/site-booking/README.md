# site-booking

Booking for a client's website: free slots inside the client's hours
(UAE working week, time zone fixed to UTC+4), no double booking, a
confirmation in English or Arabic with a change and a cancel link, and a
named hold when the client's calendar will not take a write.

A calendar connector keeps our booking id on the event, so a repeated
write or cancel changes nothing.

The calendar is a port (`CalendarPort`); the package owns none. The
recorded calendar (`recordedCalendar`) stands in until a real one is
connected. No price is shown or stored.
