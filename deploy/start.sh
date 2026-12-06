#!/bin/sh
# Render "Secret File" named secrets.toml lands in /etc/secrets; Streamlit reads .streamlit/secrets.toml
if [ -f /etc/secrets/secrets.toml ]; then mkdir -p /app/.streamlit && cp /etc/secrets/secrets.toml /app/.streamlit/secrets.toml; fi
streamlit run app.py --server.port 8501 --server.address 127.0.0.1 --server.headless true --browser.gatherUsageStats false &
exec caddy run --config deploy/Caddyfile --adapter caddyfile
