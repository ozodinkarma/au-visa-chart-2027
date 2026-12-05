"""Render shareable migration-data infographics (1080x1350 PNG) from insights.json, in vi/en/zh.
Run locally after updating insights.json:  python make_infographics.py
Needs: playwright + a Chrome/Chromium (set CHROME=/path if not auto-found), fonts Be Vietnam Pro / Noto Sans SC installed.
"""
import html, json, os, sys
from pathlib import Path

HERE = Path(__file__).parent
D = json.loads((HERE / "insights.json").read_text(encoding="utf-8"))
K = {k: v["value"] for k, v in D["kpi"].items()}
OUT = HERE / "assets" / "info"
APP = "visa-uc-2027-test.streamlit.app"
CREDIT = {"vi": "Đồ án tốt nghiệp của Liam Nguyen, sinh viên ngành Luật Di trú và Thạc sĩ Trí tuệ nhân tạo",
          "en": "Graduation project by Liam Nguyen, Migration Law student and Master of Artificial Intelligence",
          "zh": "移民法专业学生、人工智能硕士 Liam Nguyen 的毕业设计作品"}
GEN = {"vi": "Thông tin chung, không phải tư vấn di trú.", "en": "General information, not migration advice.", "zh": "仅为一般信息，不构成移民建议。"}
e = html.escape


def n(x, lang, d=0):
    s = f"{x:,.{d}f}"
    return s.replace(",", "X").replace(".", ",").replace("X", ".") if lang == "vi" else s


T = {
 "pop": {"t": ("Dân số Úc tăng nhờ di dân", "Migration drives Australia's growth", "移民推动澳洲人口增长"),
         "s": ("12 tháng đến 31/3/2026", "12 months to 31 March 2026", "截至2026年3月31日的12个月")},
 "states": {"t": ("Di dân ròng theo bang", "Net overseas migration by state", "各州净海外移民"),
            "s": ("12 tháng đến 31/3/2026 · % = tăng dân số", "12 months to 31 March 2026 · % = population growth", "截至2026年3月31日的12个月 · % = 人口增长")},
 "alloc": {"t": ("Suất đề cử 190 / 491 của các bang", "State nomination places 190 / 491", "各州190/491提名名额"),
           "s": ("Năm chương trình 2025-26 · Home Affairs", "2025-26 program year · Home Affairs", "2025-26计划年度 · 内政部")},
 "born": {"t": ("Cứ 3 người có 1 người sinh ở nước ngoài", "1 in 3 residents born overseas", "每3人就有1人海外出生"),
          "s": ("Nơi sinh phổ biến nhất · 30/6/2025", "Top countries of birth · 30 June 2025", "主要出生国 · 2025年6月30日")},
 "program": {"t": ("Chương trình Di trú 2025-26", "2025-26 Migration Program", "2025-26年度移民计划"),
             "s": ("Suất thường trú đã cấp theo quốc tịch", "Permanent places by citizenship", "按国籍划分的永居名额")},
 "econ": {"t": ("Kinh tế Úc và người nhập cư", "Australia's economy and migrants", "澳洲经济与移民"),
          "s": ("Các chỉ số mới nhất · 12/2026", "Latest indicators · Dec 2026", "最新指标 · 2026年12月")},
 "arrivals": {"t": ("Ai đến, ai đi? Theo loại visa", "Who arrives, who leaves? By visa", "谁来谁走？按签证类别"),
              "s": ("Năm tài chính 2024-25 · nghìn người", "Financial year 2024-25 · thousands", "2024-25财年 · 千人")},
}
L = {"vi": 0, "en": 1, "zh": 2}
W = {
 "pop": ("Dân số", "Population", "人口"), "growth": ("Tăng trưởng", "Growth", "增长"), "nom": ("Di dân ròng (NOM)", "Net overseas migration", "净海外移民"),
 "nat": ("Tăng tự nhiên", "Natural increase", "自然增长"), "arr": ("Đến", "Arrivals", "抵达"), "dep": ("Đi", "Departures", "离开"),
 "share": ("của mức tăng dân số đến từ di dân", "of population growth came from migration", "的人口增长来自移民"),
 "m": ("triệu", "million", "百万"), "cash": ("Lãi suất RBA", "RBA cash rate", "澳储行利率"), "cpi": ("Lạm phát (CPI)", "Inflation (CPI)", "通胀（CPI）"),
 "tm": ("Lạm phát lõi", "Trimmed mean", "截尾均值"), "rent": ("Giá thuê nhà", "Rents", "房租"), "un": ("Thất nghiệp", "Unemployment", "失业率"),
 "part": ("Tham gia lao động", "Participation", "劳动参与率"), "econ_note": ("Lạm phát cao → lãi suất cao → tuyển dụng chậm → visa bảo lãnh cạnh tranh hơn. Giá thuê nhà là áp lực lớn nhất với người mới đến.",
  "High inflation → high rates → slower hiring → tougher sponsorship market. Rent is the biggest pressure on newcomers.", "高通胀 → 高利率 → 招聘放缓 → 担保竞争加剧。房租是新移民最大的压力。"),
 "skill": ("Tay nghề", "Skill", "技术类"), "family": ("Gia đình", "Family", "家庭类"), "places": ("suất", "places", "个名额"),
 "src": ("Nguồn", "Source", "来源"),
}


def w(k, lang): return W[k][L[lang]]


def bars(rows, lang, maxv=None, hl=None, unit="", color="#0a84ff"):
    maxv = maxv or max(v for _, v, *_ in rows)
    out = []
    for r in rows:
        label, v = r[0], r[1]; extra = r[2] if len(r) > 2 else ""
        c = "#ff9f0a" if hl and label == hl else color
        out.append(f'<div class="row"><div class="lab">{e(label)}</div><div class="track"><div class="bar" style="width:{max(3, 100*v/maxv):.1f}%;background:{c}"></div></div>'
                   f'<div class="val">{e(n(v, lang, 1 if isinstance(v, float) and v < 1000 else 0))}{unit}<small>{e(extra)}</small></div></div>')
    return "".join(out)


def body(card, lang):
    loc = lambda d: d[lang]
    if card == "pop":
        share = 100 * K["nom"] / (K["nom"] + K["natural"])
        return f"""<div class="big">{n(K['population']/1e6, lang, 2)} <span>{w('m', lang)}</span></div><div class="cap">{w('pop', lang)} · +{n(K['pop_growth'], lang, 1)}%</div>
<div class="split"><div style="flex:{K['nom']}" class="s1">{w('nom', lang)}<b>{n(K['nom'], lang)}</b></div><div style="flex:{K['natural']}" class="s2">{w('nat', lang)}<b>{n(K['natural'], lang)}</b></div></div>
<div class="callout"><b>{n(share, lang)}%</b> {w('share', lang)}</div>
<div class="duo"><div><i>↘</i>{w('arr', lang)}<b>{n(K['arrivals'], lang)}</b></div><div><i>↗</i>{w('dep', lang)}<b>{n(K['departures'], lang)}</b></div></div>"""
    if card == "states":
        rows = [(s["code"], s["nom"], f"  +{n(s['growth'], lang, 1)}%") for s in sorted(D["states"], key=lambda s: -s["nom"])]
        tot = sum(s["nom"] for s in D["states"]); top2 = 100 * sum(s["nom"] for s in D["states"] if s["code"] in ("NSW", "VIC")) / tot
        fast = max(D["states"], key=lambda s: s["growth"])
        txt = {"vi": f"<b>{n(top2, lang)}%</b> di dân ròng chọn NSW và VIC. {fast['code']} tăng dân số nhanh nhất: +{n(fast['growth'], lang, 1)}%.",
               "en": f"<b>{n(top2, lang)}%</b> of net migrants chose NSW or VIC. {fast['code']} grew fastest: +{n(fast['growth'], lang, 1)}%.",
               "zh": f"<b>{n(top2, lang)}%</b> 的净移民选择新州或维州。{fast['code']}人口增长最快：+{n(fast['growth'], lang, 1)}%。"}[lang]
        return f'<div class="bars">{bars(rows, lang, hl=fast["code"])}</div><div class="callout">{txt}</div>'
    if card == "alloc":
        out = []
        mx = max(s["a190"] + s["a491"] for s in D["states"])
        for s in sorted(D["states"], key=lambda s: -(s["a190"] + s["a491"])):
            out.append(f'<div class="row"><div class="lab">{s["code"]}</div><div class="track"><div class="bar" style="width:{100*s["a190"]/mx:.1f}%;background:#0a84ff"></div>'
                       f'<div class="bar" style="width:{100*s["a491"]/mx:.1f}%;background:#34c759"></div></div><div class="val">{n(s["a190"]+s["a491"], lang)}</div></div>')
        return (f'<div class="legend"><span style="background:#0a84ff"></span>190 · {n(12850, lang)}<span style="background:#34c759"></span>491 · {n(7500, lang)}</div>'
                f'<div class="bars">{"".join(out)}</div>')
    if card == "born":
        rows = [(loc(c["c"]), c["n"]) for c in D["countries_of_birth"]]
        pct = K["overseas_born_pct"]
        return (f'<div class="ringwrap"><div class="ring" style="background:conic-gradient(#ff9f0a 0 {pct}%,rgba(255,255,255,.15) {pct}% 100%)"><div>{n(pct, lang, 0)}%</div></div>'
                f'<div class="ringtxt"><b>{n(K["overseas_born"]/1e6, lang, 2)} {w("m", lang)}</b></div></div>'
                f'<div class="bars">{bars(rows, lang, hl=loc(D["countries_of_birth"][-1]["c"]))}</div>')
    if card == "program":
        rows = [(loc(c["c"]), c["n"]) for c in D["program_citizenship_2526"]]
        sk = 100 * K["skill_2526"] / K["program_2526"]
        return (f'<div class="big">{n(K["program_2526"], lang)} <span>{w("places", lang)}</span></div>'
                f'<div class="split"><div style="flex:{K["skill_2526"]}" class="s1">{w("skill", lang)}<b>{n(sk, lang, 1)}%</b></div><div style="flex:{K["family_2526"]}" class="s2">{w("family", lang)}<b>{n(100-sk, lang, 1)}%</b></div></div>'
                f'<div class="bars">{bars(rows, lang, hl=loc(D["program_citizenship_2526"][-1]["c"]))}</div>')
    if card == "econ":
        tiles = [("cash", K["cash_rate"], 2), ("cpi", K["cpi"], 1), ("tm", K["trimmed_mean"], 1), ("rent", K["rents"], 1), ("un", K["unemployment"], 1), ("part", K["participation"], 1)]
        return ('<div class="grid">' + "".join(f'<div class="tile"><b>{n(v, lang, d)}%</b><span>{w(k, lang)}</span></div>' for k, v, d in tiles) +
                f'</div><div class="callout">{e(w("econ_note", lang))}</div>')
    if card == "arrivals":
        out = []
        mx = max(r["arr"] for r in D["arrivals_by_visa_2425"])
        for r in D["arrivals_by_visa_2425"]:
            out.append(f'<div class="row"><div class="lab">{e(loc(r["g"]))}</div><div class="track"><div class="bar" style="width:{100*r["arr"]/mx:.1f}%;background:#0a84ff"></div></div><div class="val">{n(r["arr"], lang, 1)}</div></div>'
                       f'<div class="row sub"><div class="lab"></div><div class="track"><div class="bar" style="width:{100*r["dep"]/mx:.1f}%;background:#ff453a"></div></div><div class="val">{n(r["dep"], lang, 1)}</div></div>')
        return f'<div class="legend"><span style="background:#0a84ff"></span>{w("arr", lang)}<span style="background:#ff453a"></span>{w("dep", lang)}</div><div class="bars">{"".join(out)}</div>'


SRCS = {"pop": ["abs_pop"], "states": ["abs_pop"], "alloc": ["ha_alloc"], "born": ["abs_cob"], "program": ["ha_prog"],
        "econ": ["rba", "abs_cpi", "abs_lf"], "arrivals": ["abs_om"]}
GRAD = {"pop": "#0a3d91,#1e66d0", "states": "#0b5d3b,#1f9d63", "alloc": "#123b7a,#2b6fd6", "born": "#5b2a86,#9b4dca",
        "program": "#7a1f3d,#d0345f", "econ": "#1c1c1e,#3a3a3c", "arrivals": "#0f4c5c,#1b8a9a"}
CARDS = list(T)

CSS = """*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;font-family:"Be Vietnam Pro","Noto Sans SC",sans-serif;color:#fff;background:linear-gradient(160deg,%s);padding:70px 72px;position:relative;overflow:hidden}
body:after{content:"";position:absolute;right:-180px;top:-180px;width:520px;height:520px;border-radius:50%%;background:rgba(255,255,255,.07)}
.tag{display:inline-block;background:rgba(255,255,255,.16);border-radius:999px;padding:10px 22px;font-size:24px;font-weight:600;letter-spacing:.02em}
h1{font-size:64px;line-height:1.08;font-weight:800;letter-spacing:-.02em;margin:26px 0 10px;max-width:900px}.sub{font-size:28px;opacity:.8;margin-bottom:44px}
.big{font-size:150px;font-weight:800;letter-spacing:-.04em;line-height:1}.big span{font-size:48px;font-weight:600;opacity:.85}.cap{font-size:30px;opacity:.85;margin:8px 0 34px}
.split{display:flex;gap:10px;height:120px;margin:10px 0 30px}.split div{border-radius:22px;padding:18px 22px;font-size:24px;display:flex;flex-direction:column;justify-content:space-between}.split b{font-size:40px}
.s1{background:#ff9f0a;color:#1c1c1e}.s2{background:rgba(255,255,255,.2)}
.callout{background:rgba(255,255,255,.12);border-radius:24px;padding:24px 28px;font-size:30px;line-height:1.4;margin:22px 0}.callout b{font-size:44px;color:#ffd60a}
.duo{display:flex;gap:18px}.duo div{flex:1;background:rgba(0,0,0,.18);border-radius:24px;padding:22px 26px;font-size:26px}.duo b{display:block;font-size:46px;margin-top:6px}.duo i{font-style:normal;margin-right:8px}
.bars{display:flex;flex-direction:column;gap:24px;margin-top:10px}.row{display:flex;align-items:center;gap:18px}.row.sub{margin-top:-10px}.lab{width:250px;font-size:28px;font-weight:600}
.track{flex:1;height:40px;display:flex;gap:4px;background:rgba(255,255,255,.1);border-radius:12px;overflow:hidden}.row.sub .track{height:22px}.bar{height:100%%;border-radius:12px}
.val{width:250px;text-align:right;font-size:30px;font-weight:700}.val small{font-size:24px;font-weight:600;color:#ffd60a}
.legend{font-size:26px;margin-bottom:22px;display:flex;align-items:center;gap:12px}.legend span{display:inline-block;width:26px;height:26px;border-radius:8px;margin-left:18px}
.ringwrap{display:flex;align-items:center;gap:40px;margin-bottom:36px}.ring{width:260px;height:260px;border-radius:50%%;display:grid;place-items:center}.ring div{width:190px;height:190px;border-radius:50%%;background:rgba(20,10,40,.85);display:grid;place-items:center;font-size:64px;font-weight:800}
.ringtxt b{font-size:56px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.tile{background:rgba(255,255,255,.1);border-radius:26px;padding:28px 24px}.tile b{display:block;font-size:66px;font-weight:800;letter-spacing:-.02em}.tile span{font-size:24px;opacity:.85}
.foot{position:absolute;left:72px;right:72px;bottom:56px;font-size:20px;opacity:.85;line-height:1.5;border-top:1px solid rgba(255,255,255,.25);padding-top:20px}.foot b{font-size:24px}"""


def page(card, lang):
    i = L[lang]
    src = " · ".join(D["sources"][k]["title"] for k in SRCS[card])
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS % GRAD[card]}</style></head><body>
<span class="tag">Southern Compass · Data</span><h1>{e(T[card]['t'][i])}</h1><div class="sub">{e(T[card]['s'][i])}</div>{body(card, lang)}
<div class="foot"><b>{e(APP)}</b><br>{e(w('src', lang))}: {e(src)}<br>{e(GEN[lang])} {e(CREDIT[lang])}</div></body></html>"""


def main():
    from playwright.sync_api import sync_playwright
    OUT.mkdir(parents=True, exist_ok=True)
    exe = os.environ.get("CHROME") or next((p for p in ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"] if Path(p).exists()), None)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1350})
        for card in CARDS:
            for lang in L:
                pg.set_content(page(card, lang)); pg.wait_for_timeout(150)
                f = OUT / f"{card}-{lang}.png"; pg.screenshot(path=str(f))
                from PIL import Image
                Image.open(f).convert("RGB").quantize(256, method=Image.Quantize.MEDIANCUT).save(f, optimize=True)
        b.close()
    print("rendered", len(CARDS) * 3, "->", OUT)


if __name__ == "__main__":
    main()
