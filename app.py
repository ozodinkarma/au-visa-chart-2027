"""Visa Úc 2027 – preliminary self-check "super app" (Streamlit). Languages: vi / en / zh.
Run:  pip install -r requirements.txt  &&  streamlit run app.py
GENERAL INFORMATION ONLY - not migration advice.
"""
import html
import json
import re
from pathlib import Path

import pandas as pd
import streamlit as st

from engine import Profile, assess, load_data, points_breakdown, status_label, LIKELY, MAYBE

HERE = Path(__file__).parent
st.set_page_config(page_title="Visa Úc 2027", page_icon="🦘", layout="centered")
data = load_data()
meta = data["meta"]
SRC = data["sources"]
esc = html.escape

# ---------------------------------------------------------------- strings
U = {
 "app": ("Visa Úc 2027", "Visa Úc 2027", "Visa Úc 2027"),
 "tag": ("Tự đánh giá sơ bộ · Tra cứu visa · Chi phí · Dịch thuật · Đại lý", "Self-check · Visa guide · Costs · Translation · Agents", "自评 · 签证查询 · 费用 · 翻译 · 代理"),
 "home": ("🏠 Trang chủ", "🏠 Home", "🏠 首页"),
 "t_check": ("Tự đánh giá", "Self-check", "自评"), "d_check": ("Xem visa nào có thể phù hợp", "See which visas may suit you", "看看哪些签证可能适合"),
 "t_chart": ("Visa chart 2027", "Visa chart 2027", "签证一览"), "d_chart": ("22 nhóm visa, tiêu chí, phí mới", "22 visa groups, criteria, fees", "22类签证、条件、费用"),
 "t_points": ("Bảng điểm", "Points test", "打分表"), "d_points": ("Điểm 189 / 190 / 491", "Points for 189 / 190 / 491", "189 / 190 / 491 分数"),
 "t_cost": ("Phí chính phủ", "Government fees", "政府费用"), "d_cost": ("Ước tính phí nộp visa", "Estimate visa charges", "估算签证申请费"),
 "t_naati": ("Dịch thuật NAATI", "NAATI translation", "NAATI翻译"), "d_naati": ("Tìm dịch thuật công chứng", "Find a certified translator", "查找认证翻译"),
 "t_agent": ("Đại lý MARA", "MARA agents", "MARA代理"), "d_agent": ("Tra cứu đại lý đã đăng ký", "Find a registered agent", "查找注册代理"),
 "t_install": ("Cài lên điện thoại", "Install on phone", "安装到手机"), "d_install": ("Dùng như một app", "Use it like an app", "像应用一样使用"),
 "t_news": ("Thay đổi & nguồn", "Changes & sources", "变化与来源"), "d_news": ("Cập nhật luật 2026", "2026 law updates", "2026年法规更新"),
 "as_at": ("Dữ liệu cập nhật đến", "Data as at", "数据更新至"),
 "credit": ("🎓 Đồ án tốt nghiệp của **Liam Nguyen**, sinh viên ngành Luật Di trú và Thạc sĩ Trí tuệ nhân tạo.",
            "🎓 Graduation project by **Liam Nguyen**, Migration Law student and Master of Artificial Intelligence.",
            "🎓 移民法专业学生、人工智能硕士 **Liam Nguyen** 的毕业设计作品。"),
 # form
 "s1": ("Thông tin cơ bản", "Basic details", "基本信息"), "age": ("Tuổi", "Age", "年龄"),
 "where": ("Hiện đang ở", "Currently", "目前所在地"), "off": ("Ngoài Úc", "Outside Australia", "澳洲境外"), "on": ("Trong Úc", "In Australia", "澳洲境内"),
 "cur_visa": ("Visa Úc đang giữ", "Current Australian visa", "当前持有的澳洲签证"),
 "eng": ("Trình độ tiếng Anh", "English level", "英语水平"), "edu": ("Bằng cấp cao nhất", "Highest qualification", "最高学历"),
 "s2": ("Học tập tại Úc", "Study in Australia", "在澳学习"),
 "asr": ("Đã học tại Úc ≥ 2 năm học", "Studied in Australia ≥ 2 academic years", "在澳学习≥2学年"),
 "recent": ("Hoàn thành bằng Úc trong 6 tháng gần nhất", "Completed an Australian qualification in the last 6 months", "近6个月内完成澳洲学历"),
 "regional": ("Học tại vùng regional", "Studied in a regional area", "在偏远地区学习"),
 "spec": ("Thạc sĩ nghiên cứu / Tiến sĩ STEM tại Úc", "Research masters / PhD in STEM in Australia", "在澳STEM研究型硕士/博士"),
 "py": ("Đã hoàn thành Professional Year", "Completed a Professional Year", "已完成职业年"),
 "ccl": ("Có chứng chỉ NAATI CCL", "Hold NAATI CCL", "持有NAATI CCL"),
 "wants": ("Muốn du học (visa 500)", "Want to study (visa 500)", "打算留学（500签证）"),
 "coe": ("Đã có CoE", "Have a CoE", "已有CoE"), "funds": ("Đủ tài chính du học", "Have enough funds to study", "有足够留学资金"),
 "s3": ("Nghề nghiệp và kinh nghiệm", "Occupation and experience", "职业与经验"),
 "oexp": ("Năm kinh nghiệm đúng nghề ở nước ngoài", "Years of skilled work overseas", "海外相关工作年数"),
 "aexp": ("Năm kinh nghiệm đúng nghề tại Úc", "Years of skilled work in Australia", "在澳相关工作年数"),
 "sa": ("Có (hoặc chắc chắn đạt) skills assessment", "Have (or will surely get) a skills assessment", "已有（或肯定能获得）职业评估"),
 "occ_hint": ("Nghề của bạn nằm trong danh sách nào?", "Which lists is your occupation on?", "您的职业在哪些清单上？"),
 "mltssl": ("MLTSSL", "MLTSSL", "MLTSSL"), "state": ("Danh sách bang", "State list", "州清单"),
 "reglist": ("Danh sách vùng", "Regional list", "偏远地区清单"), "csol": ("CSOL (482)", "CSOL (482)", "CSOL（482）"),
 "pstat": ("Tình trạng vợ/chồng (tính điểm)", "Partner status (for points)", "配偶情况（计分用）"),
 "s4": ("Chủ lao động bảo lãnh", "Employer sponsorship", "雇主担保"),
 "offer": ("Có chủ lao động Úc sẵn sàng bảo lãnh", "An Australian employer will sponsor me", "有澳洲雇主愿意担保"),
 "salary": ("Lương đề nghị (AUD/năm)", "Salary offered (AUD/year)", "提供的薪资（澳元/年）"),
 "offreg": ("Công việc ở vùng regional", "Job is in a regional area", "工作在偏远地区"),
 "y482": ("Số năm làm cho chủ bảo lãnh khi giữ 482/457", "Years with sponsor on 482/457", "持482/457为担保雇主工作年数"),
 "s5": ("Gia đình", "Family", "家庭"),
 "paus": ("Vợ/chồng/người yêu là công dân Úc, PR hoặc NZ đủ điều kiện", "Partner is an Australian citizen, PR or eligible NZ citizen", "伴侣是澳洲公民、永居或合格新西兰公民"),
 "rel12": ("Đã kết hôn, hoặc sống chung ≥ 12 tháng", "Married, or living together ≥ 12 months", "已婚，或同居≥12个月"),
 "engaged": ("Đã đính hôn", "Engaged", "已订婚"),
 "child": ("Tôi có con định cư ở Úc ≥ 2 năm", "I have a child settled in Australia ≥ 2 years", "子女在澳定居≥2年"),
 "bof": ("Ít nhất một nửa số con sống ở Úc", "At least half my children live in Australia", "至少一半子女住在澳洲"),
 "pension": ("Đã đến tuổi hưởng lương hưu Úc", "Reached Age Pension age", "已达养老金年龄"),
 "s6": ("Khác", "Other", "其他"),
 "except": ("Có thành tích xuất sắc được quốc tế công nhận", "Internationally recognised exceptional achievement", "有国际公认的杰出成就"),
 "whm": ("Có hộ chiếu nước có thoả thuận Working Holiday", "Passport of a Working Holiday partner country", "持打工度假协议国护照"),
 "agree": ("Tôi hiểu đây chỉ là thông tin chung, không phải tư vấn di trú.", "I understand this is general information only, not migration advice.", "我明白这仅为一般信息，不构成移民建议。"),
 "submit": ("Xem kết quả", "See results", "查看结果"),
 "need_agree": ("Vui lòng đánh dấu ô xác nhận trước.", "Please tick the confirmation first.", "请先勾选确认项。"),
 "results": ("Kết quả sơ bộ", "Preliminary results", "初步结果"),
 "pts_detail": ("Điểm ước tính (189)", "Estimated points (189)", "估算分数（189）"),
 "points": ("Điểm", "Points", "分数"),
 "next": ("Bước tiếp theo: nhờ một đại lý di trú đã đăng ký đánh giá đầy đủ hồ sơ (xem thẻ Đại lý MARA).",
          "Next step: ask a registered migration agent for a full assessment (see the MARA agents tile).",
          "下一步：请注册移民代理全面评估（见“MARA代理”）。"),
 # chart
 "filter": ("Lọc theo nhóm", "Filter by group", "按类别筛选"), "search": ("Tìm subclass, tên…", "Search subclass, name…", "搜索类别、名称…"),
 "fee": ("Phí từ 1/7/2026", "Fee from 1 Jul 2026", "2026年7月1日起费用"), "crit": ("Tiêu chí chính", "Key criteria", "主要条件"),
 "chg": ("Mới thay đổi", "Recent changes", "最新变化"), "src": ("Nguồn", "Sources", "来源"), "check": ("Kiểm tra", "Check", "待核实"),
 "warn_mark": ("⚠ = chưa đối chiếu được với nguồn chính phủ; kiểm tra lại trước khi dùng.", "⚠ = not confirmed against a government source; verify before use.", "⚠ = 未能与政府来源核实，使用前请核对。"),
 "thr": ("Ngưỡng 2026–27", "Thresholds 2026–27", "2026–27年度门槛"),
 # points
 "p_age": ("Tuổi", "Age", "年龄"), "p_eng": ("Tiếng Anh", "English", "英语"), "p_emp_o": ("Kinh nghiệm nước ngoài (10 năm gần nhất)", "Overseas employment (last 10 years)", "海外工作经验（近10年）"),
 "p_emp_a": ("Kinh nghiệm tại Úc (10 năm gần nhất)", "Australian employment (last 10 years)", "澳洲工作经验（近10年）"), "p_cap": ("Tổng điểm kinh nghiệm tối đa: 20", "Employment points capped at 20", "工作经验分数上限：20"),
 "p_edu": ("Bằng cấp", "Qualifications", "学历"), "p_other": ("Điểm cộng khác", "Other points", "其他加分"), "p_partner": ("Vợ/chồng", "Partner", "配偶"), "p_nom": ("Đề cử", "Nomination", "提名"),
 "years": ("năm", "years", "年"), "lt": ("dưới", "under", "少于"),
 "calc": ("Tính nhanh điểm của bạn: dùng thẻ Tự đánh giá.", "Calculate your points quickly in the Self-check tile.", "在“自评”中快速计算您的分数。"),
 # costs
 "cost_pick": ("Chọn visa", "Choose a visa", "选择签证"), "cost_on": ("Nộp khi đang ở trong Úc", "Lodging in Australia", "在澳洲境内递交"),
 "cost_base": ("Phí cơ bản (đương đơn chính)", "Base charge (main applicant)", "基本费用（主申请人）"),
 "cost_sur": ("Phụ phí nộp trong Úc", "Onshore surcharge", "境内附加费"), "cost_total": ("Tổng phí chính phủ ước tính", "Estimated government charge", "估算政府费用"),
 "cost_note": ("Chưa gồm phí cho người đi kèm, khám sức khoẻ, lý lịch tư pháp, dịch thuật, skills assessment và phí đại lý. Kiểm tra số chính xác bằng Visa Pricing Estimator của Home Affairs.",
               "Excludes family members, health checks, police checks, translation, skills assessment and agent fees. Confirm exact amounts with the Home Affairs Visa Pricing Estimator.",
               "不含随行家属、体检、无犯罪证明、翻译、职业评估和代理费。准确金额请用内政部签证费用估算器核对。"),
 "cost_na": ("Chưa có số phí đã xác nhận cho visa này.", "No confirmed fee for this visa yet.", "该签证暂无已核实的费用。"),
 "estimator": ("Mở Visa Pricing Estimator", "Open the Visa Pricing Estimator", "打开签证费用估算器"),
 # naati
 "naati_intro": ("Home Affairs yêu cầu giấy tờ không phải tiếng Anh phải kèm **bản dịch tiếng Anh**. Ở Úc, bản dịch nên do dịch giả có chứng chỉ **NAATI** thực hiện.",
                 "Home Affairs requires documents not in English to come with an **English translation**. In Australia, use a **NAATI**-certified translator.",
                 "内政部要求非英文文件附**英文翻译**。在澳洲，应使用持**NAATI**认证的翻译。"),
 "naati_docs": ("Giấy tờ thường cần dịch", "Documents that often need translating", "常需翻译的文件"),
 "naati_list": (["Giấy khai sinh, sổ hộ khẩu / CCCD", "Giấy đăng ký kết hôn, ly hôn", "Lý lịch tư pháp", "Bằng cấp, bảng điểm", "Xác nhận kinh nghiệm làm việc, hợp đồng lao động, sao kê lương"],
                ["Birth certificate, household registration / ID", "Marriage or divorce certificate", "Police certificate", "Degrees and transcripts", "Employment references, contracts, payslips"],
                ["出生证明、户口/身份证", "结婚证、离婚证", "无犯罪证明", "学位证书、成绩单", "工作证明、劳动合同、工资单"]),
 "naati_how": ("Cách tìm: vào NAATI Online Directory → chọn **Translator** → ngôn ngữ **Vietnamese** hoặc **Chinese** → dịch **sang English**.",
               "How: open the NAATI Online Directory → choose **Translator** → language **Vietnamese** or **Chinese** → **into English**.",
               "方法：打开NAATI在线名录 → 选择**Translator** → 语言选**Chinese**或**Vietnamese** → **译成英文**。"),
 "naati_btn": ("Mở NAATI Online Directory", "Open the NAATI Online Directory", "打开NAATI在线名录"),
 "naati_ccl": ("Bạn biết song ngữ? Chứng chỉ **NAATI CCL** được cộng 5 điểm trong points test.", "Bilingual? A **NAATI CCL** credential adds 5 points in the points test.", "会双语？**NAATI CCL**可在打分表中加5分。"),
 # agents
 "ag_intro": ("Chỉ **đại lý đã đăng ký với OMARA** (có số **MARN**) hoặc luật sư hành nghề mới được hỗ trợ hồ sơ di trú. Luôn kiểm tra MARN trên trang chính phủ trước khi thuê.",
              "Only **OMARA-registered agents** (with a **MARN**) or legal practitioners may give immigration assistance. Always check the MARN on the government register before hiring.",
              "只有**OMARA注册代理**（有**MARN**号）或执业律师可提供移民协助。聘用前务必在政府名册核实MARN。"),
 "ag_check": ("Kiểm tra một MARN", "Check a MARN", "核实MARN"), "ag_marn": ("Nhập MARN (7 chữ số)", "Enter MARN (7 digits)", "输入MARN（7位数字）"),
 "ag_ok": ("Định dạng hợp lệ. Bấm nút dưới để tra trên sổ đăng ký OMARA.", "Valid format. Use the button below to search the OMARA register.", "格式正确。点击下方按钮在OMARA名册查询。"),
 "ag_bad": ("MARN gồm đúng 7 chữ số.", "A MARN has exactly 7 digits.", "MARN为7位数字。"),
 "ag_btn": ("Tra cứu trên sổ đăng ký OMARA", "Search the OMARA register", "在OMARA名册查询"),
 "ag_partners": ("Đại lý đối tác", "Partner agents", "合作代理"),
 "ag_empty": ("Chưa có đại lý đối tác nào. Danh sách này chỉ hiển thị đại lý đã đồng ý tham gia và đã được kiểm tra MARN. Bạn là đại lý đã đăng ký và muốn xuất hiện ở đây? Hãy liên hệ Liam Nguyen.",
              "No partner agents yet. This list only shows agents who agreed to be listed and whose MARN was checked. Registered agent wanting to appear here? Contact Liam Nguyen.",
              "暂无合作代理。此列表仅显示同意列出且MARN已核实的代理。注册代理如希望列出，请联系 Liam Nguyen。"),
 "ag_lang": ("Ngôn ngữ", "Languages", "语言"), "ag_serv": ("Dịch vụ", "Services", "服务"), "ag_fee": ("Phí (do đại lý cung cấp)", "Fees (provided by agent)", "费用（代理提供）"),
 "ag_ver": ("Đã kiểm tra trên OMARA ngày", "Checked on OMARA on", "OMARA核实日期"),
 "ag_disc": ("App không chọn hay đề xuất đại lý cho hồ sơ cụ thể của bạn. Thông tin và phí do đại lý tự cung cấp; hãy so sánh, kiểm tra MARN và yêu cầu báo giá bằng văn bản.",
             "This app does not choose or recommend an agent for your case. Details and fees come from the agents; compare, check the MARN and ask for a written quote.",
             "本应用不会为您的个案选择或推荐代理。信息和费用由代理提供；请比较、核实MARN并索取书面报价。"),
 # install / news
 "install_cap": ("Biến link thành app trên Android và iPhone. Lưu ảnh để gửi cho người khác.", "Turn this link into an app on Android and iPhone. Save the image to share.", "在安卓和iPhone上把链接变成应用。可保存图片分享。"),
 "sys": ("Thay đổi của hệ thống", "System-wide changes", "制度性变化"), "srcs": ("Nguồn chính phủ", "Government sources", "政府来源"),
}
LANGS = {"vi": "Tiếng Việt", "en": "English", "zh": "中文"}
qp = st.query_params
if qp.get("lang") in ("vi", "en", "zh") and "lang_from_qp" not in st.session_state:
    st.session_state["lang"] = qp.get("lang"); st.session_state["lang_from_qp"] = True
if qp.get("page") and st.session_state.get("_qp_page") != qp.get("page"):
    st.session_state["page"] = qp.get("page"); st.session_state["_qp_page"] = qp.get("page")
lang = st.session_state.get("lang", "vi")
I = {"vi": 0, "en": 1, "zh": 2}[lang]
u = lambda k: U[k][I]
loc = lambda x: x[lang] if isinstance(x, dict) else x

# ---------------------------------------------------------------- style
st.markdown("""<style>
/* iOS look: system font, grouped inset lists, large titles, springboard icons, phone frame on desktop */
html,body,[class*="css"],.stApp{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue","Be Vietnam Pro","Noto Sans SC",sans-serif!important}
.stApp{background:#f2f2f7}
header[data-testid="stHeader"]{background:transparent}
.block-container{max-width:430px!important;padding:14px 16px 40px!important}
@media (min-width:700px){.sbar{display:flex!important}.block-container{margin-top:28px;border:12px solid #111;border-radius:52px;background:#f2f2f7;box-shadow:0 30px 60px rgba(0,0,0,.25),inset 0 0 0 2px #333;min-height:860px;position:relative}
.block-container:before{content:"";position:absolute;top:10px;left:50%;transform:translateX(-50%);width:120px;height:32px;background:#111;border-radius:20px;z-index:5}}
.sbar{display:none;justify-content:space-between;font-weight:600;font-size:15px;color:#000;padding:2px 12px 8px}
h1,h2,h3{letter-spacing:-.02em}
.ltitle{font-size:34px;font-weight:800;letter-spacing:-.03em;margin:6px 0 2px;color:#000}
.hero{background:linear-gradient(160deg,#0a3d91 0%,#1e66d0 55%,#3f8cff 100%);color:#fff;border-radius:22px;padding:18px 18px 14px;margin:6px 0 16px;position:relative;overflow:hidden;box-shadow:0 10px 24px rgba(10,61,145,.25)}
.hero h1{color:#fff;font-size:26px;margin:0 0 2px;line-height:1.1;font-weight:800}.hero p{margin:0;color:#dce8ff;font-size:13px}
.hero .stamp{position:absolute;right:14px;top:14px;background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:3px 10px;font-weight:600;font-size:11px}
.kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.kpi{background:rgba(255,255,255,.16);border-radius:14px;padding:8px 10px;backdrop-filter:blur(6px)}.kpi b{display:block;font-size:17px;color:#fff}.kpi span{font-size:10.5px;color:#dce8ff;line-height:1.25;display:block}
.spring{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 10px;margin:8px 0 18px}
.app{display:flex;flex-direction:column;align-items:center;text-decoration:none!important;color:#000!important;gap:6px}
.app .ic{width:62px;height:62px;border-radius:15px;display:grid;place-items:center;font-size:30px;box-shadow:0 4px 10px rgba(0,0,0,.15);color:#fff}
.app span{font-size:11.5px;text-align:center;line-height:1.2;font-weight:500}
.dock{background:rgba(255,255,255,.7);backdrop-filter:blur(12px);border-radius:28px;padding:12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:8px 0}
div[data-testid="stExpander"]{background:#fff;border:none!important;border-radius:14px;box-shadow:none;margin-bottom:10px}
div[data-testid="stExpander"] summary{font-weight:600;font-size:16px}
div[data-testid="stForm"]{border:none;padding:0}
div[data-testid="stButton"] button,div[data-testid="stFormSubmitButton"] button,a[data-testid="stLinkButton"]{border-radius:14px!important;min-height:48px;font-weight:600}
div[data-testid="stFormSubmitButton"] button{background:#007aff!important;border-color:#007aff!important;color:#fff!important;font-size:17px}
.stTextInput input,.stNumberInput input,div[data-baseweb="select"]>div{border-radius:12px!important;background:#fff!important}
.card{border-radius:16px;padding:14px 16px;margin:10px 0;background:#fff;color:#000;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.card h4{margin:0 0 6px;font-size:16px;font-weight:700}.card ul{margin:4px 0 0 16px;padding:0}.card li{margin:3px 0;font-size:14px;color:#3a3a3c}
.card.ok{border-left:5px solid #34c759}.card.maybe{border-left:5px solid #ff9f0a}.card.no{border-left:5px solid #c7c7cc;opacity:.85}
.badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700;margin-left:6px;vertical-align:middle}
.b-ok{background:#34c759;color:#fff}.b-maybe{background:#ff9f0a;color:#fff}.b-no{background:#c7c7cc;color:#fff}
.ring{display:flex;gap:10px;margin:6px 0 4px}.ring div{flex:1;background:#fff;border-radius:16px;padding:10px;text-align:center}.ring b{display:block;font-size:26px;font-weight:800}.ring span{font-size:11.5px;color:#6b6b70}
.vcard{border-radius:16px;padding:14px 16px;margin:10px 0;background:#fff;color:#000}
.vcard .sc{font-size:22px;font-weight:800;color:#007aff}.vcard .fee{float:right;font-weight:700;font-size:16px;color:#000;background:#f2f2f7;border-radius:10px;padding:2px 8px}
.vcard .meta{color:#6b6b70;font-size:13px}.vcard .new li{color:#c93400}.vcard ul{margin:4px 0 6px 16px;padding:0;font-size:14px}
.chip{display:inline-block;background:#e9f1ff;color:#0a58ca;border-radius:999px;padding:2px 9px;font-size:12px;margin:4px 4px 2px 0}
.small{font-size:12.5px;color:#6b6b70}.big{font-size:38px;font-weight:800;color:#000;letter-spacing:-.02em}
div[data-testid="stMetric"]{background:#fff;border-radius:16px;padding:10px 12px}
div[data-testid="stAlert"]{border-radius:14px}
@media (prefers-color-scheme: dark){.stApp,.block-container{background:#000!important}.card,.vcard,.ring div,div[data-testid="stExpander"],div[data-testid="stMetric"]{background:#1c1c1e!important;color:#fff!important}
.card li,.vcard ul{color:#d1d1d6}.app{color:#fff!important}.ltitle,.sbar,.vcard .fee,.big{color:#fff}.vcard .fee{background:#2c2c2e}.dock{background:rgba(44,44,46,.7)}.chip{background:#0a2a55;color:#9cc4ff}.vcard .new li{color:#ff9f80}}
</style>""", unsafe_allow_html=True)

# ---------------------------------------------------------------- header
st.markdown('<div class="sbar"><span>9:41</span><span>📶 🔋</span></div>', unsafe_allow_html=True)
c1, c2 = st.columns([1, 2])
with c2:
    if hasattr(st, "segmented_control"):
        new_lang = st.segmented_control("Language", list(LANGS), default=lang, format_func=LANGS.get, label_visibility="collapsed") or lang
    else:
        new_lang = st.radio("Language", list(LANGS), index=list(LANGS).index(lang), format_func=LANGS.get, horizontal=True, label_visibility="collapsed")
    if new_lang != lang:
        st.session_state["lang"] = new_lang
        if st.query_params.get("lang"): st.query_params["lang"] = new_lang
        st.rerun()
page = st.session_state.get("page", "home")
with c1:
    if page != "home" and st.button("‹ " + u("home").replace("🏠 ", "")):
        st.session_state["page"] = "home"; st.session_state["_qp_page"] = "home"; st.query_params.clear(); st.rerun()

T = {k: v["value"] for k, v in data["thresholds_2026_27"].items()}
st.markdown(f"""<div class="hero"><span class="stamp">{esc(meta['as_at'])}</span><h1>🦘 {esc(u('app'))}</h1><p>{esc(u('tag'))}</p>
<div class="kpis"><div class="kpi"><b>{T['CSIT']:,}</b><span>CSIT · 482 Core / 186</span></div><div class="kpi"><b>{T['SSIT']:,}</b><span>SSIT · 482 Specialist</span></div>
<div class="kpi"><b>{T['POINTS_PASS']}</b><span>{esc(u('points'))} · 189/190/491</span></div></div></div>""", unsafe_allow_html=True)


def go(p):
    st.session_state["page"] = p


def src_links(keys):
    return " · ".join(f"[{esc(SRC[k]['title'].split(':')[0])}]({SRC[k]['url']})" for k in keys if k in SRC)


ENG = {"none": ("Chưa có", "None", "无"), "functional": ("Functional (IELTS ~4.5)",) * 3, "vocational": ("Vocational (IELTS 5)",) * 3,
       "competent": ("Competent (IELTS 6)",) * 3, "proficient": ("Proficient (IELTS 7)",) * 3, "superior": ("Superior (IELTS 8)",) * 3}
EDU = {"doctorate": ("Tiến sĩ", "Doctorate", "博士"), "bachelor_or_masters": ("Cử nhân / Thạc sĩ", "Bachelor / Masters", "学士/硕士"),
       "diploma_or_trade": ("Diploma / bằng nghề", "Diploma / trade", "文凭/技工"), "none": ("Không có", "None", "无")}
VISA = {"none": ("Chưa có visa Úc", "None", "无"), "500": ("500 Du học", "500 Student", "500 学生"), "485": ("485 Tốt nghiệp", "485 Graduate", "485 毕业生"),
        "482": ("482 / 457", "482 / 457", "482 / 457"), "whm": ("417/462 Working Holiday", "417/462 Working Holiday", "417/462 打工度假"),
        "600": ("600 Du lịch", "600 Visitor", "600 访客"), "other": ("Khác", "Other", "其他")}
PARTNER = {"single_or_partner_citizen_pr": ("Độc thân, hoặc vợ/chồng là công dân/PR", "Single, or partner is citizen/PR", "单身或配偶为公民/永居"),
           "skilled_partner": ("Vợ/chồng skilled (dưới 45, Competent, có skills assessment)", "Skilled partner (under 45, Competent, assessed)", "技术配偶（未满45、Competent、有评估）"),
           "partner_competent_english": ("Vợ/chồng chỉ có Competent English", "Partner has Competent English only", "配偶仅有Competent英语"), "none": ("Khác", "Other", "其他")}
fmt = lambda tb: (lambda k: tb[k][I])

# ---------------------------------------------------------------- pages
if page == "home":
    tiles = [("check", "🧭", "t_check", "#007aff,#5ac8fa"), ("chart", "📘", "t_chart", "#5856d6,#af52de"), ("points", "🎯", "t_points", "#ff2d55,#ff6482"),
             ("cost", "💳", "t_cost", "#34c759,#30d158"), ("naati", "🌐", "t_naati", "#ff9500,#ffcc00"), ("agent", "🧑‍💼", "t_agent", "#0a3d91,#1e66d0"),
             ("install", "📲", "t_install", "#8e8e93,#c7c7cc"), ("news", "📰", "t_news", "#ff3b30,#ff6961")]
    icon = lambda k, e, t, g: (f'<a class="app" href="?page={k}&lang={lang}" target="_self"><div class="ic" style="background:linear-gradient(160deg,{g})">{e}</div>'
                               f'<span>{esc(u(t))}</span></a>')
    st.markdown('<div class="spring">' + "".join(icon(*t) for t in tiles) + '</div>', unsafe_allow_html=True)
    st.markdown('<div class="dock">' + "".join(icon(*t) for t in (tiles[0], tiles[1], tiles[5], tiles[4])) + '</div>', unsafe_allow_html=True)
    st.warning(loc(meta["disclaimer"]))

elif page == "check":
    st.markdown(f'<div class="ltitle">{esc(u("t_check"))}</div>', unsafe_allow_html=True)
    with st.form("profile"):
        with st.expander("① " + u("s1"), expanded=True):
            c1, c2 = st.columns(2)
            age = c1.number_input(u("age"), 16, 90, 30)
            onshore = c2.radio(u("where"), ["off", "on"], format_func=u, horizontal=True) == "on"
            current_visa = st.selectbox(u("cur_visa"), list(VISA), format_func=fmt(VISA))
            c1, c2 = st.columns(2)
            english = c1.selectbox(u("eng"), list(ENG), index=3, format_func=fmt(ENG))
            education = c2.selectbox(u("edu"), list(EDU), index=1, format_func=fmt(EDU))
        with st.expander("② " + u("s2")):
            aus_study_req = st.toggle(u("asr")); aus_qual_recent = st.toggle(u("recent")); regional_study = st.toggle(u("regional"))
            specialist_education = st.toggle(u("spec")); professional_year = st.toggle(u("py")); community_language = st.toggle(u("ccl"))
            wants_to_study = st.toggle(u("wants")); c1, c2 = st.columns(2); has_coe = c1.toggle(u("coe")); funds_for_study = c2.toggle(u("funds"))
        with st.expander("③ " + u("s3")):
            c1, c2 = st.columns(2)
            overseas_exp = c1.number_input(u("oexp"), 0, 40, 0); aus_exp = c2.number_input(u("aexp"), 0, 40, 0)
            skills_assessment = st.toggle(u("sa"))
            st.caption(u("occ_hint"))
            c1, c2 = st.columns(2)
            occ_mltssl = c1.toggle(u("mltssl")); occ_state = c2.toggle(u("state")); occ_regional = c1.toggle(u("reglist")); occ_csol = c2.toggle(u("csol"))
            partner_points = st.selectbox(u("pstat"), list(PARTNER), format_func=fmt(PARTNER))
        with st.expander("④ " + u("s4")):
            job_offer = st.toggle(u("offer"))
            c1, c2 = st.columns(2)
            offer_salary = c1.number_input(u("salary"), 0, 1_000_000, 0, step=1000); years_482 = c2.number_input(u("y482"), 0.0, 10.0, 0.0, step=0.5)
            offer_regional = st.toggle(u("offreg"))
        with st.expander("⑤ " + u("s5")):
            partner_aus = st.toggle(u("paus")); rel_12m = st.toggle(u("rel12")); engaged = st.toggle(u("engaged"))
            child_aus = st.toggle(u("child")); bof = st.toggle(u("bof")); pension = st.toggle(u("pension"))
        with st.expander("⑥ " + u("s6")):
            exceptional = st.toggle(u("except")); whm = st.toggle(u("whm"))
        agree = st.checkbox(u("agree"))
        submitted = st.form_submit_button("✨ " + u("submit"), type="primary", use_container_width=True)
    if submitted:
        if not agree:
            st.error(u("need_agree")); st.session_state["saved_profile"] = None
        else:
            st.session_state["saved_profile"] = Profile(
                age=age, onshore=onshore, current_visa=current_visa, english=english, education=education,
                aus_study_req=aus_study_req, aus_qual_recent=aus_qual_recent, regional_study=regional_study,
                specialist_education=specialist_education, professional_year=professional_year, community_language=community_language,
                skills_assessment=skills_assessment, occ_mltssl=occ_mltssl, occ_state_list=occ_state, occ_regional_list=occ_regional, occ_csol=occ_csol,
                overseas_exp_years=overseas_exp, aus_exp_years=aus_exp, job_offer=job_offer, offer_salary=offer_salary, offer_regional=offer_regional,
                years_with_sponsor_on_482=years_482, partner_points=partner_points, partner_is_aus_citizen_pr=partner_aus,
                in_relationship_12m_or_married=rel_12m, engaged_to_aus_citizen_pr=engaged, child_settled_in_aus=child_aus,
                balance_of_family=bof, age_pension_age=pension, wants_to_study=wants_to_study, has_coe=has_coe, funds_for_study=funds_for_study,
                exceptional_achievement=exceptional, whm_eligible_passport=whm)
    p = st.session_state.get("saved_profile")
    if p:
        res = assess(p, data, lang)
        pts = points_breakdown(p, data, "189", lang)
        total = list(pts.values())[-1]
        n_ok = sum(r.status == LIKELY for r in res); n_maybe = sum(r.status == MAYBE for r in res)
        st.markdown(f'<div class="ring"><div><b style="color:#34c759">{n_ok}</b><span>{esc(status_label(LIKELY, lang))}</span></div>'
                    f'<div><b style="color:#ff9f0a">{n_maybe}</b><span>{esc(status_label(MAYBE, lang))}</span></div>'
                    f'<div><b style="color:#007aff">{total}</b><span>{esc(u("pts_detail"))}</span></div></div>', unsafe_allow_html=True)
        st.subheader(u("results"))
        by_sc = {v["subclass"]: v for v in data["visas"]}
        cls = {LIKELY: ("ok", "b-ok"), MAYBE: ("maybe", "b-maybe")}
        for r in res:
            c, b = cls.get(r.status, ("no", "b-no"))
            v = by_sc.get(r.subclass); name = loc(v["name"]) if v else r.name
            items = "".join(f"<li>✓ {esc(x)}</li>" for x in r.reasons) + "".join(f"<li>• {esc(x)}</li>" for x in r.gaps)
            st.markdown(f'<div class="card {c}"><h4>{esc(r.subclass)} · {esc(name)}<span class="badge {b}">{esc(status_label(r.status, lang))}</span></h4><ul>{items}</ul></div>', unsafe_allow_html=True)
        with st.expander("🎯 " + u("pts_detail")):
            st.dataframe(pd.DataFrame({u("points"): pts}), use_container_width=True)
        st.info(u("next"))

elif page == "chart":
    st.markdown(f'<div class="ltitle">{esc(u("t_chart"))}</div>', unsafe_allow_html=True)
    groups = list(dict.fromkeys(loc(v["group"]) for v in data["visas"]))
    pick = st.pills(u("filter"), groups, selection_mode="multi", default=groups) if hasattr(st, "pills") else st.multiselect(u("filter"), groups, default=groups)
    q = st.text_input(u("search"), label_visibility="collapsed", placeholder=u("search")).lower().strip()
    for v in data["visas"]:
        if loc(v["group"]) not in (pick or []) or (q and q not in json.dumps(v, ensure_ascii=False).lower()):
            continue
        fee = f"{v['vac']:,} AUD" if v["vac"] else u("check")
        warn = " ⚠" if v["sch1_verify"] == "check" else ""
        crit = "".join(f"<li>{esc(x)}</li>" for x in loc(v["key_criteria"]))
        chg = "".join(f"<li>{esc(x)}</li>" for x in loc(v["changes"]))
        st.markdown(f"""<div class="vcard"><span class="fee">{esc(fee)}</span><span class="sc">{esc(v['subclass'])}</span> <b>{esc(v['name_en'])}</b><br>
<span class="meta">{esc(loc(v['name']))} · {esc(loc(v['type']))} · Sch 1: {esc(loc(v['sch1']))}{warn}</span><br>
<span class="chip">{esc(loc(v['group']))}</span><span class="chip">{esc(loc(v['location']))}</span>
<div class="small">{esc(loc(v['vac_note']))}</div><b>{esc(u('crit'))}</b><ul>{crit}</ul>{f'<b>{esc(u("chg"))}</b><ul class="new">{chg}</ul>' if chg else ''}</div>""", unsafe_allow_html=True)
        st.caption(f"{u('src')}: " + src_links(v["src"]))
    st.caption(u("warn_mark"))
    st.subheader(u("thr"))
    for t in data["thresholds_2026_27"].values():
        st.markdown(f"**{t['value']:,}** · {loc(t['label'])}" + ("" if t["verify"] == "ok" else " ⚠") + f"  \n<span class='small'>{src_links(t['src'])}</span>", unsafe_allow_html=True)

elif page == "points":
    st.markdown(f'<div class="ltitle">{esc(u("t_points"))}</div>', unsafe_allow_html=True)
    P = data["points_test_schedule_6D"]
    st.info(loc(P["note"]))
    y = u("years")
    def table(title, rows):
        st.markdown(f"**{title}**")
        st.dataframe(pd.DataFrame(rows, columns=["", u("points")]), hide_index=True, use_container_width=True)
    c1, c2 = st.columns(2)
    with c1:
        table(u("p_age"), [[f"{a}–{b}", p] for a, b, p in P["age"]])
        table(u("p_eng"), [["Competent", 0], ["Proficient", 10], ["Superior", 20]])
        table(u("p_edu"), [[EDU["doctorate"][I], 20], [EDU["bachelor_or_masters"][I], 15], [EDU["diploma_or_trade"][I], 10]])
    with c2:
        table(u("p_emp_o"), [[f"{u('lt')} 3 {y}", 0], [f"3–4 {y}", 5], [f"5–7 {y}", 10], [f"8–10 {y}", 15]])
        table(u("p_emp_a"), [[f"1–2 {y}", 5], [f"3–4 {y}", 10], [f"5–7 {y}", 15], [f"8–10 {y}", 20]])
        st.caption(u("p_cap"))
        table(u("p_nom"), [["190", 5], ["491", 15]])
    table(u("p_partner"), [[PARTNER["single_or_partner_citizen_pr"][I], 10], [PARTNER["skilled_partner"][I], 10], [PARTNER["partner_competent_english"][I], 5]])
    table(u("p_other"), [["Specialist education (STEM)", 10], ["Australian study", 5], ["Professional Year", 5], ["NAATI CCL", 5], [u("regional"), 5]])
    st.caption(u("calc") + "  ·  " + src_links(P["src"]))

elif page == "cost":
    st.markdown(f'<div class="ltitle">{esc(u("t_cost"))}</div>', unsafe_allow_html=True)
    ON = {"500", "590", "485", "820/801", "804/864/884"}
    opts = [v for v in data["visas"]]
    v = st.selectbox(u("cost_pick"), opts, format_func=lambda v: f"{v['subclass']} · {loc(v['name'])}")
    on = st.toggle(u("cost_on"), value=False)
    if v["vac"]:
        sur = 1500 if (on and v["subclass"] in ON) else 0
        c1, c2 = st.columns(2)
        c1.metric(u("cost_base"), f"{v['vac']:,} AUD"); c2.metric(u("cost_sur"), f"{sur:,} AUD")
        st.markdown(f"<div class='small'>{esc(u('cost_total'))}</div><div class='big'>{v['vac'] + sur:,} AUD</div>", unsafe_allow_html=True)
        if loc(v["vac_note"]):
            st.caption(loc(v["vac_note"]))
    else:
        st.warning(u("cost_na"))
    st.info(u("cost_note"))
    st.link_button(u("estimator"), SRC["ha_estimator"]["url"], use_container_width=True)
    st.caption(f"{u('src')}: " + src_links(["legis_measures1", "legis_onshore", "ha_pricing"]))

elif page == "naati":
    st.markdown(f'<div class="ltitle">{esc(u("t_naati"))}</div>', unsafe_allow_html=True)
    st.markdown(u("naati_intro"))
    st.markdown("**" + u("naati_docs") + "**")
    st.markdown("\n".join("- " + x for x in u("naati_list")))
    st.markdown(u("naati_how"))
    st.link_button("🌐 " + u("naati_btn"), SRC["naati"]["url"], type="primary", use_container_width=True)
    st.success(u("naati_ccl"))

elif page == "agent":
    st.markdown(f'<div class="ltitle">{esc(u("t_agent"))}</div>', unsafe_allow_html=True)
    st.markdown(u("ag_intro"))
    st.markdown("**" + u("ag_check") + "**")
    marn = st.text_input(u("ag_marn"), max_chars=7).strip()
    if marn:
        st.success(u("ag_ok")) if re.fullmatch(r"\d{7}", marn) else st.error(u("ag_bad"))
    st.link_button("🔎 " + u("ag_btn"), SRC["omara"]["url"], type="primary", use_container_width=True)
    st.markdown("### " + u("ag_partners"))
    agents = []
    try:
        agents = json.loads((HERE / "agents.json").read_text(encoding="utf-8")).get("agents", [])
    except Exception:
        pass
    agents = [a for a in agents if re.fullmatch(r"\d{7}", str(a.get("marn", "")))]
    if not agents:
        st.info(u("ag_empty"))
    for a in agents:
        contact = " · ".join(esc(str(a[k])) for k in ("phone", "email", "website") if a.get(k))
        st.markdown(f"""<div class="vcard"><span class="sc">{esc(a.get('name',''))}</span><br><span class="meta">MARN <b>{esc(str(a['marn']))}</b> · {esc(a.get('business',''))}</span><br>
<span class="small">📞 {contact}</span><br>{''.join(f'<span class="chip">{esc(x)}</span>' for x in a.get('languages', []))}
<div class="small">{esc(u('ag_serv'))}: {esc(', '.join(a.get('services', [])))}</div><div class="small">{esc(u('ag_fee'))}: {esc(a.get('fee_note','—'))}</div>
<div class="small">{esc(u('ag_ver'))} {esc(a.get('verified_on','—'))}</div></div>""", unsafe_allow_html=True)
    st.caption(u("ag_disc"))

elif page == "install":
    st.markdown(f'<div class="ltitle">{esc(u("t_install"))}</div>', unsafe_allow_html=True)
    st.caption(u("install_cap"))
    img = HERE / "assets" / f"huong-dan-cai-app-{lang}.png"
    if img.exists():
        st.image(str(img), use_container_width=True)
        st.download_button("⬇ PNG", img.read_bytes(), file_name=img.name, mime="image/png")

elif page == "news":
    st.markdown(f'<div class="ltitle">{esc(u("t_news"))}</div>', unsafe_allow_html=True)
    st.markdown("**" + u("sys") + "**")
    for c in data["system_changes"]:
        st.markdown(f"- **{loc(c['topic'])}**: {loc(c['text'])}" + ("" if c["verify"] == "ok" else " ⚠") + (f"  \n  <span class='small'>{src_links(c['src'])}</span>" if c.get("src") else ""), unsafe_allow_html=True)
    st.markdown("**" + u("srcs") + "**")
    for s in SRC.values():
        st.markdown(f"- [{s['title']}]({s['url']})")

st.divider()
st.caption(f"{u('as_at')} {meta['as_at']} · {loc(meta['disclaimer'])}")
st.caption(u("credit"))
