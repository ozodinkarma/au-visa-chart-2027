# Southern Compass: own hosting (Render, Railway, Fly.io or any VPS).
# Streamlit runs on 8501 behind Caddy, which also serves the PWA files and /.well-known (needed by Google Play).
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends caddy && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# make the app installable: add manifest + service worker to Streamlit's index.html
RUN python deploy/patch_index.py
ENV PORT=8080
EXPOSE 8080
CMD ["sh", "deploy/start.sh"]
