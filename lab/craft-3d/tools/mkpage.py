#!/usr/bin/env python3
"""Write a demo HTML page: mkpage.py NN-name "tag" "headline" "text"."""
import sys
name, tag, h1, text = sys.argv[1:5]
extra = sys.argv[5] if len(sys.argv) > 5 else ""
html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name[3:].replace('-', ' ').capitalize()}</title>
<link rel="stylesheet" href="/src/style.css">
</head>
<body>
<canvas class="stage" id="c"></canvas>
<div class="copy">
  <div class="tag">{tag}</div>
  <h1>{h1}</h1>
  <p>{text}</p>
</div>
{extra}<div class="hud" data-note></div>
<script type="module" src="/src/demos/{name}.js"></script>
</body>
</html>
"""
open(f"{name}.html", "w").write(html)
