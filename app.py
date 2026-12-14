"""Southern Compass – preliminary self-check "super app" (Streamlit). Languages: vi / en / zh.
Run:  pip install -r requirements.txt  &&  streamlit run app.py
GENERAL INFORMATION ONLY - not migration advice.
"""
import html
import json
import os
import re
from pathlib import Path

import pandas as pd
import streamlit as st

from engine import Profile, assess, load_data, points_breakdown, status_label, LIKELY, MAYBE

HERE = Path(__file__).parent
APP_NAME = "Southern Compass"
st.set_page_config(page_title=APP_NAME, page_icon="🧭", layout="wide")
data = load_data()
meta = data["meta"]
SRC = data["sources"]
esc = html.escape

# ---------------------------------------------------------------- strings
U = {
 "app": (APP_NAME, APP_NAME, APP_NAME),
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
 "cs_t": ("Trước khi bắt đầu", "Before you start", "开始之前"),
 "cs_b": (["Thông tin chung, lấy từ nguồn chính phủ Úc. Không phải tư vấn di trú.", "Cần hỗ trợ hồ sơ: liên hệ đại lý di trú đã đăng ký (OMARA) hoặc luật sư.", "Tử vi, xăm, truyện cười và trò chơi chỉ để giải trí."],
          ["General information from Australian government sources. Not migration advice.", "For help with an application, contact a registered migration agent (OMARA) or a lawyer.", "Horoscope, fortune sticks, jokes and games are for fun only."],
          ["来自澳洲政府来源的一般信息，不构成移民建议。", "如需办理申请，请联系注册移民代理（OMARA）或律师。", "黄历、求签、笑话和游戏仅供娱乐。"]),
 "cs_ok": ("Tôi đồng ý", "I agree", "我同意"), "cs_full": ("Tuyên bố", "Statement", "声明"),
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
U.update({
 "tv_xam": ("Xin xăm", "Fortune sticks", "求签"), "xs_btn": ("🙏 Lắc ống xăm", "🙏 Shake the sticks", "🙏 摇签筒"),
 "xs_wish": ("Thành tâm nghĩ về điều bạn muốn hỏi (không bắt buộc ghi)", "Think about your question (optional)", "默想你想问的事（可不填）"),
 "xs_no": ("Quẻ số", "Stick no.", "第"), "xs_soon": ("Nội dung quẻ này đang được cập nhật.", "This fortune's text is coming soon.", "此签内容即将更新。"),
 "xs_keo": ("🪙 Xin keo xác nhận", "🪙 Toss the moon blocks", "🪙 掷筊确认"),
 "xs_thanh": ("Thánh keo (một sấp một ngửa): quẻ được chấp nhận ✨", "Holy answer (one up, one down): the stick is accepted ✨", "圣筊（一阴一阳）：此签成立 ✨"),
 "xs_am": ("Âm keo (hai sấp): thử lắc lại nhé", "Both down: shake again", "阴筊（双阴）：请重新摇签"),
 "xs_cuoi": ("Tiếu keo (hai ngửa): thần cười, hỏi lại cho rõ 😄", "Both up (laughing blocks): ask more clearly 😄", "笑筊（双阳）：神明笑了，再问清楚 😄"),
 "xs_verse": ("Thơ quẻ (dịch nghĩa)", "Verse", "签诗"), "xs_giai": ("Thầy giảng quẻ", "Commentary", "解签"), "xs_mean": ("Luận giải", "Interpretation", "解签"),
 "all_visas": ("Tất cả visa", "All visas", "全部签证"), "next_visa": ("Visa tiếp", "Next visa", "下一个"),
 "stay": ("Thời hạn", "Length of stay", "停留期限"), "work": ("Làm việc", "Work", "工作"), "family": ("Gia đình", "Family", "家属"), "pr": ("Lộ trình", "Pathway", "路径"),
 "tab_ov": ("Tổng quan", "Overview", "概览"), "tab_el": ("Điều kiện", "Eligibility", "资格"), "tab_st": ("Các bước", "Step by step", "步骤"),
 "tab_ob": ("Nghĩa vụ", "Obligations", "义务"), "tab_src": ("Nguồn", "Sources", "来源"),
 "vx_note": ("Tóm tắt chung để dễ hiểu. Luôn đối chiếu trang visa của Home Affairs trước khi nộp.", "Plain-language summary. Always check the Home Affairs visa page before applying.", "通俗摘要。申请前请核对内政部签证页面。"),
 "t_guide": ("Hướng dẫn", "Guide", "使用指南"), "t_fb": ("Góp ý", "Feedback", "意见反馈"),
 "g_hi": ("Xin chào bạn!", "Hello!", "您好！"),
 "g_from": ("Nhóm sinh viên Luật và Công nghệ tại Úc", "A group of law and technology students in Australia", "澳洲法律与科技专业学生团队"),
 "g_body": (["Cảm ơn bạn đã ghé thăm Southern Compass. Chúng mình là một nhóm sinh viên Luật và Công nghệ tại Úc, làm ứng dụng này để mọi người dễ tìm hiểu hệ thống visa Úc bằng tiếng Việt, tiếng Anh và tiếng Trung.",
             "Mọi ý kiến của bạn, dù nhỏ, đều giúp chúng mình làm app tốt hơn. Rất mong nhận được góp ý của bạn!"],
            ["Thank you for visiting Southern Compass. We are a group of law and technology students in Australia who built this app to make the Australian visa system easier to understand in Vietnamese, English and Chinese.",
             "Every piece of feedback, big or small, helps us improve. We'd love to hear from you!"],
            ["感谢您访问 Southern Compass。我们是一群在澳洲学习法律与科技的学生，开发这个应用，帮助大家用越南语、英语和中文了解澳洲签证制度。",
             "您的每一条意见都能帮助我们改进，期待您的反馈！"]),
 "g_how": ("Cách dùng nhanh", "Quick start", "快速上手"),
 "g_steps": ([("check", "Tự đánh giá: kéo thanh trượt, xem điểm và visa có thể phù hợp."), ("chart", "Visa chart: bấm vào từng ô visa để xem điều kiện, các bước, phí."),
              ("cost", "Phí chính phủ: chọn lộ trình để cộng tổng phí."), ("data", "Dữ liệu di dân: biểu đồ và infographic để tải, chia sẻ."),
              ("spark", "Tin & phân tích: bài viết mới về kinh tế, chính sách, di trú."), ("install", "Cài lên điện thoại để dùng như app.")],
             [("check", "Self-check: drag the sliders to see points and visas that may suit."), ("chart", "Visa chart: tap any visa tile for criteria, steps and fees."),
              ("cost", "Government fees: pick a pathway to add up costs."), ("data", "Migration data: charts and infographics to download and share."),
              ("spark", "Stories: new articles on economy, policy and migration."), ("install", "Install it on your phone like an app.")],
             [("check", "自评：拖动滑块，查看分数和可能适合的签证。"), ("chart", "签证一览：点击签证卡片查看条件、步骤、费用。"),
              ("cost", "政府费用：选择路径计算总费用。"), ("data", "移民数据：图表与信息图可下载分享。"),
              ("spark", "资讯分析：经济、政策、移民最新文章。"), ("install", "安装到手机像应用一样使用。")]),
 "g_cta": ("✍️ Gửi góp ý", "✍️ Send feedback", "✍️ 提交意见"),
 "fb_name": ("Tên (không bắt buộc, có thể ẩn danh)", "Name (optional, you can stay anonymous)", "姓名（选填，可匿名）"), "fb_email": ("Email (không bắt buộc)", "Email (optional)", "电子邮箱（选填）"),
 "fb_phone": ("Số điện thoại (không bắt buộc)", "Phone (optional)", "电话（选填）"), "fb_msg": ("Góp ý của bạn", "Your feedback", "您的意见"),
 "fb_rate": ("Bạn đánh giá app thế nào?", "How would you rate the app?", "您给本应用打几分？"),
 "fb_consent": ("Tôi đồng ý cho nhóm lưu thông tin trên (kể cả địa chỉ IP) để đọc góp ý và liên hệ lại nếu cần.", "I agree the team may store the details above (including my IP address) to read my feedback and contact me if needed.", "我同意团队保存上述信息（包括IP地址），用于阅读意见并在需要时联系我。"),
 "fb_send": ("Gửi góp ý", "Send", "提交"), "fb_ok": ("Cảm ơn bạn! Góp ý đã được gửi. 💙", "Thank you! Your feedback was sent. 💙", "谢谢！意见已提交。💙"),
 "fb_need": ("Vui lòng viết góp ý. Nếu bạn để lại tên, email hoặc số điện thoại, hãy đánh dấu ô đồng ý.", "Please write your feedback. If you leave a name, email or phone, tick the consent box.", "请填写意见。如留下姓名、邮箱或电话，请勾选同意。"),
 "fb_off": ("Mục góp ý đang được kết nối, bạn quay lại sau nhé.", "Feedback is being connected; please try again later.", "反馈功能正在连接中，请稍后再试。"),
 "fb_err": ("Chưa gửi được, bạn thử lại sau nhé.", "Couldn't send, please try again later.", "提交失败，请稍后再试。"),
 "fb_priv": ("**Thông báo quyền riêng tư (theo Nguyên tắc Quyền riêng tư Úc – APP 5).** Chúng mình chỉ thu thập thông tin bạn tự nhập ở trên, và chỉ lưu địa chỉ IP khi bạn đánh dấu đồng ý, để đọc góp ý, chống spam và liên hệ lại nếu bạn muốn. Email và số điện thoại là tuỳ chọn; bạn có thể góp ý ẩn danh. Thông tin được lưu trong Google Sheet riêng của nhóm, không bán hay chia sẻ cho bên thứ ba. Bạn có thể yêu cầu xem, sửa hoặc xoá thông tin bằng cách gửi góp ý mới. Thống kê lượt truy cập chỉ đếm số lượt, ngôn ngữ và trang, không lưu IP hay danh tính.",
             "**Privacy notice (Australian Privacy Principles – APP 5).** We only collect what you type above, plus your IP address only if you tick the consent box, to read your feedback, prevent spam and reply if you want. Email and phone are optional; you can stay anonymous. Data is kept in the team's private Google Sheet and is never sold or shared. Ask us any time to see, correct or delete it by sending new feedback. Visit statistics only count visits, language and page; no IP or identity is stored.",
             "**隐私声明（澳洲隐私原则 APP 5）。** 我们只收集您在上方填写的信息，仅在您勾选同意时保存IP地址，用于阅读意见、防止垃圾信息并按您意愿回复。邮箱和电话为选填，您可匿名反馈。数据保存在团队私有的Google表格中，不出售也不分享。您可随时通过新反馈要求查看、更正或删除。访问统计只计次数、语言和页面，不保存IP或身份。"),
 "t_tuvi": ("Tử vi & Lịch vạn sự", "Lunar calendar & zodiac", "黄历与生肖"),
 "tv_ent": ("🎎 Mục giải trí và văn hoá dân gian. Không liên quan, không ảnh hưởng tới kết quả xét visa hay thông tin di trú trong app.",
            "🎎 Entertainment and folk culture only. It has nothing to do with, and no effect on, visa outcomes or the migration information in this app.",
            "🎎 仅供娱乐与民俗文化参考，与签证结果及本应用的移民信息无关。"),
 "tv_cal": ("Lịch vạn sự", "Almanac", "黄历"), "tv_zod": ("Tử vi con giáp", "Zodiac", "生肖"), "tv_match": ("Xem tuổi hợp", "Compatibility", "生肖配对"),
 "tv_day": ("Chọn ngày", "Pick a date", "选择日期"), "tv_lunar": ("Âm lịch", "Lunar date", "农历"), "tv_leap": ("nhuận", "leap", "闰"),
 "tv_dayc": ("Ngày", "Day", "日"), "tv_monc": ("Tháng", "Month", "月"), "tv_yearc": ("Năm", "Year", "年"),
 "tv_good": ("Ngày hoàng đạo", "Auspicious day (hoàng đạo)", "黄道吉日"), "tv_bad": ("Ngày hắc đạo", "Inauspicious day (hắc đạo)", "黑道日"),
 "tv_hours": ("Giờ hoàng đạo", "Auspicious hours", "黄道吉时"), "tv_month": ("Lịch tháng", "Month view", "月历"),
 "tv_tz": ("Tính theo giờ Việt Nam (UTC+7), như lịch treo tường ở Việt Nam.", "Calculated for Vietnam time (UTC+7), like a Vietnamese wall calendar.", "按越南时间（UTC+7）计算，与越南挂历一致。"),
 "tv_visa": ("Ngày đẹp để nộp visa? Home Affairs không xem ngày hoàng đạo 😄 Hồ sơ đầy đủ mới là 'giờ tốt' nhất.", "A lucky day to lodge a visa? Home Affairs doesn't check the almanac 😄 A complete application is the best luck.", "吉日递签？内政部可不看黄历 😄 材料齐全才是最好的吉时。"),
 "tv_birth": ("Ngày sinh (dương lịch)", "Date of birth (solar)", "出生日期（公历）"), "tv_menh": ("Mệnh (nạp âm)", "Element (nạp âm)", "纳音五行"),
 "tv_trait": ("Tính cách", "Personality", "性格"), "tv_2027": ("Năm 2027 Đinh Mùi", "Year 2027 (Fire Goat)", "2027丁未年"),
 "tv_harm": ("Tam hợp", "Triple harmony", "三合"), "tv_clash": ("Xung", "Clash", "相冲"),
 "tv_tet": ("Sinh trước Tết thì tính tuổi năm âm lịch trước đó, app đã tự tính.", "Born before Lunar New Year? Your zodiac is the previous lunar year; the app handles this.", "春节前出生按上一农历年计算，本应用已自动处理。"),
 "tv_a": ("Người A", "Person A", "甲方"), "tv_b": ("Người B", "Person B", "乙方"),
 "tv_m_good": ("Tam hợp: rất hợp theo dân gian 💞", "Triple harmony: a great match in folklore 💞", "三合：民间认为非常相配 💞"),
 "tv_m_six": ("Lục hợp: hợp nhau 💕", "Six harmony: a good match 💕", "六合：相配 💕"),
 "tv_m_bad": ("Lục xung: dân gian bảo hay 'cãi nhau', nhưng tình cảm thật mới quan trọng 😉", "Clash: folklore says you'll bicker, but real feelings matter more 😉", "六冲：民间说爱拌嘴，但真感情更重要 😉"),
 "tv_m_ok": ("Bình hoà: không xung không hợp, tuỳ hai bạn vun đắp 🙂", "Neutral: no clash, no special bond, it's up to you 🙂", "平和：不冲不合，看你们经营 🙂"),
 "t_aus": ("Khám phá nước Úc", "Discover Australia", "认识澳洲"), "t_data": ("Dữ liệu di dân", "Migration data", "移民数据"),
 "t_articles": ("Tin & phân tích", "Stories & analysis", "资讯与分析"), "t_jokes": ("Chuyện cười kiểu Úc", "Aussie culture laughs", "澳式笑话"), "t_games": ("Trò chơi", "Mini games", "小游戏"), "t_cases": ("Kỳ án nước Úc", "Australia's strange cases", "澳洲奇案"), "t_comics": ("Truyện tranh", "Comics", "漫画"), "cm_moral": ("Bài học nhỏ", "Little lesson", "小启示"), "cm_note": ("Truyện tranh tự vẽ về chuyện định cư ở Úc, với Roo, Kiki và gia đình bé Bin.", "Original comic strips about settling in Australia, with Roo, Kiki and Bin's family.", "原创漫画：讲述在澳洲安家的故事，主角是袋鼠Roo、凤头鹦鹉琪琪和小斌一家。"), "c_lesson": ("Bài học", "Lesson", "启示"), "c_src": ("Nguồn hồ sơ", "Records", "资料来源"), "c_note": ("Tóm tắt từ hồ sơ toà án, điều tra tử vong và lưu trữ công khai. Viết với sự tôn trọng người trong cuộc.", "Summarised from public court, coroner and archive records, written with respect for those involved.", "根据公开的法院、死因研讯和档案记录整理，尊重当事人。"),
 "t_news": ("Thay đổi luật", "Law changes", "法规变化"),
 "sec_tools": ("Công cụ", "Tools", "工具"), "sec_explore": ("Khám phá", "Explore", "探索"), "sec_help": ("Hỗ trợ", "Help", "帮助"),
 "live": ("Điểm ước tính (cập nhật khi bạn kéo)", "Estimated points (updates as you drag)", "估算分数（拖动即更新）"),
 "pass": ("Đạt ngưỡng tối thiểu 65", "Meets the 65 minimum", "达到65分最低线"), "below": ("Còn thiếu {n} điểm so với 65", "{n} points short of 65", "距65分还差{n}分"),
 "pt_note": ("Ngưỡng 65 là mức tối thiểu để nộp EOI; điểm mời thực tế thường cao hơn và thay đổi theo từng vòng.", "65 is the minimum to lodge an EOI; real invitation scores are often higher and change each round.", "65分只是递交EOI的最低线；实际邀请分数通常更高且每轮不同。"),
 "sal_vs": ("So với ngưỡng lương", "Against salary thresholds", "与薪资门槛比较"),
 "show_res": ("Xem visa có thể phù hợp", "Show visas that may suit", "查看可能适合的签证"),
 "cmp": ("So sánh phí nhiều visa", "Compare fees across visas", "比较多个签证费用"),
 "path": ("Lộ trình mẫu", "Sample pathway", "示例路径"),
 "kpi_title": ("Số liệu chính", "Key figures", "关键数字"),
 "metric": ("Chỉ số", "Metric", "指标"), "m_nom": ("Di dân ròng", "Net overseas migration", "净海外移民"), "m_growth": ("Tăng dân số %", "Population growth %", "人口增长%"),
 "m_190": ("Suất 190", "190 places", "190名额"), "m_491": ("Suất 491", "491 places", "491名额"), "m_pop": ("Dân số (nghìn)", "Population ('000)", "人口（千）"),
 "gallery": ("Infographic để tải và chia sẻ", "Infographics to download and share", "可下载分享的信息图"),
 "dl": ("Tải ảnh", "Download", "下载"), "share": ("Chia sẻ", "Share", "分享"), "copy": ("Sao chép link", "Copy link", "复制链接"),
 "state_pick": ("Chọn bang / lãnh thổ", "Choose a state / territory", "选择州/领地"),
 "state_site": ("Trang di trú chính thức của bang", "Official state migration site", "州政府官方移民网站"),
 "capital": ("Thủ phủ", "Capital", "首府"), "upd": ("Cập nhật", "Updated", "更新"),
 "update_note": ("Số liệu lấy từ ABS, RBA và Home Affairs; được cập nhật khi cơ quan chính phủ công bố số mới.", "Figures come from ABS, RBA and Home Affairs and are refreshed when new official releases come out.", "数据来自ABS、澳储行和内政部，政府发布新数据后更新。"),
 "facts": ("Nước Úc trong 1 phút", "Australia in one minute", "一分钟了解澳洲"),
 "loop": ("Vòng liên kết", "How it connects", "相互关联"),
 "loop_e": ("Kinh tế", "Economy", "经济"), "loop_p": ("Chính sách", "Policy", "政策"), "loop_c": ("Cộng đồng", "Community", "社区"), "loop_m": ("Người nhập cư", "Migrants", "移民"),
 "read": ("Đọc bài", "Read", "阅读"), "key": ("Điểm mấu chốt", "Key takeaway", "要点"),
 "ai_note": ("Bài viết do app tự tổng hợp từ số liệu chính phủ, chỉ mang tính thông tin chung.", "Articles are synthesised by the app from government data and are general information only.", "文章由本应用根据政府数据整理，仅为一般信息。"),
 "j_all": ("Tất cả", "All", "全部"), "j_work": ("Công sở", "Work", "职场"), "j_food": ("Ăn uống", "Food", "饮食"), "j_lang": ("Tiếng lóng", "Slang", "俚语"), "j_life": ("Đời sống", "Daily life", "生活"), "j_nature": ("Thiên nhiên", "Nature", "自然"), "j_politics": ("Công dân", "Civic life", "公民生活"),
 "j_next": ("🎲 Chuyện khác", "🎲 Another one", "🎲 再来一个"), "j_tip": ("Mẹo hoà nhập", "Settling-in tip", "融入小贴士"),
 "j_rate": ("Bạn thấy buồn cười không?", "Did it make you laugh?", "好笑吗？"), "j_thanks": ("Cảm ơn! 😄", "Thanks! 😄", "谢谢！😄"),
 "j_count": ("Bạn đã đọc {a}/{b} chuyện", "You've read {a}/{b} stories", "已读 {a}/{b} 个故事"),
})
LANGS = {"vi": "🇻🇳", "en": "🇦🇺", "zh": "🇨🇳"}
qp = st.query_params
if qp.get("lang") in ("vi", "en", "zh") and "lang_from_qp" not in st.session_state:
    st.session_state["lang"] = qp.get("lang"); st.session_state["lang_from_qp"] = True
if qp.get("page") and st.session_state.get("_qp_page") != qp.get("page"):
    st.session_state["page"] = qp.get("page"); st.session_state["_qp_page"] = qp.get("page")
lang = st.session_state.get("lang", "vi")
I = {"vi": 0, "en": 1, "zh": 2}[lang]
u = lambda k: U[k][I]
loc = lambda x: x[lang] if isinstance(x, dict) else x


import random
import altair as alt
import importlib
import icons as _icons
if "lock" not in _icons.P:  # Streamlit Cloud may keep an older icons module in memory after a push
    _icons = importlib.reload(_icons)
svg = _icons.svg
import calendar as _cal
from datetime import date, timedelta
import lunar
import importlib as _il
_lmt = (Path(__file__).parent / "lunar.py").stat().st_mtime
if getattr(lunar, "_MTIME", None) != _lmt or not hasattr(lunar, "extra_info"):
    lunar = _il.reload(lunar); lunar._MTIME = _lmt

INS = json.loads((HERE / "insights.json").read_text(encoding="utf-8"))
FORT = {f["no"]: f for f in json.loads((HERE / "fortunes.json").read_text(encoding="utf-8"))["items"]}
ZOD = json.loads((HERE / "zodiac.json").read_text(encoding="utf-8"))["animals"]
JOKES = json.loads((HERE / "jokes.json").read_text(encoding="utf-8"))["items"]
ARTS = json.loads((HERE / "content" / "articles.json").read_text(encoding="utf-8"))
ISRC = {**INS["sources"], **ARTS["sources"]}
APP_URL = "https://visa-uc-2027-test.streamlit.app"


def _secret(k):
    try:
        return st.secrets.get(k)
    except Exception:
        return None


def _post(payload, timeout=6):
    import urllib.request
    url, tok = _secret("FEEDBACK_URL"), _secret("FEEDBACK_TOKEN")
    if not url or not tok:
        return None
    req = urllib.request.Request(url, data=json.dumps({**payload, "token": tok}).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read().decode()[:20]
    except Exception:
        return "error"


def _client_ip():
    try:
        h = st.context.headers
        return (h.get("X-Forwarded-For") or "").split(",")[0].strip() or st.context.ip_address or ""
    except Exception:
        return ""


if not st.session_state.get("_visit_sent"):
    st.session_state["_visit_sent"] = True
    import threading
    try:
        _ua = st.context.headers.get("User-Agent", "")
        _dev = "mobile" if any(x in _ua for x in ("iPhone", "Android", "Mobile")) else "desktop"
    except Exception:
        _dev = ""
    _pl = {"type": "visit", "page": st.session_state.get("page", "home"), "lang": st.session_state.get("lang", "vi"), "ua": _dev}
    threading.Thread(target=_post, args=(_pl, 8), daemon=True).start()

# ---------------------------------------------------------------- style
st.markdown("""<style>
html,body,[class*="css"],.stApp{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue","Be Vietnam Pro","Noto Sans SC",sans-serif!important}
.stApp{background:#f2f2f7}
header[data-testid="stHeader"]{background:transparent}
.block-container{max-width:480px!important;padding:14px 16px 40px!important}
@media (min-width:820px){.block-container{max-width:1180px!important;padding:24px 40px 60px!important}
 .spring{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:26px 18px!important}.dock{display:none!important}
 .hero{padding:34px 36px 28px!important}.hero h1{font-size:40px!important}.hero p{font-size:16px!important}.kpis{grid-template-columns:repeat(6,minmax(0,1fr))!important}
 .ltitle{font-size:42px!important}.agrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.fgrid{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
@media (min-width:1200px){.agrid{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
h1,h2,h3{letter-spacing:-.02em}
.ltitle{font-size:34px;font-weight:800;letter-spacing:-.03em;margin:6px 0 6px;color:#000}
.sect{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:#8e8e93;margin:14px 2px 8px}
.hero{background:linear-gradient(160deg,#0a3d91 0%,#1e66d0 55%,#3f8cff 100%);color:#fff;border-radius:24px;padding:18px 18px 14px;margin:6px 0 14px;position:relative;overflow:hidden;box-shadow:0 10px 24px rgba(10,61,145,.22)}
.hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.08)}
.hero h1{color:#fff;font-size:26px;margin:0 0 2px;line-height:1.1;font-weight:800}.hero p{margin:0;color:#dce8ff;font-size:13px}
.hero .stamp{position:absolute;right:14px;top:14px;background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:3px 10px;font-weight:600;font-size:11px;z-index:1}
.kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px;position:relative;z-index:1}
.kpi{background:rgba(255,255,255,.14);border-radius:14px;padding:8px 10px}.kpi b{display:block;font-size:17px;color:#fff}.kpi span{font-size:10.5px;color:#dce8ff;line-height:1.25;display:block}
.kpi.x{display:none}@media (min-width:820px){.kpi.x{display:block}}
.spring{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 10px;margin:4px 0 10px}
.app{display:flex;flex-direction:column;align-items:center;text-decoration:none!important;color:#1c1c1e!important;gap:7px;transition:transform .15s}
.app:hover{transform:translateY(-3px)}
.app .ic{width:66px;height:66px;border-radius:17px;display:grid;place-items:center;color:#fff;position:relative;box-shadow:0 6px 14px rgba(0,0,0,.12)}
.app .ic:before{content:"";position:absolute;inset:0;border-radius:17px;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 55%);pointer-events:none}
.app span{font-size:12px;text-align:center;line-height:1.2;font-weight:500}
.dock{background:rgba(255,255,255,.72);backdrop-filter:blur(14px);border-radius:28px;padding:12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0}
.dock .app span{display:none}
div[data-testid="stExpander"]{background:#fff;border:none!important;border-radius:16px;margin-bottom:10px}
div[data-testid="stExpander"] summary{font-weight:600;font-size:16px}
div[data-testid="stButton"] button,a[data-testid="stLinkButton"],div[data-testid="stDownloadButton"] button{border-radius:14px!important;min-height:44px;font-weight:600}
.stTextInput input,div[data-baseweb="select"]>div{border-radius:12px!important;background:#fff!important}
div[data-testid="stSlider"]{background:#fff;border-radius:14px;padding:8px 14px 2px}
.card{border-radius:18px;padding:14px 16px;margin:10px 0;background:#fff;color:#000}
.card h4{margin:0 0 6px;font-size:16px;font-weight:700}.card ul{margin:4px 0 0 16px;padding:0}.card li{margin:3px 0;font-size:14px;color:#3a3a3c}
.card.ok{border-left:5px solid #34c759}.card.maybe{border-left:5px solid #ff9f0a}.card.no{border-left:5px solid #c7c7cc;opacity:.85}
.badge{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700;margin-left:6px;vertical-align:middle}
.b-ok{background:#34c759;color:#fff}.b-maybe{background:#ff9f0a;color:#fff}.b-no{background:#c7c7cc;color:#fff}
.ring{display:flex;gap:10px;margin:6px 0 4px}.ring div{flex:1;background:#fff;border-radius:16px;padding:10px;text-align:center}.ring b{display:block;font-size:26px;font-weight:800}.ring span{font-size:11.5px;color:#6b6b70}
.gauge{background:#fff;border-radius:22px;padding:16px 18px;margin:6px 0 12px;display:flex;gap:16px;align-items:center;position:sticky;top:8px;z-index:10;box-shadow:0 6px 18px rgba(0,0,0,.06)}
.gauge .dial{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;flex:none}
.gauge .dial div{width:72px;height:72px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:28px;font-weight:800}
.gauge .txt b{font-size:16px}.gauge .txt div{font-size:13px;color:#6b6b70}
.segs{display:flex;height:10px;border-radius:6px;overflow:hidden;margin-top:8px;background:#f2f2f7}.segs i{display:block;height:100%}
.vcard{border-radius:18px;padding:14px 16px;margin:10px 0;background:#fff;color:#000}
.vcard .sc{font-size:22px;font-weight:800;color:#007aff}.vcard .fee{float:right;font-weight:700;font-size:16px;color:#000;background:#f2f2f7;border-radius:10px;padding:2px 8px}
.vcard .meta{color:#6b6b70;font-size:13px}.vcard .new li{color:#c93400}.vcard ul{margin:4px 0 6px 16px;padding:0;font-size:14px}
.chip{display:inline-block;background:#e9f1ff;color:#0a58ca;border-radius:999px;padding:2px 9px;font-size:12px;margin:4px 4px 2px 0}
.small{font-size:12.5px;color:#6b6b70}.big{font-size:38px;font-weight:800;color:#000;letter-spacing:-.02em}
div[data-testid="stMetric"]{background:#fff;border-radius:16px;padding:10px 12px}
div[data-testid="stAlert"]{border-radius:14px}
.stat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:6px 0 10px}@media (min-width:820px){.stat{grid-template-columns:repeat(4,minmax(0,1fr))}}
.stat div{background:#fff;border-radius:18px;padding:12px 14px}.stat b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em}.stat span{font-size:12px;color:#6b6b70}
.fgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:6px 0 12px}
.fact{background:#fff;border-radius:18px;padding:14px;color:#1c1c1e}.fact .g{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;color:#fff;background:linear-gradient(160deg,#0a84ff,#5ac8fa);margin-bottom:8px}
.fact b{display:block;font-size:12px;color:#8e8e93;font-weight:600;text-transform:uppercase;letter-spacing:.04em}.fact div.v{font-size:15px;font-weight:600;margin-top:2px}
.agrid{display:grid;grid-template-columns:1fr;gap:12px;margin:6px 0 14px}
.art{border-radius:22px;overflow:hidden;background:#fff;color:#1c1c1e;text-decoration:none!important;display:block;transition:transform .15s}.art:hover{transform:translateY(-3px)}
.art .top{padding:16px;color:#fff;min-height:120px;display:flex;flex-direction:column;justify-content:space-between}
.art .tg{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;opacity:.92;display:flex;gap:6px;align-items:center}.art .h{display:block;font-size:19px;line-height:1.25;margin:10px 0 0;color:#fff;font-weight:800}
.art .p{display:block;padding:12px 16px 14px;margin:0;font-size:13.5px;color:#3a3a3c;line-height:1.45}
.story{background:#fff;border-radius:22px;padding:6px 20px 18px;margin:8px 0;font-size:16px;line-height:1.6;color:#1c1c1e}
.story .lede{font-size:18px;font-weight:600;color:#000}.take{background:linear-gradient(160deg,#fff4e0,#ffe8c2);border-radius:16px;padding:12px 14px;font-weight:600;color:#7a4b00;margin:10px 0}
.joke{border-radius:24px;padding:22px 22px 18px;background:linear-gradient(160deg,#fff,#f7f2ff);color:#1c1c1e;margin:8px 0;box-shadow:0 8px 20px rgba(88,86,214,.08)}
.joke .em{font-size:46px;line-height:1}.joke h3{margin:8px 0 6px;font-size:21px;font-weight:800}.joke p{font-size:16.5px;line-height:1.55;margin:0}
.st-key-vgrid button{border:0!important;color:#fff!important;border-radius:22px!important;min-height:132px!important;text-align:left!important;justify-content:flex-start!important;align-items:flex-start!important;padding:14px 16px!important;
 box-shadow:0 8px 18px rgba(0,0,0,.12);transition:transform .18s cubic-bezier(.3,1.6,.5,1),box-shadow .18s;animation:pop .45s cubic-bezier(.2,1.4,.4,1) both}
.st-key-vgrid button:hover{transform:translateY(-4px) scale(1.02);box-shadow:0 14px 28px rgba(0,0,0,.18)}.st-key-vgrid button:active{transform:scale(.96)}
.st-key-vgrid button p{color:#fff!important;margin:0 0 4px!important;font-size:13px!important;line-height:1.3}.st-key-vgrid button p strong{font-size:30px;font-weight:800;letter-spacing:-.02em}
@keyframes pop{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}
@keyframes slide{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:none}}
.vhero{border-radius:28px;color:#fff;padding:22px 22px 18px;margin:6px 0 12px;animation:pop .5s cubic-bezier(.2,1.4,.4,1) both;box-shadow:0 14px 30px rgba(0,0,0,.15)}
.vsc{font-size:64px;font-weight:800;letter-spacing:-.03em;line-height:1}.vnm{font-size:22px;font-weight:700;margin-top:4px}.vsub{opacity:.85;font-size:14px}
.vchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.vchips span{background:rgba(255,255,255,.2);border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600}
.qgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:10px}@media (min-width:820px){.qgrid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.q{background:#fff;border-radius:18px;padding:12px 14px;animation:pop .5s both}.q:nth-child(2){animation-delay:.06s}.q:nth-child(3){animation-delay:.12s}.q:nth-child(4){animation-delay:.18s}
.q b{font-size:22px}.q span{display:block;font-size:11px;font-weight:700;color:#8e8e93;text-transform:uppercase;letter-spacing:.05em;margin-top:4px}.q div{font-size:14px;font-weight:600;margin-top:2px}
div[data-baseweb="tab-panel"]{animation:slide .35s ease both}
.crit{display:flex;gap:10px;align-items:flex-start;background:#fff;border-radius:14px;padding:10px 12px;margin:6px 0;animation:slide .4s both}.crit span{flex:none;width:24px;height:24px;border-radius:50%;background:#0a84ff;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700}
.chg{background:#fff4e0;border-radius:14px;padding:10px 12px;margin:6px 0;color:#7a4b00}
.steps{position:relative;margin:6px 0 6px 12px;border-left:3px solid #d1d1d6;padding-left:18px}.stp{position:relative;margin:0 0 14px;animation:slide .4s both}.stp i{position:absolute;left:-33px;top:0;width:26px;height:26px;border-radius:50%;background:#30b158;color:#fff;font-style:normal;font-weight:700;font-size:13px;display:grid;place-items:center}
.stp div{background:#fff;border-radius:14px;padding:10px 12px;font-weight:600}
.cta{display:block;text-align:center;background:linear-gradient(160deg,#ff375f,#ff9f0a);color:#fff!important;text-decoration:none!important;font-weight:700;font-size:17px;border-radius:16px;padding:14px;margin:10px 0;animation:pop .5s both}
.infog svg{width:100%;height:auto;border-radius:24px;box-shadow:0 12px 26px rgba(0,0,0,.15);animation:pop .5s both}
.giai{background:linear-gradient(180deg,#fbf3e0,#f3e3bf);border:1px solid #e0c98f;border-radius:18px;padding:16px 18px;margin:10px 0;color:#4a3410;font-size:16.5px;line-height:1.75;font-family:"Noto Serif",Georgia,serif;animation:pop .5s both}
.poem{text-align:center;font-family:"Noto Serif",Georgia,serif;font-size:18px;line-height:1.9;margin:12px 0;padding:14px 10px;border-top:1px solid var(--line,#e6e3dc);border-bottom:1px solid var(--line,#e6e3dc)}
.poem .gh{font:700 12px -apple-system,"Be Vietnam Pro",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a8780;margin-bottom:6px}
.giai .kq{font-style:italic;text-align:center;opacity:.85;margin:2px 0 8px}
.giai .lb{text-align:center}
.giai .lb:nth-of-type(odd){padding-right:1.4em}
.kcase{display:flex;gap:14px;align-items:flex-start;background:var(--card,#fff);border:1px solid var(--line,#e6e3dc);border-left:6px solid var(--acc,#ff5a36);border-radius:20px;padding:16px 18px;margin:14px 0 6px;animation:pop .5s both}
.kcase .ke{font-size:34px;line-height:1;flex:none;filter:grayscale(.2)}.kcase .ky{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mute,#8a8780)}
.kcase .kt{font-size:19px;font-weight:800;letter-spacing:-.01em;margin:4px 0 6px;line-height:1.25}.kcase .kl{font-size:14.5px;line-height:1.5;color:var(--mute,#6b6b70)}
.kp{font-size:16px;line-height:1.65;margin:0 0 12px}
.fine{font-size:10.5px;line-height:1.45;color:#6b6b70;margin:28px 0 6px;padding-top:10px;border-top:1px solid var(--line,#e6e3dc)}
.wmark{position:fixed;left:10px;bottom:6px;z-index:5;font-size:9.5px;letter-spacing:.02em;color:var(--ink,#141414);opacity:.22;pointer-events:none;user-select:none;max-width:60vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (prefers-color-scheme: dark){.fine{color:#9a978f}}
.consent{background:var(--card,#fff);border:1px solid var(--line,#e6e3dc);border-radius:24px;padding:22px 22px 16px;margin:18px 0 12px;animation:pop .5s both}
.consent .cmk{font-size:34px}.consent h3{margin:6px 0 8px;font-size:22px}.consent ul{margin:0 0 10px 18px;padding:0}.consent li{margin:6px 0;line-height:1.5;font-size:15.5px}
.consent a{font-size:13px;color:var(--mute,#8a8780)!important}
.fine a{color:inherit!important;text-decoration:underline}
.giai .gh{font-weight:800;font-size:15px;color:#8a1c1c;margin-bottom:6px;font-family:-apple-system,"Be Vietnam Pro",sans-serif}
.tv{border-radius:26px;color:#fff;padding:20px 22px;margin:8px 0 12px;text-align:center}.tvd{font-size:96px;font-weight:800;line-height:1}.tvm{font-size:15px;opacity:.9;margin:4px 0 12px}
.almx{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 8px}.almx div{background:rgba(127,127,127,.09);border-radius:14px;padding:8px 11px}.almx span{display:block;font-size:11px;opacity:.65;text-transform:uppercase;letter-spacing:.04em}.almx b{font-size:14px;font-weight:600}
.wx{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,rgba(80,150,255,.14),rgba(255,180,80,.12));border-radius:18px;padding:12px 14px;margin:6px 0}.wxi{font-size:42px}.wxb{font-size:13px;margin-top:3px}
.tvc{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.tvc span{background:rgba(255,255,255,.18);border-radius:12px;padding:6px 10px;font-size:13px}.tvb{margin-top:12px;font-weight:700;font-size:16px}
.mgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:6px 0}.mh{text-align:center;font-size:12px;color:#8e8e93;font-weight:600}
.mc{background:#fff;border-radius:12px;padding:6px 4px;text-align:center;min-height:52px}.mc b{display:block;font-size:16px}.mc span{font-size:11px;color:#8e8e93}.mc.out{background:transparent}
.mc.g{background:#fff4e0}.mc.g b:after{content:" ☀️";font-size:9px}.mc.first span{color:#b3261e;font-weight:700}.mc.sel{outline:2px solid #b3261e}
.state{background:#fff;border-radius:20px;padding:14px 16px;margin:6px 0}
.st-key-aichat{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(112px + env(safe-area-inset-bottom));z-index:1000;width:auto!important}
.block-container{padding-bottom:170px!important}
@media (min-width:820px){.st-key-aichat{bottom:96px;right:28px}}
.st-key-aichat button{border-radius:999px!important;font-weight:700!important;box-shadow:0 10px 24px rgba(0,0,0,.25);padding:12px 20px!important;min-height:52px!important;font-size:16px!important}
div[data-testid="stPopoverBody"]{width:min(440px,94vw)!important;max-width:94vw!important}
div[data-testid="stPopoverBody"] button{background:revert;color:revert}
.st-key-roobox{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(180px + env(safe-area-inset-bottom));z-index:1001;width:auto!important;gap:0!important}
@media (min-width:820px){.st-key-roobox{bottom:164px;right:40px}}
.vlog{font-size:18px;line-height:1.5;margin:8px 0;padding:12px 14px;border-radius:16px;background:#fff}
@media (prefers-color-scheme: dark){
.stApp{background:#000!important}
.ltitle,.big,.story .lede,.app,.app span,.state b{color:#f2f2f7!important}
.card,.vcard,.ring div,div[data-testid="stExpander"],div[data-testid="stMetric"],.gauge,.stat div,.fact,.art,.story,.state,div[data-testid="stSlider"],.q,.crit,.stp div,.mc{background:#1c1c1e!important;color:#f2f2f7!important}
.card h4,.vcard b,.stat b,.fact div.v,.q div,.joke h3,.joke p,.story h2,.story p,.mc b{color:#f2f2f7!important}
.card li,.vcard ul,.art .p,.small,.stat span,.vcard .meta,.fact b,.q span,.mc span,.gauge .txt div,.ring span{color:#aeaeb2!important}
.gauge .dial div{background:#1c1c1e!important;color:#f2f2f7}.segs{background:#2c2c2e}
.vcard .fee{background:#2c2c2e;color:#f2f2f7}.chip{background:#0a2a55!important;color:#9cc4ff!important}.vcard .new li{color:#ff9f80!important}
.joke{background:linear-gradient(160deg,#1c1c1e,#251f3a)!important;color:#f2f2f7}.take{background:#3a2a10!important;color:#ffd38a!important}.chg{background:#3a2a10!important;color:#ffd38a!important}
.mc.g{background:#3a2a10!important}.giai{background:linear-gradient(180deg,#2a2112,#1f180c)!important;color:#f3e3bf!important;border-color:#5a4520!important}.giai .gh{color:#ffb4a8!important}.mc.out{background:transparent!important}.sect{color:#8e8e93}
.stTextInput input,div[data-baseweb="select"]>div{background:#1c1c1e!important;color:#f2f2f7!important}
.vlog{background:#1c1c1e!important;color:#f2f2f7!important}
}
</style>""", unsafe_allow_html=True)

st.markdown("""<style>
/* ===== Southern Compass: minimal + curious ===== */
:root{--paper:#f5f4f0;--card:#fff;--ink:#141414;--mute:#8a8780;--line:#e6e3dc;--acc:#ff5a36}
.stApp{background:var(--paper)!important}
.ltitle{font-weight:800;letter-spacing:-.04em;color:var(--ink)}
.ltitle:after{content:"";display:block;width:28px;height:3px;border-radius:2px;background:var(--acc);margin-top:6px}
.sect{color:var(--mute)!important;letter-spacing:.14em!important;font-size:11px!important;display:flex;align-items:center;gap:8px}
.sect:before{content:"";width:14px;height:1px;background:var(--mute)}
/* hero */
.hero2{display:flex;gap:16px;align-items:center;margin:8px 0 10px;color:var(--ink)}
.hero2 .cmp{width:68px;height:68px;flex:none;color:var(--ink)}
.hero2 .ndl{transform-origin:32px 32px;animation:sway 6s ease-in-out infinite}
@keyframes sway{0%,100%{transform:rotate(-14deg)}35%{transform:rotate(22deg)}55%{transform:rotate(8deg)}75%{transform:rotate(160deg)}85%{transform:rotate(150deg)}}
.hero2 h1{font-size:34px;line-height:1;margin:2px 0 4px;font-weight:800;letter-spacing:-.045em;color:var(--ink);padding:0}
.hero2 p{margin:0;color:var(--mute);font-size:13.5px}
.stamp2{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.tease{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px;margin:6px 0 10px;cursor:pointer}
.tease summary{list-style:none;display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px;color:var(--ink)}
.tease summary::-webkit-details-marker{display:none}
.tease summary b{flex:none;width:28px;height:28px;border-radius:50%;background:var(--acc);color:#fff;display:grid;place-items:center;animation:bob 2.4s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px) rotate(-8deg)}}
.tease[open] summary b{animation:none;background:var(--ink)}
.tease div{margin:10px 0 2px 38px;font-size:22px;font-weight:800;letter-spacing:-.02em;color:var(--ink);animation:pop .4s both}
.kp2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin:4px 0 14px}
.kp2 div{padding:10px 4px 10px 0}.kp2 div+div{border-left:1px solid var(--line);padding-left:12px}
.kp2 b{display:block;font-size:20px;font-weight:800;letter-spacing:-.03em;color:var(--ink)}.kp2 span{font-size:10.5px;color:var(--mute);text-transform:uppercase;letter-spacing:.08em}
.kp2 .x{display:none}@media (min-width:820px){.kp2{grid-template-columns:repeat(6,minmax(0,1fr))}.kp2 .x{display:block}.hero2 h1{font-size:52px}.hero2 .cmp{width:92px;height:92px}}
/* app tiles */
.app{color:var(--ink)!important}
.app .ic{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line);box-shadow:none!important;border-radius:20px!important;transition:transform .25s cubic-bezier(.2,1.6,.4,1),border-color .2s}
.app .ic:before{display:none!important}
.app .ic svg{transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
.app .dot{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--a,var(--acc));color:#fff;font-style:normal;font-size:10px;font-weight:800;display:grid;place-items:center;
 transform:scale(.45);transition:transform .25s cubic-bezier(.2,1.6,.4,1);box-shadow:0 0 0 3px var(--paper)}
.app .dot{color:transparent}
.app:hover .ic,.app:active .ic{transform:translateY(-3px) rotate(-4deg);border-color:var(--a,var(--ink))}
.app:hover .ic svg,.app:active .ic svg{transform:scale(1.12) rotate(6deg)}
.app:hover .dot,.app:active .dot{transform:scale(1);color:#fff}
.spring .app:nth-child(3n+1) .dot{animation:peek 7s 1s infinite}.spring .app:nth-child(3n+2) .dot{animation:peek 7s 3.3s infinite}.spring .app:nth-child(3n) .dot{animation:peek 7s 5.6s infinite}
@keyframes peek{0%,88%,100%{transform:scale(.45);color:transparent}91%,96%{transform:scale(1);color:#fff}}
.app span{font-size:12px;font-weight:600;letter-spacing:-.01em}
/* buttons & inputs */
div[data-testid="stButton"] button,a[data-testid="stLinkButton"],div[data-testid="stDownloadButton"] button{border-radius:999px!important;border:1px solid var(--line)!important;box-shadow:none!important}
div[data-testid="stButton"] button[kind="primary"]{background:var(--ink)!important;color:#fff!important;border-color:var(--ink)!important}
div[data-testid="stExpander"],div[data-testid="stMetric"],div[data-testid="stSlider"],.card,.vcard,.stat div,.fact,.story,.state,.q,.crit,.stp div,.ring div,.gauge{border:1px solid var(--line)!important;box-shadow:none!important}
.fact .g{background:var(--paper)!important;color:var(--ink)!important;border:1px solid var(--line)}
.fact .g svg{stroke:currentColor}
/* visa tiles */
.st-key-vgrid button{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-left:6px solid var(--a,var(--ink))!important;border-radius:20px!important;text-align:left!important}
.st-key-vgrid button p{color:var(--ink)!important}
.st-key-vgrid button:hover{transform:translateY(-3px) rotate(-1deg)}
.vhero{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line);box-shadow:none!important;position:relative;overflow:hidden}
.vhero:after{content:"";position:absolute;right:-30px;top:-30px;width:120px;height:120px;border-radius:50%;background:var(--a);opacity:.15}
.vhero .vsc{color:transparent;-webkit-text-stroke:1.6px var(--ink)}.vhero .vsub{color:var(--mute)}
.vhero .vchips span{background:var(--paper)!important;color:var(--ink)!important;border:1px solid var(--line)}
/* article cards */
.art{border:1px solid var(--line)}
.art .top{background:var(--card)!important;color:var(--ink)!important;border-bottom:1px solid var(--line);position:relative;min-height:110px!important}
.art .top:before{content:"";position:absolute;left:16px;top:0;width:36px;height:4px;border-radius:0 0 4px 4px;background:var(--a,var(--acc))}
.art .tg{color:var(--a,var(--mute))!important}.art .h{color:var(--ink)!important}
.cta{background:var(--ink)!important;border-radius:999px!important}
.joke{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)}
.st-key-vgrid div[data-testid="stButton"] button{border-radius:20px!important;border:1px solid var(--line)!important;border-left:6px solid var(--a,var(--ink))!important;justify-content:flex-start!important;padding:14px 16px!important}
.st-key-vgrid div[data-testid="stButton"] button>div{justify-content:flex-start!important;text-align:left!important;width:100%}
.st-key-aichat div[data-testid="stPopover"] button,.st-key-aichat button{background:var(--ink)!important;color:var(--paper)!important;border:0!important}
.st-key-aichat button p{color:var(--paper)!important}
.cta{color:var(--paper)!important}
.joke p{margin:0 0 12px;line-height:1.6}
.jill svg{width:100%;height:auto;display:block;border-radius:20px;border:1px solid var(--line);margin:8px 0}
@media (prefers-color-scheme: dark){
 :root{--paper:#0d0d0d;--card:#1a1a1a;--ink:#f2f2ee;--mute:#8f8c86;--line:#2c2b29}
 .stApp{background:var(--paper)!important}
 .card,.vcard,.fact,.story,.state,.q,.crit,.stp div,.mc,.art,.joke,div[data-testid="stExpander"],div[data-testid="stMetric"],div[data-testid="stSlider"]{background:var(--card)!important}
 div[data-testid="stButton"] button[kind="primary"]{background:var(--ink)!important;color:#0d0d0d!important}
}
/* hide Streamlit's own chrome; the Cloud badge (bottom-right, outside the app) cannot be hidden, so keep that corner free */
header[data-testid="stHeader"],div[data-testid="stToolbar"],div[data-testid="stDecoration"],div[data-testid="stStatusWidget"],#MainMenu,footer{display:none!important;visibility:hidden!important}
</style>""", unsafe_allow_html=True)


st.markdown("""<style>
/* ===== Floating, text-free UI (Liam 2026-12-14): navigation is icons only; names stay for screen readers + hover ===== */
.sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;border:0!important}
:root{--lift:0 1px 2px rgba(20,20,20,.06),0 8px 18px rgba(20,20,20,.08),0 22px 40px -12px rgba(20,20,20,.18)}
@keyframes drift{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes rise{from{opacity:0;transform:translateY(18px) scale(.9)}to{opacity:1;transform:none}}
.fhero{justify-content:center;margin:4px 0 6px}.fhero .cmp{width:110px!important;height:110px!important;filter:drop-shadow(0 14px 20px rgba(20,20,20,.18));animation:drift 6s ease-in-out infinite}
.spring.float{display:flex!important;flex-wrap:wrap;justify-content:center;gap:22px 14px!important;margin:18px 0 8px!important;padding:18px 10px;border-radius:32px;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.15));backdrop-filter:blur(10px);box-shadow:var(--lift)}
.spring.float .app{flex:0 0 86px}@media (max-width:420px){.spring.float .app{flex:0 0 28%}}@media (min-width:820px){.spring.float{padding:26px 24px;gap:26px 22px!important}}
.spring.float .app{animation:rise .55s cubic-bezier(.2,1.4,.4,1) both}
.spring.float .app .ic{width:70px;height:70px;border-radius:24px!important;border:0!important;box-shadow:var(--lift)!important;animation:drift 5.5s ease-in-out infinite;
 background:radial-gradient(120% 120% at 30% 20%,#fff 0%,var(--card) 55%,color-mix(in srgb,var(--a) 10%,var(--card)) 100%)!important;color:var(--a)!important}
.spring.float .app:nth-child(2n) .ic{animation-delay:-1.4s}.spring.float .app:nth-child(3n) .ic{animation-delay:-2.7s}.spring.float .app:nth-child(5n) .ic{animation-delay:-4s}
.spring.float .app:nth-child(2){animation-delay:.04s}.spring.float .app:nth-child(3){animation-delay:.08s}.spring.float .app:nth-child(4){animation-delay:.12s}.spring.float .app:nth-child(5){animation-delay:.16s}.spring.float .app:nth-child(6){animation-delay:.2s}.spring.float .app:nth-child(n+7){animation-delay:.24s}
.spring.float .app:hover .ic,.spring.float .app:focus-visible .ic{animation-play-state:paused;transform:translateY(-8px) scale(1.08) rotate(-4deg);box-shadow:0 2px 4px rgba(20,20,20,.06),0 18px 34px -8px color-mix(in srgb,var(--a) 55%,transparent)!important}
.spring.float .app:active .ic{transform:scale(.92)}
.fhome{position:fixed;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));z-index:1002;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;
 background:var(--card);color:var(--ink)!important;box-shadow:var(--lift);transition:transform .25s cubic-bezier(.2,1.6,.4,1);animation:rise .4s both}
.fhome:hover{transform:translateY(-3px) scale(1.06)}.fhome:active{transform:scale(.92)}
.ftitle{display:flex;justify-content:center;margin:10px 0 14px}
.ftitle .fb{width:86px;height:86px;border-radius:30px;display:grid;place-items:center;color:var(--a);background:radial-gradient(120% 120% at 30% 20%,#fff 0%,var(--card) 55%,color-mix(in srgb,var(--a) 12%,var(--card)) 100%);
 box-shadow:0 2px 4px rgba(20,20,20,.06),0 20px 38px -10px color-mix(in srgb,var(--a) 45%,transparent);animation:rise .5s cubic-bezier(.2,1.4,.4,1) both,drift 6s 1s ease-in-out infinite}
.ltitle{text-align:center}
/* every card floats */
.card,.vcard,.fact,.story,.state,.q,.crit,.stp div,.art,.joke,.stat div,.consent,.tease,.gauge,div[data-testid="stExpander"],div[data-testid="stMetric"],div[data-testid="stSlider"]{border:0!important;box-shadow:var(--lift)!important;transition:transform .25s cubic-bezier(.2,1.4,.4,1),box-shadow .25s}
.card:hover,.vcard:hover,.fact:hover,.art:hover,.q:hover,.stat div:hover{transform:translateY(-4px)}
div[data-testid="stButton"] button,a[data-testid="stLinkButton"],div[data-testid="stDownloadButton"] button{border:0!important;box-shadow:var(--lift)!important;transition:transform .2s cubic-bezier(.2,1.6,.4,1)}
div[data-testid="stButton"] button:hover,a[data-testid="stLinkButton"]:hover,div[data-testid="stDownloadButton"] button:hover{transform:translateY(-2px)}
div[data-testid="stButton"] button:active{transform:scale(.95)}
.st-key-vgrid button{box-shadow:var(--lift)!important;border:0!important;border-left:6px solid var(--a,var(--ink))!important}
.st-key-aichat{opacity:0!important;pointer-events:none!important;right:max(18px,env(safe-area-inset-right))!important;bottom:calc(150px + env(safe-area-inset-bottom))!important}
.st-key-roobox{bottom:calc(96px + env(safe-area-inset-bottom))!important;right:max(16px,env(safe-area-inset-right))!important}
@media (min-width:820px){.st-key-roobox{bottom:84px!important;right:30px!important}.st-key-aichat{bottom:150px!important;right:34px!important}}
.st-key-aichat button svg{display:none}
.kp2{border:0!important;gap:10px}.kp2 div,.kp2 div+div{border:0!important;background:var(--card);border-radius:18px;padding:10px 12px!important;box-shadow:var(--lift)}
.ffoot{display:flex;gap:16px;align-items:center;justify-content:center;border-top:0!important}.ffoot a,.ffoot span{display:inline-flex;align-items:center;gap:5px;text-decoration:none!important}
.ffoot a{width:36px;height:36px;justify-content:center;border-radius:50%;background:var(--card);box-shadow:var(--lift)}
.block-container{padding-top:20px!important}
.st-key-langsw{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:1002;width:auto!important}
.st-key-langsw div[data-baseweb="button-group"],.st-key-langsw [data-testid="stButtonGroup"]{background:var(--card);border-radius:999px;box-shadow:var(--lift);padding:4px}
.st-key-langsw button{border:0!important;border-radius:999px!important;box-shadow:none!important;min-height:36px!important}
.st-key-aichat [data-testid="stIconMaterial"],.st-key-aichat button [data-testid="stMarkdownContainer"]+div{display:none!important}
@media (max-width:819px){.block-container{padding-top:64px!important}}
@media (prefers-color-scheme: dark){
 :root{--lift:0 1px 2px rgba(0,0,0,.5),0 10px 22px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.05)}
 .spring.float{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02))}
 .spring.float .app .ic,.ftitle .fb{background:radial-gradient(120% 120% at 30% 20%,#2a2a2a 0%,var(--card) 60%,color-mix(in srgb,var(--a) 18%,var(--card)) 100%)!important}
}
@media (prefers-reduced-motion: reduce){.spring.float .app .ic,.ftitle .fb,.fhero .cmp,.st-key-aichat button{animation:none!important}}
</style>""", unsafe_allow_html=True)

# ---------------------------------------------------------------- header
page = st.session_state.get("page", "home")
with st.container(key="langsw"):  # floating flag switch, top-right
    new_lang = st.segmented_control("Language", list(LANGS), default=lang, format_func=LANGS.get, label_visibility="collapsed") or lang
    if new_lang != lang:
        st.session_state["lang"] = new_lang
        if st.query_params.get("lang"): st.query_params["lang"] = new_lang
        st.rerun()
if True:
    if page != "home":  # floating, text-free home bubble (label only for screen readers / hover)
        _hl = esc(u("home").replace("🏠 ", ""))
        st.markdown(f'<a class="fhome" href="?page=home&lang={lang}" target="_self" aria-label="{_hl}" title="{_hl}">{svg("home", 24, "currentColor", 1.8)}</a>', unsafe_allow_html=True)

# background music: official YouTube IFrame API player (no download/re-hosting).
# Plays exactly BGM_IDS in this order, looping, as one playlist (so Next/⏭ walks them). Only a 🎵 on/off
# and a ⏭ button show (bottom-left); the 200x200 player (YouTube's minimum, opacity .8) shows only while
# playing. Sound starts on the first tap anywhere unless the user turned it off (localStorage bgm_off).
# Xin xăm posts {bgm:"pause"} when a stick is drawn. Bump BGM_VER when changing this, so an open
# browser tab replaces its old player instead of keeping the old list.
# 2026-12-14 Liam: instrumental only, gentle, soft, cheerful. Embeddable checked via YouTube oEmbed; official/verified channels.
BGM_IDS = ["GsrIZ1mnOvU",   # Ocb Relax: Morning Guitar Instrumental Music (3 h)
           "BqbF2W0gwyg",   # Khoảng Lặng Cuộc Sống: Nhạc không lời vui tươi, yêu đời (1 h 28)
           "1w1rqnZjQdE"]   # Nguyễn Văn Chung Music: 30 bản guitar không lời nhẹ nhàng (2 h 16)
BGM_VER = 5
_BGM_JS = """export default function({data,setTriggerValue}){const W=window,d=document;
if(W.__bgm&&W.__bgm.v===data.v){W.__bgm.go=setTriggerValue;return}
if(W.__bgm){try{W.__bgm.p&&W.__bgm.p.destroy()}catch(_){}(W.__bgm.els||[]).forEach(x=>x.remove())}
d.querySelectorAll('#sc_bgm_box,#sc_bgm_btn,#sc_bgm_nx').forEach(x=>x.remove());
const B=W.__bgm={v:data.v,on:false,ready:false,want:false,go:setTriggerValue};
if(!W.__bgmNav){W.__bgmNav=1;d.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="?"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||(a.target&&a.target!=='_self')||!W.__bgm)return;e.preventDefault();
 try{W.__bgm.go('go',a.getAttribute('href').slice(1)+'&_t='+Date.now());setTimeout(()=>{d.querySelectorAll('[data-testid="stMain"],[data-testid="stAppViewContainer"],section.main').forEach(x=>x.scrollTo(0,0));scrollTo(0,0)},400)}catch(_){location.href=a.href}},true);
 W.addEventListener('message',e=>{if(e.data&&e.data.bgm==='pause'&&W.__bgm&&W.__bgm.pause)W.__bgm.pause()})}
const box=d.createElement('div'),btn=d.createElement('button'),nx=d.createElement('button'),inner=d.createElement('div');
box.id='sc_bgm_box';btn.id='sc_bgm_btn';nx.id='sc_bgm_nx';inner.id='sc_bgm_player';box.appendChild(inner);
box.style.cssText='position:fixed;left:12px;bottom:66px;width:200px;height:200px;z-index:99998;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.15);visibility:hidden;background:#000;opacity:.8';
const bs='position:fixed;bottom:12px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(0,0,0,.15);background:#fff;font-size:20px;z-index:99999;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.18);';
btn.style.cssText=bs+'left:12px';nx.style.cssText=bs+'left:64px;display:none';nx.textContent='⏭';nx.title='Bài tiếp';
B.els=[box,btn,nx];B.els.forEach(x=>d.body.appendChild(x));
const ui=()=>{nx.style.display=B.on?'block':'none';btn.textContent=B.on?'🎵':'🔇';btn.style.opacity=B.on?'1':'.55';box.style.visibility=B.on?'visible':'hidden';btn.title=B.on?'Tắt nhạc nền':'Bật nhạc nền'};
const play=()=>{B.want=true;if(B.ready){B.p.unMute();B.p.setVolume(60);B.p.playVideo()}};
const pause=()=>{B.want=false;if(B.ready)B.p.pauseVideo();B.on=false;ui()};B.pause=pause;
btn.onclick=e=>{e.stopPropagation();if(B.on||B.want){pause();try{localStorage.setItem('bgm_off','1')}catch(_){}}else{try{localStorage.removeItem('bgm_off')}catch(_){}play()}};
nx.onclick=e=>{e.stopPropagation();try{B.p.nextVideo()}catch(_){}};
let off=false;try{off=localStorage.getItem('bgm_off')==='1'}catch(_){}
const first=()=>{d.removeEventListener('pointerdown',first,true);if(!off&&!B.on&&W.__bgm===B)play()};d.addEventListener('pointerdown',first,true);
const ids=data.ids;
const mk=()=>{B.p=new YT.Player('sc_bgm_player',{width:200,height:200,
 playerVars:{playsinline:1,rel:0,controls:0,origin:location.origin},
 events:{onReady:()=>{B.p.cuePlaylist(ids,0,0);B.p.setLoop(true);B.ready=true;if(B.want)play()},
  onError:()=>{try{B.p.nextVideo()}catch(_){}},
  onStateChange:ev=>{B.on=ev.data===1||(ev.data===3&&B.want);if(ev.data===2||ev.data===0)B.on=false;ui()}}})};
if(W.YT&&W.YT.Player)mk();else{const o=W.onYouTubeIframeAPIReady;W.onYouTubeIframeAPIReady=()=>{o&&o();mk()};if(!d.getElementById('sc_yt_api')){const sc=d.createElement('script');sc.id='sc_yt_api';sc.src='https://www.youtube.com/iframe_api';d.head.appendChild(sc)}}
ui()}"""
try:
    import streamlit.components.v2 as _cv2b
    _bgm = _cv2b.component("sc_bgm", js=_BGM_JS)(key="sc_bgm", data={"ids": BGM_IDS, "v": BGM_VER}, on_go_change=lambda: None)
except Exception:
    _bgm = None
# in-app links (?page=...) are routed here instead of reloading the browser page, so the music keeps playing
if _bgm is not None and getattr(_bgm, "go", None):
    from urllib.parse import parse_qsl
    _q = {k: v for k, v in parse_qsl(_bgm.go) if k != "_t"}
    st.query_params.from_dict(_q)
    if _q.get("lang") in LANGS:
        st.session_state["lang"] = _q["lang"]
    st.session_state["asel"] = _q.get("a")
    st.session_state["page"] = _q.get("page", "home"); st.session_state["_qp_page"] = st.session_state["page"]
    st.rerun()

try:
    import streamlit.components.v2 as _cv2c
    _CONSENT = _cv2c.component("sc_consent", js="""export default function({data,setTriggerValue}){try{if(data&&data.save){localStorage.setItem('sc_ok','1')}else if(localStorage.getItem('sc_ok')==='1'){setTriggerValue('ok',true)}}catch(e){}}""")
except Exception:
    _CONSENT = None
if st.session_state.get("consent_save"):
    if _CONSENT:
        _CONSENT(key="consent_w", data={"save": True})
    st.session_state["consent_save"] = False
if "streamlit.testing.v1.app_test" in __import__("sys").modules and not st.session_state.get("_consent_test_off"):
    st.session_state["consent"] = True  # automated tests skip the one-time consent screen
if not st.session_state.get("consent") and page not in ("terms", "privacy"):
    if _CONSENT:
        _cr = _CONSENT(key="consent_r", data={"save": False}, on_ok_change=lambda: None)
        if getattr(_cr, "ok", None):
            st.session_state["consent"] = True
            st.rerun()
    st.markdown(f'<div class="consent"><div class="cmk">🧭</div><h3>{esc(u("cs_t"))}</h3><ul>' + "".join(f"<li>{esc(b)}</li>" for b in u("cs_b")) +
                f'</ul><a href="?page=terms&lang={lang}" target="_self">{esc(u("cs_full"))} →</a></div>', unsafe_allow_html=True)
    if st.button(u("cs_ok"), type="primary", width="stretch", key="cs_ok"):
        st.session_state["consent"] = True
        st.session_state["consent_save"] = True
        st.rerun()
    st.stop()

T = {k: v["value"] for k, v in data["thresholds_2026_27"].items()}
KP = {k: v["value"] for k, v in INS["kpi"].items()}
num = lambda x, d=0: (f"{x:,.{d}f}".replace(",", "X").replace(".", ",").replace("X", ".") if lang == "vi" else f"{x:,.{d}f}")
if page == "home":
    _doy = date.today().timetuple().tm_yday
    _tq = [(("Cứ 3 người đang sống ở Úc, bao nhiêu người sinh ra ở nước ngoài?", "Out of every 3 people in Australia, how many were born overseas?", "在澳洲每3个人中，有几个出生在海外？"),
            (f"Khoảng 1 người ({num(KP['overseas_born_pct'])}%).", f"About 1 ({num(KP['overseas_born_pct'])}%).", f"约1人（{num(KP['overseas_born_pct'])}%）。")),
           (("Mỗi ngày, di cư ròng thêm bao nhiêu người cho nước Úc?", "Each day, how many people does net migration add to Australia?", "净移民每天为澳洲增加多少人？"),
            (f"Khoảng {num(KP['nom'] / 365)} người.", f"About {num(KP['nom'] / 365)} people.", f"约{num(KP['nom'] / 365)}人。")),
           (("Con số bí mật của visa tay nghề 189/190/491 là gì?", "What's the magic number for skilled visas 189/190/491?", "189/190/491技术签证的神秘数字是多少？"),
            (f"{T['POINTS_PASS']} điểm, mức đậu tối thiểu.", f"{T['POINTS_PASS']} points, the pass mark.", f"{T['POINTS_PASS']}分，最低及格线。")),
           (("Năm 2025-26, Úc mở bao nhiêu chỗ thường trú?", "How many permanent places did Australia plan for 2025-26?", "2025-26年度澳洲计划多少个永居名额？"),
            (f"{num(KP['program_2526'])} chỗ.", f"{num(KP['program_2526'])} places.", f"{num(KP['program_2526'])}个。"))]
    _tq += [(("Muốn ở lâu dài tại Úc, bạn cam kết tôn trọng những giá trị nào?", "Which Australian values do you commit to when you apply for most visas?", "申请多数签证时，你承诺尊重哪些澳洲价值观？"),
             ("Tự do và nhân phẩm, dân chủ, pháp quyền, bình đẳng nam nữ, tinh thần 'fair go' và nói tiếng Anh như ngôn ngữ chung. Đọc bản chính thức: ", "Freedom and dignity, democracy, the rule of law, equality of men and women, a 'fair go', and English as the national language. Official text: ", "自由与尊严、民主、法治、男女平等、公平机会，以及英语作为国语。官方资料："),
             "https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/australian-values"),
            (("Vừa đặt chân tới Úc, việc gì nên làm ngay trong tuần đầu?", "Just landed in Australia: what should you do in the first week?", "刚到澳洲，第一周应该做什么？"),
             ("Mở tài khoản ngân hàng, xin Tax File Number, đăng ký Medicare nếu đủ điều kiện, tìm chỗ ở và ghi danh học tiếng Anh (AMEP) nếu được. Hướng dẫn chính thức: ", "Open a bank account, get a Tax File Number, enrol in Medicare if eligible, sort housing and check free English classes (AMEP). Official guide: ", "开银行账户、申请税号、符合条件就登记Medicare、安排住处，并了解免费英语课程（AMEP）。官方指南："),
             "https://immi.homeaffairs.gov.au/settlement-services-subsite/files/english-ausco-settling-in.pdf")]
    _q, _a = _tq[_doy % len(_tq)][:2]
    _qa_url = _tq[_doy % len(_tq)][2] if len(_tq[_doy % len(_tq)]) > 2 else ""
    # rotating quiz (Liam 2026-12-14): every question cycles on its own, CSS only; pauses on hover or while an answer is open
    import quiz as _quiz
    _qmt = (HERE / "quiz.py").stat().st_mtime
    if getattr(_quiz, "_MTIME", None) != _qmt:  # Streamlit Cloud keeps old modules after a push
        _quiz = importlib.reload(_quiz); _quiz._MTIME = _qmt
    _ord = list(_tq) + [((q["vi"], q["en"], q["zh"]), (a["vi"], a["en"], a["zh"])) + ((url,) if url else ())
                        for q, a, url in _quiz.build(data, json.loads((HERE / "visa_extra.json").read_text(encoding="utf-8"))["visas"], INS, json.load(open(HERE / "cases.json", encoding="utf-8"))["items"])]
    random.Random(_doy).shuffle(_ord)  # Liam: 500+ questions, a new order each day
    _n = len(_ord); _per = 3  # Liam: one question every 3 s
    _tqs = '<div class="tqs" style="--n:%d">' % _n + "".join(
        f'<details class="tease tq" style="animation-delay:{j * _per}s"><summary><b>?</b><span>{esc(it[0][I])}</span></summary><div>{esc(it[1][I])}'
        + (f' <a href="{it[2]}" target="_blank">{esc(it[2].split("/")[2])} ↗</a>' if len(it) > 2 else "") + "</div></details>" for j, it in enumerate(_ord)) + "</div>"
    _tqs += (f"<style>.tqs{{display:grid}}.tqs .tq{{grid-area:1/1;opacity:0;visibility:hidden;animation:tqcy {_n * _per}s linear infinite}}"
             f"@keyframes tqcy{{0%{{opacity:0;visibility:visible;transform:translateY(8px)}}{100 / _n * .08:.2f}%{{opacity:1;transform:none}}{100 / _n * .92:.2f}%{{opacity:1;transform:none;visibility:visible}}{100 / _n:.2f}%,100%{{opacity:0;visibility:hidden}}}}"
             ".tqs:hover .tq,.tqs:has(details[open]) .tq{animation-play-state:paused}@media (prefers-reduced-motion: reduce){.tqs .tq{animation-duration:0s}.tqs .tq:first-child{opacity:1;visibility:visible}}</style>")
    _cmp = ('<svg class="cmp" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="1.6"/>'
            '<g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M32 6v5M32 53v5M6 32h5M53 32h5"/></g>'
            '<text x="32" y="21" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor">S</text>'
            '<g class="ndl"><path d="M32 32l-4.5 3L32 50l4.5-15z" fill="#ff5a36"/><path d="M32 32l-4.5-3L32 14l4.5 15z" fill="currentColor" opacity=".25"/><circle cx="32" cy="32" r="2.2" fill="currentColor"/></g></svg>')
    st.markdown(f"""<div class="hero2 fhero" title="{esc(u('app'))}">{_cmp}<div class="sr"><h1>{esc(u('app'))}</h1><p>{esc(u('tag'))}</p></div></div>
{_tqs}
<div class="kp2"><div><b>{num(T['CSIT'])}</b><span>CSIT</span></div><div><b>{num(T['SSIT'])}</b><span>SSIT</span></div><div><b>{T['POINTS_PASS']}</b><span>{esc(u('points'))}</span></div>
<div class="x"><b>{num(KP['population'] / 1e6, 2)}M</b><span>{esc(u('m_pop').split(' (')[0])}</span></div><div class="x"><b>{num(KP['nom'])}</b><span>NOM</span></div><div class="x"><b>{num(KP['cash_rate'], 2)}%</b><span>RBA</span></div></div>""", unsafe_allow_html=True)
    _DOCS = {"vi": ("📚 Tài liệu chính thức: giá trị Úc, thi quốc tịch, bằng lái", "Giá trị và bước đầu", "Thi quốc tịch", "Thi lý thuyết lái xe theo bang"),
             "en": ("📚 Official guides: values, citizenship test, driver licence", "Values and first steps", "Citizenship test", "Learner driver test by state"),
             "zh": ("📚 官方资料：价值观、入籍考试、驾照", "价值观与入门", "入籍考试", "各州驾照笔试")}[lang]
    with st.expander(_DOCS[0]):
        st.markdown(f"**{_DOCS[1]}**  \n- [Australian values · Home Affairs](https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/australian-values)\n"
                    "- [Settling in Australia (AUSCO, PDF)](https://immi.homeaffairs.gov.au/settlement-services-subsite/files/english-ausco-settling-in.pdf)\n"
                    "- [Managing your finances after arrival](https://immi.homeaffairs.gov.au/settling-in-australia/settle-in-australia/key-settlement-topics/managing-your-finances)")
        st.markdown(f"**{_DOCS[2]}**  \n- [Our Common Bond (booklet)](https://immi.homeaffairs.gov.au/citizenship/test-and-interview/our-common-bond)"
                    " · [PDF](https://immi.homeaffairs.gov.au/citizenship-subsite/files/our-common-bond-testable.pdf)"
                    " · [中文 PDF](https://immi.homeaffairs.gov.au/citizenship-subsite/files/our-common-bond-testable-chinese-simplified.pdf)\n"
                    "- [Practice test · Home Affairs](https://immi.homeaffairs.gov.au/citizenship/test-and-interview/prepare-for-test/practice-test-new)\n"
                    "- [Podcast](https://immi.homeaffairs.gov.au/citizenship/test-and-interview/listen-to-podcast)")
        st.markdown(f"**{_DOCS[3]}**  \n"
                    "- NSW: [DKT · Service NSW](https://www.service.nsw.gov.au/services/learner-driver-licence) · [Road User Handbook](https://www.nsw.gov.au/driving-boating-and-transport/roads-safety-and-rules/safety-updates-for-nsw-road-users/road-user-handbook)\n"
                    "- VIC: [Practice learner permit test · VicRoads](https://www.vicroads.vic.gov.au/licences/your-ls/get-your-ls/lpt)\n"
                    "- QLD: [Road rules practice test](https://www.qld.gov.au/transport/licensing/getting/practice-tests/road-rules) · [Your keys to driving](https://www.publications.qld.gov.au/dataset/your-keys-to-driving-in-queensland)\n"
                    "- WA: [Road rules theory quiz](https://www.transport.wa.gov.au/licensing/road-rules-theory-test-quiz.asp)\n"
                    "- SA: [Road rules quiz](https://dit.sa.gov.au/ontherighttrack/your_licence/getting_a_licence/learning_to_drive/road_rules_quiz)\n"
                    "- TAS: [Practice driver knowledge test](https://transport.tas.gov.au/dkts/practiceDKTSWelcome.jsp)\n"
                    "- ACT: [Road Rules Handbook (PDF)](https://www.accesscanberra.act.gov.au/__data/assets/pdf_file/0019/2228311/2019-Road-Rules-Handbook.pdf)\n"
                    "- NT: [Practice knowledge test](https://service.nt.gov.au/services/driving-transport/licences/practice-driver-rider-knowledge-test)")


def src_links(keys, pool=None):
    pool = pool or SRC
    return " · ".join(f"[{esc(pool[k]['title'].split(':')[0])}]({pool[k]['url']})" for k in keys if k in pool)


def isrc(keys):
    return " · ".join(f"[{esc(ISRC[k]['title'])}]({ISRC[k]['url']})" for k in keys if k in ISRC)


def share_row(path, text, key):
    """Download is handled by caller; this shows share options for a link to the app page."""
    from urllib.parse import quote
    url = f"{APP_URL}/?page={path}&lang={lang}"
    q, t = quote(url, safe=""), quote(text, safe="")
    cols = st.columns(4)
    cols[0].link_button("Facebook", f"https://www.facebook.com/sharer/sharer.php?u={q}", width="stretch")
    cols[1].link_button("X", f"https://twitter.com/intent/tweet?url={q}&text={t}", width="stretch")
    cols[2].link_button("LinkedIn", f"https://www.linkedin.com/sharing/share-offsite/?url={q}", width="stretch")
    cols[3].link_button("WhatsApp", f"https://wa.me/?text={t}%20{q}", width="stretch")
    _frame = getattr(st, "iframe", None) or __import__("streamlit.components.v1", fromlist=["html"]).html
    _frame(f"""<button id="b" style="width:100%;height:42px;border:0;border-radius:14px;background:#007aff;color:#fff;font:600 15px -apple-system,Segoe UI,sans-serif;cursor:pointer">
{esc(u('share'))} / {esc(u('copy'))}</button><script>
const u={json.dumps(url)},t={json.dumps(text)};document.getElementById('b').onclick=async()=>{{try{{if(navigator.share){{await navigator.share({{title:t,url:u}});return}}}}catch(e){{}}
try{{await navigator.clipboard.writeText(u);document.getElementById('b').innerText='✓ '+u}}catch(e){{prompt('Link',u)}}}}</script>""", height=50)


def article_svg(a, lng):
    """Auto infographic (540x675 SVG) from an article's stats + flow."""
    c1, c2 = a["color"].split(",")
    T = lambda d: esc(d[lng] if isinstance(d, dict) else d)
    import textwrap
    tw = 16 if lng == "zh" else 30
    lines = textwrap.wrap(T(a["title"]), tw)[:4] if lng != "zh" else [T(a["title"])[i:i + tw] for i in range(0, len(T(a["title"])), tw)][:4]
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 675" width="540" height="675" font-family="-apple-system,Segoe UI,Be Vietnam Pro,Noto Sans SC,sans-serif">',
           f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>',
           '<rect width="540" height="675" rx="28" fill="url(#g)"/><circle cx="500" cy="40" r="140" fill="#fff" opacity=".08"/>',
           f'<rect x="32" y="30" rx="14" width="{24 + 8 * len(T(a["tag"]))}" height="28" fill="#fff" opacity=".2"/><text x="44" y="49" fill="#fff" font-size="14" font-weight="700">{T(a["tag"])}</text>']
    for i, ln in enumerate(lines):
        out.append(f'<text x="32" y="{100 + i * 34}" fill="#fff" font-size="27" font-weight="800">{ln}</text>')
    y0 = 110 + len(lines) * 34
    for i, sv in enumerate(a.get("stats", [])[:4]):
        x = 32 + (i % 2) * 244; y = y0 + (i // 2) * 104
        out.append(f'<rect x="{x}" y="{y}" width="232" height="92" rx="18" fill="#fff" opacity=".16"/>'
                   f'<text x="{x + 16}" y="{y + 46}" fill="#fff" font-size="30" font-weight="800">{T(sv["value"])}</text>'
                   f'<text x="{x + 16}" y="{y + 74}" fill="#fff" opacity=".88" font-size="13">{T(sv["label"])}</text>')
    yf = y0 + 2 * 104 + 18
    fl = a.get("flow", [])
    if fl:
        n = len(fl); w = (476 - (n - 1) * 10) / n
        for i, f in enumerate(fl):
            x = 32 + i * (w + 10)
            out.append(f'<rect x="{x:.0f}" y="{yf}" width="{w:.0f}" height="78" rx="14" fill="#000" opacity=".18"/>'
                       f'<circle cx="{x + 18:.0f}" cy="{yf + 18}" r="11" fill="#fff"/><text x="{x + 18:.0f}" y="{yf + 23}" text-anchor="middle" font-size="12" font-weight="800" fill="{c1}">{i + 1}</text>')
            words = textwrap.wrap(T(f), 14 if lng != "zh" else 7)[:3] if lng != "zh" else [T(f)[j:j + 7] for j in range(0, len(T(f)), 7)][:3]
            for j, wd in enumerate(words):
                out.append(f'<text x="{x + 10:.0f}" y="{yf + 46 + j * 14}" fill="#fff" font-size="11.5" font-weight="600">{wd}</text>')
    else:
        tk = textwrap.wrap(T(a["takeaway"]), 52 if lng != "zh" else 26)[:3]
        out.append(f'<rect x="32" y="{yf}" width="476" height="{30 + 20 * len(tk)}" rx="16" fill="#fff" opacity=".16"/>')
        for j, ln in enumerate(tk):
            out.append(f'<text x="48" y="{yf + 28 + j * 20}" fill="#fff" font-size="14" font-weight="600">{ln}</text>')
    src = "; ".join(ISRC[k]["title"].split(":")[0] for k in a["src"] if k in ISRC)
    out.append(f'<line x1="32" y1="600" x2="508" y2="600" stroke="#fff" opacity=".3"/><text x="32" y="622" fill="#fff" font-size="13" font-weight="700">visa-uc-2027-test.streamlit.app · {esc(a.get("date", ""))}</text>'
               f'<text x="32" y="642" fill="#fff" opacity=".85" font-size="10.5">{esc(u("src"))}: {esc(src[:90])}</text>'
               f'<text x="32" y="658" fill="#fff" opacity=".85" font-size="10.5">{esc(u("g_from"))}</text></svg>')
    return "".join(out)


def svg_png_button(svgtxt, fname, key):
    import base64
    b64 = base64.b64encode(svgtxt.encode()).decode()
    _frame = getattr(st, "iframe", None) or __import__("streamlit.components.v1", fromlist=["html"]).html
    _frame(f"""<button id="b" style="width:100%;height:42px;border:0;border-radius:14px;background:#1c1c1e;color:#fff;font:600 15px -apple-system,Segoe UI,sans-serif;cursor:pointer">⬇ PNG</button>
<script>document.getElementById('b').onclick=()=>{{const i=new Image();i.onload=()=>{{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.drawImage(i,0,0,1080,1350);
const a=document.createElement('a');a.download={json.dumps(fname)};a.href=c.toDataURL('image/png');document.body.appendChild(a);a.click();}};i.src='data:image/svg+xml;base64,{b64}';}}</script>""", height=50)


@st.cache_data(show_spinner=False, max_entries=300)
def _tts(text, lng, slow):
    import io
    from gtts import gTTS
    buf = io.BytesIO()
    gTTS(text[:4500], lang={"vi": "vi", "en": "en", "zh": "zh-CN"}[lng], tld="com.au" if lng == "en" else "com", slow=slow).write_to_fp(buf)
    return buf.getvalue()


POEM_VOICE = "vi-VN-NamMinhNeural"  # generic Microsoft neural male voice; slowed and lowered, not modelled on any real person


@st.cache_data(ttl=3600, show_spinner=False)
def weather_day(lat, lon, d):
    """One day of weather from Open-Meteo. Returns (dict, kind) with kind forecast | past | lastyear."""
    import urllib.request
    today = date.today()
    fields = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,sunrise,sunset"
    if d > today + timedelta(days=15):
        q, kind = d.replace(year=d.year - 1) if not (d.month == 2 and d.day == 29) else d - timedelta(days=366), "lastyear"
    else:
        q, kind = d, ("forecast" if d >= today else "past")
    if (today - q).days <= 90:
        url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily={fields},precipitation_probability_max,uv_index_max&timezone=auto&start_date={q}&end_date={q}"
    else:
        url = f"https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&daily={fields}&timezone=auto&start_date={q}&end_date={q}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "southern-compass"}), timeout=6) as r:
            dd = json.loads(r.read().decode()).get("daily", {})
        row = {k: (v[0] if isinstance(v, list) and v else None) for k, v in dd.items() if k != "time"}
        return (row, kind) if row.get("temperature_2m_max") is not None else (None, kind)
    except Exception:
        return None, kind


def poem_speech(verse, giai="", head=""):
    """Turn the poem and verse commentary into text with natural pauses: a comma at the caesura,
    a full stop at each line end, and a lingering '…' after the rhyme-carrying lines."""
    import re as _re

    def clean(line):
        return _re.sub(r"[,.;:!?“”\"…]", "", line).split()

    out = [head] if head else []
    lines = [l.strip() for l in (verse or "").split("\n") if l.strip()]
    for i, l in enumerate(lines):
        w = clean(l)
        if len(w) == 7:
            t = " ".join(w[:4]) + ", " + " ".join(w[4:])
        else:
            t = " ".join(w)
        out.append(t + ("…" if i in (0, 1, 3) else "."))
    for l in (giai or "").split("\n"):
        l = l.strip()
        if not l:
            continue
        if l.startswith("»"):
            out.append("Lời xưa chép rằng: " + " ".join(clean(l[1:])) + ".")
            continue
        w = clean(l)
        if len(w) == 8:
            out.append(" ".join(w[:4]) + ", " + " ".join(w[4:]) + ".")
        elif len(w) == 6:
            out.append(" ".join(w) + "…")
        else:
            out.append(" ".join(w) + ".")
    return " ".join(out)


@st.cache_data(show_spinner=False, max_entries=200)
def _tts_poem(text, slow):
    """Deep, unhurried male narration for the fortune poems (edge-tts). Raises if the service is unreachable."""
    import asyncio
    import io
    import edge_tts
    buf = io.BytesIO()

    async def run():
        c = edge_tts.Communicate(text[:4500], POEM_VOICE, rate="-28%" if slow else "-15%", pitch="-10Hz")
        async for ch in c.stream():
            if ch.get("type") == "audio":
                buf.write(ch["data"])
    asyncio.run(run())
    if not buf.getvalue():
        raise RuntimeError("empty audio")
    return buf.getvalue()


@st.cache_data(show_spinner=False, max_entries=300)
def master_voice(text, lang):
    """Deep, slow male voice for the old master in the xăm scene (edge-tts). Returns base64 mp3 or ''."""
    import base64
    import asyncio
    import io
    key = ""
    try:
        key = st.secrets.get("FPT_TTS_KEY", "")
    except Exception:
        pass
    gkey = ""
    try:
        gkey = st.secrets.get("GEMINI_API_KEY", "")
    except Exception:
        pass
    if lang == "vi" and gkey:
        # Gemini TTS (same free key as the AI chat): deep male voice, Northern (Hà Nội) accent requested by style
        try:
            import urllib.request
            body = {"model": "gemini-3.8-flash-lite-tts",
                    "input": [{"type": "user_input", "content": [{"type": "text", "text": text[:4000],
                               "annotations": [{"type": "speech_metadata", "style": "giọng nam trầm, giọng Hà Nội miền Bắc chuẩn, đọc chậm rãi, ấm áp và điềm tĩnh như một vị sư già đang giảng giải"}]}]}],
                    "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": "Charon"}]}}
            req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", data=json.dumps(body).encode(), method="POST",
                                         headers={"x-goog-api-key": gkey, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=45) as r:
                resp = json.loads(r.read().decode())

            def _find(o):
                if isinstance(o, dict):
                    for k, v in o.items():
                        if k in ("data", "audio", "inline_data", "inlineData") and isinstance(v, str) and len(v) > 2000:
                            return v
                        f = _find(v)
                        if f:
                            return f
                elif isinstance(o, list):
                    for v in o:
                        f = _find(v)
                        if f:
                            return f
                return ""
            b64 = _find(resp)
            if b64:
                raw = base64.b64decode(b64)
                if raw[:4] != b"RIFF":  # raw 24 kHz 16-bit mono PCM: add a WAV header
                    import struct
                    raw = b"RIFF" + struct.pack("<I", 36 + len(raw)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, 24000, 48000, 2, 16) + b"data" + struct.pack("<I", len(raw)) + raw
                return base64.b64encode(raw).decode()
        except Exception:
            pass
    if lang == "vi" and key:
        # FPT.AI "leminh": Northern Vietnamese male voice (free tier 100k characters/month)
        try:
            import time
            import urllib.request
            req = urllib.request.Request("https://api.fpt.ai/hmi/tts/v5", data=text[:4900].encode("utf-8"), method="POST",
                                         headers={"api_key": key, "voice": "leminh", "speed": "-1", "format": "mp3"})
            with urllib.request.urlopen(req, timeout=10) as r:
                link = json.loads(r.read().decode()).get("async", "")
            for _ in range(24):
                time.sleep(1)
                try:
                    with urllib.request.urlopen(link, timeout=10) as r2:
                        data = r2.read()
                    if len(data) > 2000:
                        return base64.b64encode(data).decode()
                except Exception:
                    continue
        except Exception:
            pass
    try:
        import edge_tts
        buf = io.BytesIO()
        voice = {"vi": POEM_VOICE, "en": "en-AU-WilliamNeural", "zh": "zh-CN-YunyangNeural"}.get(lang, POEM_VOICE)

        async def run():
            c = edge_tts.Communicate(text[:4500], voice, rate="-22%", pitch="-16Hz")
            async for ch in c.stream():
                if ch.get("type") == "audio":
                    buf.write(ch["data"])
        asyncio.run(run())
        return base64.b64encode(buf.getvalue()).decode() if buf.getvalue() else ""
    except Exception:
        return ""


def speak(text, key, poem=False):
    """Read aloud: MP3 made on the server (works on every phone); falls back to the browser voice if that fails."""
    lab = {"vi": ("🔊 Đọc to", "🐢 Đọc chậm", "Đang tạo giọng đọc…", "Chưa tạo được giọng đọc trên máy chủ, thử giọng của điện thoại:"),
           "en": ("🔊 Read aloud", "🐢 Read slowly", "Preparing audio…", "Couldn't make audio on the server; try your phone's voice:"),
           "zh": ("🔊 朗读", "🐢 慢速朗读", "正在生成语音…", "服务器语音生成失败，试试手机自带语音：")}[lang]
    c1, c2 = st.columns(2)
    mode = None
    if c1.button(lab[0], key=f"{key}_n", width="stretch"):
        mode = "n"
    if c2.button(lab[1], key=f"{key}_s", width="stretch"):
        mode = "s"
    if mode:
        try:
            with st.spinner(lab[2]):
                audio = None
                if poem and lang == "vi":
                    try:
                        audio = _tts_poem(text, mode == "s")
                    except Exception:
                        audio = None
                if audio is None:
                    audio = _tts(text, lang, mode == "s")
            st.audio(audio, format="audio/mp3", autoplay=True)
        except Exception:
            st.caption(lab[3])
            voice = {"vi": "vi-VN", "en": "en-AU", "zh": "zh-CN"}[lang]
            st.html(f"""<button id="{key}_b" style="height:44px;border:0;border-radius:14px;background:#ff9f0a;font:700 15px sans-serif;padding:0 16px">{lab[0]}</button>
<script>(function(){{const b=document.getElementById({json.dumps(key + "_b")});if(!b)return;b.onclick=function(){{const s=window.speechSynthesis;if(!s)return;s.cancel();
const u=new SpeechSynthesisUtterance({json.dumps(text[:3000])});u.lang={json.dumps(voice)};u.rate={0.7 if mode == "s" else 0.95};s.speak(u);}};}})();</script>""",
                    unsafe_allow_javascript=True)


def title(key, icon=None):
    """Text-free page header: the page's icon floats in a raised bubble; the name stays for screen readers and hover."""
    k = next((t for t, v in TILES.items() if v[1] == key), None)
    ic, a = (TILES[k][0], TILES[k][2].split(",")[0]) if k else (icon or "spark", "#ff5a36")
    lab = esc(u(key))
    st.markdown(f'<div class="ftitle" style="--a:{a}" role="heading" aria-level="1" aria-label="{lab}" title="{lab}"><div class="fb">{svg(ic, 40, "currentColor", 1.6)}</div><span class="sr">{lab}</span></div>', unsafe_allow_html=True)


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

TILES = {  # key: (icon, label key, gradient)
 "check": ("check", "t_check", "#0a84ff,#64d2ff"), "chart": ("chart", "t_chart", "#5e5ce6,#bf5af2"), "points": ("points", "t_points", "#ff375f,#ff6482"),
 "cost": ("cost", "t_cost", "#30b158,#63e6be"), "data": ("data", "t_data", "#0a3d91,#2f7df6"), "aus": ("aus", "t_aus", "#ff9f0a,#ffd60a"),
 "articles": ("spark", "t_articles", "#1c1c1e,#48484a"), "jokes": ("smile", "t_jokes", "#af52de,#ff6bd6"), "tuvi": ("moon", "t_tuvi", "#8a1c1c,#d4a017"), "guide": ("flag", "t_guide", "#0a84ff,#5e5ce6"), "gopy": ("heart", "t_fb", "#ff375f,#ff9f0a"), "news": ("news", "t_news", "#ff453a,#ff9f0a"),
 "naati": ("naati", "t_naati", "#ff9500,#ffb340"), "agent": ("agent", "t_agent", "#0b5d3b,#30b158"), "install": ("install", "t_install", "#636366,#aeaeb2"), "games": ("game", "t_games", "#30b158,#ffd60a"), "cases": ("case", "t_cases", "#3a3a3c,#8a8780"), "comics": ("comic", "t_comics", "#ff5a36,#ffcc00"),
}


HINT = {"check": "2’", "chart": str(len(data["visas"])), "points": "65", "cost": "$", "naati": "文", "agent": "✓", "data": "%", "aus": "★",
        "articles": "new", "jokes": "?!", "tuvi": "☯", "news": "!", "guide": "hi", "gopy": "♥", "install": "+", "games": "▶", "cases": str(len(json.load(open(Path(__file__).parent / "cases.json", encoding="utf-8"))["items"])), "comics": str(len(json.load(open(Path(__file__).parent / "comics.json", encoding="utf-8"))["items"]))}


def icon_link(k):
    ic, lab, g = TILES[k]
    a = g.split(",")[0]
    t = esc(u(lab))
    return (f'<a class="app" href="?page={k}&lang={lang}" target="_self" style="--a:{a}" aria-label="{t}" title="{t}"><div class="ic">{svg(ic, 30, "currentColor", 1.6)}<i class="dot">{esc(HINT.get(k, ""))}</i></div>'
            f'<span class="sr">{t}</span></a>')


# ---------------------------------------------------------------- voice driving mode + AI chat
import assistant as _asst
_amt = (HERE / "assistant.py").stat().st_mtime
if getattr(_asst, "_MTIME", None) != _amt:  # Streamlit Cloud keeps the old module in memory after a push: reload when the file changes
    _asst = importlib.reload(_asst)
    _asst._MTIME = _amt
VXG = json.loads((HERE / "visa_extra.json").read_text(encoding="utf-8"))["visas"]
ACTX = dict(CASES=json.load(open(HERE / "cases.json", encoding="utf-8"))["items"], u=u, data=data, VX=VXG, ARTS=ARTS, INS=INS, JOKES=JOKES, FORT=FORT, lunar=lunar, KP=KP, T=T)
GKEY = _secret("GEMINI_API_KEY")
GMODELS = [m for m in dict.fromkeys([_secret("GEMINI_MODEL"), "gemini-3.1-flash-lite", "gemini-3.5-flash-lite"]) if m]
AI_CAP = 40  # AI answers per visitor session (keeps the free quota for everyone)
VL = {
 "vi": dict(drive="Hỏi AI agent (giọng nói)", on="🎙️ Bắt đầu nghe", off="⏹ Dừng nghe", listening="Đang nghe… bạn cứ nói", speaking="🔊 Đang đọc…",
            think="⏳ Đang xử lý…", nosr="Trình duyệt này chưa nghe được giọng nói. Hãy mở bằng Chrome hoặc Safari.", denied="Bạn chưa cho phép dùng micro. Hãy bật quyền micro cho trang này.",
            tip="Bấm một lần rồi cứ hỏi: trợ lý tìm câu trả lời ngay trong dữ liệu của app, đọc to rồi nghe tiếp. Ví dụ: “visa 482”, “phí visa 189”, “bài về xây dựng”, “tiếp theo”, “tắt nghe”.",
            you="Bạn nói", app="App trả lời", rec="Hoặc bấm để ghi âm câu hỏi", ask="Hỏi AI", ph="Hỏi về nội dung trong app…",
            priv="AI chỉ trả lời dựa trên nội dung app, là thông tin chung, không phải tư vấn di trú. Đừng nhập thông tin cá nhân. Câu hỏi được gửi tới Google Gemini (bản miễn phí, Google có thể dùng dữ liệu này để cải thiện dịch vụ).",
            nokey="Phần hỏi đáp tự do bằng AI chưa được bật. Bạn vẫn có thể nói hoặc gõ tên mục để mở. ", busy="AI đang bận hoặc hết lượt miễn phí, bạn thử lại sau ít phút nhé.",
            cap="Bạn đã dùng hết lượt hỏi AI cho phiên này.", go="Mở mục", clear="Xoá cuộc trò chuyện", hello="Xin chào! Bạn muốn tìm hiểu gì trong app? Ví dụ: “visa 482 là gì?”, “điểm đậu bao nhiêu?”"),
 "en": dict(drive="Ask the AI agent (voice)", on="🎙️ Start listening", off="⏹ Stop listening", listening="Listening… go ahead", speaking="🔊 Reading…",
            think="⏳ Working…", nosr="This browser can't listen to speech. Please open the app in Chrome or Safari.", denied="Microphone permission is off. Please allow the microphone for this site.",
            tip="Tap once and ask: the agent finds the answer in the app's own data, reads it out, then listens again. Try “visa 482”, “189 visa fee”, “construction articles”, “next”, “stop listening”.",
            you="You said", app="App says", rec="Or tap to record a question", ask="Ask AI", ph="Ask about anything in the app…",
            priv="The AI answers only from the app's content. General information, not migration advice. Don't enter personal details. Questions go to Google Gemini (free tier; Google may use them to improve its services).",
            nokey="Free-form AI answers aren't switched on yet. You can still say or type a section name to open it. ", busy="The AI is busy or the free quota ran out. Please try again in a few minutes.",
            cap="You've used all AI questions for this session.", go="Open", clear="Clear chat", hello="Hi! What would you like to know from the app? E.g. “What is visa 482?”, “What's the pass mark?”"),
 "zh": dict(drive="语音问AI助手", on="🎙️ 开始收听", off="⏹ 停止收听", listening="正在听…请说", speaking="🔊 正在朗读…",
            think="⏳ 处理中…", nosr="此浏览器无法识别语音，请用 Chrome 或 Safari 打开。", denied="麦克风权限未开启，请允许本网站使用麦克风。",
            tip="点一次后直接提问：助手在应用自身数据中查找答案并朗读，然后继续聆听。例如“签证482”、“189签证费用”、“建筑文章”、“下一个”、“关闭”。",
            you="你说", app="应用回答", rec="或点击录音提问", ask="问AI", ph="询问应用里的内容…",
            priv="AI只根据本应用内容回答，属一般信息，不是移民建议。请勿输入个人信息。问题会发送给 Google Gemini（免费版，Google 可能用于改进服务）。",
            nokey="AI自由问答尚未开启。你仍可说出或输入栏目名称来打开。", busy="AI繁忙或免费额度已用完，请几分钟后再试。",
            cap="本次会话的AI提问次数已用完。", go="打开", clear="清除对话", hello="你好！想了解应用里的什么内容？例如：“482签证是什么？”"),
}[lang]
SR_LANG = {"vi": "vi-VN", "en": "en-AU", "zh": "zh-CN"}[lang]
_by_visa = {v["subclass"] for v in data["visas"]}


def local_command_or_answer(text, r):
    if r is not None:
        return r
    if not text:
        return {"say": _asst.L[lang]["notfound"], "go": None, "set": {}}
    return _asst.local_answer(text, lang, ACTX)


def run_cmd(text, voice, hist_key, audio=None, mime="audio/wav"):
    """Free keyword commands first; then (optional) free Gemini answer grounded in the app. Returns {say, go, set, off}."""
    r = _asst.local_command(text, lang, ACTX, st.session_state) if text else None
    if voice:  # voice agent answers only from the app's own data: instant, no AI call
        return local_command_or_answer(text, r)
    if r is not None and GKEY and _asst.is_question(text):
        r = None  # a real question: let the AI answer (it can still open the right section)
    if r is not None:
        return r
    if not GKEY:
        return {"say": VL["nokey"] + _asst.L[lang]["help"], "go": None, "set": {}}
    if st.session_state.get("ai_n", 0) >= AI_CAP:
        return {"say": VL["cap"], "go": None, "set": {}}
    hist = st.session_state.setdefault(hist_key, [])
    if text:
        hist.append({"role": "user", "text": text})
    try:
        sysmsg = _asst.system_prompt(lang, _ai_ctx(lang), voice)
        a = _asst.ask_ai(GKEY, GMODELS, sysmsg, hist[-12:], audio, mime)
        st.session_state["ai_n"] = st.session_state.get("ai_n", 0) + 1
    except Exception:
        if text and hist and hist[-1]["role"] == "user":
            hist.pop()
        return {"say": VL["busy"], "go": None, "set": {}}
    if not text:
        hist.append({"role": "user", "text": "🎙️"})
    hist.append({"role": "assistant", "text": a["say"]})
    s = {"vsel": a["visa"]} if a["visa"] in _by_visa else {}
    return {"say": a["say"], "go": a["go"] or ("chart" if s else None), "set": s}


@st.cache_data(show_spinner=False)
def _ai_ctx(lng):
    return _asst.build_context(lng, {**ACTX, "u": None})


def apply_cmd(r):
    for k, v in (r.get("set") or {}).items():
        st.session_state[k] = v
    if r.get("go"):
        st.session_state["page"] = r["go"]; st.session_state["_qp_page"] = r["go"]
        st.query_params.clear()


def voice_reply(r, heard):
    say = r.get("say") or ""
    st.session_state["v_last"] = say
    b64 = ""  # the phone's built-in voice reads it instantly (no server text-to-speech round trip)
    n = st.session_state.get("v_say", {}).get("id", 0) + 1
    st.session_state["v_say"] = {"id": n, "audio": b64, "text": say, "off": bool(r.get("off")), "heard": heard}
    apply_cmd(r)


_SILENT = "data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=="
VOICE_JS = r"""
export default function(component){
  const {data, setTriggerValue, parentElement} = component;
  const ROO = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#fff4e6"/><g stroke="#141414" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M44 18v30" /><path d="M44 18h14v9H44z" fill="#012169"/></g><path d="M44.8 18.8h6v4h-6z" fill="#012169"/><path d="M44.8 18.8l6 4M50.8 18.8l-6 4" stroke="#fff" stroke-width="1.2"/><path d="M47.8 18.8v4M44.8 20.8h6" stroke="#fff" stroke-width="1.6"/><path d="M47.8 18.8v4M44.8 20.8h6" stroke="#c8102e" stroke-width=".8"/><circle cx="54.5" cy="21" r=".9" fill="#fff"/><circle cx="53" cy="24.6" r=".8" fill="#fff"/><circle cx="56.2" cy="24.2" r=".8" fill="#fff"/><circle cx="47.8" cy="25.4" r="1" fill="#fff"/><g stroke="#141414" stroke-width="1.6" stroke-linejoin="round" fill="#c8743a"><path d="M18 50c-2-9 1-17 8-20l6 1c5 3 7 10 5 19z"/><path d="M22 26c-1-6 0-10 2-12 2 3 2 7 1 11"/><path d="M30 26c1-6 3-9 6-10 0 4-1 8-3 11"/><ellipse cx="28" cy="31" rx="9" ry="8"/><path d="M36 38c3 0 6-2 8-5" fill="none"/></g><ellipse cx="33" cy="34" rx="3.2" ry="2.4" fill="#e8b48a"/><circle cx="25" cy="29.5" r="1.4" fill="#141414"/><circle cx="31" cy="29.5" r="1.4" fill="#141414"/><circle cx="34" cy="33.4" r="1.1" fill="#141414"/><path d="M30.5 36c1.2 1 2.6 1 3.6 0" stroke="#141414" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="23" cy="33" r="1.8" fill="#ff8a7a" opacity=".55"/></svg>';
  const W = window.__wwv || (window.__wwv = {on:false, speaking:false, last:null, rec:null, audio:new Audio(), state:''});
  W.send = setTriggerValue; W.d = data;
  let root = parentElement.querySelector('.vu');
  if(!root){ root=document.createElement('div'); root.className='vu';
    const ORB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
    const CHAT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5a2 2 0 0 1-2-2z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/></svg>';
    // one master AI button: tap opens a small fan with voice (kangaroo) and chat
    root.innerHTML='<div class="mfan"><button class="mc" type="button">'+CHAT+'</button><button class="vb" type="button">'+ROO+'</button></div><button class="morb" type="button">'+ORB+'</button><div class="vs"><i></i><i></i><i></i></div>'; parentElement.appendChild(root);
    root.querySelector('.morb').addEventListener('click', e=>{ e.stopPropagation(); root.classList.toggle('open'); });
    root.querySelector('.vb').addEventListener('click', e=>{ e.stopPropagation(); W.toggle(); });
    root.querySelector('.mc').addEventListener('click', e=>{ e.stopPropagation(); root.classList.remove('open');
      const b=document.querySelector('.st-key-aichat [data-testid="stPopover"] button')||document.querySelector('.st-key-aichat button'); if(b) b.click(); });
    document.addEventListener('click', ()=>root.classList.remove('open')); }
  const btn=root.querySelector('.vb'), stx=root.querySelector('.vs');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  W.ui = function(){ const L=W.d.l; btn.title = (W.on ? L.off : L.on) + (W.state ? ' · '+W.state : ''); btn.setAttribute('aria-label', btn.title);
    const ob=root.querySelector('.morb'), mc=root.querySelector('.mc'); if(ob){ ob.title=L.master||'AI'; ob.setAttribute('aria-label', ob.title); root.classList.toggle('live', W.on); }
    if(mc){ mc.title=L.ask||''; mc.setAttribute('aria-label', mc.title); }
    btn.className='vb'+(W.on?' on':'')+(W.speaking?' sp':''); stx.className='vs'+(W.on?' show':''); };
  function stopRec(){ if(W.rec){ try{W.rec.abort()}catch(e){} W.rec=null; } }
  W.listen = function(){
    if(!W.on || W.speaking || W.rec) return;
    if(!SR){ W.state=W.d.l.nosr; W.ui(); return; }
    const r=new SR(); r.lang=W.d.lang; r.interimResults=false; r.continuous=false; r.maxAlternatives=1;
    let got=false;
    r.onresult=e=>{ const t=(e.results[0] && e.results[0][0].transcript)||''; if(!t.trim()) return; got=true; W.state='“'+t+'”'; W.ui(); W.send('heard', t+'␞'+Date.now()); };
    r.onerror=e=>{ if(e.error==='not-allowed'||e.error==='service-not-allowed'){ W.on=false; W.state=W.d.l.denied; W.ui(); } };
    r.onend=()=>{ W.rec=null; if(got){ W.state=W.d.l.think; W.ui(); } else if(W.on && !W.speaking){ setTimeout(()=>W.listen(), 250); } };
    W.rec=r; try{ r.start(); W.state=W.d.l.listening; W.ui(); }catch(e){ W.rec=null; }
  };
  function done(){ W.speaking=false; if(W.on){ setTimeout(()=>W.listen(), 350); } else { W.state=''; W.ui(); } }
  W.say = function(d){
    stopRec(); W.speaking=true; W.state=W.d.l.speaking; W.ui();
    const fb=()=>{ const s=window.speechSynthesis; if(!s || !d.text){ done(); return; } s.cancel(); const u=new SpeechSynthesisUtterance(d.text); u.lang=d.lang; u.onend=done; u.onerror=done; s.speak(u); };
    if(d.audio){ const a=W.audio; a.onended=done; a.onerror=fb; a.src='data:audio/mpeg;base64,'+d.audio; const p=a.play(); if(p && p.catch) p.catch(fb); } else fb();
  };
  W.toggle = function(){
    if(W.on){ W.on=false; stopRec(); try{W.audio.pause()}catch(e){} if(window.speechSynthesis) speechSynthesis.cancel(); W.speaking=false; W.state=''; W.ui(); return; }
    W.on=true; try{ W.audio.src=W.d.silent; const p=W.audio.play(); if(p && p.catch) p.catch(()=>{}); }catch(e){}
    if(SR){ try{ const r0=new SR(); r0.lang=W.d.lang; r0.onend=()=>{}; r0.start(); r0.abort(); }catch(e){} }
    W.state=W.d.l.think; W.ui(); let g0='__start__'; try{ if(localStorage.getItem('sc_greet')) g0='__resume__'; localStorage.setItem('sc_greet','1'); }catch(e){} W.send('heard', g0+'␞'+Date.now());
  };
  W.ui();
  if(data.id && data.id!==W.last){ W.last=data.id; if(data.off){ W.on=false; } W.say(data); }
  else if(W.on && !W.speaking && !W.rec){ W.listen(); }
}
"""
VOICE_CSS = """
.vu{display:flex;flex-direction:column;align-items:center;gap:4px;position:relative}
.morb{width:62px;height:62px;padding:0;border:0;border-radius:50%;cursor:pointer;color:#fff;display:grid;place-items:center;
 background:radial-gradient(120% 120% at 30% 20%,#ff8a6a 0%,#ff5a36 45%,#141414 120%);box-shadow:0 2px 4px rgba(0,0,0,.1),0 14px 30px -6px rgba(255,90,54,.55);
 transition:transform .25s cubic-bezier(.2,1.6,.4,1);animation:mfloat 5s ease-in-out infinite}
.morb svg{width:30px;height:30px;transition:transform .3s cubic-bezier(.2,1.6,.4,1)}.morb:active{transform:scale(.9)}
.vu.open .morb svg{transform:rotate(135deg)}.vu.live .morb{animation:pulse 1.6s infinite}
@keyframes mfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.mfan{position:absolute;bottom:72px;left:50%;display:flex;flex-direction:column;gap:12px;align-items:center;pointer-events:none}
.mfan button{opacity:0;transform:translate(-50%,16px) scale(.6);transition:opacity .2s,transform .28s cubic-bezier(.2,1.6,.4,1)}
.vu.open .mfan{pointer-events:auto}.vu.open .mfan button{opacity:1;transform:translate(-50%,0) scale(1)}.vu.open .mfan button:nth-child(1){transition-delay:.05s}
.mc{width:56px;height:56px;padding:0;border:0;border-radius:50%;background:#141414;color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 10px 22px rgba(0,0,0,.25)}
.mc svg{width:26px;height:26px}
@media (prefers-reduced-motion: reduce){.morb{animation:none}}
.vb{width:56px;height:56px;padding:0;border:2px solid #fff;border-radius:50%;background:#fff4e6;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.22);overflow:hidden;transition:transform .2s}
.vb svg{display:block;width:100%;height:100%}.vb:active{transform:scale(.92)}
.vb.on{border-color:#ff5a36;animation:pulse 1.6s infinite}.vb.sp svg{animation:nod .5s ease-in-out infinite alternate}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,90,54,.45)}50%{box-shadow:0 0 0 10px rgba(255,90,54,0)}}
@keyframes nod{to{transform:translateY(-2px) rotate(-3deg)}}
.vs{display:flex;gap:4px;height:10px;opacity:0;transition:opacity .2s}.vs.show{opacity:1}
.vs i{width:6px;height:6px;border-radius:50%;background:#ff5a36;animation:dot 1s infinite}.vs i:nth-child(2){animation-delay:.15s}.vs i:nth-child(3){animation-delay:.3s}
@keyframes dot{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-3px);opacity:1}}
"""
try:
    import streamlit.components.v2 as _cv2
    VOICE = _cv2.component("ww_voice", css=VOICE_CSS, js=VOICE_JS)
except Exception:
    VOICE = None

if True:
    with st.container(key="roobox"):
        vs = st.session_state.get("v_say") or {}
        res = None
        if VOICE is not None:
            res = VOICE(key="voicebar", data={"lang": SR_LANG, "id": vs.get("id", 0), "audio": vs.get("audio", ""), "text": vs.get("text", ""),
                                               "off": vs.get("off", False), "silent": _SILENT,
                                               "l": {**{k: VL[k] for k in ("on", "off", "listening", "speaking", "think", "nosr", "denied", "ask")}, "master": VL["drive"].split("(")[0].strip()}},
                        on_heard_change=lambda: None)
        heard = getattr(res, "heard", None) if res is not None else None
        if heard and heard != st.session_state.get("v_seen"):
            st.session_state["v_seen"] = heard
            txt = heard.split("␞")[0].strip()
            voice_reply(run_cmd(txt, True, "v_hist"), "" if txt in ("__start__", "__resume__") else txt)
            st.rerun()

with st.container(key="aichat"):
    with st.popover("💬", help=VL["ask"]):
        st.caption(VL["priv"])
        chat = st.session_state.setdefault("chat", [])
        box = st.container(height=340)
        with box:
            if not chat:
                st.chat_message("assistant").markdown(VL["hello"])
            for i, m in enumerate(chat):
                with st.chat_message(m["role"]):
                    st.markdown(m["text"])
                    g = m.get("go")
                    if g:
                        lab = u({"gopy": "t_fb"}.get(g, "t_" + g)) if g != "home" else u("home")
                        if st.button(f"→ {VL['go']}: {lab}", key=f"chgo{i}"):
                            apply_cmd({"go": g, "set": m.get("set") or {}}); st.rerun()
        q = st.chat_input(VL["ph"], key="chat_in")
        if q:
            chat.append({"role": "user", "text": q})
            r = run_cmd(q, False, "ai_hist")
            chat.append({"role": "assistant", "text": r["say"], "go": r.get("go"), "set": r.get("set")})
            st.rerun()
        if chat and st.button(VL["clear"], key="chclr"):
            st.session_state["chat"] = []; st.session_state["ai_hist"] = []; st.rerun()


SCENE = {  # minimal line scenery for joke illustrations
 "beach": '<path d="M0 200 Q60 190 120 200 T240 200 T360 200 T480 200 T600 200" /><path d="M0 222 Q60 212 120 222 T240 222 T360 222 T480 222 T600 222" opacity=".5"/><circle cx="500" cy="70" r="26"/>',
 "outback": '<path d="M0 215 H600"/><path d="M60 215 Q170 150 280 215"/><circle cx="480" cy="80" r="30"/><path d="M380 215 v-34 M380 192 l-12 -10 M380 186 l12 -12"/>',
 "home": '<path d="M0 225 H600"/><rect x="420" y="60" width="110" height="90" rx="6"/><path d="M475 60 v90 M420 105 h110"/><path d="M40 225 v-50 h120 v50"/>',
 "office": '<path d="M0 225 H600"/><path d="M40 170 h200 M60 170 v55 M220 170 v55"/><rect x="100" y="120" width="70" height="46" rx="4"/><circle cx="500" cy="80" r="26"/><path d="M500 64 v16 l10 8"/>',
 "shop": '<path d="M0 225 H600"/><path d="M380 60 v165 M560 60 v165 M380 100 h180 M380 145 h180 M380 190 h180"/>',
 "bbq": '<path d="M0 225 H600"/><path d="M60 160 h150 M80 160 q55 40 110 0 M100 185 l-20 40 M170 185 l20 40"/><path d="M95 145 q8 -15 0 -30 M135 145 q8 -15 0 -30 M175 145 q8 -15 0 -30" opacity=".5"/>',
 "school": '<path d="M0 225 H600"/><rect x="360" y="60" width="200" height="110" rx="6"/><path d="M380 90 h90 M380 115 h140 M380 140 h60" opacity=".5"/>',
 "road": '<path d="M0 225 H600"/><path d="M40 225 L260 120 M560 225 L340 120" /><path d="M300 210 v-14 M300 180 v-12 M300 155 v-10" />',
 "sport": '<ellipse cx="300" cy="200" rx="260" ry="28"/><path d="M300 172 v56" opacity=".5"/><path d="M60 120 v80 M76 120 v80 M524 120 v80 M540 120 v80"/>',
}


def joke_svg(j):
    """Minimal, curious illustration: one-colour line scenery + three emoji 'actors' + a mystery bubble."""
    import zlib
    h = zlib.crc32(j["title"]["en"].encode())
    acc = ["#ff5a36", "#f2b705", "#0a84ff", "#30b158", "#bf5af2"][h % 5]
    props = (j.get("props") or [j["emoji"]])[:3]
    pos = [(120, 150, -8), (300, 120, 6), (470, 160, -4)]
    actors = "".join(f'<text x="{x}" y="{y}" font-size="{64 if i == 1 else 52}" text-anchor="middle" transform="rotate({r} {x} {y})" class="act a{i}">{p}</text>' for i, (p, (x, y, r)) in enumerate(zip(props, pos)))
    return (f'<svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg"><style>.act{{animation:jig 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}}.a1{{animation-delay:.4s}}.a2{{animation-delay:.9s}}'
            f'@keyframes jig{{0%,100%{{translate:0 0}}50%{{translate:0 -6px}}}}</style><rect width="600" height="250" fill="var(--card,#fff)"/>'
            f'<g fill="none" stroke="var(--ink,#141414)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".55">{SCENE.get(j.get("scene"), SCENE["home"])}</g>'
            f'{actors}<g transform="translate(330 30)"><rect width="56" height="34" rx="17" fill="{acc}"/><path d="M14 34 l-6 10 l16 -10z" fill="{acc}"/><text x="28" y="23" font-size="16" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif">?!</text></g></svg>')


# ---------------------------------------------------------------- pages
if page == "home":
    for sec, keys in (("sec_tools", ["check", "chart", "points", "cost", "naati", "agent"]), ("sec_explore", ["data", "articles", "cases", "aus", "jokes", "comics", "games", "tuvi", "news"]), ("sec_help", ["guide", "gopy", "install"])):
        st.markdown(f'<div class="spring float" role="navigation" aria-label="{esc(u(sec))}">' + "".join(icon_link(k) for k in keys) + "</div>", unsafe_allow_html=True)
    a = ARTS["articles"][0]
    st.markdown(f'<a class="art" href="?page=articles&lang={lang}&a={a["id"]}" target="_self"><span class="top" style="--a:{a["color"].split(",")[0]}"><span class="tg">{esc(loc(a["tag"]))}</span><span class="h">{esc(loc(a["title"]))}</span></span><span class="p">{esc(loc(a["lede"]))}</span></a>', unsafe_allow_html=True)

elif page == "check":
    title("t_check")
    gauge_slot = st.empty()
    with st.expander("① " + u("s1"), expanded=True):
        age = st.slider(u("age"), 16, 70, 30)
        onshore = st.segmented_control(u("where"), ["off", "on"], default="off", format_func=u) == "on"
        current_visa = st.selectbox(u("cur_visa"), list(VISA), format_func=fmt(VISA))
        english = st.select_slider(u("eng"), list(ENG), value="competent", format_func=fmt(ENG))
        education = st.pills(u("edu"), list(EDU), default="bachelor_or_masters", format_func=fmt(EDU)) or "none"
    with st.expander("② " + u("s2")):
        c1, c2 = st.columns(2)
        aus_study_req = c1.toggle(u("asr")); aus_qual_recent = c2.toggle(u("recent")); regional_study = c1.toggle(u("regional"))
        specialist_education = c2.toggle(u("spec")); professional_year = c1.toggle(u("py")); community_language = c2.toggle(u("ccl"))
        wants_to_study = c1.toggle(u("wants")); has_coe = c2.toggle(u("coe")); funds_for_study = c1.toggle(u("funds"))
    with st.expander("③ " + u("s3"), expanded=True):
        overseas_exp = st.slider(u("oexp"), 0, 15, 0); aus_exp = st.slider(u("aexp"), 0, 15, 0)
        skills_assessment = st.toggle(u("sa"))
        st.caption(u("occ_hint"))
        occs = st.pills(u("occ_hint"), ["mltssl", "state", "reglist", "csol"], selection_mode="multi", format_func=u, label_visibility="collapsed") or []
        partner_points = st.selectbox(u("pstat"), list(PARTNER), format_func=fmt(PARTNER))
    with st.expander("④ " + u("s4")):
        job_offer = st.toggle(u("offer"))
        offer_salary = st.slider(u("salary"), 0, 250_000, 0, step=1_000, format="$%d")
        if offer_salary:
            pct = min(100, 100 * offer_salary / T["SSIT"])
            st.markdown(f"""<div class="small">{esc(u('sal_vs'))}</div><div class="segs" style="height:14px;position:relative"><i style="width:{pct:.1f}%;background:{'#34c759' if offer_salary >= T['CSIT'] else '#ff9f0a'}"></i></div>
<div class="small" style="display:flex;justify-content:space-between"><span>CSIT {num(T['CSIT'])} {'✓' if offer_salary >= T['CSIT'] else '✗'}</span><span>SSIT {num(T['SSIT'])} {'✓' if offer_salary >= T['SSIT'] else '✗'}</span></div>""", unsafe_allow_html=True)
        years_482 = st.slider(u("y482"), 0.0, 6.0, 0.0, step=0.5)
        offer_regional = st.toggle(u("offreg"))
    with st.expander("⑤ " + u("s5")):
        c1, c2 = st.columns(2)
        partner_aus = c1.toggle(u("paus")); rel_12m = c2.toggle(u("rel12")); engaged = c1.toggle(u("engaged"))
        child_aus = c2.toggle(u("child")); bof = c1.toggle(u("bof")); pension = c2.toggle(u("pension"))
    with st.expander("⑥ " + u("s6")):
        exceptional = st.toggle(u("except")); whm = st.toggle(u("whm"))
    p = Profile(
        age=age, onshore=onshore, current_visa=current_visa, english=english, education=education,
        aus_study_req=aus_study_req, aus_qual_recent=aus_qual_recent, regional_study=regional_study,
        specialist_education=specialist_education, professional_year=professional_year, community_language=community_language,
        skills_assessment=skills_assessment, occ_mltssl="mltssl" in occs, occ_state_list="state" in occs, occ_regional_list="reglist" in occs, occ_csol="csol" in occs,
        overseas_exp_years=overseas_exp, aus_exp_years=aus_exp, job_offer=job_offer, offer_salary=offer_salary, offer_regional=offer_regional,
        years_with_sponsor_on_482=years_482, partner_points=partner_points, partner_is_aus_citizen_pr=partner_aus,
        in_relationship_12m_or_married=rel_12m, engaged_to_aus_citizen_pr=engaged, child_settled_in_aus=child_aus,
        balance_of_family=bof, age_pension_age=pension, wants_to_study=wants_to_study, has_coe=has_coe, funds_for_study=funds_for_study,
        exceptional_achievement=exceptional, whm_eligible_passport=whm)
    pts = points_breakdown(p, data, "189", lang)
    items = list(pts.items()); total = items[-1][1]; parts = [(k, v) for k, v in items[:-1] if isinstance(v, (int, float)) and v > 0]
    passm = T["POINTS_PASS"]; col = "#34c759" if total >= passm else ("#ff9f0a" if total >= passm - 15 else "#ff375f")
    pal = ["#0a84ff", "#30b158", "#ff9f0a", "#bf5af2", "#ff375f", "#64d2ff", "#ffd60a", "#8e8e93", "#5e5ce6", "#ff6482"]
    segs = "".join(f'<i title="{esc(k)}: {v}" style="width:{100*v/max(total, 100):.1f}%;background:{pal[i % len(pal)]}"></i>' for i, (k, v) in enumerate(parts))
    status = u("pass") if total >= passm else u("below").format(n=passm - total)
    gauge_slot.markdown(f"""<div class="gauge"><div class="dial" style="background:conic-gradient({col} 0 {min(100, total)}%,#e5e5ea {min(100, total)}% 100%)"><div>{total}</div></div>
<div class="txt" style="flex:1"><b>{esc(u('live'))}</b><div>{esc(status)}</div><div class="segs">{segs}</div></div></div>""", unsafe_allow_html=True)
    with st.expander("🎯 " + u("pts_detail")):
        st.dataframe(pd.DataFrame({u("points"): pts}), width="stretch")
        st.caption(u("pt_note"))
    agree = True
    if agree:
        res = assess(p, data, lang)
        n_ok = sum(r.status == LIKELY for r in res); n_maybe = sum(r.status == MAYBE for r in res)
        st.markdown(f'<div class="ring"><div><b style="color:#34c759">{n_ok}</b><span>{esc(status_label(LIKELY, lang))}</span></div>'
                    f'<div><b style="color:#ff9f0a">{n_maybe}</b><span>{esc(status_label(MAYBE, lang))}</span></div>'
                    f'<div><b style="color:#007aff">{total}</b><span>{esc(u("pts_detail"))}</span></div></div>', unsafe_allow_html=True)
        st.subheader(u("results"))
        by_sc = {v["subclass"]: v for v in data["visas"]}
        cls = {LIKELY: ("ok", "b-ok"), MAYBE: ("maybe", "b-maybe")}
        cols = st.columns(2)
        for i, r in enumerate(res):
            c, b = cls.get(r.status, ("no", "b-no"))
            v = by_sc.get(r.subclass); name = loc(v["name"]) if v else r.name
            li = "".join(f"<li>✓ {esc(x)}</li>" for x in r.reasons) + "".join(f"<li>• {esc(x)}</li>" for x in r.gaps)
            cols[i % 2].markdown(f'<div class="card {c}"><h4>{esc(r.subclass)} · {esc(name)}<span class="badge {b}">{esc(status_label(r.status, lang))}</span></h4><ul>{li}</ul></div>', unsafe_allow_html=True)
        st.info(u("next"))
    else:
        st.caption(u("need_agree"))

elif page == "chart":
    title("t_chart")
    VX = json.loads((HERE / "visa_extra.json").read_text(encoding="utf-8"))["visas"]
    GCOL = ["#0a84ff,#64d2ff", "#30b158,#63e6be", "#5e5ce6,#bf5af2", "#ff9f0a,#ffd60a", "#ff375f,#ff6482", "#0b5d3b,#30b158", "#636366,#aeaeb2", "#8a1c1c,#d4a017", "#1c1c1e,#48484a"]
    groups = list(dict.fromkeys(loc(v["group"]) for v in data["visas"]))
    gcol = {g: GCOL[i % len(GCOL)] for i, g in enumerate(groups)}
    by = {v["subclass"]: v for v in data["visas"]}
    sel = st.session_state.get("vsel")
    if sel and sel in by:
        v = by[sel]; x = VX.get(sel, {}); g = loc(v["group"])
        ids = [vv["subclass"] for vv in data["visas"]]; i = ids.index(sel)
        c1, c2, c3 = st.columns([1, 2, 1])
        if c1.button("‹ " + u("all_visas"), key="vback"):
            st.session_state["vsel"] = None; st.rerun()
        if c3.button(u("next_visa") + " ›", key="vnext"):
            st.session_state["vsel"] = ids[(i + 1) % len(ids)]; st.rerun()
        fee = f"{v['vac']:,} AUD" if v["vac"] else u("check")
        st.markdown(f"""<div class="vhero" style="--a:{gcol[g].split(",")[0]}"><div class="vsc">{esc(v['subclass'])}</div>
<div class="vnm">{esc(v['name_en'])}</div><div class="vsub">{esc(loc(v['name']))}</div>
<div class="vchips"><span>{esc(g)}</span><span>{esc(loc(v['type']))}</span><span>{esc(loc(v['location']))}</span><span>💳 {esc(fee)}</span></div></div>""", unsafe_allow_html=True)
        if x:
            st.markdown('<div class="qgrid">' + "".join(f'<div class="q"><b>{ic}</b><span>{esc(u(k))}</span><div>{esc(loc(x[k]))}</div></div>'
                        for ic, k in (("⏳", "stay"), ("💼", "work"), ("👨‍👩‍👧", "family"), ("🏠", "pr"))) + "</div>", unsafe_allow_html=True)
        t1, t2, t3, t4, t5 = st.tabs([u("tab_ov"), u("tab_el"), u("tab_st"), u("tab_ob"), u("tab_src")])
        with t1:
            st.markdown(f"**Schedule 1:** {loc(v['sch1'])}" + (" ⚠" if v["sch1_verify"] == "check" else ""))
            if loc(v["vac_note"]): st.caption(loc(v["vac_note"]))
            if loc(v["changes"]):
                st.markdown(f"**{u('chg')}**")
                st.markdown("".join(f'<div class="chg">🆕 {esc(c)}</div>' for c in loc(v["changes"])), unsafe_allow_html=True)
        with t2:
            st.markdown("".join(f'<div class="crit"><span>{j + 1}</span>{esc(c)}</div>' for j, c in enumerate(loc(v["key_criteria"]))), unsafe_allow_html=True)
            st.markdown(f'<a href="?page=check&lang={lang}" target="_self">→ {esc(u("t_check"))}</a>', unsafe_allow_html=True)
        with t3:
            if x:
                st.markdown('<div class="steps">' + "".join(f'<div class="stp"><i>{j + 1}</i><div>{esc(sv)}</div></div>' for j, sv in enumerate(loc(x["steps"]))) + "</div>", unsafe_allow_html=True)
        with t4:
            if x:
                st.markdown("".join(f"- {o}\n" for o in loc(x["obligations"])))
        with t5:
            st.markdown(src_links(v["src"]))
        st.caption(u("vx_note"))
    else:
        pick = st.pills(u("filter"), groups, selection_mode="multi", default=groups, format_func=lambda g: f"{g} · {sum(loc(v['group']) == g for v in data['visas'])}")
        q = st.text_input(u("search"), label_visibility="collapsed", placeholder="🔎 " + u("search")).lower().strip()
        shown = [v for v in data["visas"] if loc(v["group"]) in (pick or []) and not (q and q not in json.dumps(v, ensure_ascii=False).lower())]
        css = "".join(f'.st-key-vt_{re.sub(r"[^0-9a-z]", "_", v["subclass"])} button{{--a:{gcol[loc(v["group"])].split(",")[0]}}}' for v in shown)
        st.markdown(f"<style>{css}</style>", unsafe_allow_html=True)
        with st.container(key="vgrid"):
            cols = st.columns(3)
            for j, v in enumerate(shown):
                with cols[j % 3]:
                    with st.container(key="vt_" + re.sub(r"[^0-9a-z]", "_", v["subclass"])):
                        lab = f"**{v['subclass']}**\n\n{loc(v['name'])}\n\n{(str(format(v['vac'], ',')) + ' AUD') if v['vac'] else ''}"
                        if st.button(lab, key="vb_" + v["subclass"], width="stretch"):
                            st.session_state["vsel"] = v["subclass"]; st.rerun()
        st.caption(u("warn_mark"))
        st.subheader(u("thr"))
        for t in data["thresholds_2026_27"].values():
            st.markdown(f"**{t['value']:,}** · {loc(t['label'])}" + ("" if t["verify"] == "ok" else " ⚠") + f"  \n<span class='small'>{src_links(t['src'])}</span>", unsafe_allow_html=True)

elif page == "points":
    title("t_points")
    P = data["points_test_schedule_6D"]
    st.info(loc(P["note"]))
    y = u("years")
    def table(ttl, rows):
        st.markdown(f"**{ttl}**")
        st.dataframe(pd.DataFrame(rows, columns=["", u("points")]), hide_index=True, width="stretch")
    c1, c2, c3 = st.columns(3)
    with c1:
        table(u("p_age"), [[f"{a}–{b}", p] for a, b, p in P["age"]])
        table(u("p_eng"), [["Competent", 0], ["Proficient", 10], ["Superior", 20]])
    with c2:
        table(u("p_emp_o"), [[f"{u('lt')} 3 {y}", 0], [f"3–4 {y}", 5], [f"5–7 {y}", 10], [f"8–10 {y}", 15]])
        table(u("p_emp_a"), [[f"1–2 {y}", 5], [f"3–4 {y}", 10], [f"5–7 {y}", 15], [f"8–10 {y}", 20]])
        st.caption(u("p_cap"))
    with c3:
        table(u("p_edu"), [[EDU["doctorate"][I], 20], [EDU["bachelor_or_masters"][I], 15], [EDU["diploma_or_trade"][I], 10]])
        table(u("p_nom"), [["190", 5], ["491", 15]])
    table(u("p_partner"), [[PARTNER["single_or_partner_citizen_pr"][I], 10], [PARTNER["skilled_partner"][I], 10], [PARTNER["partner_competent_english"][I], 5]])
    table(u("p_other"), [["Specialist education (STEM)", 10], ["Australian study", 5], ["Professional Year", 5], ["NAATI CCL", 5], [u("regional"), 5]])

    st.markdown(f'<a href="?page=check&lang={lang}" target="_self">→ {esc(u("calc"))}</a>  ·  ' + src_links(P["src"]), unsafe_allow_html=True)

elif page == "cost":
    title("t_cost")
    ON = {"500", "590", "485", "820/801", "804/864/884"}
    priced = [v for v in data["visas"] if v["vac"]]
    by = {v["subclass"]: v for v in priced}
    on = st.toggle(u("cost_on"), value=False)
    st.markdown(f"**{u('path')}**")
    path = st.pills(u("cmp"), list(by), selection_mode="multi", default=[s for s in ("500", "485", "190") if s in by], label_visibility="collapsed") or []
    if path:
        rows = [{"visa": s, "base": by[s]["vac"], "sur": 1500 if (on and s in ON) else 0} for s in path]
        df = pd.DataFrame(rows)
        long = df.melt("visa", ["base", "sur"], var_name="part", value_name="AUD")
        long["part"] = long["part"].map({"base": u("cost_base"), "sur": u("cost_sur")})
        ch = alt.Chart(long).mark_bar(cornerRadiusEnd=6, size=26).encode(
            y=alt.Y("visa:N", sort=path, title=None), x=alt.X("AUD:Q", stack=True, title="AUD"),
            color=alt.Color("part:N", scale=alt.Scale(range=["#0a84ff", "#ff9f0a"]), legend=alt.Legend(orient="bottom", title=None)),
            tooltip=["visa", "part", alt.Tooltip("AUD:Q", format=",")]).properties(height=alt.Step(44))
        st.altair_chart(ch, width="stretch")
        tot = int(df["base"].sum() + df["sur"].sum())
        st.markdown(f"<div class='small'>{esc(u('cost_total'))} · {' → '.join(path)}</div><div class='big'>{num(tot)} AUD</div>", unsafe_allow_html=True)
        for s in path:
            if loc(by[s]["vac_note"]):
                st.caption(f"{s}: {loc(by[s]['vac_note'])}")
    st.info(u("cost_note"))
    st.link_button(u("estimator"), SRC["ha_estimator"]["url"], width="stretch")
    st.caption(f"{u('src')}: " + src_links(["legis_measures1", "legis_onshore", "ha_pricing"]))

elif page == "data":
    title("t_data")
    st.markdown(f"""<div class="stat"><div><b>{num(KP['population']/1e6, 2)}M</b><span>{esc(u('m_pop').split(' (')[0])} · 03/2026</span></div>
<div><b>{num(KP['nom'])}</b><span>{esc(u('m_nom'))}</span></div><div><b>{num(KP['overseas_born_pct'], 0)}%</b><span>{esc(loc(INS['facts'][4]['k']))} · 06/2025</span></div>
<div><b>{num(KP['program_2526'])}</b><span>Migration Program 2025-26</span></div></div>""", unsafe_allow_html=True)
    MET = {"nom": u("m_nom"), "growth": u("m_growth"), "a190": u("m_190"), "a491": u("m_491"), "pop_k": u("m_pop")}
    m = st.segmented_control(u("metric"), list(MET), default="nom", format_func=MET.get) or "nom"
    sdf = pd.DataFrame([{"state": s["code"], "name": loc(s["name"]), **{k: s[k] for k in MET}} for s in INS["states"]])
    sel = alt.selection_point(fields=["state"], on="pointerover", empty=False)
    ch = alt.Chart(sdf).mark_bar(cornerRadiusEnd=8).encode(
        y=alt.Y("state:N", sort="-x", title=None), x=alt.X(f"{m}:Q", title=MET[m]),
        color=alt.condition(sel, alt.value("#ff9f0a"), alt.value("#0a84ff")),
        tooltip=["name", alt.Tooltip(f"{m}:Q", title=MET[m], format=",")]).add_params(sel).properties(height=320)
    st.altair_chart(ch, width="stretch")
    st.caption(isrc(INS["states_src"]) + f" · 190/491: {INS['alloc_year']}")
    st.markdown(f"### {u('gallery')}")
    cards = ["pop", "states", "alloc", "born", "program", "econ", "arrivals"]
    cols = st.columns(3)
    for i, cdk in enumerate(cards):
        f = HERE / "assets" / "info" / f"{cdk}-{lang}.png"
        if f.exists():
            with cols[i % 3]:
                st.image(str(f), width="stretch")
                st.download_button(f"⬇ {u('dl')}", f.read_bytes(), file_name=f"visa-uc-2027-{cdk}-{lang}.png", mime="image/png", key=f"dl_{cdk}", width="stretch")
    st.markdown(f"**{u('share')}**")
    share_row("data", u("t_data") + " · " + u("app"), "data")
    st.caption(u("update_note") + " " + isrc(["abs_pop", "abs_om", "abs_cob", "ha_prog", "ha_alloc", "rba", "abs_cpi", "abs_lf"]))

elif page == "aus":
    title("t_aus")
    st.markdown(f"**{u('facts')}**")
    st.markdown('<div class="fgrid">' + "".join(
        f'<div class="fact"><div class="g">{svg(f["icon"], 22, "#fff")}</div><b>{esc(loc(f["k"]))}</b><div class="v">{esc(loc(f["v"]))}</div></div>' for f in INS["facts"]) + "</div>", unsafe_allow_html=True)
    st.caption(isrc(sorted({f["src"] for f in INS["facts"]})))
    st.markdown(f"### {u('state_pick')}")
    codes = [s["code"] for s in INS["states"]]
    sc = st.segmented_control(u("state_pick"), codes, default="VIC", label_visibility="collapsed") or "VIC"
    s = next(x for x in INS["states"] if x["code"] == sc)
    c1, c2, c3, c4 = st.columns(4)
    c1.metric(u("m_pop"), num(s["pop_k"], 1), f"+{num(s['growth'], 1)}%")
    c2.metric(u("m_nom"), num(s["nom"])); c3.metric(u("m_190"), num(s["a190"])); c4.metric(u("m_491"), num(s["a491"]))
    st.markdown(f'<div class="state"><b style="font-size:20px">{esc(loc(s["name"]))}</b><div class="small">{esc(u("capital"))}: {esc(s["capital"])}</div></div>', unsafe_allow_html=True)
    st.link_button(f"↗ {u('state_site')}", s["url"], width="stretch")
    st.caption(isrc(INS["states_src"]))
    st.markdown(f"### {u('loop')}")
    st.markdown(f"""<svg viewBox="0 0 360 230" style="width:100%;max-width:560px;display:block;margin:auto" font-family="-apple-system,Be Vietnam Pro,Noto Sans SC,sans-serif">
<g fill="none" stroke="#c7c7cc" stroke-width="2"><path d="M180 40 L70 180 L290 180 Z"/></g>
<circle cx="180" cy="40" r="32" fill="#0a84ff"/><circle cx="70" cy="180" r="32" fill="#30b158"/><circle cx="290" cy="180" r="32" fill="#bf5af2"/><circle cx="180" cy="130" r="40" fill="#ff9f0a"/>
<g fill="#fff" font-size="12" font-weight="700" text-anchor="middle"><text x="180" y="44">{esc(u('loop_e'))}</text><text x="70" y="184">{esc(u('loop_p'))}</text><text x="290" y="184">{esc(u('loop_c'))}</text><text x="180" y="134">{esc(u('loop_m'))}</text></g>
<g fill="#8e8e93" font-size="10" text-anchor="middle"><text x="110" y="100">{num(KP['cash_rate'], 2)}% · {num(KP['unemployment'], 1)}%</text><text x="180" y="222">{num(KP['program_2526'])} PR · 2025-26</text><text x="255" y="100">{num(KP['overseas_born_pct'], 0)}% born overseas</text></g></svg>""", unsafe_allow_html=True)
    st.markdown(f'<a href="?page=articles&lang={lang}" target="_self">→ {esc(u("t_articles"))}</a>', unsafe_allow_html=True)

elif page == "articles":
    title("t_articles")
    arts = ARTS["articles"]; CAT = ARTS["categories"]
    cats = ["all"] + list(CAT)
    cf = st.pills(u("filter"), cats, default="all", format_func=lambda c: u("j_all") if c == "all" else f"{loc(CAT[c])} · {sum(x['cat'] == c for x in arts)}", label_visibility="collapsed") or "all"
    feed = [x for x in arts if cf == "all" or x["cat"] == cf]
    cur = st.session_state.get("asel") or st.query_params.get("a")
    ids = [x["id"] for x in arts]
    if cur in ids:
        a = next(x for x in arts if x["id"] == cur)
        if st.button("‹ " + u("t_articles"), key="aback"):
            st.session_state["asel"] = None
            if "a" in st.query_params: del st.query_params["a"]
            st.rerun()
        c1, c2 = st.columns([3, 2])
        with c1:
            paras = "".join(f"<p>{esc(x)}</p>" for x in loc(a["body"]))
            st.markdown(f'<div class="story"><div class="small" style="margin-top:12px">{esc(loc(a["tag"]))} · {esc(a.get("date", ""))}</div><h2 style="margin:2px 0 4px">{esc(loc(a["title"]))}</h2><p class="lede">{esc(loc(a["lede"]))}</p>{paras}<div class="take">💡 {esc(u("key"))}: {esc(loc(a["takeaway"]))}</div></div>', unsafe_allow_html=True)
            speak(loc(a["title"]) + ". " + loc(a["lede"]) + " " + " ".join(loc(a["body"])) + " " + u("key") + ": " + loc(a["takeaway"]), "sp_a" + a["id"])
            st.caption(f"{u('src')}: " + isrc(a["src"]))
        with c2:
            sv = article_svg(a, lang)
            st.markdown(f'<div class="infog">{sv}</div>', unsafe_allow_html=True)
            d1, d2 = st.columns(2)
            with d1:
                svg_png_button(sv, f"visa-uc-2027-{a['id']}-{lang}.png", a["id"])
            d2.download_button("⬇ SVG", sv.encode(), file_name=f"visa-uc-2027-{a['id']}-{lang}.svg", mime="image/svg+xml", width="stretch", key="svg_" + a["id"])
        share_row(f"articles&a={a['id']}", loc(a["title"]), a["id"])
        st.caption(u("ai_note"))
    else:
        cols = st.columns(2)
        for j, x in enumerate(feed):
            with cols[j % 2]:
                with st.container(key=f"ac_{j}"):
                    st.markdown(f'<div class="art"><span class="top" style="--a:{x["color"].split(",")[0]}"><span class="tg">{svg(x["icon"], 16, "currentColor")} {esc(loc(x["tag"]))} · {esc(x.get("date", ""))}</span><span class="h">{esc(loc(x["title"]))}</span></span><span class="p">{esc(loc(x["lede"]))}</span></div>', unsafe_allow_html=True)
                    if st.button(u("read") + " →", key=f"ar_{x['id']}", width="stretch"):
                        st.session_state["asel"] = x["id"]; st.rerun()
        st.caption(u("ai_note"))

elif page == "jokes":
    title("t_jokes")
    TOP = {"all": u("j_all"), "life": u("j_life"), "food": u("j_food"), "work": u("j_work"), "lang": u("j_lang"), "nature": u("j_nature"), "politics": u("j_politics")}
    tp = st.pills(u("filter"), list(TOP), default="all", format_func=lambda t: TOP[t] + (f" · {sum(x['topic'] == t for x in JOKES)}" if t != "all" else f" · {len(JOKES)}"), label_visibility="collapsed") or "all"
    pool = [j for j in JOKES if tp == "all" or j["topic"] == tp] or JOKES
    seen = st.session_state.setdefault("jseen", set())
    idx = st.session_state.get("jidx", 0) % len(pool)
    if st.button(u("j_next"), type="primary", width="stretch"):
        choices = [i for i in range(len(pool)) if i != idx] or [0]
        idx = random.choice(choices); st.session_state["jidx"] = idx
    j = pool[idx]; seen.add(j["title"]["en"])
    st.markdown(f'<div class="jill">{joke_svg(j)}</div>', unsafe_allow_html=True)
    paras = "".join(f"<p>{esc(p)}</p>" for p in loc(j["joke"]).split("\n") if p.strip())
    st.markdown(f'<div class="joke"><div class="em">{j["emoji"]}</div><h3>{esc(loc(j["title"]))}</h3>{paras}</div>', unsafe_allow_html=True)
    speak(loc(j["title"]) + ". " + loc(j["joke"]).replace("\n", " ") + " " + u("j_tip") + ": " + loc(j["tip"]), "sp_j")
    with st.expander("💡 " + u("j_tip")):
        st.write(loc(j["tip"]))
    fb = st.feedback("faces", key=f"fb_{j['title']['en']}")
    if fb is not None:
        st.toast(u("j_thanks"))
    st.progress(min(1.0, len(seen) / len(JOKES)), text=u("j_count").format(a=len(seen), b=len(JOKES)))
    with st.expander("📚 " + u("j_all")):
        for x in pool:
            st.markdown(f"**{x['emoji']} {loc(x['title'])}**  \n{loc(x['joke']).split(chr(10))[0]}…", unsafe_allow_html=True)

elif page == "tuvi":
    title("t_tuvi")
    st.info(u("tv_ent"))
    tab1, tab4, tab2, tab3 = st.tabs([u("tv_cal"), u("tv_xam"), u("tv_zod"), u("tv_match")])
    with tab1:
        if "tv_d" not in st.session_state:
            st.session_state["tv_d"] = date.today()
        def _tv_shift(k):
            st.session_state["tv_d"] = date.today() if k == 0 else st.session_state["tv_d"] + timedelta(days=k)
        d = st.date_input(u("tv_day"), min_value=date(1900, 1, 1), max_value=date(2100, 12, 31), format="DD/MM/YYYY", key="tv_d")
        _n1, _n2, _n3 = st.columns(3)
        _n1.button("◀ " + {"vi": "Hôm trước", "en": "Prev day", "zh": "前一天"}[lang], on_click=_tv_shift, args=(-1,), width="stretch", key="tv_prev")
        _n2.button({"vi": "Hôm nay", "en": "Today", "zh": "今天"}[lang], on_click=_tv_shift, args=(0,), width="stretch", key="tv_today")
        _n3.button({"vi": "Hôm sau", "en": "Next day", "zh": "后一天"}[lang] + " ▶", on_click=_tv_shift, args=(1,), width="stretch", key="tv_next")
        info = lunar.day_info(d, lang)
        ld, lm, ly, leap = info["lunar"]
        good = info["good"]
        st.markdown(f"""<div class="tv" style="background:linear-gradient(160deg,{'#b3261e,#e8a317' if good else '#3a3a3c,#636366'})">
<div class="tvd">{ld}</div><div class="tvm">{esc(u('tv_lunar'))} · {ld}/{lm}{(' ' + esc(u('tv_leap'))) if leap else ''} · {esc(info['year'])}</div>
<div class="tvc"><span>{esc(u('tv_dayc'))} <b>{esc(info['day'])}</b></span><span>{esc(u('tv_monc'))} <b>{esc(info['month'])}</b></span><span>{esc(u('tv_yearc'))} <b>{esc(info['year'])}</b></span></div>
<div class="tvb">{'☀️ ' + esc(u('tv_good')) if good else '🌑 ' + esc(u('tv_bad'))} · {esc(info['than'])}</div></div>""", unsafe_allow_html=True)
        speak(f"{u('tv_lunar')} {ld} / {lm}. {u('tv_dayc')} {info['day']}, {u('tv_monc')} {info['month']}, {u('tv_yearc')} {info['year']}. {u('tv_good') if good else u('tv_bad')}, {info['than']}. {u('tv_hours')}: " + ", ".join(f"{c} {h}" for c, h in info["hours"]), "sp_cal")
        st.markdown(f"**{u('tv_hours')}**")
        st.markdown("".join(f'<span class="chip" style="font-size:13px">{esc(c)} · {h}</span>' for c, h in info["hours"]), unsafe_allow_html=True)
        ex = lunar.extra_info(d, lang)
        _X = {"vi": ["Tiết khí", "bắt đầu hôm nay", "Trực", "Nên làm", "Nên tránh", "Hướng xuất hành", "Hỷ thần", "Tài thần", "Tuổi xung với ngày", "Giờ hắc đạo", "Mặt trăng"],
              "en": ["Solar term", "starts today", "Day officer (trực)", "Good for", "Avoid", "Lucky directions", "Joy", "Wealth", "Ages clashing with the day", "Inauspicious hours", "Moon"],
              "zh": ["节气", "今日交节", "十二建除", "宜", "忌", "出行方位", "喜神", "财神", "冲煞", "黑道时辰", "月相"]}[lang]
        _rows = [(_X[0], ex["term"] + (f" · {_X[1]}" if ex["term_new"] else "")), (_X[2], ex["truc"]), ("✅ " + _X[3], ex["truc_do"][0]), ("⛔ " + _X[4], ex["truc_do"][1]),
                 (_X[5], f"{_X[6]}: {ex['hy']} · {_X[7]}: {ex['tai']}"), (_X[8], ", ".join(ex["clash"]) + f" ({ex['clash_zodiac']})"),
                 (_X[9], ", ".join(f"{c} {h}" for c, h in ex["bad_hours"])), (_X[10], f"{ex['moon_e']} {ex['moon']}")]
        st.markdown('<div class="almx">' + "".join(f'<div><span>{esc(a)}</span><b>{esc(b)}</b></div>' for a, b in _rows) + "</div>"
                    + "".join(f'<div class="small">🔸 {esc(fl)}</div>' for fl in ex["flags"]), unsafe_allow_html=True)
        # ---- weather (Open-Meteo, free, no key)
        _CITIES = {"Brisbane": (-27.47, 153.03), "Sydney": (-33.87, 151.21), "Melbourne": (-37.81, 144.96), "Adelaide": (-34.93, 138.6), "Perth": (-31.95, 115.86),
                   "Hobart": (-42.88, 147.33), "Darwin": (-12.46, 130.84), "Canberra": (-35.28, 149.13), "Gold Coast": (-28.0, 153.43), "Cairns": (-16.92, 145.77),
                   "Hà Nội": (21.03, 105.85), "TP. Hồ Chí Minh": (10.82, 106.63), "Đà Nẵng": (16.05, 108.2)}
        _city = st.selectbox("🌤 " + {"vi": "Thời tiết tại", "en": "Weather in", "zh": "天气城市"}[lang], list(_CITIES), key="tv_city")
        _w, _wkind = weather_day(*_CITIES[_city], d)
        if _w:
            _WC = {0: ("☀️", "Trời quang", "Clear", "晴"), 1: ("🌤", "Ít mây", "Mostly clear", "少云"), 2: ("⛅", "Có mây", "Partly cloudy", "多云"), 3: ("☁️", "Nhiều mây", "Overcast", "阴"),
                   45: ("🌫", "Sương mù", "Fog", "雾"), 48: ("🌫", "Sương mù", "Fog", "雾"), 51: ("🌦", "Mưa phùn", "Drizzle", "毛毛雨"), 53: ("🌦", "Mưa phùn", "Drizzle", "毛毛雨"), 55: ("🌦", "Mưa phùn dày", "Heavy drizzle", "毛毛雨"),
                   61: ("🌧", "Mưa nhỏ", "Light rain", "小雨"), 63: ("🌧", "Mưa vừa", "Rain", "中雨"), 65: ("🌧", "Mưa to", "Heavy rain", "大雨"), 80: ("🌦", "Mưa rào", "Showers", "阵雨"),
                   81: ("🌧", "Mưa rào vừa", "Showers", "阵雨"), 82: ("⛈", "Mưa rào rất to", "Violent showers", "强阵雨"), 95: ("⛈", "Dông", "Thunderstorm", "雷暴"),
                   96: ("⛈", "Dông kèm mưa đá", "Storm with hail", "雷暴冰雹"), 99: ("⛈", "Dông kèm mưa đá", "Storm with hail", "雷暴冰雹"), 71: ("🌨", "Tuyết nhẹ", "Light snow", "小雪"), 73: ("🌨", "Tuyết", "Snow", "雪"), 75: ("❄️", "Tuyết dày", "Heavy snow", "大雪")}
            _wc = _WC.get(int(_w.get("weather_code") or 0), ("🌡", "", "", ""))
            _li = {"vi": 1, "en": 2, "zh": 3}[lang]
            _lab = {"forecast": {"vi": "Dự báo", "en": "Forecast", "zh": "预报"}, "past": {"vi": "Đã ghi nhận", "en": "Recorded", "zh": "实测"},
                    "lastyear": {"vi": "Chưa có dự báo cho ngày này, đây là số liệu cùng ngày năm trước để tham khảo", "en": "No forecast yet; this is the same date last year for reference", "zh": "暂无预报，以下为去年同日数据供参考"}}[_wkind][lang]
            _bits = [f"🌡 {_w['temperature_2m_min']:.0f}–{_w['temperature_2m_max']:.0f}°C"]
            if _w.get("precipitation_probability_max") is not None:
                _bits.append(f"☔ {_w['precipitation_probability_max']:.0f}%")
            if _w.get("precipitation_sum") is not None:
                _bits.append(f"💧 {_w['precipitation_sum']:.1f} mm")
            if _w.get("wind_speed_10m_max") is not None:
                _bits.append(f"💨 {_w['wind_speed_10m_max']:.0f} km/h")
            if _w.get("uv_index_max") is not None:
                _bits.append(f"UV {_w['uv_index_max']:.0f}")
            if _w.get("sunrise"):
                _bits.append(f"🌅 {_w['sunrise'][-5:]} · 🌇 {_w['sunset'][-5:]}")
            st.markdown(f'<div class="wx"><div class="wxi">{_wc[0]}</div><div><b>{esc(_wc[_li])}</b><div class="small">{esc(_lab)}</div>'
                        f'<div class="wxb">{" · ".join(esc(b) for b in _bits)}</div></div></div>', unsafe_allow_html=True)
            st.caption({"vi": "Nguồn thời tiết: Open-Meteo (miễn phí). Cảnh báo chính thức ở Úc: Bureau of Meteorology (bom.gov.au).", "en": "Weather: Open-Meteo (free). Official Australian warnings: Bureau of Meteorology (bom.gov.au).", "zh": "天气来源：Open-Meteo（免费）。澳洲官方预警：气象局 bom.gov.au。"}[lang])
        else:
            st.caption({"vi": "Chưa tải được thời tiết, thử lại sau.", "en": "Weather unavailable right now.", "zh": "暂时无法获取天气。"}[lang])
        st.caption(u("tv_visa"))
        st.markdown(f"**{u('tv_month')}** · {d.month}/{d.year}")
        wk = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] if lang == "vi" else (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] if lang == "en" else list("一二三四五六日"))
        cells = "".join(f'<div class="mh">{w}</div>' for w in wk)
        for week in _cal.Calendar().monthdatescalendar(d.year, d.month):
            for x in week:
                if x.month != d.month:
                    cells += '<div class="mc out"></div>'; continue
                di = lunar.day_info(x, lang); l = di["lunar"]
                cls = "mc" + (" g" if di["good"] else "") + (" sel" if x == d else "") + (" first" if l[0] == 1 else "")
                cells += f'<div class="{cls}"><b>{x.day}</b><span>{str(l[0]) + "/" + str(l[1]) if l[0] == 1 else l[0]}</span></div>'
        st.markdown(f'<div class="mgrid">{cells}</div><div class="small">☀️ = {esc(u("tv_good"))} · {esc(u("tv_tz"))}</div>', unsafe_allow_html=True)
    with tab4:
        st.text_input(u("xs_wish"), key="xs_q")
        if st.button(u("xs_btn"), type="primary", width="stretch"):
            st.session_state["xs_n"] = random.randint(1, 100); st.session_state["xs_k"] = None; st.session_state["xs_t"] = st.session_state.get("xs_t", 0) + 1
        n = st.session_state.get("xs_n")
        _xt = st.session_state.get("xs_t", 0)
        _run = 0 if not n else (1 if st.session_state.get("xs_seen") != _xt else 2)
        st.session_state["xs_seen"] = _xt
        _fx = FORT.get(n, {}) if n else {}
        _lines = []
        for _v in (_fx.get("verse") or {}).get(lang, "").split("\n"):
            if _v.strip():
                _lines.append({"t": _v.strip(), "k": "v"})
        _gi = (_fx.get("giai") or {}).get(lang, "") or (_fx.get("meaning") or {}).get(lang, "")
        for _v in (_gi.split("\n") if "\n" in _gi else re.split(r"(?<=[.!?。；;])\s*", _gi)):
            _v = _v.strip()
            if _v:
                _lines.append({"t": _v[1:].strip(), "k": "q"} if _v.startswith("»") else {"t": _v, "k": "l"})
        _aud = master_voice("\n".join(l["t"] for l in _lines), lang) if (n and _lines) else ""
        _sd = json.dumps({"rank": (_fx.get("rank") or {}).get(lang, ""), "lines": _lines, "audio": _aud}, ensure_ascii=False).replace("</", "<\\/")
        anim = (HERE / "xam_scene.html").read_text(encoding="utf-8").replace("__N__", str(n or 0)).replace("__T__", str(_run)).replace("__L__", lang).replace("__D__", _sd) + f"<!-- {_xt} -->"
        _frame = getattr(st, "iframe", None) or __import__("streamlit.components.v1", fromlist=["html"]).html
        _frame(anim, height=430)
        if n:
            f = FORT.get(n, {})
            g = f.get("grade_hz", "")
            colr = {"上上": "#b3261e", "上吉": "#c0392b", "中吉": "#d35400", "中平": "#8e6c00", "中下": "#5e5ce6", "下下": "#3a3a3c"}.get(g, "#b3261e")
            han = esc(f.get("han", "")).replace("\n", "<br>")
            st.markdown(f'''<div class="joke xs" style="text-align:center"><div class="small">{esc(u("xs_no"))}</div><div style="font-size:56px;font-weight:800;color:{colr};line-height:1">{n}</div>
<div class="badge" style="background:{colr};color:#fff;font-size:13px;margin:6px 0 10px">{esc(loc(f.get("rank", {})))}</div>
<div style="font-family:'Noto Serif TC','Noto Sans SC',serif;font-size:24px;line-height:1.7;letter-spacing:.12em;color:inherit">{han}</div>
{f'<div class="small" style="margin-top:6px">📜 {esc(f["story"])}</div>' if f.get("story") else ""}</div>''', unsafe_allow_html=True)
            if loc(f.get("verse", {})):
                vv = loc(f["verse"])
                if "\n" in vv:
                    st.markdown(f'<div class="poem"><div class="gh">{esc(u("xs_verse"))}</div>' + "<br>".join(esc(x) for x in vv.split("\n")) + "</div>", unsafe_allow_html=True)
                else:
                    st.markdown(f"**{u('xs_verse')}**  \n" + vv)
            mean = loc(f.get("meaning", {})) or f.get("meaning", {}).get("vi", "")
            if mean:
                st.markdown(f'<div class="take">🔮 {esc(u("xs_mean"))}: {esc(mean)}</div>', unsafe_allow_html=True)
            giai = loc(f.get("giai", {}))
            if giai:
                gl = []
                for x in giai.split("\n"):
                    if x.startswith("»"):
                        gl.append(f'<div class="kq">“{esc(x[1:].strip())}”</div>')
                    else:
                        gl.append(f'<div class="lb">{esc(x)}</div>')
                st.markdown(f'<div class="giai"><div class="gh">📜 {esc(u("xs_giai"))}</div>{"".join(gl)}</div>', unsafe_allow_html=True)
            if mean or giai:
                if lang == "vi" and "\n" in loc(f.get("verse", {})):
                    speak(poem_speech(loc(f["verse"]), giai, f"Quẻ số {n}. {loc(f.get('rank', {}))}."), f"sp_x{n}", poem=True)
                else:
                    speak(f"{u('xs_no')} {n}. {loc(f.get('rank', {}))}. {loc(f.get('verse', {}))} {giai or mean}", f"sp_x{n}")
            else:
                st.caption(u("xs_soon"))
            if st.button(u("xs_keo"), width="stretch"):
                st.session_state["xs_k"] = (random.random() < .5, random.random() < .5)
            k = st.session_state.get("xs_k")
            if k is not None:
                face = lambda up: "🌕" if up else "🌑"
                st.markdown(f"<div style='font-size:44px;text-align:center'>{face(k[0])} {face(k[1])}</div>", unsafe_allow_html=True)
                if k[0] != k[1]:
                    st.success(u("xs_thanh"))
                elif not k[0]:
                    st.warning(u("xs_am"))
                else:
                    st.info(u("xs_cuoi"))
        st.caption(u("tv_ent"))
    with tab2:
        b = st.date_input(u("tv_birth"), value=date(1995, 6, 15), min_value=date(1920, 1, 1), max_value=date(2100, 12, 31), format="DD/MM/YYYY", key="birth")
        _, _, by, _ = lunar.solar2lunar(b)
        ci = lunar.year_chi(by); a = ZOD[ci]
        trio = [g for g in ([8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]) if ci in g][0]
        clash = (ci + 6) % 12
        st.markdown(f"""<div class="joke" style="text-align:center"><div style="font-size:72px">{a['e']}</div><h3>{esc(loc(a['n']))} · {esc(lunar.year_canchi(by, lang))} ({by})</h3>
<p><b>{esc(u('tv_menh'))}:</b> {esc(lunar.nap_am(by))}</p></div>""", unsafe_allow_html=True)
        c1, c2 = st.columns(2)
        c1.markdown(f"**{u('tv_trait')}**  \n{loc(a['t'])}")
        c2.markdown(f"**{u('tv_2027')}**  \n{loc(a['y'])}")
        st.markdown(f"**{u('tv_harm')}:** " + " · ".join(ZOD[i]["e"] + " " + loc(ZOD[i]["n"]) for i in trio) + f"  \n**{u('tv_clash')}:** {ZOD[clash]['e']} {loc(ZOD[clash]['n'])}")
        st.caption(u("tv_tet"))
    with tab3:
        c1, c2 = st.columns(2)
        ya = c1.slider(u("tv_a"), 1940, 2025, 1995); yb = c2.slider(u("tv_b"), 1940, 2025, 1997)
        ca, cb = lunar.year_chi(ya), lunar.year_chi(yb)
        c1.markdown(f"<div style='font-size:56px;text-align:center'>{ZOD[ca]['e']}</div><div style='text-align:center'>{esc(loc(ZOD[ca]['n']))}</div>", unsafe_allow_html=True)
        c2.markdown(f"<div style='font-size:56px;text-align:center'>{ZOD[cb]['e']}</div><div style='text-align:center'>{esc(loc(ZOD[cb]['n']))}</div>", unsafe_allow_html=True)
        six = {frozenset(x) for x in ([0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7])}
        if ca != cb and any(ca in g and cb in g for g in ([8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7])):
            st.success(u("tv_m_good"))
        elif frozenset([ca, cb]) in six:
            st.success(u("tv_m_six"))
        elif (ca + 6) % 12 == cb:
            st.warning(u("tv_m_bad"))
        else:
            st.info(u("tv_m_ok"))
        st.caption(u("tv_ent"))

elif page == "guide":
    title("t_guide")
    st.markdown(f'<div class="story"><h2 style="margin-bottom:2px">{esc(u("g_hi"))} 👋</h2><div class="small" style="margin-bottom:10px">— {esc(u("g_from"))}</div>' +
                "".join(f"<p>{esc(x)}</p>" for x in u("g_body")) + "</div>", unsafe_allow_html=True)
    speak(u("g_hi") + " " + " ".join(u("g_body")), "sp_g")
    st.markdown(f"### {u('g_how')}")
    st.markdown('<div class="steps">' + "".join(f'<div class="stp"><i>{j + 1}</i><div>{svg(ic, 18)} {esc(t)}</div></div>' for j, (ic, t) in enumerate(u("g_steps"))) + "</div>", unsafe_allow_html=True)
    st.markdown(f'<a class="cta" href="?page=gopy&lang={lang}" target="_self">{esc(u("g_cta"))}</a>', unsafe_allow_html=True)

elif page == "gopy":
    title("t_fb")
    if not (_secret("FEEDBACK_URL") and _secret("FEEDBACK_TOKEN")):
        st.info(u("fb_off"))
    with st.form("fb", clear_on_submit=True):
        name = st.text_input(u("fb_name"), max_chars=80)
        c1, c2 = st.columns(2)
        email = c1.text_input(u("fb_email"), max_chars=120); phone = c2.text_input(u("fb_phone"), max_chars=30)
        rating = st.feedback("stars", key="fb_stars")
        msg = st.text_area(u("fb_msg"), max_chars=3000, height=140)
        consent = st.checkbox(u("fb_consent"))
        sent = st.form_submit_button(u("fb_send"), type="primary", width="stretch")
    if sent:
        has_pi = bool(name.strip() or email.strip() or phone.strip())
        if not msg.strip() or (has_pi and not consent):
            st.error(u("fb_need"))
        else:
            r = _post({"type": "feedback", "name": name, "email": email, "phone": phone, "rating": (rating + 1) if rating is not None else "",
                       "message": msg, "lang": lang, "ip": _client_ip() if consent else "", "consent": bool(consent)})
            if r is None:
                st.warning(u("fb_off"))
            elif r.startswith("ok"):
                st.success(u("fb_ok")); st.balloons()
            else:
                st.error(u("fb_err"))
    st.caption(u("fb_priv"))

elif page == "naati":
    title("t_naati")
    st.markdown(u("naati_intro"))
    st.markdown("**" + u("naati_docs") + "**")
    docs = st.pills(u("naati_docs"), u("naati_list"), selection_mode="multi", label_visibility="collapsed") or []
    if docs:
        st.success(f"✓ {len(docs)} / {len(u('naati_list'))}")
    st.markdown(u("naati_how"))
    st.link_button("🌐 " + u("naati_btn"), SRC["naati"]["url"], type="primary", width="stretch")
    st.success(u("naati_ccl"))

elif page == "agent":
    title("t_agent")
    st.markdown(u("ag_intro"))
    st.markdown("**" + u("ag_check") + "**")
    marn = st.text_input(u("ag_marn"), max_chars=7).strip()
    if marn:
        if re.fullmatch(r"\d{7}", marn):
            st.success(u("ag_ok"))
        else:
            st.error(u("ag_bad"))
    st.link_button("🔎 " + u("ag_btn"), SRC["omara"]["url"], type="primary", width="stretch")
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

elif page == "terms":
    st.markdown(f'<div class="ltitle">{esc(u("cs_full"))}</div>', unsafe_allow_html=True)
    st.markdown("\n".join("- " + b for b in u("cs_b")))
    st.markdown(loc(meta["disclaimer"]))
    st.caption({"vi": "Ứng dụng không thu thập thông tin cá nhân của bạn. Góp ý có thể gửi ẩn danh.", "en": "The app does not collect your personal information. Feedback can be anonymous.", "zh": "本应用不收集您的个人信息。反馈可匿名提交。"}[lang])
    if not st.session_state.get("consent") and st.button(u("cs_ok"), type="primary", width="stretch", key="cs_ok2"):
        st.session_state["consent"] = True; st.session_state["consent_save"] = True
        st.session_state["page"] = "home"; st.session_state["_qp_page"] = "home"; st.query_params.clear(); st.rerun()

elif page == "privacy":
    _lg = json.loads((HERE / "content" / "legal.json").read_text(encoding="utf-8"))
    def _sec(name, default=""):
        try:
            return st.secrets.get(name, default) or os.environ.get(name, default)
        except Exception:
            return os.environ.get(name, default)
    _fill = lambda t: t.replace("{op}", _sec("OPERATOR_NAME", "Southern Compass")).replace("{abn}", _sec("OPERATOR_ABN", "—")).replace("{email}", _sec("CONTACT_EMAIL", "—"))
    st.markdown(f'<div class="ltitle">{ {"vi": "Chính sách quyền riêng tư", "en": "Privacy policy", "zh": "隐私政策"}[lang] }</div>', unsafe_allow_html=True)
    st.caption({"vi": "Cập nhật: ", "en": "Updated: ", "zh": "更新："}[lang] + _lg["updated"])
    for h, b in _lg["privacy"][lang]:
        st.markdown(f"**{h}**  \n{_fill(b)}")
    st.markdown("**" + {"vi": "Điều khoản sử dụng", "en": "Terms of use", "zh": "使用条款"}[lang] + "**")
    st.markdown("\n".join("- " + t for t in _lg["terms"][lang]))

elif page == "cases":
    title("t_cases")
    st.caption(u("c_note"))
    CASES = json.load(open(Path(__file__).parent / "cases.json", encoding="utf-8"))["items"]
    for ci, c in enumerate(CASES):
        st.markdown(f'<div class="kcase" style="animation-delay:{min(ci, 8) * .05}s"><div class="ke">{c.get("emoji", "")}</div><div><div class="ky">{esc(c.get("year", ""))} · {esc(loc(c.get("place", {})))}</div>'
                    f'<div class="kt">{esc(loc(c["title"]))}</div><div class="kl">{esc(loc(c["lede"]))}</div></div></div>', unsafe_allow_html=True)
        with st.expander("📂 " + {"vi": "Mở hồ sơ", "en": "Open the file", "zh": "打开卷宗"}[lang]):
            paras = c["body"].get(lang) or c["body"].get("vi", [])
            for ptxt in paras:
                st.markdown(f'<p class="kp">{esc(ptxt)}</p>', unsafe_allow_html=True)
            st.markdown(f'<div class="take">⚖️ {esc(u("c_lesson"))}: {esc(loc(c.get("lesson", {})))}</div>', unsafe_allow_html=True)
            st.markdown(f"**{u('c_src')}**  \n" + "  \n".join(("" if sx.get("gov") else "⚠ ") + f"[{sx['t']}]({sx['u']})" for sx in c.get("src", [])))
            speak(loc(c["title"]) + ". " + loc(c["lede"]) + " " + " ".join(paras) + " " + u("c_lesson") + ": " + loc(c.get("lesson", {})), f"sp_case{ci}")

elif page == "comics":
    title("t_comics")
    st.caption(u("cm_note"))
    import comics_svg as _cm
    COMICS = json.load(open(Path(__file__).parent / "comics.json", encoding="utf-8"))["items"]
    st.markdown("<style>.cgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:640px}.ctitle{font-weight:800;font-size:1.1rem;margin:18px 0 8px}"
                ".cmoral{max-width:640px;margin:8px 0 4px;color:var(--mute,#8a8780);font-size:.92rem}</style>", unsafe_allow_html=True)
    for ki, cm in enumerate(reversed(COMICS)):
        st.markdown(f'<div class="ctitle">{esc(loc(cm["title"]))}</div><div class="cgrid">' + "".join(_cm.panel(pn, lang, pi) for pi, pn in enumerate(cm["panels"][:4])) + "</div>"
                    f'<div class="cmoral">💡 {esc(u("cm_moral"))}: {esc(loc(cm.get("moral", {})))}</div>', unsafe_allow_html=True)

elif page == "games":
    title("t_games")
    st.markdown("<style>.st-key-aichat,.st-key-roobox{display:none!important}</style>", unsafe_allow_html=True)
    _g = (Path(__file__).parent / "games.html").read_text(encoding="utf-8")
    _g = _g.replace("window.__LANG__", json.dumps(lang))
    _ex = "".join("<script>" + _p.read_text(encoding="utf-8") + "</script>\n" for _p in sorted((Path(__file__).parent / "games").glob("*.js")))
    _g = _g.replace("<!--EXTRA-->", "<script>window.EXTRA=[];</script>\n" + _ex)
    _frame = getattr(st, "iframe", None) or __import__("streamlit.components.v1", fromlist=["html"]).html
    _frame(_g, height=760)
    st.caption({"vi": "Đang lái xe thì đừng chơi nhé. Kỷ lục chỉ lưu trên máy bạn.", "en": "Please don't play while driving. Best scores stay on your device.", "zh": "开车时请勿游戏。最高分只保存在你的设备上。"}[lang])

elif page == "install":
    title("t_install")
    st.caption(u("install_cap"))
    img = HERE / "assets" / f"huong-dan-cai-app-{lang}.png"
    if img.exists():
        c1, _ = st.columns([1, 1])
        c1.image(str(img), width="stretch")
        c1.download_button("⬇ PNG", img.read_bytes(), file_name=img.name, mime="image/png")
    share_row("install", u("app"), "install")

elif page == "news":
    title("t_news")
    st.markdown("**" + u("sys") + "**")
    for c in data["system_changes"]:
        with st.expander(loc(c["topic"]) + ("" if c["verify"] == "ok" else " ⚠")):
            st.write(loc(c["text"]))
            if c.get("src"):
                st.caption(src_links(c["src"]))
    _la_p = HERE / "content" / "law_analysis.json"
    _la = sorted(json.loads(_la_p.read_text(encoding="utf-8")).get("items", []) if _la_p.exists() else [], key=lambda x: x.get("date", ""), reverse=True)
    if _la:
        _L = {"h": {"vi": "Phân tích chuyên sâu", "en": "Expert analysis", "zh": "专家分析"},
              "n": {"vi": "Tóm tắt bài của giảng viên luật, viện nghiên cứu và hiệp hội. ⚠ Không phải nguồn chính phủ, hãy đọc bản gốc.", "en": "Summaries of work by law academics, institutes and peak bodies. ⚠ Not government sources; read the original.", "zh": "法学学者、研究机构与行业协会文章摘要。⚠ 非政府来源，请阅读原文。"},
              "all": {"vi": "Tất cả", "en": "All", "zh": "全部"},
              "why": {"vi": "Vì sao đáng chú ý", "en": "Why it matters", "zh": "为何值得关注"},
              "src": {"vi": "Đọc bài gốc", "en": "Read the original", "zh": "阅读原文"},
              "more": {"vi": "Xem thêm", "en": "Show more", "zh": "显示更多"}}
        _TG = {"skilled": {"vi": "Tay nghề", "en": "Skilled", "zh": "技术"}, "student": {"vi": "Du học", "en": "Students", "zh": "留学"},
               "family": {"vi": "Gia đình", "en": "Family", "zh": "家庭"}, "humanitarian": {"vi": "Nhân đạo", "en": "Humanitarian", "zh": "人道"},
               "compliance": {"vi": "Tuân thủ, huỷ visa", "en": "Compliance", "zh": "合规"}, "review": {"vi": "Xem xét lại, toà", "en": "Review", "zh": "复审"},
               "agents": {"vi": "Đại diện di trú", "en": "Agents", "zh": "移民代理"}, "regional": {"vi": "Vùng regional", "en": "Regional", "zh": "地区"},
               "policy": {"vi": "Chính sách", "en": "Policy", "zh": "政策"}}
        st.markdown("**" + _L["h"][lang] + f"** · {len(_la)}")
        st.caption(_L["n"][lang])
        _tags = [t for t in _TG if any(x.get("tag") == t for x in _la)]
        _sel = st.pills(" ", [_L["all"][lang]] + [loc(_TG[t]) for t in _tags], default=_L["all"][lang], key="la_tag", label_visibility="collapsed") if hasattr(st, "pills") else _L["all"][lang]
        _rows = [x for x in _la if _sel in (None, _L["all"][lang]) or loc(_TG.get(x.get("tag"), {"vi": "", "en": "", "zh": ""})) == _sel]
        _lim = st.session_state.get("la_lim", 8)
        for x in _rows[:_lim]:
            with st.expander(f"{x['date'][8:10]}/{x['date'][5:7]}/{x['date'][:4]} · {loc(x['title'])}"):
                st.caption(f"✍ {x.get('author', '')} · {x.get('org', '')}")
                for p in loc(x["summary"]):
                    st.write(p)
                if x.get("why"):
                    st.markdown(f"**{_L['why'][lang]}:** {loc(x['why'])}")
                st.markdown(f"⚠ [{_L['src'][lang]} ↗]({x['url']})")
        if len(_rows) > _lim and st.button(_L["more"][lang], key="la_more"):
            st.session_state["la_lim"] = _lim + 8
            st.rerun()
    with st.expander(u("srcs")):
        for s in SRC.values():
            st.markdown(f"- [{s['title']}]({s['url']})")

st.markdown(f'<div class="fine ffoot"><span title="{esc(u("as_at"))}">{svg("clock", 14)} {esc(meta["as_at"])}</span><a href="?page=terms&lang={lang}" target="_self" aria-label="{esc(u("cs_full"))}" title="{esc(u("cs_full"))}">{svg("scale", 18)}</a><a href="?page=privacy&lang={lang}" target="_self" aria-label="{ {"vi": "Quyền riêng tư", "en": "Privacy", "zh": "隐私"}[lang] }" title="{ {"vi": "Quyền riêng tư", "en": "Privacy", "zh": "隐私"}[lang] }">{svg("lock", 18)}</a></div>'
            f'<div class="wmark">{esc(re.sub(r"[*🎓]", "", u("credit")).strip())}</div>', unsafe_allow_html=True)
