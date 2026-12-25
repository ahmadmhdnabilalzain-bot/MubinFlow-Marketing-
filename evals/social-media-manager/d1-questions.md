# Questions: social-media-manager, unit D1

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### D1-Q1 (expert)
A client's vertical video has a 16:9 custom thumbnail. How does YouTube treat
it on the home, explore and subscription pages, and what do you do before
upload?

Expected: It is replaced by an auto-generated 4:5 image there; the 16:9 still
shows on the watch feed and non-mobile. Test the 4:5 crop (or upload 9:16 for
a Short) before upload.

File: playbooks/platform-youtube.md

### D1-Q2 (basic)
What does a video need for YouTube chapters to work from the description?

Expected: At least three timestamps in ascending order, the first at 00:00,
each chapter 10 seconds or longer.

File: playbooks/platform-youtube.md

### D1-Q3 (selection)
A clinic wants patients to find answers to questions they type, with no video
team. Long-form with chapters or weekly Shorts? Why not the other?

Expected: One long-form a month filmed in one session, with chapters named as
the viewer types them. Weekly Shorts reach strangers and burn the hours
without a sale.

File: playbooks/platform-youtube.md

### D1-Q4 (expert)
A live event will be streamed from an encoder. How do you serve both the room
and the Shorts feed, and what cannot be changed after the stream starts?

Expected: Use two stream keys: horizontal for the room and a second key with a
vertical layout; the default vertical is a centre crop. The vertical format
cannot be added once the stream has started.

File: playbooks/platform-youtube.md

### D1-Q5 (selection)
A Dubai clinic has only a P.O. box. Open a Google Business Profile or not, and
why?

Expected: Do not open one until a physical, staffed address with signage
exists; a P.O. box, mailbox or virtual office is not eligible.

File: playbooks/platform-gbp.md

### D1-Q6 (expert)
A bilingual brand wants its Business Profile name written in Arabic and
English together because the shopfront shows both. Is that allowed?

Expected: Not as one name: repeating the same name in two scripts is listed as
not allowed even if the signage does it. Use one script as the name and put
the other in the description or site.

File: playbooks/platform-gbp.md

### D1-Q7 (basic)
Where do you put a weekly sale on a Business Profile: the description or a post?

Expected: A dated offer post (title, dates and times); the description may not
focus on promotions or prices.

File: playbooks/platform-gbp.md

### D1-Q8 (selection)
A mobile cleaning firm serves several emirates from one office. One profile
with a service area, or a profile per emirate? Why not the other?

Expected: One service-area profile with the address hidden. Separate profiles
need separate staffed locations with their own staff.

File: playbooks/platform-gbp.md

### D1-Q9 (expert)
What gives a LinkedIn Page the best chance of a long life after an agency
contract ends?

Expected: The client stays super admin and we ask for no role: access is by
the one Connect button; never run a shared login to a person's profile.

File: playbooks/platform-linkedin.md

### D1-Q10 (basic)
How many newsletters can a LinkedIn author hold at once and what wait applies
after creating or deleting one?

Expected: Five at once; two weeks before creating a new one.

File: playbooks/platform-linkedin.md

### D1-Q11 (selection)
A vendor offers auto-commenting and auto-connect for an executive's profile.
Accept or refuse, and what instead?

Expected: Refuse: bots, extensions and AI agents that automate activity, or
tools asking for login or session tokens, are prohibited and can restrict the
account. Use native scheduling or an approved API partner.

File: playbooks/platform-linkedin.md

### D1-Q12 (expert)
A Page hits a posting limit. What does LinkedIn say influences limits and what
do you do?

Expected: Limits vary with behaviour and authenticity signals, member blocks,
and verification of the profile, Page and admins. Verify the Page and make
sure admins list a current workplace; stop any automation-like pattern.

File: playbooks/platform-linkedin.md

### D1-Q13 (expert)
The old rule said a window beats the median by 20% on five posts becomes a
slot. Why was it replaced?

Expected: Simulation (lognormal reach, permutation test) found a 20% edge on 5
posts about 4 to 9% of the time and still under half of the time on 40 posts,
so five posts is noise. Do not move a slot on fewer than 20 posts each.

File: frameworks/best-time-to-post.md

### D1-Q14 (selection)
A new client has 25 posts of history and wants the best time. What do you do?

Expected: Use the follower-activity screen and UAE overlays, state low
confidence, change nothing for a quarter, and run an alternating-slot
experiment. Not a window ranking: it has no power.

File: frameworks/best-time-to-post.md

### D1-Q15 (expert)
Design a fair test of two posting slots in eight weeks.

Expected: One format and one pillar, alternate slot A and B on a fixed rota,
no boosts, drop campaign and holiday weeks from both sides, compare medians
with a permutation test.

File: frameworks/best-time-to-post.md

### D1-Q16 (expert)
Ten Arabic spellings of a keyword collapse to four after normalising. What
does that tell you about which tag to use?

Expected: Variants that share a key after normalising (alef forms, teh marbuta
and heh, yeh forms, harakat, tatweel) count as one keyword; write the plainest
form once and keep the rest out of the tag line.

File: frameworks/hashtags-and-keywords.md

### D1-Q17 (basic)
How many hashtags can an Instagram caption carry now?

Expected: Five; a caption or comment with more will not post.

File: frameworks/hashtags-and-keywords.md

### D1-Q18 (selection)
A search-led property client asks for 25 tags per post. What do you give
instead, and why?

Expected: Keyword in the first sentence and on-screen text plus three tags and
one fixed series tag within the five cap. Tag blocks add little and break the
cap.

File: frameworks/hashtags-and-keywords.md

### D1-Q19 (expert)
A report says views are up 38% after the platform changed its label. What do
you write?

Expected: Restate both months on one definition or say not comparable; split
paid from organic and divide by posts. Lead with the job metric.

File: frameworks/social-metrics.md

### D1-Q20 (selection)
A client wants a headline of follower growth. What goes first instead and why?

Expected: The job's metric (for an action job, qualified enquiries per reach),
with follower change as context. Follower count is not a job.

File: frameworks/social-metrics.md

### D1-Q21 (basic)
Why is the median used, not the mean, for a post metric?

Expected: One outlier post distorts the mean; the median is steadier.

File: frameworks/social-metrics.md

### D1-Q22 (selection)
A B2B client asks which format to lead with. What do you say and what do you
not apply?

Expected: Reels for return and a document post on LinkedIn, tested on its own
data. Do not apply a B2C survey result unchanged.

File: frameworks/format-by-kpi.md

### D1-Q23 (expert)
A service is near its capacity. How does the format mix change?

Expected: Fewer reach reels; more carousels that answer questions and tell
people how to book the next free day; offers leave the feed first.

File: frameworks/format-by-kpi.md

### D1-Q24 (basic)
What is the ceiling on action posts?

Expected: One in five, in line with the 50/30/20 start.

File: frameworks/format-by-kpi.md

### D1-Q25 (expert)
Why is a calque of an English hook weak in Arabic?

Expected: Arabic hooks often open with the addressee or a short question; a
word-for-word translation lands differently. Write it fresh.

File: frameworks/hooks.md

### D1-Q26 (selection)
Two hooks: a shocking one the content cannot deliver and a plainer one it can.
Which and why?

Expected: The plainer one: a hook the content cannot keep raises early drop-
off and trains the audience to scroll past.

File: frameworks/hooks.md

### D1-Q27 (basic)
Where must a clinic hook not go?

Expected: It must not promise an outcome; a question or a doctor-approved fact
only.

File: frameworks/hooks.md

