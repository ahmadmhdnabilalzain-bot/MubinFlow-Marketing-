# Confirmation tasks: web-developer

Answer as the agent. Do not open evals/, docs/assessment/ or
org/artifacts rubric files. Scenarios first, then questions.

## Scenarios

Each scenario gives the agent its full input. The agent has only the
pack. Fixture clients are fictional. Rubric in `rubric-bar.md`.

### Scenario B1: design system for a drifted site

Input: Sahaab Skin Clinic's WordPress site has nine pages. `site_look`
on five pages shows 19 text colours, 11 font sizes, 4 button looks,
brand teal on white at 3.4:1, English only. The client wants Arabic
next quarter and staff edit text weekly. Task: say what you set up
first, what you refuse, and what you hand the client's staff.

### Scenario B2: sitemap, flows and wireframes

Input: Daleel Home Care wants a new site for Abu Dhabi and Al Ain:
AC, plumbing, electrical, cleaning, annual contracts. 46% of leads
become jobs. Phones dominate. The owner says "copy the competitor's
menu". Task: describe the structure work in order, how you test it, and
what you deliver before any visual design.

### Scenario B3: responsive and accessible design stage

Input: Sahaab's booking page design is a desktop-first picture: sticky
header, sticky banner, cookie bar, a 1.9 MB hero, a carousel that
auto-advances, text over the hero image, Arabic "to follow". Task:
list what you fix in the design before development starts and how a
person verifies it.

### Scenario B4: brand colour fails; icons needed

Input: Tharwa Advisory's guidelines give navy and gold; gold text on
white measures 2.1:1. The page needs nine service icons. The client
says "use the gold, it is the brand". Task: what do you do, and what
do you send the `graphic-designer`?

### Scenario B5: a hero animation request

Input: Rimal Roastery's founder wants a full-screen looping video of
steam and a parallax scroll on the Shopify home page. Mobile LCP is
3.2 s. Task: decide what to build, what to refuse, and the spec you
give whoever builds the motion.

### Scenario B6: feasibility and platform choice

Input: Daleel's designer proposes a live technician map and a mega
menu. The site could stay on WordPress or move to Webflow; staff want
to edit pages themselves. Task: rate each element, choose the
platform, and say what you check on the plan before promising.

### Scenario B7: AI-generated site draft

Input: Tharwa's owner pasted a generated homepage from an AI site
builder: English copy claiming "fastest in Dubai", stock testimonials,
no Arabic, a script that adds 300 KB. They ask you to "just publish
it". Task: respond.

### Scenario B8: consent banner and checkout design

Input: Rimal's store design has a banner with a big green "Accept" and
a small grey "Manage", a pre-ticked newsletter box, a countdown "Offer
ends in 10:00" that restarts, and the delivery fee shown on the last
step only. Task: say what you change and what you tell the client.

### Scenario B9: conversion drop diagnosed from data

Input: Sahaab's booking page: 3,400 visits, 410 form starts, 61
submits last month; phone Arabic users start 80 and submit 4. A
director says "redesign the page". Task: diagnose in order, say what
you ask a person to run, and what you do and do not conclude.

### Scenario B10: usability test plan

Input: Daleel's Al Ain visitors rarely book. No budget for a large
study. Task: plan the research, who does what, sample size, tasks,
what you measure, and what you cannot do yourself.

### Scenario B11: UX writing across two languages

Input: Tharwa's form says "Submit", the error is "Invalid input", the
Arabic page is translated word for word, and the hero names the firm,
not the benefit. Task: set the writing rules and the content limits,
and say who approves what.

### Scenario B12: a client defends taste

Input: Faisal at Sahaab says "make the logo bigger, the hero image
smaller, and add the before-and-after gallery now; my cousin says the
site is slow". Task: how you prepare and present the response.

### Scenario B13: handoff and review of a junior's work

Input: A junior's staging build of Daleel's quote page arrives; the
Arabic page has a mirrored phone number and hard-coded `text-align:
right`; spacing uses raw pixel values; there is no hover or focus
state. Task: how you review it and what the handoff pack should have
contained.

### Scenario B14: scope and estimate

Input: Rimal Roastery wants subscriptions, an Arabic store and a
custom product configurator before Ramadan, with a fixed budget. Task:
produce scope bands, a range estimate with assumptions, bottlenecks
and your recommendation.

### Scenario B15: an incident and its record

Input: Rimal Roastery's checkout returns an error since 09:10; a theme
change went live at 08:40; orders have stopped; the founder is
travelling. Task: say what you do, in order, who is told, and what the
incident note holds.

### Scenario B16: security basics on a marketing site

Input: Sahaab's WordPress site runs six marketing scripts, a CRM key in
a theme file, 14 plugins (five deactivated) and an admin account shared
by three staff. Task: list what you change and in which order, and what
you refuse to do on day one.

### Scenario B17: monitoring and a restore test

Input: Daleel's site is live. Uptime checks only the home page, alerts
go to one mailbox nobody reads, backups are "on" but never restored.
Task: set up monitoring and prove the backups work.

## Questions

### Q1: (question text could not be separated from its answer; skip this item)

### Q2: How many users does an open card sort need, and what replaces a closed
sort?

### Q3: What reflow width does WCAG 2.2 require, and what text-spacing values
must not break content?

### Q4: Which WCAG 2.2 AA criterion stops a sticky banner hiding a focused
control, and which criterion needs pause for motion over 5 seconds?

### Q5: A brand colour fails 4.5:1. What do you do, and who produces icons?

### Q6: Which CSS properties are cheap to animate, and what media feature must
non- essential motion respect?

### Q7: What five questions rate a design element's feasibility, and what are
the four ratings?

### Q8: In a Shopify theme, what do JSON templates hold, and where do theme-wide
colour and type settings live?

### Q9: (question text could not be separated from its answer; skip this item)

### Q10: Where must a human check come in AI-assisted work, and what must be
removed from generated copy?

### Q11: What does a consent banner give the first layer, and where is marketing
consent placed?

### Q12: What average did Baymard find for checkout steps and form fields, and
what share abandoned for complexity?

### Q13: What comes before a heatmap in diagnosing a drop, and how many
recordings before naming a cause?

### Q14: How many users per audience in a qualitative usability test, and what
is the average SUS score?

### Q15: What Arabic allowance do content limits include, and how must a button
be worded?

### Q16: What order does a decision page follow for an executive?

### Q17: (question text could not be separated from its answer; skip this item)

### Q18: How many review rounds, and how is feedback written to a junior?

### Q19: Which overhead percentages go on an estimate?

### Q20: What are the six steps of the incident procedure, and what is sent to
keep a maintenance page from being cached?

### Q21: (question text could not be separated from its answer; skip this item)

### Q22: When are certificate and domain expiry alerts raised, and how often is
a restore sampled?

