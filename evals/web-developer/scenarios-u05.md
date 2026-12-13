# Scenarios (exam 1 fixes, U05): web-developer

Retrieval first: the test is whether the agent opens the right file and
uses the line that matters. Set A was written before the fix, set B
(F1 to F4) after it. Every client is fictional.

## Set A: before the fix

### U05-W1: bilingual type
Hamra Joinery's Arabic product names look smaller than the English
beside them, the Arabic font flashes in late, and a customer who zooms
to 200% says the menu overlaps. The designer wants one variable font
file for both languages. What do we do?

### U05-W3: right-to-left build
We are building the Arabic homepage for Nakheel Pearls. The product
carousel arrows point the wrong way, the slider starts at the wrong
end, and phone numbers look scrambled. Fix it.

### U05-W5: delivery pipeline
Set up how Rawabi Interiors' site updates go live safely: where do API
keys live, what is the rule for preview environments and their cost,
and who gets called when a deploy breaks at night?

### U05-W7: design tokens
Three designers keep changing the blue in the shared design file and
the live site has drifted. Who owns the tokens, how do we notice drift,
and how do we version a release?

### U05-W8: colour across modes
Tareeq Motors' dark mode makes the red error text unreadable, Windows
high contrast mode strips the buttons, and a staff member cannot tell
the green and red status badges apart. Plan the colour fix.

### U05-W9: scroll performance
Scrolling the Tareeq Motors home page janks on mid-range Android. I
recorded a performance trace but do not know what to read in it. What
is the budget per frame and what do I look for?

### U05-W10: vendor-owned control
Tapping "Add to cart" on Zahra Candles takes about 600 ms to react. The
profile points at the vendor's chat widget script. Diagnose it and stop
it coming back.

### U05-W11: estimate
Quote for Barari Clinics' new site: 120 hours of build by our estimate.
How much contingency, what does it apply to, and how do we price
against our cost rate?

## Set B: fresh, written after the fix

### U05-F1: heavy visual and demo timings
Dalal Jewellers wants a spinning 3D ring as the home page hero. The 3D
vendor's demo says it loads in 1.2 seconds, but our analytics show 4
seconds on phones. How do we set limits, and what do weak phones get?

### U05-F2: bilingual type and zoom
On the Layali Spa site the Arabic menu text is tiny next to the English,
and a visitor who sets large text on her phone cannot see the booking
button. Fix it.

### U05-F3: right-to-left slider
Our Arabic homepage for Sanabel Garden has a gallery slider that starts
from the left and its next arrow goes backwards, and the 05x phone
number shows reversed. Help.

### U05-F4: pipeline policy
Who should hold the passwords and tokens for the deploy tool at Masaar
Logistics, how much can the test copies of the site cost per month, and
who is responsible if the nightly release fails?
