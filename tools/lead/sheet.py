#!/usr/bin/env python3
"""Puts pictures side by side on one sheet, to judge them at a glance.

  python3 sheet.py <out.png> <columns> <width> <picture>...
Needs Pillow (pip install pillow).
"""
import sys

GAP = 8


def sheet_size(count, cols, width, height):
    rows = (count + cols - 1) // cols
    return cols * (width + GAP), rows * (height + GAP)


def position(n, cols, width, height):
    return n % cols * (width + GAP), n // cols * (height + GAP)


def main(argv):
    from PIL import Image
    out, cols, width = argv[0], int(argv[1]), int(argv[2])
    images = [Image.open(f).convert('RGB') for f in argv[3:]]
    images = [i.resize((width, int(i.height * width / i.width)))
              for i in images]
    height = max(i.height for i in images)
    size = sheet_size(len(images), cols, width, height)
    sheet = Image.new('RGB', size, 'red')
    for n, image in enumerate(images):
        sheet.paste(image, position(n, cols, width, height))
    sheet.save(out)


if __name__ == '__main__':
    main(sys.argv[1:])
