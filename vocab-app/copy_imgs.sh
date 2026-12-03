#!/bin/bash
cd /home/leon/antigravity/vocab-app
mkdir -p img
for f in /home/leon/.gemini/antigravity/brain/da1a3021-e44c-4ab1-a5a8-ffd0047f9e4d/*_[0-9]*.jpg; do
  b=$(basename "$f"); cp "$f" "img/${b%%_*}.jpg"
done
ls img
