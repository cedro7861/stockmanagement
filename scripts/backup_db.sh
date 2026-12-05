#!/bin/bash
set -euo pipefail
cd /home/cedric/stockmanagement
BACKUP_DIR=/opt/stockapp/backups
STAMP=$(date +%F_%H%M)
docker compose exec -T db sh -c 'mariadb-dump -uroot -p"$MARIADB_ROOT_PASSWORD" --all-databases' \
  | gzip > "$BACKUP_DIR/stockdb_$STAMP.sql.gz"
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +7 -delete
echo "[$(date)] Backup done: stockdb_$STAMP.sql.gz" >> /opt/stockapp/logs/backup.log
