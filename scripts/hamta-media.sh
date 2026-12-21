#!/usr/bin/env bash
# Hämtar bilder, filmer och PDF:er från den gamla sajten till static/media/.
# Kör från projektmappen:  bash scripts/hamta-media.sh
# Filer som redan finns hoppas över, så skriptet kan köras flera gånger.
set -u
cd "$(dirname "$0")/.."
ok=0; fel=0; hoppade=0
while read -r url path; do
  [ -z "$url" ] && continue
  if [ -s "$path" ]; then hoppade=$((hoppade+1)); continue; fi
  mkdir -p "$(dirname "$path")"
  if curl -fsSL --retry 2 --max-time 300 -o "$path.tmp" "$url"; then
    mv "$path.tmp" "$path"; ok=$((ok+1)); echo "OK   $path"
  else
    rm -f "$path.tmp"; fel=$((fel+1)); echo "FEL  $url"
  fi
done < scripts/media.txt
echo "Klart: $ok hämtade, $hoppade fanns redan, $fel misslyckades."
