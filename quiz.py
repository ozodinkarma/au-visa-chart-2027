"""Home-page "?" quiz: builds 500+ trilingual question/answer pairs from the app's own data files
(visa_data.json, visa_extra.json, insights.json, cases.json), so every answer matches what the app shows.
Each item: (q {vi,en,zh}, a {vi,en,zh}, url or "")."""


def _n(x, lang, d=0):
    s = f"{x:,.{d}f}"
    return s.replace(",", "X").replace(".", ",").replace("X", ".") if lang == "vi" else s


def _L(vi, en, zh):
    return {"vi": vi, "en": en, "zh": zh}


def _each(f):
    """f(lang) -> str, for all three languages."""
    return {k: f(k) for k in ("vi", "en", "zh")}


def build(data, extra, ins, cases):
    Q = []
    add = lambda q, a, url="": Q.append((q, a, url))
    src = {**data.get("sources", {}), **{k: v for k, v in ins.get("sources", {}).items()}}
    surl = lambda keys: next((src[k]["url"] for k in (keys or []) if k in src and isinstance(src[k], dict) and src[k].get("url")), "")

    # ---- visas
    for v in data["visas"]:
        sc, nm, url = v["subclass"], v["name"], surl(v.get("src"))
        add(_each(lambda l: {"vi": f"Visa subclass {sc} là visa gì?", "en": f"What is the subclass {sc} visa?", "zh": f"{sc}类签证是什么签证？"}[l]),
            _each(lambda l: f"{nm[l]} ({v['group'][l]})"), url)
        add(_each(lambda l: {"vi": f"Visa {sc} ({nm['vi']}) là tạm trú hay thường trú?", "en": f"Is the {sc} {nm['en']} visa temporary or permanent?", "zh": f"{sc}（{nm['zh']}）是临时还是永久签证？"}[l]),
            v["type"], url)
        add(_each(lambda l: {"vi": f"Nộp visa {sc} ở đâu: trong hay ngoài Úc?", "en": f"Where do you apply for the {sc} visa: in or outside Australia?", "zh": f"{sc}签证在澳洲境内还是境外申请？"}[l]),
            v["location"], url)
        if v.get("vac"):
            add(_each(lambda l: {"vi": f"Lệ phí chính visa {sc} ({nm['vi']}) là bao nhiêu?", "en": f"What is the base application charge for the {sc} visa?", "zh": f"{sc}签证的基本申请费是多少？"}[l]),
                _each(lambda l: f"AUD {_n(v['vac'], l)}"), url)
        for c in v["key_criteria"]["vi"][:5]:
            i = v["key_criteria"]["vi"].index(c)
            add(_each(lambda l: {"vi": f"Kể một tiêu chí quan trọng của visa {sc}?", "en": f"Name one key requirement of the {sc} visa.", "zh": f"{sc}签证的一项关键要求是什么？"}[l]),
                _each(lambda l: v["key_criteria"][l][i]), url)
        for c in (v.get("changes") or {}).get("vi", [])[:2] if isinstance(v.get("changes"), dict) else []:
            i = v["changes"]["vi"].index(c)
            add(_each(lambda l: {"vi": f"Visa {sc} có gì thay đổi gần đây?", "en": f"What changed recently for the {sc} visa?", "zh": f"{sc}签证最近有什么变化？"}[l]),
                _each(lambda l: v["changes"][l][i]), url)
        x = extra.get(sc)
        if not x:
            continue
        for key, qq in (("stay", ("Visa {sc} cho ở Úc bao lâu?", "How long can you stay on the {sc} visa?", "{sc}签证可以停留多久？")),
                        ("work", ("Có visa {sc} thì được đi làm thế nào?", "What work rights come with the {sc} visa?", "{sc}签证的工作权利是什么？")),
                        ("family", ("Visa {sc} có kèm được gia đình không?", "Can family come on the {sc} visa?", "{sc}签证可以带家人吗？")),
                        ("pr", ("Từ visa {sc}, đường lên thường trú là gì?", "From the {sc} visa, what is the path to permanent residence?", "从{sc}签证如何走向永居？"))):
            if x.get(key):
                add(_each(lambda l: qq[("vi", "en", "zh").index(l)].format(sc=sc)), x[key], url)
        if x.get("steps"):
            add(_each(lambda l: {"vi": f"Bước đầu tiên khi xin visa {sc} là gì?", "en": f"What is the first step for a {sc} visa?", "zh": f"申请{sc}签证的第一步是什么？"}[l]),
                _each(lambda l: x["steps"][l][0]), url)
            add(_each(lambda l: {"vi": f"Bước cuối cùng của hồ sơ visa {sc}?", "en": f"What is the last step of a {sc} application?", "zh": f"{sc}签证申请的最后一步？"}[l]),
                _each(lambda l: x["steps"][l][-1]), url)
        if x.get("obligations"):
            add(_each(lambda l: {"vi": f"Có visa {sc} rồi, bạn phải nhớ nghĩa vụ gì?", "en": f"Once you hold a {sc} visa, what must you remember?", "zh": f"持有{sc}签证后必须记住什么义务？"}[l]),
                _each(lambda l: x["obligations"][l][0]), url)

    # ---- thresholds and points test
    T = data["thresholds_2026_27"]
    for k, t in T.items():
        val = t["value"]
        add(_each(lambda l: {"vi": f"Con số của “{t['label']['vi']}” là bao nhiêu?", "en": f"What is the figure for “{t['label']['en']}”?", "zh": f"“{t['label']['zh']}”是多少？"}[l]),
            _each(lambda l: _n(val, l) if isinstance(val, (int, float)) else str(val)), surl(t.get("src")))
    P = data["points_test_schedule_6D"]; purl = surl(P.get("src"))
    pts = lambda p: _each(lambda l: {"vi": f"{p} điểm", "en": f"{p} points", "zh": f"{p}分"}[l])
    for lo, hi, p in P["age"]:
        add(_each(lambda l: {"vi": f"Tuổi {lo}–{hi} được bao nhiêu điểm di trú?", "en": f"How many points for age {lo}–{hi}?", "zh": f"{lo}–{hi}岁可得多少分？"}[l]), pts(p), purl)
    for k, p in P["english"].items():
        add(_each(lambda l: {"vi": f"Tiếng Anh mức {k.title()} được bao nhiêu điểm?", "en": f"How many points for {k.title()} English?", "zh": f"{k.title()}英语可得多少分？"}[l]), pts(p), purl)
    for lo, hi, p in P["overseas_employment"]:
        add(_each(lambda l: {"vi": f"Làm việc ngoài Úc {lo}–{hi} năm (trong 10 năm qua) được mấy điểm?", "en": f"Points for {lo}–{hi} years of overseas skilled work (last 10 years)?", "zh": f"海外技术工作{lo}–{hi}年（近10年）可得几分？"}[l]), pts(p), purl)
    for lo, hi, p in P["australian_employment"]:
        add(_each(lambda l: {"vi": f"Làm việc tại Úc {lo}–{hi} năm (trong 10 năm qua) được mấy điểm?", "en": f"Points for {lo}–{hi} years of Australian skilled work (last 10 years)?", "zh": f"澳洲技术工作{lo}–{hi}年（近10年）可得几分？"}[l]), pts(p), purl)
    add(_L("Điểm kinh nghiệm làm việc (trong và ngoài Úc) cộng lại tối đa bao nhiêu?", "What is the cap on combined employment points?", "工作经验总分上限是多少？"), pts(P["employment_cap"]), purl)
    EDN = {"doctorate": _L("bằng Tiến sĩ", "a doctorate", "博士学位"), "bachelor_or_masters": _L("bằng Cử nhân/Thạc sĩ", "a bachelor or masters", "学士/硕士"),
           "diploma_or_trade": _L("Diploma/bằng nghề", "a diploma or trade qualification", "文凭/技工资格"), "recognised_by_assessing_authority": _L("bằng được cơ quan thẩm định công nhận", "a qualification recognised by the assessing authority", "评估机构认可的资格")}
    for k, p in P["education"].items():
        if k in EDN:
            add(_each(lambda l: {"vi": f"Có {EDN[k]['vi']} được bao nhiêu điểm?", "en": f"How many points for {EDN[k]['en']}?", "zh": f"拥有{EDN[k]['zh']}可得多少分？"}[l]), pts(p), purl)
    for k, lab in (("specialist_education", _L("bằng chuyên ngành STEM (Thạc sĩ nghiên cứu/Tiến sĩ tại Úc)", "specialist education (STEM research masters/PhD in Australia)", "专业教育（澳洲STEM研究型硕士/博士）")),
                   ("australian_study", _L("đáp ứng yêu cầu học tại Úc (2 năm)", "meeting the Australian study requirement (2 years)", "满足澳洲学习要求（2年）")),
                   ("professional_year", _L("hoàn thành Professional Year", "completing a Professional Year", "完成职业年")),
                   ("community_language", _L("có chứng chỉ ngôn ngữ cộng đồng (CCL/NAATI)", "a credentialled community language (NAATI CCL)", "社区语言认证（NAATI CCL）")),
                   ("regional_study", _L("học tại vùng regional", "studying in regional Australia", "在偏远地区学习"))):
        add(_each(lambda l: {"vi": f"{lab['vi'][0].upper() + lab['vi'][1:]} được cộng mấy điểm?", "en": f"How many points for {lab['en']}?", "zh": f"{lab['zh']}可加几分？"}[l]), pts(P[k]), purl)
    PTN = {"single_or_partner_citizen_pr": _L("độc thân hoặc vợ/chồng là công dân/PR", "single, or partner is a citizen/PR", "单身或配偶为公民/永居"),
           "skilled_partner": _L("vợ/chồng có tay nghề", "a skilled partner", "技术配偶"), "partner_competent_english": _L("vợ/chồng có Competent English", "a partner with Competent English", "配偶有Competent英语")}
    for k, lab in PTN.items():
        add(_each(lambda l: {"vi": f"Trường hợp {lab['vi']} được mấy điểm?", "en": f"How many partner points for {lab['en']}?", "zh": f"{lab['zh']}可得几分？"}[l]), pts(P["partner"][k]), purl)
    for k, p in P["nomination"].items():
        add(_each(lambda l: {"vi": f"Visa {k} được cộng điểm đề cử/bảo lãnh bao nhiêu?", "en": f"How many nomination/sponsorship points does visa {k} give?", "zh": f"{k}签证的提名/担保加分是多少？"}[l]), pts(p), purl)

    # ---- people and economy (ABS, RBA, Home Affairs)
    K = ins["kpi"]
    KL = {"population": (_L("Dân số Úc hiện nay khoảng bao nhiêu?", "What is Australia's population now?", "澳洲目前人口约多少？"), lambda v, l: _n(v, l)),
          "pop_growth": (_L("Dân số Úc tăng bao nhiêu % mỗi năm?", "How fast is Australia's population growing per year?", "澳洲人口年增长率是多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "nom": (_L("Di cư ròng ra nước ngoài (NOM) thêm bao nhiêu người trong 12 tháng?", "How many people did net overseas migration add in 12 months?", "12个月净海外移民增加多少人？"), lambda v, l: _n(v, l)),
          "natural": (_L("Tăng tự nhiên (sinh trừ tử) của Úc trong 12 tháng là bao nhiêu?", "What was Australia's natural increase over 12 months?", "澳洲12个月自然增长多少人？"), lambda v, l: _n(v, l)),
          "arrivals": (_L("Bao nhiêu người di cư tới Úc trong 12 tháng?", "How many migrant arrivals in 12 months?", "12个月有多少移民抵澳？"), lambda v, l: _n(v, l)),
          "departures": (_L("Bao nhiêu người di cư rời Úc trong 12 tháng?", "How many migrant departures in 12 months?", "12个月有多少移民离澳？"), lambda v, l: _n(v, l)),
          "overseas_born_pct": (_L("Bao nhiêu % dân Úc sinh ra ở nước ngoài?", "What share of Australians were born overseas?", "多少比例的澳洲人出生在海外？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "overseas_born": (_L("Bao nhiêu người ở Úc sinh ra ở nước ngoài?", "How many people in Australia were born overseas?", "在澳洲有多少人出生在海外？"), lambda v, l: _n(v, l)),
          "cash_rate": (_L("Lãi suất cơ bản của RBA hiện là bao nhiêu?", "What is the RBA cash rate?", "澳储行现金利率是多少？"), lambda v, l: f"{_n(v, l, 2)}%"),
          "cpi": (_L("Lạm phát (CPI) năm của Úc là bao nhiêu?", "What is Australia's annual CPI inflation?", "澳洲年度CPI通胀是多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "trimmed_mean": (_L("Lạm phát lõi (trimmed mean) của Úc là bao nhiêu?", "What is Australia's trimmed-mean inflation?", "澳洲截尾均值通胀是多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "rents": (_L("Giá thuê nhà ở Úc tăng bao nhiêu % trong năm?", "How much did rents rise over the year?", "澳洲房租一年上涨多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "unemployment": (_L("Tỷ lệ thất nghiệp của Úc là bao nhiêu?", "What is Australia's unemployment rate?", "澳洲失业率是多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "participation": (_L("Tỷ lệ tham gia lao động của Úc là bao nhiêu?", "What is Australia's labour force participation rate?", "澳洲劳动参与率是多少？"), lambda v, l: f"{_n(v, l, 1)}%"),
          "program_2526": (_L("Chương trình di trú thường trú 2025-26 có bao nhiêu chỗ?", "How many places in the 2025-26 permanent Migration Program?", "2025-26年度永居移民计划有多少名额？"), lambda v, l: _n(v, l)),
          "skill_2526": (_L("Diện tay nghề (Skill stream) 2025-26 có bao nhiêu chỗ?", "How many Skill stream places in 2025-26?", "2025-26年度技术类名额多少？"), lambda v, l: _n(v, l)),
          "family_2526": (_L("Diện gia đình (Family stream) 2025-26 có bao nhiêu chỗ?", "How many Family stream places in 2025-26?", "2025-26年度家庭类名额多少？"), lambda v, l: _n(v, l)),
          "employer_2526": (_L("Diện chủ bảo lãnh 2025-26 có bao nhiêu chỗ?", "How many Employer Sponsored places in 2025-26?", "2025-26年度雇主担保名额多少？"), lambda v, l: _n(v, l)),
          "state_nom_2526": (_L("Diện bang đề cử 2025-26 có bao nhiêu chỗ?", "How many State/Territory Nominated places in 2025-26?", "2025-26年度州担保名额多少？"), lambda v, l: _n(v, l))}
    for k, (q, f) in KL.items():
        if k in K and isinstance(K[k].get("value"), (int, float)):
            add(q, _each(lambda l: f(K[k]["value"], l) + (f" ({K[k]['date']})" if K[k].get("date") else "")), surl([K[k].get("src")]))
    for s in ins["states"]:
        nm = s["name"]
        add(_each(lambda l: {"vi": f"Thủ phủ của {nm['vi']} là thành phố nào?", "en": f"What is the capital of {nm['en']}?", "zh": f"{nm['zh']}的首府是哪座城市？"}[l]), _each(lambda l: s["capital"]), s.get("url", ""))
        add(_each(lambda l: {"vi": f"{nm['vi']} có bao nhiêu dân?", "en": f"How many people live in {nm['en']}?", "zh": f"{nm['zh']}有多少人口？"}[l]),
            _each(lambda l: {"vi": f"Khoảng {_n(s['pop_k'] / 1000, l, 2)} triệu", "en": f"About {_n(s['pop_k'] / 1000, l, 2)} million", "zh": f"约{_n(s['pop_k'] / 100, l, 1)}万"}[l]), s.get("url", ""))
        add(_each(lambda l: {"vi": f"Dân số {nm['vi']} tăng bao nhiêu % một năm?", "en": f"How fast is {nm['en']}'s population growing?", "zh": f"{nm['zh']}人口年增长多少？"}[l]), _each(lambda l: f"{_n(s['growth'], l, 1)}%"), s.get("url", ""))
        add(_each(lambda l: {"vi": f"Di cư ròng vào {nm['vi']} trong năm là bao nhiêu?", "en": f"What was net overseas migration to {nm['en']}?", "zh": f"{nm['zh']}的净海外移民是多少？"}[l]), _each(lambda l: _n(s["nom"], l)), s.get("url", ""))
        add(_each(lambda l: {"vi": f"{nm['vi']} có bao nhiêu suất đề cử visa 190?", "en": f"How many 190 nomination places does {nm['en']} have?", "zh": f"{nm['zh']}有多少190提名名额？"}[l]), _each(lambda l: _n(s["a190"], l)), s.get("url", ""))
        add(_each(lambda l: {"vi": f"{nm['vi']} có bao nhiêu suất đề cử visa 491?", "en": f"How many 491 nomination places does {nm['en']} have?", "zh": f"{nm['zh']}有多少491提名名额？"}[l]), _each(lambda l: _n(s["a491"], l)), s.get("url", ""))
    for r, c in enumerate(ins["countries_of_birth"], 1):
        add(_each(lambda l: {"vi": f"Bao nhiêu người ở Úc sinh ra tại {c['c']['vi']}?", "en": f"How many people in Australia were born in {c['c']['en']}?", "zh": f"在澳洲有多少人出生于{c['c']['zh']}？"}[l]), _each(lambda l: _n(c["n"], l) + f" (#{r})"))
    for r, c in enumerate(ins["program_citizenship_2526"], 1):
        add(_each(lambda l: {"vi": f"Năm 2025-26, bao nhiêu chỗ thường trú dành cho người {c['c']['vi']}?", "en": f"In 2025-26, how many permanent places went to people from {c['c']['en']}?", "zh": f"2025-26年度有多少永居名额给了{c['c']['zh']}公民？"}[l]), _each(lambda l: _n(c["n"], l) + f" (#{r})"))
    for g in ins["arrivals_by_visa_2425"]:
        add(_each(lambda l: {"vi": f"Năm 2024-25, nhóm “{g['g']['vi']}” có bao nhiêu nghìn người đến Úc?", "en": f"In 2024-25, how many thousand “{g['g']['en']}” arrived?", "zh": f"2024-25年度“{g['g']['zh']}”抵澳多少千人？"}[l]), _each(lambda l: f"{_n(g['arr'], l, 1)}k"))
        add(_each(lambda l: {"vi": f"Năm 2024-25, nhóm “{g['g']['vi']}” có bao nhiêu nghìn người rời Úc?", "en": f"In 2024-25, how many thousand “{g['g']['en']}” departed?", "zh": f"2024-25年度“{g['g']['zh']}”离澳多少千人？"}[l]), _each(lambda l: f"{_n(g['dep'], l, 1)}k"))
    for f in ins["facts"]:
        add(_each(lambda l: {"vi": f"Nước Úc: {f['k']['vi'].lower()} là gì?", "en": f"Australia: what is the {f['k']['en'].lower()}?", "zh": f"澳洲的{f['k']['zh']}是什么？"}[l]), f["v"], surl([f.get("src")]))
    for c in data.get("system_changes", []):
        add(_each(lambda l: {"vi": f"Có gì mới về “{c['topic']['vi']}”?", "en": f"What's new about “{c['topic']['en']}”?", "zh": f"关于“{c['topic']['zh']}”有什么新变化？"}[l]), c["text"], surl(c.get("src")))

    # ---- Kỳ án nước Úc (court/government sources)
    for c in cases:
        u = next((x.get("u") or x.get("url") or "" for x in (c.get("src") or []) if isinstance(x, dict) and x.get("gov")), "")
        add(_each(lambda l: {"vi": f"{c['emoji']} {c['year']}, {c['place']['vi']}: chuyện gì đã xảy ra?", "en": f"{c['emoji']} {c['year']}, {c['place']['en']}: what happened?", "zh": f"{c['emoji']} {c['year']}，{c['place']['zh']}：发生了什么？"}[l]), c["title"], u)
        if c.get("lesson"):
            add(_each(lambda l: {"vi": f"Bài học từ vụ “{c['title']['vi']}”?", "en": f"The lesson from “{c['title']['en']}”?", "zh": f"“{c['title']['zh']}”的教训是什么？"}[l]), c["lesson"], u)
    return Q
