#!/bin/bash
# Codespace render worker: renders ids listed in $1 using inputs from the server's public media dir.
# Output: ~/out/<id>.mp4 (the Mac fetches them with `gh codespace cp`).
set -u
B=https://cofsuya.vercel.app/factory-media/inputs
cd "$(dirname "$0")/.."
[ -d node_modules ] || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg libnss3 libgbm1 libasound2t64 >/dev/null 2>&1; npm ci --no-audit --no-fund --loglevel=error && npx remotion browser ensure; }
mkdir -p ~/out ~/in
while read -r id; do
  [ -z "$id" ] || [ -f ~/out/$id.mp4 ] && continue
  mkdir -p ~/in/$id/pub/$id
  curl -sfL --retry 3 -o ~/in/$id/props.json $B/$id/props.json && curl -sfL --retry 3 -o ~/in/$id/pub/$id/mix.wav $B/$id/mix.wav || { echo "FAIL download $id"; continue; }
  npx remotion render src/index.ts Short ~/out/$id.tmp.mp4 --props=$HOME/in/$id/props.json --public-dir=$HOME/in/$id/pub \
    --concurrency=$(nproc) --crf=26 --log=error && mv ~/out/$id.tmp.mp4 ~/out/$id.mp4 && echo "OK $id" || echo "FAIL $id"
done < "$1"
