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
