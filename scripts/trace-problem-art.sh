#!/usr/bin/env bash
# Traces the three reference prints into flat SVG pieces for the
# problem-section slides (components/problem-slides.tsx → PIECES / SLIDES).
# Each hand and each thread tangle is cut out on its own so the slides can
# re-pose them. Prints "name x y w h" (the piece's box in its source image)
# for every piece — those numbers go into PIECES.
# Needs ImageMagick (`magick`) and potrace:  brew install imagemagick potrace
# Run from anywhere:  bash scripts/trace-problem-art.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REFS="$HOME/Library/Application Support/withlook/agent-refs"
CRADLE="$REFS/73b55c31-73b55c31-0150-4089-b6d2-070e9d8cf384.jpg" # 720×784
FIVE="$REFS/eb7bad87-eb7bad87-2b68-409f-9b13-20b03acc8ee5.jpg"   # 736×1040
RED="$REFS/bf6c8f31-bf6c8f31-d91d-4f57-9136-1f7103b77de9.jpg"    # 1200×1200
REDLINE="$REFS/c1fa06e4-c1fa06e4-4796-4f47-a047-62f937ba3567.jpg" # 736×1308
FLOW="$REFS/585d3c00-585d3c00-388d-4005-804f-ac73caf36b74.jpg"  # 1067×1500
OUT=public/booklet/problem
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# vec <bitmap> <name>: black pixels → $OUT/<name>.svg
# -t drops specks smaller than N px, -a smooths corners, -O simplifies curves
vec() {
  magick "$1" "$TMP/v.pbm"
  potrace "$TMP/v.pbm" -s --flat -t "${TURD:-30}" -a 1.1 -O 0.4 -o "$OUT/$2.svg"
}

# piece <bitmap> <name> <WxH+X+Y>: crop, trim to the ink, trace, print its box
piece() {
  local src=$1 name=$2 crop=$3
  local cx=${crop#*+}; cx=${cx%%+*}
  local cy=${crop##*+}
  # trim box relative to the crop: WxH+X+Y
  local tb; tb=$(magick "$src" -crop "$crop" +repage -format "%@" info:)
  local tw=${tb%%x*} rest=${tb#*x}
  local th=${rest%%+*} tx=${rest#*+}; tx=${tx%%+*}
  local ty=${tb##*+}
  magick "$src" -crop "$crop" +repage -crop "$tb" +repage "$TMP/p.png"
  vec "$TMP/p.png" "$name"
  echo "$name $((cx + tx)) $((cy + ty)) $tw $th"
}

# ---- cat's cradle: navy ink on paper ----
magick "$CRADLE" -colorspace Gray -threshold 55% "$TMP/cradle.png"
# opening removes anything thinner than ~6px: the strings go, the hands stay
magick "$TMP/cradle.png" -negate -morphology Open Disk:3 -negate "$TMP/cradle-hands.png"
# the strings alone = everything the opening took away
magick "$TMP/cradle.png" "$TMP/cradle-hands.png" -compose Difference -composite -negate "$TMP/cradle-strings.png"
piece "$TMP/cradle-hands.png" cradle-hand-l 360x784+0+0
piece "$TMP/cradle-hands.png" cradle-hand-r 360x784+360+0
TURD=80 piece "$TMP/cradle-strings.png" cradle-strings 720x784+0+0

# ---- five hands: blue hands dark in grey, the yellow thread drops out ----
# closing knits fingertips back together where the yellow wraps cut them
magick "$FIVE" -colorspace Gray -threshold 45% -negate -morphology Close Disk:4 -negate "$TMP/five.png"
piece "$TMP/five.png" five-hand-tl 390x350+0+30
piece "$TMP/five.png" five-hand-tr 326x270+410+40
piece "$TMP/five.png" five-hand-ml 225x330+0+455
piece "$TMP/five.png" five-hand-r 181x600+555+440
# the bottom palm's crop overlaps the middle-left hand's wrist: blank that corner
magick "$TMP/five.png" -fill white -draw "rectangle 0,0 235,795" "$TMP/five-b.png"
piece "$TMP/five-b.png" five-hand-b 550x340+0+700
# the yellow thread on its own: yellow is dark in the blue channel
magick "$FIVE" -channel B -separate +channel -threshold 42% "$TMP/five-thread.png"
TURD=120 piece "$TMP/five-thread.png" five-thread 736x1040+0+0

# ---- red thread photo: red is dark in the blue channel ----
magick "$RED" -channel B -separate +channel -threshold 60% "$TMP/red.png"
piece "$TMP/red.png" red-tangle-0 600x600+0+0
piece "$TMP/red.png" red-tangle-1 600x600+600+0
piece "$TMP/red.png" red-tangle-2 600x600+0+600
piece "$TMP/red.png" red-tangle-3 600x600+600+600

# ---- red-line drawing: black outline hands, one red thread ----
# black lines: dark and not reddish; thread: red clearly above green
magick "$REDLINE" -fx "(u.r-u.g)<0.06 && u.r<0.6 ? 0 : 1" -colorspace Gray "$TMP/rl-lines.png"
magick "$REDLINE" -fx "(u.r-u.g)>0.045 && u.g<0.9 ? 0 : 1" -colorspace Gray \
  -negate -morphology Close Disk:1.5 -negate "$TMP/rl-thread.png"
TURD=12 piece "$TMP/rl-lines.png" line-hand-l 350x250+0+420
TURD=12 piece "$TMP/rl-lines.png" line-hand-r 386x420+350+560
TURD=40 piece "$TMP/rl-thread.png" line-thread 736x560+0+420

# ---- cloth-passing print: red arms, a teal length of cloth riding over them ----
# the maroon where the two inks overprint belongs to both layers
magick "$FLOW" -crop 1067x760+0+290 +repage "$TMP/flow.png"
magick "$TMP/flow.png" -fx "(u.r-u.g)>0.22 || (u.r<0.66 && (u.r-u.g)>0.08 && u.b<0.6) ? 0 : 1" \
  -colorspace Gray -negate -morphology Close Disk:3 -morphology Open Disk:1 -negate "$TMP/flow-hands.png"
magick "$TMP/flow.png" -fx "((u.g-u.r)>0.06 && u.b>u.r) || (u.r<0.62 && (u.r-u.g)>0.18) ? 0 : 1" \
  -colorspace Gray -negate -morphology Close Disk:7 -morphology Open Disk:3 -negate "$TMP/flow-cloth.png"
TURD=60 piece "$TMP/flow-hands.png" flow-hands 1067x760+0+0
TURD=60 piece "$TMP/flow-cloth.png" flow-cloth 1067x760+0+0
