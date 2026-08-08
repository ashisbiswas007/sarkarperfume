#!/bin/sh
set -e

# data/ is a mounted volume, so it starts empty on a fresh deploy. Seed the
# catalogue from the copy baked into the image, but never overwrite an existing
# one - that file holds every edit made through /admin.
if [ ! -f /app/data/products.json ]; then
  echo "[entrypoint] seeding data/products.json from image"
  mkdir -p /app/data
  cp /app/seed/products.json /app/data/products.json
fi

# Analytics log. Created here so the app never has to handle a missing file.
[ -f /app/data/events.ndjson ] || : > /app/data/events.ndjson

# Admin-editable settings (custom header/footer code). Lives in the volume so
# it survives redeploys; the app creates it on demand, this is just belt and braces.
[ -f /app/data/settings.json ] || echo '{"headerCode":"","footerCode":"","updatedAt":""}' > /app/data/settings.json

exec "$@"
