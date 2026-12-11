#!/bin/sh
# Usage: lhrun.sh <path> <name>
cd /home/claude/sarvodaya-college-website && CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx lighthouse "http://127.0.0.1:4173$1" --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new --no-sandbox --disable-gpu" --output=json --output-path=/home/claude/lh-$2.json --quiet >/dev/null 2>&1
python3 -c "
import json
d=json.load(open('/home/claude/lh-$2.json'))
s={k:round((v['score'] or 0)*100) for k,v in d['categories'].items()}
print('$1', s)
"
