#!/usr/bin/env bash
# trace-art — turn any reference image into a flat SVG piece for the site.
#
# Picks one ink out of the image by colour, cleans it up, traces it with
# potrace and writes a single-colour SVG. The SVG is used as a CSS mask, so
# the site fills it with a theme colour (it follows light / dark mode).
#
#   bash scripts/trace-art.sh <image> <out.svg> [options]
#
# options
#   --ink <name>     which ink to keep (default: any)
#                      any     anything darker than the paper
#                      dark    black / navy lines, not coloured ink
#                      red     red / vermilion / maroon
#                      teal    teal / green
#                      blue    blue / indigo
#                      yellow  yellow / saffron
#   --fx '<expr>'    your own ImageMagick -fx test instead of --ink
#                    (true = keep), e.g. '(u.r-u.g)>0.2'
#   --crop WxH+X+Y   cut this box out of the image first (pixels)
#   --soft <px>      blur before the cut-off: turns stipple / halftone shading
#                    into solid shapes with paper-coloured highlights (try 1.5–3)
#   --cut <0-100>    with --soft: how much ink a spot needs to stay ink (default
#                    42; higher = more highlights, lower = more solid)
#   --close <px>     fill gaps up to ~2×px wide (lines drawn across the ink)
#   --open <px>      drop strokes thinner than ~2×px (keeps only the big shapes)
#   --turd <px²>     drop specks smaller than this (default 30)
#   --preview        also write <out>.png, the trace drawn in black on white
#
# Prints:  <out.svg>  box=X,Y  size=W×H  — the piece's box in the source image,
# so pieces cut from one image can be put back in the same positions.
#
# Needs ImageMagick (`magick`) and potrace:  brew install imagemagick potrace
#
# example: the two hands of the "handoff" print
#   bash scripts/trace-art.sh ref.jpg public/booklet/handoff/hand-top.svg \
#     --ink red --crop 880x440+130+280 --soft 2 --close 4 --turd 60 --preview
set -euo pipefail

die() { echo "trace-art: $*" >&2; exit 1; }
[[ $# -ge 2 ]] || { sed -n '2,32p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }
command -v magick >/dev/null || die "ImageMagick not found (brew install imagemagick)"
command -v potrace >/dev/null || die "potrace not found (brew install potrace)"

SRC=$1 OUT=$2; shift 2
[[ -f $SRC ]] || die "no such image: $SRC"
INK=any FX="" CROP="" CUT=42 SOFT=0 CLOSE=0 OPEN=0 TURD=30 PREVIEW=0
while [[ $# -gt 0 ]]; do
  case $1 in
    --ink) INK=$2; shift 2 ;;
    --fx) FX=$2; shift 2 ;;
    --crop) CROP=$2; shift 2 ;;
    --soft) SOFT=$2; shift 2 ;;
    --cut) CUT=$2; shift 2 ;;
    --close) CLOSE=$2; shift 2 ;;
    --open) OPEN=$2; shift 2 ;;
    --turd) TURD=$2; shift 2 ;;
    --preview) PREVIEW=1; shift ;;
    *) die "unknown option $1" ;;
  esac
done

# keep-tests per ink (u = the pixel, r/g/b in 0–1)
if [[ -z $FX ]]; then
  case $INK in
    any)    FX='(0.299*u.r+0.587*u.g+0.114*u.b)<0.62' ;;
    dark)   FX='(0.299*u.r+0.587*u.g+0.114*u.b)<0.42 && (max(u.r,max(u.g,u.b))-min(u.r,min(u.g,u.b)))<0.22' ;;
    red)    FX='(u.r-u.g)>0.16 && (u.r-u.b)>0.12' ;;
    teal)   FX='(u.g-u.r)>0.06 && u.b>u.r' ;;
    blue)   FX='(u.b-u.r)>0.1 && u.b>=u.g' ;;
    yellow) FX='u.r>0.55 && u.g>0.45 && (u.g-u.b)>0.2' ;;
    *) die "unknown ink: $INK (any|dark|red|teal|blue|yellow, or use --fx)" ;;
  esac
fi

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
mkdir -p "$(dirname "$OUT")"

# 1. crop
CX=0 CY=0
if [[ -n $CROP ]]; then
  magick "$SRC" -crop "$CROP" +repage "$TMP/src.png"
  CX=${CROP#*+}; CX=${CX%%+*}; CY=${CROP##*+}
else
  magick "$SRC" "$TMP/src.png"
fi

# 2. keep the ink: black = ink, white = paper
magick "$TMP/src.png" -fx "$FX ? 0 : 1" -colorspace Gray "$TMP/m.png"

# 3. clean up (work on the negated image so morphology grows the ink)
ops=()
[[ $SOFT != 0 ]] && ops+=(-blur "0x$SOFT" -threshold "$CUT%")
[[ $CLOSE != 0 ]] && ops+=(-morphology Close "Disk:$CLOSE")
[[ $OPEN != 0 ]] && ops+=(-morphology Open "Disk:$OPEN")
magick "$TMP/m.png" -negate "${ops[@]}" -negate -threshold 50% "$TMP/m.png"

# 4. trim to the ink so the SVG's box is the piece's box
TB=$(magick "$TMP/m.png" -format "%@" info:)
[[ $TB == 0x0* ]] && die "nothing left after the cut — loosen --ink / --fx or check --crop"
TW=${TB%%x*} R=${TB#*x}; TH=${R%%+*}; TX=${R#*+}; TX=${TX%%+*}; TY=${TB##*+}
magick "$TMP/m.png" -crop "$TB" +repage "$TMP/m.pbm"

# 5. trace: -a smooths corners, -O simplifies curves
potrace "$TMP/m.pbm" -s --flat -t "$TURD" -a 1.1 -O 0.4 -o "$OUT"

if [[ $PREVIEW == 1 ]]; then
  magick -background white -density 96 "$OUT" -flatten "${OUT%.svg}.png"
fi

echo "$OUT  box=$((CX + TX)),$((CY + TY))  size=${TW}×${TH}"
