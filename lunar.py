"""Vietnamese lunar calendar (UTC+7), based on Ho Ngoc Duc's public astronomical algorithm.
Entertainment / cultural feature only."""
import math
from datetime import date

TZ = 7.0
CAN = {"vi": ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"], "zh": list("甲乙丙丁戊己庚辛壬癸")}
CHI = {"vi": ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"], "zh": list("子丑寅卯辰巳午未申酉戌亥")}
CAN["en"], CHI["en"] = CAN["vi"], CHI["vi"]
GIO_HD = ["110100101100", "001101001011", "110011010010", "101100110100", "001011001101", "010010110011"]
THAN = ["Thanh Long", "Minh Đường", "Thiên Hình", "Chu Tước", "Kim Quỹ", "Kim Đường", "Bạch Hổ", "Ngọc Đường", "Thiên Lao", "Huyền Vũ", "Tư Mệnh", "Câu Trần"]
HOANG_DAO = {0, 1, 4, 5, 7, 10}
NAP_AM = ["Hải Trung Kim", "Lư Trung Hỏa", "Đại Lâm Mộc", "Lộ Bàng Thổ", "Kiếm Phong Kim", "Sơn Đầu Hỏa", "Giản Hạ Thủy", "Thành Đầu Thổ",
          "Bạch Lạp Kim", "Dương Liễu Mộc", "Tuyền Trung Thủy", "Ốc Thượng Thổ", "Tích Lịch Hỏa", "Tùng Bách Mộc", "Trường Lưu Thủy", "Sa Trung Kim",
          "Sơn Hạ Hỏa", "Bình Địa Mộc", "Bích Thượng Thổ", "Kim Bạch Kim", "Phú Đăng Hỏa", "Thiên Hà Thủy", "Đại Trạch Thổ", "Thoa Xuyến Kim",
          "Tang Đố Mộc", "Đại Khê Thủy", "Sa Trung Thổ", "Thiên Thượng Hỏa", "Thạch Lựu Mộc", "Đại Hải Thủy"]


def jd(d: date) -> int:
    a = (14 - d.month) // 12; y = d.year + 4800 - a; m = d.month + 12 * a - 3
    j = d.day + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045
    if j < 2299161:
        j = d.day + (153 * m + 2) // 5 + 365 * y + y // 4 - 32083
    return j


def _new_moon(k):
    T = k / 1236.85; T2 = T * T; T3 = T2 * T; dr = math.pi / 180
    Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr)
    M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3
    Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3
    F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3
    C1 = (0.1734 - 0.000393 * T) * math.sin(M * dr) + 0.0021 * math.sin(2 * dr * M) - 0.4068 * math.sin(Mpr * dr) + 0.0161 * math.sin(dr * 2 * Mpr)
    C1 = C1 - 0.0004 * math.sin(dr * 3 * Mpr) + 0.0104 * math.sin(dr * 2 * F) - 0.0051 * math.sin(dr * (M + Mpr)) - 0.0074 * math.sin(dr * (M - Mpr))
    C1 = C1 + 0.0004 * math.sin(dr * (2 * F + M)) - 0.0004 * math.sin(dr * (2 * F - M)) - 0.0006 * math.sin(dr * (2 * F + Mpr))
    C1 = C1 + 0.0010 * math.sin(dr * (2 * F - Mpr)) + 0.0005 * math.sin(dr * (2 * Mpr + M))
    deltat = (-0.000278 + 0.000265 * T + 0.000262 * T2) if T < -11 else (0.5 + 0.000839 * T + 0.0002261 * T2 + 0.00000845 * T3 + 0.000000081 * T * T3)
    return Jd1 + C1 - deltat


def _nm_day(k): return int(math.floor(_new_moon(k) + 0.5 + TZ / 24))


def _sun_long(jdn):
    T = (jdn - 2451545.5 - TZ / 24) / 36525; T2 = T * T; dr = math.pi / 180
    M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2
    L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2
    DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * math.sin(dr * M) + (0.019993 - 0.000101 * T) * math.sin(dr * 2 * M) + 0.000290 * math.sin(dr * 3 * M)
    L = (L0 + DL) * dr; L = L - math.pi * 2 * math.floor(L / (math.pi * 2))
    return int(math.floor(L / math.pi * 6))


def _month11(yy):
    off = jd(date(yy, 12, 31)) - 2415021
    k = int(math.floor(off / 29.530588853)); nm = _nm_day(k)
    return _nm_day(k - 1) if _sun_long(nm) >= 9 else nm


def _leap_offset(a11):
    k = int(math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5)); i = 1
    arc = _sun_long(_nm_day(k + i)); last = arc
    while True:
        last = arc; i += 1; arc = _sun_long(_nm_day(k + i))
        if not (arc != last and i < 14): break
    return i - 1


def solar2lunar(d: date):
    """Return (lunar_day, lunar_month, lunar_year, is_leap)."""
    dn = jd(d); k = int(math.floor((dn - 2415021.076998695) / 29.530588853))
    ms = _nm_day(k + 1)
    if ms > dn: ms = _nm_day(k)
    a11 = _month11(d.year); b11 = a11
    if a11 >= ms:
        ly = d.year; a11 = _month11(d.year - 1)
    else:
        ly = d.year + 1; b11 = _month11(d.year + 1)
    lday = dn - ms + 1; diff = int(math.floor((ms - a11) / 29)); leap = False; lm = diff + 11
    if b11 - a11 > 365:
        lo = _leap_offset(a11)
        if diff >= lo:
            lm = diff + 10
            if diff == lo: leap = True
    if lm > 12: lm -= 12
    if lm >= 11 and diff < 4: ly -= 1
    return lday, lm, ly, leap


def year_canchi(y, lang="vi"): return f"{CAN[lang][(y + 6) % 10]} {CHI[lang][(y + 8) % 12]}".replace(" ", "" if lang == "zh" else " ")
def year_chi(y): return (y + 8) % 12
def nap_am(y): return NAP_AM[((y - 4) % 60) // 2]


def day_info(d: date, lang="vi"):
    dn = jd(d); ld, lm, ly, leap = solar2lunar(d)
    sep = "" if lang == "zh" else " "
    chi_day = (dn + 1) % 12
    start = {1: 0, 7: 0, 2: 2, 8: 2, 3: 4, 9: 4, 4: 6, 10: 6, 5: 8, 11: 8, 6: 10, 12: 10}[lm]
    than = (chi_day - start) % 12
    hours = [i for i, c in enumerate(GIO_HD[chi_day % 6]) if c == "1"]
    return {
        "lunar": (ld, lm, ly, leap),
        "day": f"{CAN[lang][(dn + 9) % 10]}{sep}{CHI[lang][chi_day]}",
        "month": f"{CAN[lang][(ly * 12 + lm + 3) % 10]}{sep}{CHI[lang][(lm + 1) % 12]}",
        "year": year_canchi(ly, lang),
        "than": THAN[than], "good": than in HOANG_DAO,
        "hours": [(CHI[lang][h], f"{(h * 2 - 1) % 24:02d}–{(h * 2 + 1) % 24:02d}") for h in hours],
    }


# ---------- extra almanac details (folk tradition, for entertainment) ----------
def sun_deg(dn):
    """Apparent solar longitude in degrees at local midnight (UTC+7) of Julian day number dn."""
    T = (dn - 2451545.5 - TZ / 24) / 36525; T2 = T * T; dr = math.pi / 180
    M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2
    L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2
    DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * math.sin(dr * M) + (0.019993 - 0.000101 * T) * math.sin(dr * 2 * M) + 0.000290 * math.sin(dr * 3 * M)
    return (L0 + DL) % 360


TIET = {"vi": ["Xuân phân", "Thanh minh", "Cốc vũ", "Lập hạ", "Tiểu mãn", "Mang chủng", "Hạ chí", "Tiểu thử", "Đại thử", "Lập thu", "Xử thử", "Bạch lộ",
               "Thu phân", "Hàn lộ", "Sương giáng", "Lập đông", "Tiểu tuyết", "Đại tuyết", "Đông chí", "Tiểu hàn", "Đại hàn", "Lập xuân", "Vũ thủy", "Kinh trập"],
        "en": ["Spring Equinox", "Clear and Bright", "Grain Rain", "Start of Summer", "Grain Buds", "Grain in Ear", "Summer Solstice", "Minor Heat", "Major Heat",
               "Start of Autumn", "End of Heat", "White Dew", "Autumn Equinox", "Cold Dew", "Frost's Descent", "Start of Winter", "Minor Snow", "Major Snow",
               "Winter Solstice", "Minor Cold", "Major Cold", "Start of Spring", "Rain Water", "Awakening of Insects"],
        "zh": list("春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰".split())}
TRUC = {"vi": ["Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp", "Phá", "Nguy", "Thành", "Thâu", "Khai", "Bế"],
        "en": ["Establish", "Remove", "Full", "Balance", "Settle", "Hold", "Break", "Danger", "Success", "Receive", "Open", "Close"],
        "zh": list("建除满平定执破危成收开闭")}
# what folk almanacs say each "trực" suits / avoids
TRUC_DO = {
    "vi": [("xuất hành, khai trương, nhận việc mới", "động thổ, đào giếng"), ("chữa bệnh, dọn dẹp, bỏ thói quen cũ", "cưới hỏi, đi xa"),
           ("cầu tài, cúng lễ, mở hàng", "kiện tụng, nhậm chức"), ("việc thường ngày, sửa sang nhỏ", "việc lớn, mạo hiểm"),
           ("cưới hỏi, ký kết, nhập học", "kiện tụng, đi xa"), ("xây dựng, trồng cây, tuyển người", "dọn nhà, xuất hành"),
           ("phá dỡ, chữa bệnh", "cưới hỏi, khai trương, ký kết"), ("cúng lễ, việc nhỏ làm cẩn thận", "leo cao, đi thuyền, việc liều"),
           ("khai trương, cưới hỏi, nhập học, ký kết", "kiện tụng"), ("thu nợ, thu hoạch, nhập kho", "khai trương, đi xa"),
           ("khai trương, động thổ, nhập học, xuất hành", "an táng"), ("đắp đê, lấp hố, kết thúc việc cũ", "khai trương, đi xa")],
    "en": [("travel, opening, starting a new job", "breaking ground, digging wells"), ("medical care, decluttering, quitting old habits", "weddings, long trips"),
           ("seeking wealth, offerings, opening a shop", "lawsuits, taking office"), ("routine tasks, small repairs", "big or risky ventures"),
           ("weddings, signing, enrolling", "lawsuits, long trips"), ("building, planting, hiring", "moving house, travel"),
           ("demolition, medical care", "weddings, openings, signing"), ("offerings, small careful tasks", "climbing, boating, risky things"),
           ("openings, weddings, enrolling, signing", "lawsuits"), ("collecting debts, harvesting, storing", "openings, long trips"),
           ("openings, breaking ground, enrolling, travel", "funerals"), ("filling holes, finishing old tasks", "openings, long trips")],
    "zh": [("出行、开业、入职", "动土、掘井"), ("求医、扫舍、戒旧习", "嫁娶、远行"), ("求财、祭祀、开市", "诉讼、上任"), ("日常事务、小修", "大事、冒险"),
           ("嫁娶、签约、入学", "诉讼、远行"), ("建造、种植、雇人", "搬家、出行"), ("拆卸、求医", "嫁娶、开业、签约"), ("祭祀、谨慎小事", "登高、行船、冒险"),
           ("开业、嫁娶、入学、签约", "诉讼"), ("收债、收获、入仓", "开业、远行"), ("开业、动土、入学、出行", "安葬"), ("填坑、收尾", "开业、远行")]}
DIR = {"vi": ["Chính Bắc", "Đông Bắc", "Chính Đông", "Đông Nam", "Chính Nam", "Tây Nam", "Chính Tây", "Tây Bắc"],
       "en": ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"],
       "zh": ["正北", "东北", "正东", "东南", "正南", "西南", "正西", "西北"]}
HY = [1, 7, 5, 4, 3, 1, 7, 5, 4, 3]      # Hỷ thần by day stem (Giáp..Quý)
TAI = [3, 3, 2, 2, 0, 4, 5, 5, 6, 7]     # Tài thần by day stem
MOON = {"vi": ["Trăng non", "Trăng lưỡi liềm đầu tháng", "Bán nguyệt đầu tháng", "Trăng khuyết dần tròn", "Trăng rằm", "Trăng khuyết dần",
               "Bán nguyệt cuối tháng", "Trăng lưỡi liềm cuối tháng"],
        "en": ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
        "zh": ["新月", "娥眉月", "上弦月", "盈凸月", "满月", "亏凸月", "下弦月", "残月"]}
MOON_E = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"]


def extra_info(d: date, lang="vi"):
    dn = jd(d); ld = solar2lunar(d)[0]
    L = sun_deg(dn + 1)                       # longitude at end of the day
    term_now = int(L // 15)                   # current 15° segment (0 = Xuân phân)
    month_chi = (2 + int(((L - 315) % 360) // 30)) % 12   # Dần month starts at Lập xuân (315°)
    chi_day = (dn + 1) % 12; can_day = (dn + 9) % 10
    truc = (chi_day - month_chi) % 12
    starts_today = int(sun_deg(dn) // 15) != term_now
    clash_chi = (chi_day + 6) % 12
    clash = [f"{CAN[lang][c]}{'' if lang == 'zh' else ' '}{CHI[lang][clash_chi]}" for c in range(10) if (c % 2) == (clash_chi % 2) and (c - can_day) % 10 in (4, 6)]
    ph = 0 if ld <= 2 else 1 if ld <= 6 else 2 if ld <= 9 else 3 if ld <= 13 else 4 if ld <= 16 else 5 if ld <= 21 else 6 if ld <= 24 else 7 if ld <= 28 else 0
    flags = []
    if ld in (3, 7, 13, 18, 22, 27): flags.append({"vi": "Ngày Tam nương (dân gian kiêng khởi sự)", "en": "Tam nương day (folk tradition avoids starting things)", "zh": "三娘煞日（民间忌开工）"}[lang])
    if ld in (5, 14, 23): flags.append({"vi": "Ngày Nguyệt kỵ (\"mùng năm, mười bốn, hai ba\")", "en": "Nguyệt kỵ day (the 5th, 14th, 23rd)", "zh": "月忌日（初五、十四、廿三）"}[lang])
    if ld == 1: flags.append({"vi": "Mùng một: ngày cúng lễ đầu tháng", "en": "1st of the lunar month: offering day", "zh": "初一：上香日"}[lang])
    if ld == 15: flags.append({"vi": "Ngày rằm: ngày cúng lễ giữa tháng", "en": "15th: full-moon offering day", "zh": "十五：上香日"}[lang])
    return {"term": TIET[lang][term_now], "term_new": starts_today, "truc": TRUC[lang][truc], "truc_do": TRUC_DO[lang][truc],
            "hy": DIR[lang][HY[can_day]], "tai": DIR[lang][TAI[can_day]], "clash": clash, "clash_zodiac": CHI[lang][clash_chi],
            "moon": MOON[lang][ph], "moon_e": MOON_E[ph], "flags": flags,
            "bad_hours": [(CHI[lang][h], f"{(h * 2 - 1) % 24:02d}–{(h * 2 + 1) % 24:02d}") for h in range(12) if GIO_HD[chi_day % 6][h] == "0"]}
