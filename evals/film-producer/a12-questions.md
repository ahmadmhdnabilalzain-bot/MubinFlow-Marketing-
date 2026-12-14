# A12 questions: camera specs, flicker, storage, disclosure

### A12-Q1: raw at 120 fps
A client wants ARRIRAW 4K 16:9 at 120 fps on an ALEXA 35. What goes in
the plan?

Answer: 120 fps needs a 2 TB Codex drive (1 TB stops at 55 fps) and
the High Speed and ARRIRAW licences on a Base body; name format,
codec, drive and licences. File: `frameworks/camera-specs-and-flicker.md`.

### A12-Q2: flicker at 24 fps
Why is 24 fps at 180 degrees risky under 50 Hz mains light?

Answer: 1/48 s is 2.08 pulse periods of 100 Hz; 172.8 degrees gives
1/50 s, exactly 2. File: `frameworks/flicker-and-tlci.md`.

### A12-Q3: PWM wall
A fixture pulses at 16,000 Hz and the shot is 1250 fps at 180 degrees.
Is it safe?

Answer: no: exposure 400 microseconds is 6.4 periods. Use 1000 or 1333.
File: `frameworks/flicker-and-tlci.md`.

### A12-Q4: storage
How many drives for 3 rolling hours at 100 Mbit/s?

Answer: 45 GB per hour, 135 GB, 405 GB for three copies, about 506 GB
with 25% headroom. File: `playbooks/storage-and-disclosure.md`.

### A12-Q5: disclosure
A Reel and a YouTube cut carry a paid partnership. What is set?

Answer: Instagram paid partnership label with the brand approved; the
YouTube paid promotion setting; on TikTok the content disclosure
setting. File: `playbooks/storage-and-disclosure.md`.
