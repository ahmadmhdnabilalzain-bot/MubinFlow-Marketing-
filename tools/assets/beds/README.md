# Music beds for the beats step

Two plain pulse beds, made by ffmpeg from a formula (a falling sine
thump on the beat and a short noise tick off it), 12 seconds, mono,
22.05 kHz, MP3 at 64 kbit/s. They are dedicated to the public domain
(CC0 1.0): no right is kept. They are test and timing beds, not
finished music.

    ffmpeg -f lavfi -i "aevalsrc='0.9*sin(2*PI*(55+120*exp(-mod(t,P)*30))
      *mod(t,P))*exp(-mod(t,P)*9)+0.25*(random(0)-0.5)
      *exp(-mod(t+P/2,P)*40)':s=22050:d=12" -ac 1 -c:a libmp3lame
      -b:a 64k pulse-BPM.mp3

where P is 60 divided by the beats a minute (0.5 for pulse-120, 0.625
for pulse-96).
