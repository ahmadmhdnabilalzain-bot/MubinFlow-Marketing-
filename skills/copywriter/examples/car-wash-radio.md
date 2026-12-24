# Worked example: a timed spot, route said twice (invented client)

Method: [radio](../playbooks/radio-copy.md), steps 6a and 11a. Client:
Nahar Car Wash, Ajman. Flight 1 to 14 February 2027. All invented. Radio
is not a service we sell; this shows the method only.

## Notes (step 11a)

The flight touches the start of Ramadan 2027, expected about 8 February
(by moon sighting). Read for the period in the [seasonal playbook](
../playbooks/seasonal-copy.md): from day one, drivers listen after
iftar, so the evening slot replaces morning drive time and the tone is
warm and unhurried. Changed hours: the wash is open 9 pm to 1 am.
Arabic: unreviewed by a person; checked by automated readers, and the
digit and direction script run, dated.

## English :30, 40 spoken words

```
SFX: spray hiss, 1 second.
ANNOUNCER: Your car waited all day. After iftar, so does Nahar Car Wash.
  Open nine to one at night. A full wash, inside and out, while you
  breathe out. Search Nahar Car Wash.
SFX: brush, then a door closing.
ANNOUNCER: Nahar Car Wash, Ajman. Search Nahar Car Wash.
```

## Arabic :30

```
SFX: صوت الرذاذ، ثانية.
المذيع: سيارتك انتظرت طوال النهار. وبعد الإفطار، مغسلة نهار تنتظرك.
  نفتح من التاسعة مساءً حتى الواحدة ليلاً. غسيل كامل، من الداخل
  والخارج. ابحث عن مغسلة نهار.
المذيع: مغسلة نهار، عجمان. ابحث عن مغسلة نهار.
```

## The count

`node scripts/radio-check.mjs spot.txt "Nahar Car Wash" 30` gives:
words 40 of an aim of 65, route 4, said at least twice, no other route.
The route is the same name in the body and the tag: no number, no
address. The :15 cut keeps the name once plus the tag. The short read leaves
room for the pauses a Ramadan evening asks for.
