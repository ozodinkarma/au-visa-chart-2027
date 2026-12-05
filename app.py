"""Streamlit web app: preliminary visa self-assessment + 2027 visa chart.
Languages: Tiếng Việt / English / 中文.

Run:  pip install -r requirements.txt  &&  streamlit run app.py
GENERAL INFORMATION ONLY - not migration advice.
"""
from pathlib import Path

import pandas as pd
import streamlit as st

from engine import Profile, assess, load_data, points_breakdown, status_label, LIKELY, MAYBE

st.set_page_config(page_title="Australian visa self-check", page_icon="🦘", layout="wide")
data = load_data()
meta = data["meta"]

LANGS = {"vi": "Tiếng Việt", "en": "English", "zh": "中文"}
lang = st.radio("Language", list(LANGS), format_func=LANGS.get, horizontal=True,
                label_visibility="collapsed", key="lang")

# UI strings: key -> (vi, en, zh)
U = {
 "title": ("Tự đánh giá sơ bộ visa Úc 2027", "Australian visa preliminary self-check 2027", "2027澳洲签证初步自评"),
 "as_at": ("Dữ liệu cập nhật đến", "Data as at", "数据更新至"),
 "tabs": (["Tự đánh giá", "Visa chart 2027", "Bảng điểm (points test)", "Thay đổi hệ thống"],
          ["Self-check", "Visa chart 2027", "Points test", "System changes"],
          ["自评", "2027签证一览表", "打分表", "制度变化"]),
 "s1": ("1. Thông tin cơ bản", "1. Basic details", "1. 基本信息"),
 "age": ("Tuổi", "Age", "年龄"),
 "where": ("Hiện đang ở", "Currently", "目前所在地"),
 "off": ("Ngoài Úc", "Outside Australia", "澳洲境外"), "on": ("Trong Úc", "In Australia", "澳洲境内"),
 "cur_visa": ("Visa Úc đang giữ", "Current Australian visa", "当前持有的澳洲签证"),
 "eng": ("Trình độ tiếng Anh", "English level", "英语水平"),
 "edu": ("Bằng cấp cao nhất", "Highest qualification", "最高学历"),
 "s2": ("2. Học tập tại Úc", "2. Study in Australia", "2. 在澳学习"),
 "asr": ("Đã học tại Úc ≥ 2 năm học (Australian Study Requirement)", "Studied in Australia ≥ 2 academic years (Australian Study Requirement)", "在澳学习≥2学年（澳洲学习要求）"),
 "recent": ("Hoàn thành bằng Úc trong 6 tháng gần nhất", "Completed an Australian qualification in the last 6 months", "近6个月内完成澳洲学历"),
 "regional": ("Học tại vùng regional", "Studied in a regional area", "在偏远地区学习"),
 "spec": ("Thạc sĩ nghiên cứu / Tiến sĩ STEM tại Úc", "Research masters / PhD in STEM in Australia", "在澳STEM研究型硕士/博士"),
 "py": ("Đã hoàn thành Professional Year", "Completed a Professional Year", "已完成职业年"),
 "ccl": ("Có chứng chỉ NAATI CCL", "Hold NAATI CCL", "持有NAATI CCL"),
 "wants": ("Muốn du học (visa 500)", "Want to study (visa 500)", "打算留学（500签证）"),
 "coe": ("Đã có CoE", "Have a CoE", "已有CoE"), "funds": ("Đủ tài chính du học", "Have enough funds to study", "有足够留学资金"),
 "s3": ("3. Nghề nghiệp và kinh nghiệm", "3. Occupation and experience", "3. 职业与经验"),
 "oexp": ("Số năm kinh nghiệm đúng nghề ở nước ngoài (10 năm gần nhất)", "Years of skilled work overseas (last 10 years)", "海外相关工作年数（近10年）"),
 "aexp": ("Số năm kinh nghiệm đúng nghề tại Úc (10 năm gần nhất)", "Years of skilled work in Australia (last 10 years)", "在澳相关工作年数（近10年）"),
 "sa": ("Có (hoặc chắc chắn đạt) skills assessment cho nghề", "Have (or will surely get) a skills assessment", "已有（或肯定能获得）职业评估"),
 "occ_hint": ("Tự tra nghề của bạn trên danh sách nghề của Home Affairs rồi đánh dấu:", "Check your occupation on the Home Affairs lists, then tick:", "请在内政部职业清单上查询您的职业，然后勾选："),
 "mltssl": ("Nghề trong MLTSSL", "On the MLTSSL", "在MLTSSL上"), "state": ("Trong danh sách bang", "On a state list", "在州清单上"),
 "reglist": ("Trong danh sách vùng", "On a regional list", "在偏远地区清单上"), "csol": ("Trong CSOL (482)", "On the CSOL (482)", "在CSOL上（482）"),
 "pstat": ("Tình trạng vợ/chồng (tính điểm)", "Partner status (for points)", "配偶情况（计分用）"),
 "s4": ("4. Chủ lao động bảo lãnh", "4. Employer sponsorship", "4. 雇主担保"),
 "offer": ("Có chủ lao động Úc sẵn sàng bảo lãnh", "An Australian employer is willing to sponsor me", "有澳洲雇主愿意担保"),
 "salary": ("Lương đề nghị (AUD/năm)", "Salary offered (AUD/year)", "提供的薪资（澳元/年）"),
 "offreg": ("Công việc ở vùng regional", "Job is in a regional area", "工作在偏远地区"),
 "y482": ("Số năm đã làm cho chủ bảo lãnh khi giữ 482/457", "Years worked for sponsor while on 482/457", "持482/457为担保雇主工作年数"),
 "s5": ("5. Gia đình", "5. Family", "5. 家庭"),
 "paus": ("Vợ/chồng/người yêu là công dân Úc, PR hoặc công dân NZ đủ điều kiện", "My partner is an Australian citizen, PR or eligible NZ citizen", "我的伴侣是澳洲公民、永居或合格新西兰公民"),
 "rel12": ("Đã kết hôn, hoặc sống chung ≥ 12 tháng", "Married, or living together ≥ 12 months", "已婚，或同居≥12个月"),
 "engaged": ("Đã đính hôn, dự định cưới", "Engaged, planning to marry", "已订婚，计划结婚"),
 "child": ("Tôi là cha/mẹ có con định cư ở Úc ≥ 2 năm", "I am a parent with a child settled in Australia ≥ 2 years", "我是父母，子女在澳定居≥2年"),
 "bof": ("Ít nhất một nửa số con sống ở Úc (balance of family)", "At least half my children live in Australia (balance of family)", "至少一半子女住在澳洲（家庭平衡）"),
 "pension": ("Đã đến tuổi hưởng lương hưu Úc", "Reached Australian Age Pension age", "已达澳洲养老金年龄"),
 "s6": ("6. Khác", "6. Other", "6. 其他"),
 "except": ("Có thành tích xuất sắc được quốc tế công nhận", "Internationally recognised exceptional achievement", "有国际公认的杰出成就"),
 "whm": ("Có hộ chiếu nước có thoả thuận Working Holiday với Úc", "Passport of a Working Holiday partner country", "持有与澳洲有打工度假协议国家的护照"),
 "agree": ("Tôi hiểu đây chỉ là thông tin chung, không phải tư vấn di trú.", "I understand this is general information only, not migration advice.", "我明白这仅为一般信息，不构成移民建议。"),
 "submit": ("Xem kết quả sơ bộ", "See preliminary results", "查看初步结果"),
 "need_agree": ("Vui lòng đánh dấu xác nhận ở cuối biểu mẫu trước.", "Please tick the confirmation at the end of the form first.", "请先勾选表单末尾的确认项。"),
 "results": ("Kết quả sơ bộ", "Preliminary results", "初步结果"),
 "pts_detail": ("Chi tiết điểm ước tính (189)", "Estimated points breakdown (189)", "估算分数明细（189）"),
 "points": ("Điểm", "Points", "分数"),
 "next": ("Bước tiếp theo: liên hệ một đại lý di trú đã đăng ký (tra cứu tại mara.gov.au) để được đánh giá đầy đủ hồ sơ của bạn.",
          "Next step: contact a registered migration agent (search at mara.gov.au) for a full assessment of your case.",
          "下一步：联系注册移民代理（可在 mara.gov.au 查询）对您的情况进行全面评估。"),
 "filter": ("Lọc theo nhóm", "Filter by group", "按类别筛选"),
 "cols": (["Subclass", "Tên", "Loại", "Nơi nộp", "Sch 1 item", "Phí 1/7/2026 (AUD)", "Tiêu chí chính (Sch 2)", "Thay đổi mới"],
          ["Subclass", "Name", "Type", "Where to apply", "Sch 1 item", "Fee 1 Jul 2026 (AUD)", "Key criteria (Sch 2)", "Recent changes"],
          ["类别", "名称", "类型", "递交地点", "附表1条款", "2026年7月1日费用（澳元）", "主要标准（附表2）", "最新变化"]),
 "check": ("Kiểm tra", "Check", "待核实"),
 "warn_mark": ("⚠ = chưa xác nhận được với nguồn 2026, kiểm tra trong Migration Regulations hiện hành.",
               "⚠ = not confirmed against 2026 sources; check the current Migration Regulations.",
               "⚠ = 未能与2026年资料核实，请核对现行《移民条例》。"),
 "thr": ("Ngưỡng 2026–27", "Thresholds 2026–27", "2026–27年度门槛"),
 "thr_cols": (["Ngưỡng", "Giá trị", "Đã xác nhận"], ["Threshold", "Value", "Confirmed"], ["门槛", "数值", "已核实"]),
 "age_col": ("Tuổi", "Age", "年龄"),
 "sources": ("Nguồn", "Sources", "资料来源"),
 "install": ("📲 Cài lên điện thoại", "📲 Install on phone", "📲 安装到手机"),
 "install_cap": ("Hướng dẫn biến link thành app trên Android và iPhone. Bạn có thể lưu ảnh này để gửi cho người khác.",
                 "How to turn this link into an app on Android and iPhone. You can save this image to share.",
                 "在安卓和iPhone上把链接变成应用的方法。可保存此图片分享给他人。"),
 "credit": ("🎓 Đồ án tốt nghiệp của **Liam Nguyen**, sinh viên ngành Luật Di trú và Thạc sĩ Trí tuệ nhân tạo.",
            "🎓 Graduation project by **Liam Nguyen**, Migration Law student and Master of Artificial Intelligence.",
            "🎓 移民法专业学生、人工智能硕士 **Liam Nguyen** 的毕业设计作品。"),
}
I = {"vi": 0, "en": 1, "zh": 2}[lang]
u = lambda k: U[k][I]
loc = lambda x: x[lang] if isinstance(x, dict) else x

ENG = {"none": ("Chưa có", "None", "无"), "functional": ("Functional (IELTS ~4.5)",) * 2 + ("Functional（雅思约4.5）",),
       "vocational": ("Vocational (IELTS 5)",) * 2 + ("Vocational（雅思5）",), "competent": ("Competent (IELTS 6)",) * 2 + ("Competent（雅思6）",),
       "proficient": ("Proficient (IELTS 7)",) * 2 + ("Proficient（雅思7）",), "superior": ("Superior (IELTS 8)",) * 2 + ("Superior（雅思8）",)}
EDU = {"doctorate": ("Tiến sĩ", "Doctorate", "博士"), "bachelor_or_masters": ("Cử nhân / Thạc sĩ", "Bachelor / Masters", "学士/硕士"),
       "diploma_or_trade": ("Diploma / bằng nghề", "Diploma / trade qualification", "文凭/技工资格"), "none": ("Không có", "None", "无")}
VISA = {"none": ("Không có / chưa có visa Úc", "None", "无澳洲签证"), "500": ("500 Du học", "500 Student", "500 学生"),
        "485": ("485 Tốt nghiệp", "485 Graduate", "485 毕业生"), "482": ("482 / 457 Bảo lãnh chủ lao động", "482 / 457 Employer sponsored", "482/457 雇主担保"),
        "whm": ("417/462 Working Holiday",) * 2 + ("417/462 打工度假",), "600": ("600 Du lịch", "600 Visitor", "600 访客"), "other": ("Khác", "Other", "其他")}
PARTNER = {"single_or_partner_citizen_pr": ("Độc thân, hoặc vợ/chồng là công dân/PR Úc", "Single, or partner is an Australian citizen/PR", "单身，或配偶为澳洲公民/永居"),
           "skilled_partner": ("Vợ/chồng có skills assessment, tiếng Anh Competent, dưới 45", "Partner has skills assessment, Competent English, under 45", "配偶有职业评估、Competent英语、未满45岁"),
           "partner_competent_english": ("Vợ/chồng chỉ có tiếng Anh Competent", "Partner has Competent English only", "配偶仅有Competent英语"),
           "none": ("Khác", "Other", "其他")}
fmt = lambda table: (lambda k: table[k][I])

st.title(u("title"))
st.warning(loc(meta["disclaimer"]))
st.caption(f"{u('as_at')} {meta['as_at']}. {loc(meta['fee_note'])}")
st.markdown(u("credit"))

tab_check, tab_chart, tab_points, tab_changes, tab_install = st.tabs(u("tabs") + [u("install")])
by_sc = {v["subclass"]: v for v in data["visas"]}

with tab_check:
    with st.form("profile"):
        st.subheader(u("s1"))
        c1, c2, c3 = st.columns(3)
        age = c1.number_input(u("age"), 16, 90, 30)
        onshore = c2.radio(u("where"), ["off", "on"], format_func=u) == "on"
        current_visa = c3.selectbox(u("cur_visa"), list(VISA), format_func=fmt(VISA))
        c1, c2 = st.columns(2)
        english = c1.selectbox(u("eng"), list(ENG), index=3, format_func=fmt(ENG))
        education = c2.selectbox(u("edu"), list(EDU), index=1, format_func=fmt(EDU))

        st.subheader(u("s2"))
        c1, c2, c3 = st.columns(3)
        aus_study_req = c1.checkbox(u("asr"))
        aus_qual_recent = c2.checkbox(u("recent"))
        regional_study = c3.checkbox(u("regional"))
        c1, c2, c3 = st.columns(3)
        specialist_education = c1.checkbox(u("spec"))
        professional_year = c2.checkbox(u("py"))
        community_language = c3.checkbox(u("ccl"))
        wants_to_study = st.checkbox(u("wants"))
        c1, c2 = st.columns(2)
        has_coe = c1.checkbox(u("coe"))
        funds_for_study = c2.checkbox(u("funds"))

        st.subheader(u("s3"))
        c1, c2 = st.columns(2)
        overseas_exp = c1.number_input(u("oexp"), 0, 40, 0)
        aus_exp = c2.number_input(u("aexp"), 0, 40, 0)
        skills_assessment = st.checkbox(u("sa"))
        st.caption(u("occ_hint"))
        c1, c2, c3, c4 = st.columns(4)
        occ_mltssl = c1.checkbox(u("mltssl"))
        occ_state = c2.checkbox(u("state"))
        occ_regional = c3.checkbox(u("reglist"))
        occ_csol = c4.checkbox(u("csol"))
        partner_points = st.selectbox(u("pstat"), list(PARTNER), format_func=fmt(PARTNER))

        st.subheader(u("s4"))
        job_offer = st.checkbox(u("offer"))
        c1, c2, c3 = st.columns(3)
        offer_salary = c1.number_input(u("salary"), 0, 1_000_000, 0, step=1000)
        offer_regional = c2.checkbox(u("offreg"))
        years_482 = c3.number_input(u("y482"), 0.0, 10.0, 0.0, step=0.5)

        st.subheader(u("s5"))
        c1, c2, c3 = st.columns(3)
        partner_aus = c1.checkbox(u("paus"))
        rel_12m = c2.checkbox(u("rel12"))
        engaged = c3.checkbox(u("engaged"))
        c1, c2, c3 = st.columns(3)
        child_aus = c1.checkbox(u("child"))
        bof = c2.checkbox(u("bof"))
        pension = c3.checkbox(u("pension"))

        st.subheader(u("s6"))
        c1, c2 = st.columns(2)
        exceptional = c1.checkbox(u("except"))
        whm = c2.checkbox(u("whm"))

        agree = st.checkbox(u("agree"))
        submitted = st.form_submit_button(u("submit"))

    if submitted:
        st.session_state["saved_profile"] = None if not agree else Profile(
            age=age, onshore=onshore, current_visa=current_visa, english=english, education=education,
            aus_study_req=aus_study_req, aus_qual_recent=aus_qual_recent, regional_study=regional_study,
            specialist_education=specialist_education, professional_year=professional_year,
            community_language=community_language, skills_assessment=skills_assessment,
            occ_mltssl=occ_mltssl, occ_state_list=occ_state, occ_regional_list=occ_regional, occ_csol=occ_csol,
            overseas_exp_years=overseas_exp, aus_exp_years=aus_exp, job_offer=job_offer,
            offer_salary=offer_salary, offer_regional=offer_regional, years_with_sponsor_on_482=years_482,
            partner_points=partner_points, partner_is_aus_citizen_pr=partner_aus,
            in_relationship_12m_or_married=rel_12m, engaged_to_aus_citizen_pr=engaged,
            child_settled_in_aus=child_aus, balance_of_family=bof, age_pension_age=pension,
            wants_to_study=wants_to_study, has_coe=has_coe, funds_for_study=funds_for_study,
            exceptional_achievement=exceptional, whm_eligible_passport=whm)
        if not agree:
            st.error(u("need_agree"))

    # Results stay visible when the language is switched
    p = st.session_state.get("saved_profile")
    if p:
        st.subheader(u("results"))
        icon = {LIKELY: "🟢", MAYBE: "🟡"}
        for r in assess(p, data, lang):
            v = by_sc.get(r.subclass)
            name = f"{r.name} · {loc(v['name'])}" if v and lang != "en" else r.name
            with st.expander(f"{icon.get(r.status, '⚪')} {r.subclass} {name}: {status_label(r.status, lang)}",
                             expanded=r.status != "unlikely"):
                for x in r.reasons:
                    st.write("✓ " + x)
                for x in r.gaps:
                    st.write("• " + x)
        with st.expander(u("pts_detail")):
            st.table(pd.Series(points_breakdown(p, data, "189", lang), name=u("points")))
        st.info(u("next"))

with tab_chart:
    groups = list(dict.fromkeys(loc(v["group"]) for v in data["visas"]))
    pick = st.multiselect(u("filter"), groups, default=groups)
    cols = u("cols")
    rows = []
    for v in data["visas"]:
        if loc(v["group"]) not in pick:
            continue
        rows.append(dict(zip(cols, [
            v["subclass"], f"{v['name_en']} ({loc(v['name'])})" if lang != "en" else loc(v["name"]), loc(v["type"]),
            loc(v["location"]), loc(v["sch1"]) + (" ⚠" if v["sch1_verify"] == "check" else ""),
            f"{v['vac']:,}" if v["vac"] else u("check"),
            "\n".join("• " + c for c in loc(v["key_criteria"])),
            "\n".join("• " + c for c in loc(v["changes"]))])))
    st.dataframe(pd.DataFrame(rows), width="stretch", hide_index=True)
    st.caption(u("warn_mark"))
    st.subheader(u("thr"))
    tc = u("thr_cols")
    st.table(pd.DataFrame([{tc[0]: loc(t["label"]), tc[1]: f"{t['value']:,}", tc[2]: "✓" if t["verify"] == "ok" else "⚠"}
                           for t in data["thresholds_2026_27"].values()]))

with tab_points:
    t = data["points_test_schedule_6D"]
    st.write(loc(t["note"]))
    st.table(pd.DataFrame([{u("age_col"): f"{a}–{b}", u("points"): p} for a, b, p in t["age"]]))
    st.json({k: t[k] for k in ("english", "education", "partner", "nomination")})

with tab_changes:
    for c in data["system_changes"]:
        st.markdown(f"**{loc(c['topic'])}**: {loc(c['text'])}" + ("" if c["verify"] == "ok" else " ⚠"))
    st.subheader(u("sources"))
    for s in data["sources"].values():
        st.markdown(f"- [{s['title']}]({s['url']})" if s["url"].startswith("http") else f"- {s['title']}")

with tab_install:
    st.caption(u("install_cap"))
    img = Path(__file__).with_name("assets") / f"huong-dan-cai-app-{lang}.png"
    if img.exists():
        st.image(str(img), width=540)
        st.download_button("⬇ PNG", img.read_bytes(), file_name=img.name, mime="image/png")

st.divider()
st.caption(u("credit"))
