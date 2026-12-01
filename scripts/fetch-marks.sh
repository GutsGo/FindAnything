#!/usr/bin/env bash
# Re-scrape every site's own favicon into public/marks/<id>.png (64px).
#
# The index is nine hand-picked sites, so this runs by hand when a site
# changes its mark, not as part of the build. Nothing here reaches the
# finished page: the page only ever reads the local PNG.
#
# Usage:  ./scripts/fetch-marks.sh            (all sites in src/data/sites.js)
#         ./scripts/fetch-marks.sh lilt tobe  (just these)
set -euo pipefail

cd "$(dirname "$0")/.."
OUT=public/marks
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'
mkdir -p "$OUT"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# id + url, straight from the data file so the two can never drift apart
# (bash 3.2 on macOS has no mapfile, hence the read loop)
ROWS=()
while IFS= read -r line; do ROWS+=("$line"); done < <(node -e '
  import("./src/data/sites.js").then(({ sites }) => {
    for (const s of sites) console.log(s.id + " " + s.url + " " + (s.mark ? 1 : 0))
  })
')

want=("$@")

for row in "${ROWS[@]}"; do
  id=$(echo "$row" | cut -d' ' -f1)
  url=$(echo "$row" | cut -d' ' -f2)
  used=$(echo "$row" | cut -d' ' -f3)

  named=0
  for w in ${want[@]+"${want[@]}"}; do
    [ "$w" = "$id" ] && named=1
  done

  # only refresh marks the page actually uses; name an id to bootstrap a new one
  if [ $named -eq 0 ] && [ "$used" != "1" ]; then
    echo "skip $id  (no mark in sites.js)"
    continue
  fi

  # 1. the icon the page actually declares
  curl -sSL --max-time 20 -A "$UA" "$url" -o "$TMP/page.html" 2>/dev/null || true
  hrefs=$(grep -oE '<link[^>]+(rel="[^"]*icon[^"]*"|href="[^"]*")[^>]*>' "$TMP/page.html" 2>/dev/null |
    grep -iE 'icon' | grep -oE 'href="[^"]+"' | cut -d'"' -f2 || true)

  # 2. the usual places, in the order a browser would fall back
  hrefs="$hrefs
favicon.svg
favicon.png
favicon.ico
apple-touch-icon.png"

  saved=""
  while IFS= read -r href; do
    [ -z "$href" ] && continue
    case "$href" in
      http*) src=$href ;;
      /*)    src="${url%/}$href" ;;
      *)     src="${url%/}/$href" ;;
    esac
    curl -sSL --max-time 20 -A "$UA" "$src" -o "$TMP/raw" 2>/dev/null || continue
    [ "$(wc -c < "$TMP/raw")" -gt 400 ] || continue
    # sips reads svg / ico / webp / avif / png and writes the square PNG we ship
    if sips -s format png -Z 64 "$TMP/raw" --out "$OUT/$id.png" >/dev/null 2>&1; then
      saved=$src
      break
    fi
  done <<< "$hrefs"

  if [ -n "$saved" ]; then
    echo "ok   $id  <- $saved"
  else
    echo "miss $id  (no reachable icon; the plate falls back to its Lucide glyph)"
  fi
done
