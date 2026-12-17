"""An attempt to remove the visible mark with an open-source tool: find
the mark (bright, thin strokes found by a morphological top-hat) and fill
it with OpenCV inpainting. Run by watermark-run.mjs."""
import sys
import cv2
import numpy as np

src, out, maskout = sys.argv[1:4]
img = cv2.imread(src)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
# bright, thin strokes: top-hat with a kernel wider than the strokes
tophat = cv2.morphologyEx(gray, cv2.MORPH_TOPHAT,
                          cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
_, mask = cv2.threshold(tophat, 14, 255, cv2.THRESH_BINARY)
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=1)
cv2.imwrite(maskout, mask)
res = cv2.inpaint(img, mask, 3, cv2.INPAINT_TELEA)
cv2.imwrite(out, res, [cv2.IMWRITE_JPEG_QUALITY, 90])
print(f"mask covers {100 * (mask > 0).mean():.1f} per cent of the picture")
