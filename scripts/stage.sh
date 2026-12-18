#!/bin/sh
# Copy the public files of the site into _site/ (what Cloudflare serves).
set -eu
cd "$(dirname "$0")/.."
rm -rf _site
mkdir _site
cp ./*.html _site/
cp -r assets _site/
# 404 page for unknown URLs
[ -f 404.html ] || cp index.html _site/404.html
cat > _site/_headers <<'EOF'
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/assets/img/*
  Cache-Control: public, max-age=604800
EOF
echo "staged $(find _site -type f | wc -l) files"
