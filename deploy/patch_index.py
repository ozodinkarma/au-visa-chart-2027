"""Insert PWA tags into Streamlit's index.html (run at Docker build time)."""
import pathlib, streamlit
p = pathlib.Path(streamlit.__file__).parent / "static" / "index.html"
h = p.read_text(encoding="utf-8")
tag = ('<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#f6f1e7">'
       '<link rel="apple-touch-icon" href="/icons/icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes">'
       '<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("/sw.js"))</script>')
if "manifest.webmanifest" not in h:
    h = h.replace("<title>Streamlit</title>", "<title>Southern Compass</title>").replace("</head>", tag + "</head>", 1)
    p.write_text(h, encoding="utf-8")
print("patched", p)
