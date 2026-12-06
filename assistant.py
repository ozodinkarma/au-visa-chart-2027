"""Voice navigation + AI helper for Southern Compass.

- local_command(): free, offline keyword matcher (vi/en/zh) that maps speech to app sections
  and builds a short spoken answer from the app's own data.
- ask_ai(): optional free Google Gemini (Flash-Lite) answer, grounded ONLY in app content.
"""
import json
import random
import re
import unicodedata
from datetime import date

VERSION = 2
PAGES = ["home", "check", "chart", "points", "cost", "naati", "agent", "data", "articles", "aus", "jokes", "tuvi", "news", "guide", "gopy", "install", "games", "cases", "comics"]


def fold(s):
    s = unicodedata.normalize("NFD", (s or "").lower().replace("đ", "d"))
    return re.sub(r"\s+", " ", "".join(c for c in s if unicodedata.category(c) != "Mn")).strip()


# keyword lists are matched on accent-folded text (Chinese is unaffected by folding)
KW = [
    ("stop", ["tat nghe", "tat che do", "dung nghe", "thoi nghe", "ket thuc", "stop listening", "turn off", "goodbye", "关闭", "停止收听", "退出"]),
    ("help", ["giup", "huong dan noi", "lam duoc gi", "noi gi", "tro giup", "help", "what can you do", "帮助", "能做什么"]),
    ("next", ["tiep theo", "bai khac", "chuyen khac", "cai khac", "visa khac", "que khac", "next", "another", "下一", "再来", "换一"]),
    ("more", ["doc tiep", "doc het", "doc toan bo", "doc day du", "chi tiet", "doc to", "doc di", "nghe het", "read more", "read all", "full", "details", "read it", "继续读", "详细", "全文", "读"]),
    ("repeat", ["nhac lai", "noi lai", "doc lai", "repeat", "say again", "again", "再说", "重复"]),
    ("xam", ["xin xam", "gieo que", "rut que", "xin que", "que xam", "fortune stick", "fortune", "求签", "抽签"]),
    ("home", ["trang chu", "man hinh chinh", "ve nha", "menu", "home", "主页", "首页"]),
    ("check", ["tu danh gia", "tu kiem tra", "kiem tra", "danh gia", "self check", "eligibility", "自评", "自测", "评估"]),
    ("points", ["tinh diem", "bang diem", "diem", "points", "积分", "分数"]),
    ("cost", ["chi phi", "le phi", "bao nhieu tien", "cost", "fee", "price", "费用", "多少钱"]),
    ("data", ["so lieu", "du lieu", "thong ke", "infographic", "data", "statistic", "数据", "统计"]),
    ("articles", ["bai viet", "doc bai", "bai bao", "phan tich", "article", "story", "文章"]),
    ("news", ["thay doi", "tin moi", "cap nhat", "tin tuc", "news", "changes", "update", "新闻", "变化", "更新"]),
    ("aus", ["nuoc uc", "ve uc", "thong tin uc", "bang nao", "australia", "澳洲", "澳大利亚"]),
    ("jokes", ["chuyen cuoi", "buon cuoi", "hai huoc", "van hoa", "joke", "funny", "laugh", "笑话", "搞笑"]),
    ("comics", ["truyen tranh", "doc truyen", "comic", "manga", "漫画", "连环画"]),
    ("cases", ["ky an", "vu an", "an la", "bi an", "strange case", "mystery", "case file", "奇案", "案件"]),
    ("games", ["tro choi", "choi game", "game", "ran san moi", "con ran", "vet mao", "kangaroo nhay", "play a game", "snake", "游戏", "贪吃蛇"]),
    ("tuvi", ["tu vi", "lich van su", "am lich", "lich", "ngay tot", "hoang dao", "con giap", "horoscope", "calendar", "lunar", "黄历", "农历", "生肖"]),
    ("naati", ["naati", "phien dich", "dich thuat", "translator", "interpreter", "翻译"]),
    ("agent", ["dai ly", "agent", "mara", "omara", "luat su", "lawyer", "代理", "律师"]),
    ("guide", ["huong dan", "loi chao", "guide", "指南"]),
    ("gopy", ["gop y", "phan hoi", "feedback", "反馈", "意见"]),
    ("install", ["cai dat", "cai app", "install", "安装"]),
    ("chart", ["loai visa", "cac visa", "danh sach visa", "bang visa", "thi thuc", "visa", "签证"]),
]

L = {
    "vi": {"open": "Đã mở mục {t}.", "hands": "Mục này cần chạm để nhập. Hãy làm khi đã dừng xe an toàn.", "screen": "Chi tiết hiện trên màn hình, bạn xem khi đã dừng xe nhé.",
           "help": "Bạn có thể nói: trang chủ, visa 482, chi phí, tính điểm, số liệu, đọc bài viết, tin mới, nước Úc, chuyện cười, lịch hôm nay, xin xăm, tiếp theo, đọc tiếp, nhắc lại, hoặc tắt nghe.",
           "hello": "Xin chào, tôi có thể giúp gì cho bạn hôm nay?", "notfound": "Tôi chưa tìm thấy nội dung này trong app. Bạn thử hỏi về một visa, chi phí, bài viết hoặc nói tên mục nhé.", "bye": "Đã tắt chế độ nghe. Lái xe an toàn nhé.",
           "nokey": "Tôi chưa hiểu câu này. ", "visas": "Có {n} loại visa. Hãy nói số visa, ví dụ visa 482 hoặc visa 190, để nghe tóm tắt.",
           "visa": "Visa {sc}, {nm}. Nhóm {g}, loại {ty}. Thời hạn: {stay}. Làm việc: {work}. Đường lên thường trú: {pr}. Lệ phí chính: {fee}. Điều kiện chính: {crit}. Nói visa khác để nghe visa tiếp theo.",
           "art": "Bài viết: {t}. {l} Điểm mấu chốt: {k} Nói đọc tiếp để nghe toàn bài, hoặc bài khác.", "artfull": "{t}. {b} Điểm mấu chốt: {k}",
           "joke": "{t}. {j} Mẹo hoà nhập: {tip} Nói chuyện khác để nghe tiếp.",
           "data": "Dân số Úc khoảng {pop} triệu người, tăng {g} phần trăm. Di cư ròng {nom} người trong 12 tháng. Lãi suất cơ bản {cr} phần trăm, thất nghiệp {un} phần trăm. Chương trình thường trú 2025-26 là {prog} chỗ.",
           "points": "Điểm đậu tối thiểu cho visa 189, 190 và 491 là {p} điểm. Muốn tính điểm của bạn, hãy dùng mục tính điểm khi đã dừng xe.",
           "cost": "Mục chi phí cộng lệ phí visa và các khoản khác theo từng lộ trình. Hãy xem biểu đồ khi đã dừng xe.",
           "news": "Có {n} thay đổi đáng chú ý: {items}.",
           "aus": "Một vài thông tin về Úc: {items}.",
           "cal": "Hôm nay âm lịch ngày {d} tháng {m}, năm {y}. Ngày {dc}. {good}. Giờ tốt: {hours}.",
           "xam": "Bạn rút được quẻ số {n}, {rank}. {verse} Lời bàn: {mean} Nói đọc tiếp để nghe thầy giảng, hoặc quẻ khác. Đây chỉ là giải trí.",
           "tv_good": "Ngày hoàng đạo", "tv_bad": "Ngày hắc đạo",
           "short": {"naati": "NAATI là cơ quan cấp chứng chỉ phiên dịch và biên dịch. Trên màn hình có đường dẫn tới trang chính thức.",
                     "agent": "Mục đại lý giúp bạn kiểm tra số MARN của đại lý di trú đã đăng ký với OMARA.",
                     "guide": "Lời chào từ nhóm sinh viên Luật và Công nghệ tại Úc, cùng hướng dẫn dùng app.",
                     "gopy": "Mục góp ý cho phép bạn gửi ý kiến, có thể ẩn danh.", "install": "Mục này hướng dẫn cài app lên màn hình điện thoại.", "games": "Mục trò chơi có rắn săn trái rừng, vẹt mào vỗ cánh và kangaroo vượt đồi. Khi đang lái xe xin đừng chơi nhé.",
                     "home": "Trang chủ gồm công cụ, khám phá và hỗ trợ."}},
    "en": {"open": "Opened {t}.", "hands": "This section needs typing or tapping. Please use it once you've parked safely.", "screen": "Details are on screen; have a look once you've stopped.",
           "help": "You can say: home, visa 482, cost, points, data, read articles, news, Australia, jokes, today's calendar, fortune stick, next, read more, repeat, or stop listening.",
           "hello": "Hello, how can I help you today?", "notfound": "I couldn't find that in the app. Try asking about a visa, costs or articles, or say a section name.", "bye": "Listening is off. Drive safely.",
           "nokey": "Sorry, I didn't catch a section there. ", "visas": "There are {n} visa types. Say a visa number, like visa 482 or visa 190, to hear a summary.",
           "visa": "Visa {sc}, {nm}. Group {g}, {ty}. Stay: {stay}. Work: {work}. Path to permanent residence: {pr}. Main fee: {fee}. Key criteria: {crit}. Say next visa to hear the next one.",
           "art": "Article: {t}. {l} Key takeaway: {k} Say read more for the full article, or another.", "artfull": "{t}. {b} Key takeaway: {k}",
           "joke": "{t}. {j} Settling-in tip: {tip} Say another for the next one.",
           "data": "Australia's population is about {pop} million, growing {g} percent. Net overseas migration was {nom} over 12 months. The cash rate is {cr} percent and unemployment {un} percent. The 2025-26 permanent program has {prog} places.",
           "points": "The pass mark for visas 189, 190 and 491 is {p} points. To calculate yours, use the points page once you've stopped.",
           "cost": "The cost page adds visa charges and other costs for each pathway. Check the chart once you've stopped.",
           "news": "There are {n} notable changes: {items}.", "aus": "A few facts about Australia: {items}.",
           "cal": "Today is lunar day {d}, month {m}, year {y}. Day {dc}. {good}. Good hours: {hours}.",
           "xam": "You drew stick number {n}, {rank}. {verse} Meaning: {mean} Say read more for the commentary, or another. This is for fun only.",
           "tv_good": "An auspicious day", "tv_bad": "An inauspicious day",
           "short": {"naati": "NAATI certifies translators and interpreters. The official link is on screen.",
                     "agent": "The agent page lets you check a migration agent's MARN with OMARA.",
                     "guide": "A welcome from the law and technology student team, with tips on using the app.",
                     "gopy": "The feedback page lets you send comments, anonymously if you like.", "install": "This page shows how to add the app to your home screen.", "games": "The games page has a bush tucker snake, a cockatoo flap and a roo hill run. Please don't play while driving.",
                     "home": "Home has tools, explore and help."}},
    "zh": {"open": "已打开{t}。", "hands": "此栏目需要输入或点击，请在安全停车后使用。", "screen": "详细内容在屏幕上，请停车后查看。",
           "help": "你可以说：主页、签证482、费用、积分、数据、读文章、新闻、澳洲、笑话、今天黄历、求签、下一个、继续读、重复，或关闭。",
           "hello": "你好，今天有什么可以帮你？", "notfound": "应用里没有找到相关内容。可以问某个签证、费用、文章，或说出栏目名称。", "bye": "已关闭收听。祝你行车安全。",
           "nokey": "抱歉，没听出是哪个栏目。", "visas": "共有{n}类签证。请说签证编号，例如签证482或签证190，听取摘要。",
           "visa": "签证{sc}，{nm}。类别：{g}，{ty}。停留：{stay}。工作：{work}。永居途径：{pr}。主申请费：{fee}。主要条件：{crit}。说下一个可听下一类签证。",
           "art": "文章：{t}。{l} 要点：{k} 说继续读可听全文，或说下一个。", "artfull": "{t}。{b} 要点：{k}",
           "joke": "{t}。{j} 融入小贴士：{tip} 说再来一个继续。",
           "data": "澳洲人口约{pop}百万，增长{g}%。12个月净海外移民{nom}人。现金利率{cr}%，失业率{un}%。2025-26永居计划名额{prog}个。",
           "points": "189、190和491签证的及格分是{p}分。计算你的分数请在停车后使用积分页面。",
           "cost": "费用页面按路径汇总签证费和其他费用，请停车后查看图表。",
           "news": "有{n}项值得注意的变化：{items}。", "aus": "澳洲小知识：{items}。",
           "cal": "今天农历{m}月{d}日，{y}年。日柱{dc}。{good}。吉时：{hours}。",
           "xam": "你抽到第{n}签，{rank}。{verse} 解说：{mean} 说继续读听解签，或再来一个。仅供娱乐。",
           "tv_good": "黄道吉日", "tv_bad": "黑道日",
           "short": {"naati": "NAATI是笔译和口译认证机构，屏幕上有官方链接。", "agent": "代理页面可在OMARA核查移民代理的MARN。",
                     "guide": "来自澳洲法律与科技学生团队的问候和使用说明。", "gopy": "反馈页面可匿名提交意见。", "install": "此页面介绍如何把应用添加到主屏幕。", "games": "游戏页面有丛林贪吃蛇、凤头鹦鹉飞飞和袋鼠闯山丘。开车时请不要玩。",
                     "home": "主页包括工具、探索和帮助。"}},
}


def match(text):
    f = fold(text)
    m = re.search(r"(?<!\d)(\d{3})(?!\d)", f)
    hits = [k for k, words in KW if any(w in f for w in words)]
    return f, (m.group(1) if m else None), hits


QWORDS = ["?", " nao", " gi", "bao nhieu", " khong", "the nao", "tai sao", "lam sao", "co duoc", "co can", "how", "what", "which", "why", "when", "can i", "do i", "is it", "吗", "什么", "哪", "怎么", "为什么", "多少", "能不能", "可以"]
CMD = {"stop", "help", "next", "more", "repeat", "xam"}


def is_question(text):
    """True for a free-form question that only names a section in passing (no visa number, no command)."""
    f, num, hits = match(text)
    if num or any(h in CMD for h in hits) or text in ("__start__", "__resume__"):
        return False
    return any(w in f" {f}" for w in QWORDS)


def local_command(text, lang, ctx, state):
    """Return {"say", "go", "set": {...}, "off": bool} or None if nothing matched."""
    T = L[lang]
    loc = lambda x: x.get(lang, "") if isinstance(x, dict) else (x or "")
    u = ctx["u"]
    if text == "__start__":
        return {"say": T["hello"], "go": None, "set": {}}
    if text == "__resume__":  # greeting is spoken only the first time on this device
        return {"say": "", "go": None, "set": {}}
    f, num, hits = match(text)
    page = state.get("page", "home")
    by = {v["subclass"]: v for v in ctx["data"]["visas"]}
    out = {"go": None, "set": {}}

    def visa_say(sc):
        v = by[sc]; x = ctx["VX"].get(sc, {})
        fee = f"{v['vac']:,} AUD" if v.get("vac") else "—"
        return T["visa"].format(sc=sc, nm=loc(v["name"]), g=loc(v["group"]), ty=loc(v["type"]), stay=loc(x.get("stay", "")) or "—",
                                work=loc(x.get("work", "")) or "—", pr=loc(x.get("pr", "")) or "—", fee=fee, crit="; ".join(loc(v["key_criteria"])[:3]))

    def art_say(i, full=False):
        arts = ctx["ARTS"]["articles"]; a = arts[i % len(arts)]
        if full:
            return T["artfull"].format(t=loc(a["title"]), b=" ".join(loc(a["body"])), k=loc(a["takeaway"])), a
        return T["art"].format(t=loc(a["title"]), l=loc(a["lede"]), k=loc(a["takeaway"])), a

    def joke_say(i):
        j = ctx["JOKES"][i % len(ctx["JOKES"])]
        return T["joke"].format(t=loc(j["title"]), j=loc(j["joke"]), tip=loc(j["tip"]))

    def xam_say(n, full=False):
        fo = ctx["FORT"].get(n, {})
        mean = loc(fo.get("giai", {})) if full and loc(fo.get("giai", {})) else loc(fo.get("meaning", {}))
        return T["xam"].format(n=n, rank=loc(fo.get("rank", {})), verse=loc(fo.get("verse", {})), mean=mean)

    if "stop" in hits:
        return {"say": T["bye"], "go": None, "set": {}, "off": True}
    if "help" in hits:
        return {"say": T["help"], "go": None, "set": {}}
    if "repeat" in hits and state.get("v_last"):
        return {"say": state["v_last"], "go": None, "set": {}}
    if num and num in by:
        return {"say": visa_say(num), "go": "chart", "set": {"vsel": num}}
    # follow-ups on the current page
    if "next" in hits or "more" in hits:
        full = "more" in hits and "next" not in hits
        if page == "articles":
            i = state.get("v_art", 0) + (0 if full else 1)
            s, a = art_say(i, full)
            return {"say": s, "go": "articles", "set": {"v_art": i, "asel": a["id"]}}
        if page == "jokes":
            i = state.get("jidx", 0) + 1
            return {"say": joke_say(i), "go": "jokes", "set": {"jidx": i}}
        if page == "chart":
            ids = list(by); cur = state.get("vsel")
            sc = ids[(ids.index(cur) + 1) % len(ids)] if cur in ids else ids[0]
            if full and cur in ids:
                sc = cur
            return {"say": visa_say(sc), "go": "chart", "set": {"vsel": sc}}
        if page == "tuvi" and state.get("xs_n"):
            if full:
                return {"say": xam_say(state["xs_n"], True), "go": "tuvi", "set": {}}
            n = random.randint(1, 100)
            return {"say": xam_say(n), "go": "tuvi", "set": {"xs_n": n, "xs_k": None}}
    pages = [h for h in hits if h in PAGES or h == "xam"]
    if not pages:
        return None
    p = pages[0]
    title = u({"xam": "t_tuvi", "gopy": "t_fb"}.get(p, "t_" + p)) if p != "home" else u("home").replace("🏠 ", "")
    opened = T["open"].format(t=title) + " "
    KP = ctx["KP"]
    if p == "xam":
        n = random.randint(1, 100)
        return {"say": xam_say(n), "go": "tuvi", "set": {"xs_n": n, "xs_k": None}}
    if p == "chart":
        return {"say": opened + T["visas"].format(n=len(by)), "go": "chart", "set": {"vsel": None}}
    if p == "articles":
        s, a = art_say(0)
        return {"say": s, "go": "articles", "set": {"v_art": 0, "asel": a["id"]}}
    if p == "jokes":
        i = random.randrange(len(ctx["JOKES"]))
        return {"say": joke_say(i), "go": "jokes", "set": {"jidx": i}}
    if p == "data":
        n1 = lambda x, d=0: f"{x:,.{d}f}"
        return {"say": opened + T["data"].format(pop=n1(KP["population"] / 1e6, 1), g=KP["pop_growth"], nom=n1(KP["nom"]), cr=KP["cash_rate"], un=KP["unemployment"], prog=n1(KP["program_2526"])), "go": "data", "set": {}}
    if p == "points":
        return {"say": opened + T["points"].format(p=ctx["T"]["POINTS_PASS"]), "go": "points", "set": {}}
    if p == "cost":
        return {"say": opened + T["cost"], "go": "cost", "set": {}}
    if p == "news":
        ch = ctx["data"]["system_changes"]
        return {"say": opened + T["news"].format(n=len(ch), items="; ".join(loc(c["topic"]) for c in ch[:6])), "go": "news", "set": {}}
    if p == "aus":
        fa = ctx["INS"]["facts"]
        return {"say": opened + T["aus"].format(items="; ".join(f"{loc(x['k'])}: {loc(x['v'])}" for x in fa[:6])), "go": "aus", "set": {}}
    if p == "tuvi":
        info = ctx["lunar"].day_info(date.today(), lang)
        d, m, y, _ = info["lunar"]
        return {"say": T["cal"].format(d=d, m=m, y=info["year"], dc=info["day"], good=(T["tv_good"] if info["good"] else T["tv_bad"]) + ", " + info["than"],
                                       hours=", ".join(f"{c} {h}" for c, h in info["hours"])), "go": "tuvi", "set": {}}
    if p == "check":
        return {"say": opened + T["hands"], "go": "check", "set": {}}
    return {"say": opened + T["short"].get(p, "") + " " + (T["screen"] if p != "home" else T["help"]), "go": p, "set": {}}


# ------------------------------------------------------------------ AI (free Gemini Flash-Lite)
LANG_NAME = {"vi": "Vietnamese", "en": "English", "zh": "Simplified Chinese"}


def build_context(lang, ctx):
    loc = lambda x: x.get(lang, "") if isinstance(x, dict) else (x or "")
    out = ["APP SECTIONS (id: what it has): home: menu; check: self-check questionnaire; chart: list of 22 visa groups with criteria, steps, obligations; points: points calculator; "
           "cost: cost of each pathway; naati: NAATI info; agent: MARN check of registered agents; data: migration data infographics; articles: daily articles; aus: facts about Australia and states; "
           "jokes: Aussie culture-shock jokes; tuvi: lunar calendar, horoscope, fortune sticks (entertainment only); news: system changes; guide: welcome guide; gopy: feedback form; install: add to home screen; cases: famous/strange Australian cases from court and archive records; comics: original comic strips about settling in Australia; games: free original mini-games (snake, cockatoo flap, kangaroo platformer).",
           "", "DISCLAIMER: " + loc(ctx["data"]["meta"]["disclaimer"]), "", "THRESHOLDS 2026-27:"]
    for t in ctx["data"]["thresholds_2026_27"].values():
        out.append(f"- {loc(t['label'])}: {t['value']:,}")
    out.append("\nKEY DATA: " + json.dumps(ctx["KP"]))
    out.append("\nVISAS:")
    for v in ctx["data"]["visas"]:
        x = ctx["VX"].get(v["subclass"], {})
        out.append(f"- {v['subclass']} {v['name_en']} ({loc(v['name'])}); group {loc(v['group'])}; {loc(v['type'])}; {loc(v['location'])}; fee {v['vac'] or 'check'} AUD; "
                   f"criteria: {' | '.join(loc(v['key_criteria']))}; stay: {loc(x.get('stay', ''))}; work: {loc(x.get('work', ''))}; PR: {loc(x.get('pr', ''))}; "
                   f"changes: {' | '.join(loc(v.get('changes', {})) or [])}")
    out.append("\nSYSTEM CHANGES:")
    for c in ctx["data"]["system_changes"]:
        out.append(f"- {loc(c['topic'])}: {loc(c['text'])}")
    out.append("\nARTICLES:")
    for a in ctx["ARTS"]["articles"]:
        out.append(f"- [{a['id']}] {loc(a['title'])}: {loc(a['lede'])} Takeaway: {loc(a['takeaway'])}")
    out.append("\nAUSTRALIA FACTS: " + "; ".join(f"{loc(f['k'])}: {loc(f['v'])}" for f in ctx["INS"]["facts"]))
    out.append("STATES: " + "; ".join(f"{s['code']} pop {s['pop_k']}k, NOM {s['nom']}, 190 places {s['a190']}, 491 places {s['a491']}" for s in ctx["INS"]["states"]))
    return "\n".join(out)


def system_prompt(lang, app_ctx, voice):
    return (f"You are the built-in assistant of the free app 'Southern Compass' (general information about Australian visas and life in Australia, made by a team of law and technology students in Australia). "
            f"Always reply in {LANG_NAME[lang]}.\n"
            "Rules:\n"
            "1. Use ONLY the APP CONTENT below. If the answer is not there, say the app doesn't cover it and point to the Department of Home Affairs website (immi.homeaffairs.gov.au) or a registered migration agent.\n"
            "2. General information only. Never tell a person whether they personally qualify or what they should lodge; that is immigration assistance under the Migration Act 1958 (s 276, s 280). "
            "For personal cases, recommend a registered migration agent (check their MARN) or a lawyer.\n"
            "3. Never ask for or store personal details. If the user shares them, don't repeat them.\n"
            "4. If a section of the app would help, set 'go' to its id (one of: " + ", ".join(PAGES) + ") and 'visa' to a subclass number when relevant; otherwise use empty strings.\n"
            + ("5. VOICE CHAT: this is a spoken conversation and the user may be driving. Be warm and natural, like a friendly person talking; brief small talk (greetings, thanks) is fine. Reply in at most 60 words, plain speakable sentences, no lists, no markdown, no URLs. You may end with one short follow-up question. Never ask them to tap or read.\n" if voice else
               "5. Keep replies under 150 words. Simple Markdown is fine.\n")
            + "\nAPP CONTENT:\n" + app_ctx)


SCHEMA = {"type": "object", "properties": {"say": {"type": "string"}, "go": {"type": "string"}, "visa": {"type": "string"}}, "required": ["say", "go", "visa"]}


def ask_ai(api_key, models, sysmsg, history, audio=None, audio_mime="audio/wav"):
    """history: [{"role": "user"|"assistant", "text": ...}]. Returns {"say","go","visa"}; raises on failure."""
    from google import genai
    from google.genai import types
    client = genai.Client(api_key=api_key)
    contents = []
    for m in history[-12:]:
        contents.append(types.Content(role="model" if m["role"] == "assistant" else "user", parts=[types.Part.from_text(text=m["text"])]))
    if audio is not None:
        parts = [types.Part.from_bytes(data=audio, mime_type=audio_mime), types.Part.from_text(text="(Spoken question above. Answer it.)")]
        contents.append(types.Content(role="user", parts=parts))
    cfg = types.GenerateContentConfig(system_instruction=sysmsg, temperature=0.3, max_output_tokens=700,
                                      response_mime_type="application/json", response_json_schema=SCHEMA)
    last = None
    for model in models:
        try:
            r = client.models.generate_content(model=model, contents=contents, config=cfg)
            d = json.loads(r.text or "{}")
            go = d.get("go") if d.get("go") in PAGES else None
            return {"say": (d.get("say") or "").strip(), "go": go, "visa": re.sub(r"\D", "", d.get("visa") or "")}
        except Exception as e:  # try the next model (e.g. model renamed / quota)
            last = e
            code = getattr(e, "code", None)
            if code in (400, 401, 403):
                break
    raise last


# ------------------------------------------------------------------ local answers (no network, instant)
STOP = set("la co khong cho toi ban minh the nao gi bao nhieu duoc can ve cua va voi mot nhung nay do thi se da dang hay hoi nhe a o tren trong tai sao lam sao "
           "what which how why when the a an is are do does can i you me my of to for in on and or about tell please 吗 什么 哪 怎么 的 是 我 你 吧 呢".split())
_IDX = {}


def _toks(s):
    w = [t for t in re.findall(r"[a-z0-9]+|[\u4e00-\u9fff]", fold(s)) if t not in STOP]
    return set(w) | {a + " " + b for a, b in zip(w, w[1:])}


def _index(lang, ctx):
    key = (lang, len(ctx["ARTS"]["articles"]), len(ctx.get("CASES", [])))
    if key in _IDX:
        return _IDX[key]
    loc = lambda x: x.get(lang, "") if isinstance(x, dict) else (x or "")
    T = L[lang]
    docs = []
    for v in ctx["data"]["visas"]:
        x = ctx["VX"].get(v["subclass"], {})
        crit = "; ".join(loc(v["key_criteria"])[:2])
        say = f"Visa {v['subclass']}, {loc(v['name'])}. {crit}. {loc(x.get('stay', ''))}. {loc(x.get('pr', ''))}"
        docs.append((f"visa {v['subclass']} {v['name_en']} {loc(v['name'])} {loc(v['group'])} {crit} {loc(x.get('work', ''))} {loc(x.get('pr', ''))}", say, "chart", {"vsel": v["subclass"]}))
    for t in ctx["data"]["thresholds_2026_27"].values():
        docs.append((loc(t["label"]) + " " + t.get("label", {}).get("en", ""), f"{loc(t['label'])}: {t['value']:,}.", "points", {}))
    for c in ctx["data"]["system_changes"]:
        docs.append((loc(c["topic"]) + " " + loc(c["text"]), f"{loc(c['topic'])}. {loc(c['text'])}", "news", {}))
    for ar in ctx["ARTS"]["articles"]:
        docs.append((loc(ar["title"]) + " " + loc(ar["lede"]) + " " + loc(ar.get("tag", {})), f"{loc(ar['title'])}. {loc(ar['lede'])} {loc(ar['takeaway'])}", "articles", {"asel": ar["id"]}))
    for f in ctx["INS"]["facts"]:
        docs.append((loc(f["k"]) + " " + f["k"].get("en", ""), f"{loc(f['k'])}: {loc(f['v'])}.", "aus", {}))
    for c in ctx.get("CASES", []):
        docs.append((loc(c["title"]) + " " + loc(c["lede"]) + " " + loc(c.get("place", {})), f"{loc(c['title'])}. {loc(c['lede'])}", "cases", {}))
    _IDX[key] = [(_toks(d[0]), d[1], d[2], d[3]) for d in docs]
    return _IDX[key]


def local_answer(text, lang, ctx):
    """Best matching piece of app content, read aloud. Instant, no network."""
    q = _toks(text)
    best, score = None, 0
    for toks, say, go, st in _index(lang, ctx):
        s = sum(2 if " " in t else 1 for t in q & toks)
        if s > score:
            best, score = (say, go, st), s
    if not best or score < 2:
        return {"say": L[lang]["notfound"], "go": None, "set": {}}
    say, go, st = best
    words = say.split()
    return {"say": " ".join(words[:70]) + ("…" if len(words) > 70 else ""), "go": go, "set": st}
