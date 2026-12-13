#!/bin/sh

node scripts/build-aktuelles.mjs || exit 1

rsync -az --delete --info=progress2 --no-inc-recursive --human-readable --exclude='/web-version/' site/ cl@cutl.de:/home/cl/www/zukunftshaus.cutl.de/

echo " "
echo "https://zukunftshaus.cutl.de/"
echo " "
