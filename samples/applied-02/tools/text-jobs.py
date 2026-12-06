# Writes work/jobs.json: each text element rendered with and without itself.
import json

E = [  # id, frame (a frame where it is at rest), languages
    ("hook1", 40),
    ("hook2", 40),
    ("day", 100),
    ("num1", 100),
    ("loc", 130),
    ("day", 190),
    ("num2", 140),
    ("num3", 160),
    ("num4", 185),
    ("num5", 210),
    ("door", 280),
    ("logoAr", 440),
    ("logoEn", 440),
    ("pill", 440),
    ("pilltext", 440),
    ("action", 440),
    ("terms", 440),
]
jobs = []
for lang in ("en", "ar"):
    for fr in sorted({f for _, f in E}):
        jobs.append(
            dict(
                lang=lang,
                frame=fr,
                hide=[],
                out=f"work/txt/{lang}-{fr}-full.png",
            )
        )
    for i, (id_, fr) in enumerate(E):
        jobs.append(
            dict(
                lang=lang,
                frame=fr,
                hide=[id_],
                out=f"work/txt/{lang}-{fr}-{id_}-{i}-no.png",
            )
        )
json.dump(jobs, open("work/jobs.json", "w"))
json.dump(E, open("work/text-elements.json", "w"))
print(len(jobs))
