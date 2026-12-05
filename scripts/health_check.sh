#!/bin/bash
for url in http://localhost:80 http://localhost:8080; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  echo "$(date '+%F %T') $url -> $code"
done
