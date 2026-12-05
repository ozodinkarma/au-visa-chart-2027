"""Rules engine for the preliminary visa self-assessment.

Pure Python, no web framework, so the same logic can power the Streamlit app,
a future REST API (FastAPI) for a phone app, or a tool called by an AI model.
All legal figures are read from visa_data.json; update that file, not this one.

This produces GENERAL INFORMATION ONLY. It is not migration advice.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field, asdict
from pathlib import Path

from messages import msg

DATA_PATH = Path(__file__).with_name("visa_data.json")
ENGLISH_ORDER = ["none", "functional", "vocational", "competent", "proficient", "superior"]

LIKELY, MAYBE, UNLIKELY = "likely", "maybe", "unlikely"
def status_label(status: str, lang: str = "vi") -> str:
    return msg("status_" + status, lang)


STATUS_VI = {s: status_label(s) for s in ("likely", "maybe", "unlikely")}


def load_data(path: Path = DATA_PATH) -> dict:
    with open(path, encoding="utf-8") as f:
        return json.load(f)


@dataclass
class Profile:
    age: int = 30
    onshore: bool = False
    current_visa: str = "none"          # none, 500, 485, 482, whm, 600, other
    english: str = "competent"          # see ENGLISH_ORDER
    education: str = "bachelor_or_masters"  # doctorate, bachelor_or_masters, diploma_or_trade, none
    # Australian study
    aus_study_req: bool = False         # >= 2 academic years in Australia (reg 1.15F)
    aus_qual_recent: bool = False       # completed an Australian qualification in last 6 months
    aus_qual_level: str = "none"        # higher_ed, vet, none
    specialist_education: bool = False
    professional_year: bool = False
    community_language: bool = False
    regional_study: bool = False
    # Skills
    skills_assessment: bool = False
    occ_mltssl: bool = False
    occ_state_list: bool = False
    occ_regional_list: bool = False
    occ_csol: bool = False
    overseas_exp_years: int = 0
    aus_exp_years: int = 0
    # Employer
    job_offer: bool = False
    offer_salary: int = 0
    offer_regional: bool = False
    years_with_sponsor_on_482: float = 0
    # Partner (for points)
    partner_points: str = "single_or_partner_citizen_pr"  # see points table keys, or none
    # Family
    partner_is_aus_citizen_pr: bool = False
    in_relationship_12m_or_married: bool = False
    engaged_to_aus_citizen_pr: bool = False
    child_settled_in_aus: bool = False
    balance_of_family: bool = False
    age_pension_age: bool = False
    # Study plans
    wants_to_study: bool = False
    has_coe: bool = False
    funds_for_study: bool = False
    # Talent
    exceptional_achievement: bool = False
    # Working holiday
    whm_eligible_passport: bool = False


@dataclass
class Result:
    subclass: str
    name: str
    status: str
    reasons: list[str] = field(default_factory=list)
    gaps: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        d = asdict(self)
        d["status_vi"] = STATUS_VI[self.status]
        return d


def _band(value: int, bands: list[list[int]]) -> int:
    for lo, hi, pts in bands:
        if lo <= value <= hi:
            return pts
    return bands[-1][2] if value > bands[-1][1] else 0


def _eng_at_least(p: Profile, level: str) -> bool:
    return ENGLISH_ORDER.index(p.english) >= ENGLISH_ORDER.index(level)


def points_breakdown(p: Profile, data: dict, visa: str = "189", lang: str = "vi") -> dict:
    _m = lambda key, **kw: msg(key, lang, **kw)
    t = data["points_test_schedule_6D"]
    b = {}
    age_pts = 0
    for lo, hi, pts in t["age"]:
        if lo <= p.age <= hi:
            age_pts = pts
    b[_m("p_age")] = age_pts
    b[_m("p_eng")] = t["english"].get(p.english, 0)
    emp = _band(min(p.overseas_exp_years, 10), t["overseas_employment"]) + \
        _band(min(p.aus_exp_years, 10), t["australian_employment"])
    b[_m("p_emp")] = min(emp, t["employment_cap"])
    b[_m("p_edu")] = t["education"].get(p.education, 0)
    b[_m("p_spec")] = t["specialist_education"] if p.specialist_education else 0
    b[_m("p_aus")] = t["australian_study"] if p.aus_study_req else 0
    b[_m("p_py")] = t["professional_year"] if p.professional_year else 0
    b[_m("p_ccl")] = t["community_language"] if p.community_language else 0
    b[_m("p_reg")] = t["regional_study"] if p.regional_study else 0
    b[_m("p_partner")] = t["partner"].get(p.partner_points, 0)
    b[_m("p_nom")] = t["nomination"].get(visa, 0)
    b[_m("p_total")] = sum(b.values())
    return b


def total_points(p: Profile, data: dict, visa: str = "189") -> int:
    return list(points_breakdown(p, data, visa).values())[-1]


def assess(p: Profile, data: dict | None = None, lang: str = "vi") -> list[Result]:
    data = data or load_data()
    _m = lambda key, **kw: msg(key, lang, **kw)
    th = {k: v["value"] for k, v in data["thresholds_2026_27"].items()}
    out: list[Result] = []

    # ---------- Skilled points-tested: 189, 190, 491 ----------
    for sc, name, occ_ok, occ_label in [
        ("189", "Skilled Independent", p.occ_mltssl, "occ_mltssl"),
        ("190", "Skilled Nominated", p.occ_state_list or p.occ_mltssl, "occ_state"),
        ("491", "Skilled Work Regional", p.occ_regional_list or p.occ_state_list or p.occ_mltssl, "occ_regional"),
    ]:
        r = Result(sc, name, LIKELY)
        pts = total_points(p, data, sc)
        r.reasons.append(_m("pts", pts=pts, min=th["POINTS_PASS"]))
        if p.age >= th["SKILLED_AGE"]:
            r.status = UNLIKELY; r.gaps.append(_m("under_age", age=th["SKILLED_AGE"]))
        if not _eng_at_least(p, "competent"):
            r.status = UNLIKELY; r.gaps.append(_m("need_competent"))
        if pts < th["POINTS_PASS"]:
            r.status = UNLIKELY; r.gaps.append(_m("pts_low", min=th["POINTS_PASS"]))
        if not occ_ok:
            r.status = UNLIKELY; r.gaps.append(_m(occ_label))
        if not p.skills_assessment and r.status != UNLIKELY:
            r.status = MAYBE; r.gaps.append(_m("need_sa"))
        if sc != "189" and r.status == LIKELY:
            r.status = MAYBE; r.gaps.append(_m("need_nomination"))
        out.append(r)

    # ---------- 482 Skills in Demand ----------
    r = Result("482", "Skills in Demand", MAYBE)
    if not p.job_offer:
        r.status = UNLIKELY; r.gaps.append(_m("need_sponsor"))
    else:
        if p.offer_salary >= th["SSIT"]:
            r.status = LIKELY; r.reasons.append(_m("ssit", v=f"{th['SSIT']:,}"))
        elif p.offer_salary >= th["CSIT"] and p.occ_csol:
            r.status = LIKELY; r.reasons.append(_m("csit_csol", v=f"{th['CSIT']:,}"))
        elif p.offer_salary >= th["CSIT"]:
            r.gaps.append(_m("csit_no_csol"))
        else:
            r.status = UNLIKELY; r.gaps.append(_m("below_csit", v=f"{th['CSIT']:,}"))
        if p.overseas_exp_years + p.aus_exp_years < 1:
            r.status = UNLIKELY; r.gaps.append(_m("exp1"))
        if not _eng_at_least(p, "vocational"):
            r.status = MAYBE if r.status == LIKELY else r.status; r.gaps.append(_m("eng482"))
    out.append(r)

    # ---------- 186 ENS ----------
    r = Result("186", "Employer Nomination Scheme", UNLIKELY)
    if p.job_offer:
        if p.age >= th["SKILLED_AGE"]:
            r.gaps.append(_m("age45_exc", age=th["SKILLED_AGE"]))
        elif not _eng_at_least(p, "competent"):
            r.gaps.append(_m("need_competent"))
        elif p.offer_salary < th["CSIT"]:
            r.gaps.append(_m("csit186", v=f"{th['CSIT']:,}"))
        elif p.current_visa == "482" and p.years_with_sponsor_on_482 >= 2:
            r.status = LIKELY; r.reasons.append(_m("trt"))
        elif p.skills_assessment and p.overseas_exp_years + p.aus_exp_years >= 3:
            r.status = MAYBE; r.reasons.append(_m("de"))
            r.gaps.append(_m("de_list"))
        else:
            r.status = MAYBE; r.gaps.append(_m("via482"))
    else:
        r.gaps.append(_m("need_employer"))
    out.append(r)

    # ---------- 494 ----------
    r = Result("494", "Skilled Employer Sponsored Regional", UNLIKELY)
    if p.job_offer and p.offer_regional:
        r.status = MAYBE
        if p.age >= th["SKILLED_AGE"]: r.status = UNLIKELY; r.gaps.append(_m("under45"))
        if p.offer_salary < th["TSMIT"]: r.status = UNLIKELY; r.gaps.append(_m("tsmit", v=f"{th['TSMIT']:,}"))
        if not p.skills_assessment or p.overseas_exp_years + p.aus_exp_years < 3:
            r.gaps.append(_m("sa3"))
        if r.status == MAYBE and not r.gaps: r.status = LIKELY; r.reasons.append(_m("meets_main"))
    else:
        r.gaps.append(_m("need_regional_employer"))
    out.append(r)

    # ---------- 485 ----------
    r = Result("485", "Temporary Graduate", UNLIKELY)
    if p.aus_qual_recent and p.aus_study_req:
        r.status = LIKELY
        r.reasons.append(_m("grad_ok"))
        if p.age >= th["GRAD_AGE"]:
            r.status = UNLIKELY; r.gaps.append(_m("grad_age", age=th["GRAD_AGE"]))
        if not _eng_at_least(p, "competent"):
            r.status = UNLIKELY; r.gaps.append(_m("grad_eng"))
        if p.current_visa not in ("500", "485"):
            r.status = MAYBE if r.status == LIKELY else r.status
            r.gaps.append(_m("grad_student"))
        if p.current_visa == "485":
            r.status = MAYBE if r.status == LIKELY else r.status
            r.gaps.append(_m("grad_second"))
    else:
        r.gaps.append(_m("grad_need"))
    out.append(r)

    # ---------- 500 ----------
    r = Result("500", "Student", UNLIKELY)
    if p.wants_to_study:
        r.status = MAYBE
        if p.has_coe and p.funds_for_study:
            r.status = LIKELY; r.reasons.append(_m("stu_ok"))
        else:
            if not p.has_coe: r.gaps.append(_m("stu_coe"))
            if not p.funds_for_study: r.gaps.append(_m("stu_funds", v=f"{th['STUDENT_FUNDS']:,}"))
        if p.onshore and p.current_visa in ("482", "485", "whm", "600", "other"):
            r.gaps.append(_m("stu_onshore"))
            if r.status == LIKELY: r.status = MAYBE
    else:
        r.gaps.append(_m("stu_no"))
    out.append(r)

    # ---------- Partner ----------
    if p.partner_is_aus_citizen_pr:
        sc = "820/801" if p.onshore else "309/100"
        r = Result(sc, "Partner", MAYBE)
        if p.in_relationship_12m_or_married:
            r.status = LIKELY; r.reasons.append(_m("partner_ok"))
        else:
            r.gaps.append(_m("partner_12m"))
        if p.onshore:
            r.gaps.append(_m("partner_sch3"))
        out.append(r)
    if p.engaged_to_aus_citizen_pr and not p.in_relationship_12m_or_married:
        r = Result("300", "Prospective Marriage", MAYBE if p.onshore else LIKELY)
        r.reasons.append(_m("engaged"))
        if p.onshore: r.gaps.append(_m("pm_off"))
        out.append(r)

    # ---------- Parent ----------
    if p.child_settled_in_aus:
        if p.balance_of_family:
            if p.onshore and p.age_pension_age:
                r = Result("804/864/884", "Aged Parent (onshore)", MAYBE, [_m("aged_ok")],
                           [_m("aged_gap1"), _m("aged_gap2")])
            else:
                r = Result("103/143/173", "Parent / Contributory Parent", MAYBE, [_m("parent_ok")],
                           [_m("parent_gap")])
            out.append(r)
        out.append(Result("870", "Sponsored Parent (Temporary)", MAYBE, [_m("870_ok")],
                          [_m("870_gap")]))

    # ---------- 858 ----------
    r = Result("858", "National Innovation", MAYBE if p.exceptional_achievement else UNLIKELY)
    if p.exceptional_achievement:
        r.reasons.append(_m("niv_ok"))
        r.gaps.append(_m("niv_gap"))
    else:
        r.gaps.append(_m("niv_no"))
    out.append(r)

    # ---------- WHM ----------
    if 18 <= p.age <= 35 and p.whm_eligible_passport and not p.onshore:
        r = Result("417/462", "Working Holiday", MAYBE, [_m("whm_ok")],
                   [_m("whm_gap")])
        out.append(r)

    order = {LIKELY: 0, MAYBE: 1, UNLIKELY: 2}
    out.sort(key=lambda x: order[x.status])
    return out


if __name__ == "__main__":
    demo = Profile(age=29, onshore=True, current_visa="500", english="proficient",
                   aus_study_req=True, aus_qual_recent=True, aus_qual_level="higher_ed",
                   skills_assessment=True, occ_mltssl=True, aus_exp_years=1)
    d = load_data()
    print(points_breakdown(demo, d))
    for lang in ("vi", "en", "zh"):
        for res in assess(demo, d, lang):
            print(lang, res.subclass, status_label(res.status, lang), res.reasons, res.gaps)
