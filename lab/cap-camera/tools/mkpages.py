"""Write 01-path.html and 03-portrait.html from the chapter copy.
Run: python3 tools/mkpages.py (copy lives in COPY, keep it in step with
src/rig/chapters.js)."""
COPY = [
    ("Four objects.", "One studio, four pieces. The camera starts wide "
     "and unhurried."),
    ("Move in.", "The camera dollies to the brass. Focus pulls and the "
     "room melts."),
    ("Light it.", "Dusk. The lantern is the only warm thing left in "
     "the room."),
    ("Settle.", "A last turn to the marble. The light warms to a close."),
]


def panels():
    out = ""
    for i, (h, p) in enumerate(COPY):
        out += (f'    <section class="panel"><div class="tag">{i+1} / 4</div>'
                f'<h2>{h}</h2>\n      <p>{p}\n      </p></section>\n')
    return out


def figures(name):
    out = ""
    for i, (h, p) in enumerate(COPY):
        tone = ' data-tone="dark"' if i == 2 else ''
        out += (f'    <figure{tone}><picture>\n'
                f'        <source media="(max-width: 700px)"\n'
                f'          srcset="/stills/{name}-{i}-tall.jpg">\n'
                f'        <img src="/stills/{name}-{i}-wide.jpg"\n'
                f'          alt="" loading="lazy"></picture>\n'
                f'      <figcaption><div class="tag">{i+1} / 4</div>'
                f'<h2>{h}</h2>\n        <p>{p}\n        </p>'
                f'</figcaption></figure>\n')
    return out


def page(name, title, script):
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="/src/style.css">
<link rel="stylesheet" href="/src/path.css">
<link rel="stylesheet" href="/src/chrome.css">
</head>
<body>
<main>
  <div class="pin">
    <canvas class="stage" id="c"></canvas>
{panels()}  </div>
  <div class="stills">
{figures(name)}  </div>
</main>
<div class="hud" data-note></div>
<script type="module" src="/src/demos/{script}.js"></script>
</body>
</html>
'''
    open(f"{name}.html", "w").write(html)


page("01-path", "Camera path", "01-path")
page("03-portrait", "Portrait framing", "03-portrait")
