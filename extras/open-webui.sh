#!/bin/bash
podman start open-webui
for i in $(seq 1 60); do
  curl -s http://localhost:8080 > /dev/null && break
  sleep 1
done
xdg-open http://localhost:8080
