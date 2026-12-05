"""Original comic-strip renderer: inline SVG panels with our own recurring characters
(Roo the kangaroo, Kiki the cockatoo, and a Vietnamese newcomer family). No third-party characters."""
from html import escape as _e

SKIN, HAIR, INK = "#f2c9a0", "#2b2118", "#141414"
SCENES = {
    "home":    ('<rect width="200" height="170" fill="#f5efe4"/><rect x="128" y="22" width="48" height="40" rx="6" fill="#eaf2f6" stroke="#d8d2c4" stroke-width="3"/>'
                '<path d="M152 22v40M128 42h48" stroke="#d8d2c4" stroke-width="3"/><rect y="138" width="200" height="32" fill="#e6dccb"/>'),
    "beach":   ('<rect width="200" height="170" fill="#eaf2f6"/><circle cx="168" cy="30" r="14" fill="#ffd60a"/><rect y="92" width="200" height="30" fill="#7cc4e4"/>'
                '<path d="M0 96q12-6 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#fff" stroke-width="2"/><rect y="122" width="200" height="48" fill="#f3dfb0"/>'),
    "bbq":     ('<rect width="200" height="170" fill="#eaf2f6"/><rect y="120" width="200" height="50" fill="#b9d98f"/><circle cx="30" cy="28" r="12" fill="#ffd60a"/>'),
    "park":    ('<rect width="200" height="170" fill="#eaf2f6"/><rect y="124" width="200" height="46" fill="#b9d98f"/><rect x="164" y="60" width="9" height="66" fill="#c9b8a0"/>'
                '<ellipse cx="168" cy="50" rx="30" ry="24" fill="#8fbf7a"/><ellipse cx="150" cy="62" rx="16" ry="12" fill="#7aad66"/>'),
    "shop":    ('<rect width="200" height="170" fill="#fbf8f2"/><rect x="8" y="18" width="184" height="10" rx="3" fill="#e6dccb"/><rect x="8" y="58" width="184" height="10" rx="3" fill="#e6dccb"/>'
                '<g fill="#ff9f6b"><rect x="20" y="4" width="14" height="14" rx="3"/><rect x="40" y="6" width="12" height="12" rx="3" fill="#30b158"/><rect x="150" y="44" width="14" height="14" rx="3" fill="#0a84ff"/></g><rect y="138" width="200" height="32" fill="#e6e3dc"/>'),
    "school":  ('<rect width="200" height="170" fill="#f5efe4"/><rect x="20" y="16" width="120" height="58" rx="6" fill="#2f5d4a"/><path d="M34 34h40M34 48h60" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect y="138" width="200" height="32" fill="#e6dccb"/>'),
    "road":    ('<rect width="200" height="170" fill="#eaf2f6"/><rect y="118" width="200" height="52" fill="#8a8780"/><path d="M0 144h200" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>'
                '<rect x="166" y="60" width="4" height="58" fill="#8a8780"/><path d="M168 40l18 18-18 18-18-18z" fill="#ffd60a" stroke="#141414" stroke-width="2"/>'),
    "night":   ('<rect width="200" height="170" fill="#1b1d24"/><circle cx="160" cy="30" r="12" fill="#f6f1e1"/><circle cx="154" cy="26" r="11" fill="#1b1d24"/><rect y="138" width="200" height="32" fill="#2a2d36"/>'),
}

def _face(cx, cy, r=1.0, happy=True):
    m = f'M{cx-4*r} {cy+4*r}q{4*r} {4*r} {8*r} 0' if happy else f'M{cx-4*r} {cy+6*r}h{8*r}'
    return (f'<circle cx="{cx-4*r}" cy="{cy-1}" r="{1.6*r}" fill="{INK}"/><circle cx="{cx+4*r}" cy="{cy-1}" r="{1.6*r}" fill="{INK}"/>'
            f'<path d="{m}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>')

def _person(x, shirt, hair="short", s=1.0, grey=False, helmet=False):
    y = 150; h = 70 * s; hr = 13 * s
    hc = "#c9c4bb" if grey else HAIR
    body = f'<rect x="{x-14*s}" y="{y-h+2*hr}" width="{28*s}" height="{h-2*hr}" rx="{10*s}" fill="{shirt}" stroke="{INK}" stroke-width="1.6"/>'
    hy = y - h + hr
    hairsvg = {"short": f'<path d="M{x-hr} {hy-2}a{hr} {hr} 0 0 1 {2*hr} 0q-{hr} -{hr*0.5} -{2*hr} 0z" fill="{hc}"/>',
               "long": f'<path d="M{x-hr-2} {hy+hr}V{hy-2}a{hr+2} {hr+2} 0 0 1 {2*hr+4} 0V{hy+hr}" fill="{hc}"/>',
               "bun": f'<circle cx="{x}" cy="{hy-hr-3*s}" r="{6*s}" fill="{hc}"/><path d="M{x-hr} {hy-2}a{hr} {hr} 0 0 1 {2*hr} 0z" fill="{hc}"/>'}[hair]
    head = f'<circle cx="{x}" cy="{hy}" r="{hr}" fill="{SKIN}" stroke="{INK}" stroke-width="1.6"/>'
    hel = (f'<path d="M{x-hr-2} {hy-1}a{hr+2} {hr+2} 0 0 1 {2*hr+4} 0z" fill="#ff5a36" stroke="{INK}" stroke-width="1.6"/>'
           f'<circle cx="{x-5}" cy="{hy-7}" r="2.4" fill="#fff"/><circle cx="{x+5}" cy="{hy-7}" r="2.4" fill="#fff"/>') if helmet else ""
    back = hairsvg if hair == "long" else ""
    front = "" if hair == "long" else hairsvg
    return back + body + head + _face(x, hy + 2, s) + front + hel

def _baby(x):
    y = 112
    return (f'<ellipse cx="{x}" cy="{y+8}" rx="12" ry="9" fill="#fff" stroke="{INK}" stroke-width="1.6"/>'
            f'<circle cx="{x}" cy="{y-4}" r="9" fill="{SKIN}" stroke="{INK}" stroke-width="1.6"/>{_face(x, y-3, .7)}')

def _roo(x):
    return (f'<path d="M{x-12} 140q-26 4-30 10q14-2 32-4z" fill="#c8743a" stroke="{INK}" stroke-width="1.6"/>'
            f'<ellipse cx="{x}" cy="118" rx="16" ry="26" fill="#c8743a" stroke="{INK}" stroke-width="1.6"/><ellipse cx="{x+2}" cy="126" rx="8" ry="11" fill="#e3a46e"/>'
            f'<ellipse cx="{x+8}" cy="84" rx="12" ry="10" fill="#c8743a" stroke="{INK}" stroke-width="1.6"/>'
            f'<ellipse cx="{x+2}" cy="70" rx="3.5" ry="9" fill="#c8743a" stroke="{INK}" stroke-width="1.6"/><ellipse cx="{x+12}" cy="70" rx="3.5" ry="9" fill="#c8743a" stroke="{INK}" stroke-width="1.6"/>'
            f'<circle cx="{x+12}" cy="82" r="1.8" fill="{INK}"/><circle cx="{x+19}" cy="86" r="2" fill="{INK}"/><path d="M{x-8} 150h12M{x+4} 150h12" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>')

def _kiki(x, y=100):
    return (f'<path d="M{x-2} {y-14}l-8-14 9 8 1-12 5 12z" fill="#ffd23f"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="15" ry="13" fill="#fff" stroke="{INK}" stroke-width="1.6"/><path d="M{x-10} {y+2}q6 8 14 2" fill="none" stroke="{INK}" stroke-width="1.4"/>'
            f'<circle cx="{x+5}" cy="{y-3}" r="1.8" fill="{INK}"/><path d="M{x+12} {y-2}q7 3 0 7z" fill="#444"/><path d="M{x-3} {y+13}v6M{x+3} {y+13}v6" stroke="{INK}" stroke-width="1.6"/>')

PROPS = {
    "bins":   '<g stroke="#141414" stroke-width="1.4"><rect x="150" y="112" width="14" height="28" rx="2" fill="#ffd60a"/><rect x="166" y="112" width="14" height="28" rx="2" fill="#30b158"/><rect x="182" y="112" width="14" height="28" rx="2" fill="#ff453a"/></g>',
    "flags":  '<g><rect x="6" y="70" width="3" height="60" fill="#141414"/><path d="M9 70h20v14H9z" fill="#ffd60a"/><path d="M9 70h20l-20 14z" fill="#ff453a"/><rect x="190" y="70" width="3" height="60" fill="#141414"/><path d="M190 70h-20v14h20z" fill="#ffd60a"/><path d="M190 70h-20l20 14z" fill="#ff453a"/></g>',
    "magpie": '<g transform="translate(172 92)"><ellipse rx="14" ry="8" fill="#141414"/><ellipse cx="-3" cy="-1" rx="7" ry="3" fill="#fff"/><circle cx="11" cy="-6" r="6" fill="#141414"/><path d="M16 -7l8 2-8 2z" fill="#ddd"/><path d="M-6 -4l-14 -12M-2 -4l-6 -16" stroke="#141414" stroke-width="3"/></g>',
    "tub":    '<g><path d="M110 120h84v14a14 14 0 0 1-14 14h-56a14 14 0 0 1-14-14z" fill="#fff" stroke="#141414" stroke-width="1.6"/><path d="M114 124h76" stroke="#7cc4e4" stroke-width="4"/><rect x="120" y="96" width="2" height="26" fill="#141414"/><path d="M122 96h10v7h-10z" fill="#ff453a"/><rect x="182" y="96" width="2" height="26" fill="#141414"/><path d="M184 96h-10v7h10z" fill="#ff453a"/></g>',
    "compost":'<g><path d="M150 140l6-32h30l6 32z" fill="#6b4a2e" stroke="#141414" stroke-width="1.4"/><path d="M160 106q8-12 16 0" fill="none" stroke="#30b158" stroke-width="3"/></g>',
    "heart":  '<path d="M178 70c-5-7-15-2-10 7l10 8 10-8c5-9-5-14-10-7z" fill="#ff5a36"/>',
}
SLOTS = {1: [100], 2: [62, 138], 3: [40, 100, 160]}

def _wrap(text, lang, width):
    if lang == "zh":
        n = max(6, width // 11)
        out = [text[i:i + n] for i in range(0, len(text), n)]
        for i in range(1, len(out)):  # keep closing punctuation off the start of a line
            while out[i] and out[i][0] in "，。！？、；：”）…":
                out[i - 1] += out[i][0]; out[i] = out[i][1:]
        return [o for o in out if o]
    lines, cur = [], ""
    for w in text.split():
        if len(cur) + len(w) + 1 > width // 6 and cur:
            lines.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur: lines.append(cur)
    return lines

def panel(p, lang, idx=0):
    sc = SCENES.get(p.get("scene"), SCENES["home"])
    chars = p.get("chars", [])[:3]
    xs = SLOTS.get(len(chars), [100])
    body = []
    for c, x in zip(chars, xs):
        if c == "roo": body.append(_roo(x - 6))
        elif c == "kiki": body.append(_kiki(x, 118))
        elif c == "ba": body.append(_person(x, "#0a84ff", helmet="helmet" in p.get("props", [])))
        elif c == "me": body.append(_person(x, "#ff5a36", "long") + (_baby(x) if "baby" in p.get("props", []) else ""))
        elif c == "be": body.append(_person(x, "#30b158", s=.72))
        elif c == "noi": body.append(_person(x, "#8e6bbf", "bun", grey=True, s=.9))
        elif c == "em": body.append(_baby(x).replace('cy="112', 'cy="132').replace('cy="120', 'cy="140'))
    props = "".join(PROPS.get(k, "") for k in p.get("props", []) if k in PROPS)
    text = (p.get("say") or {}).get(lang) or (p.get("say") or {}).get("vi", "")
    svg_t = ""
    if text:
        lines = _wrap(text, lang, 176)
        fs = 11 if len(lines) <= 4 else 9.5
        lines = lines[:6]
        bh = 10 + len(lines) * (fs + 3)
        who = p.get("who", 0)
        tx = xs[min(who, len(xs) - 1)] if chars else 100
        svg_t = (f'<rect x="8" y="6" width="184" height="{bh}" rx="12" fill="#fff" stroke="{INK}" stroke-width="1.6"/>'
                 f'<path d="M{tx-6} {6+bh-1}l{6} 12 {6}-12z" fill="#fff" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/><rect x="{tx-7}" y="{6+bh-3}" width="14" height="4" fill="#fff"/>'
                 + "".join(f'<text x="100" y="{6+8+fs+i*(fs+3)-2}" text-anchor="middle" font-size="{fs}" font-family="-apple-system,Be Vietnam Pro,Segoe UI,sans-serif" fill="{INK}">{_e(l)}</text>' for i, l in enumerate(lines)))
    num = f'<text x="192" y="164" text-anchor="end" font-size="9" fill="#8a8780">{idx+1}</text>'
    return (f'<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{_e(text)}" style="width:100%;height:auto;display:block;border-radius:14px;border:2px solid {INK};background:#fff">'
            f'{sc}{props}{"".join(body)}{svg_t}{num}</svg>')
