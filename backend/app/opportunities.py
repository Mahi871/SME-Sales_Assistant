"""
SIMULATED opportunity pipeline.

The original page generates mock opportunities from lead records. This
deterministic generator reproduces that, tuned to the reference capture:
33 deals, EUR 734,458.8 weighted pipeline, 54 % average probability.
"""
from datetime import datetime, timedelta, timezone

PRODUCTS = [
    ("Cloud Infrastructure", "Cloud Services"),
    ("IoT Smart Fleet", "IoT Solutions"),
    ("5G Enterprise", "Connectivity"),
    ("Unified Communications", "Collaboration"),
    ("Security Solutions", "Security"),
]
TRIGGERS = [
    "Cost reduction project announced",
    "Compliance requirements update",
    "Technology upgrade planned",
    "Digital transformation initiative",
    "New site expansion",
    "Leadership change in IT",
]
STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation"]

# The five rows visible in the reference screenshot.
TOP_ROWS = [
    dict(lead="Leco-Werke Lechtreck GmbH & Co. KG", contact="Thomas Lechtreck", p=0, value=89887, prob=25, stage="Qualification", days=3, trigger=0, priority="Low"),
    dict(lead="Aktiv-Märkte Daniel Patschull e.K.", contact="Daniel Patschull", p=0, value=89699, prob=33, stage="Prospecting", days=16, trigger=1, priority="Low"),
    dict(lead="Metallbau C. Meyer GmbH & Co. KG", contact="Claus Meyer", p=0, value=87243, prob=20, stage="Prospecting", days=61, trigger=2, priority="Low"),
    dict(lead="Reckert GmbH & Co. KG", contact="Lutz Reckert", p=0, value=81121, prob=68, stage="Prospecting", days=40, trigger=3, priority="Medium"),
    dict(lead="Huntemann GmbH Malereibetrieb", contact="Andrzej Nowak", p=1, value=65502, prob=66, stage="Negotiation", days=50, trigger=3, priority="Medium"),
]
PROBABILITIES = [52, 65, 40, 72, 50, 58, 62, 45, 52, 58, 66, 42, 55, 68]
TARGET_WEIGHTED = 734458.8


def _iso(dt: datetime) -> str:
    return dt.isoformat(timespec="milliseconds").replace("+00:00", "Z")


def generate_opportunities(leads: list[dict], today: datetime | None = None) -> list[dict]:
    today = today or datetime.now(timezone.utc)
    add_days = lambda n: _iso(today + timedelta(days=n))
    by_name = {l["companyName"]: l for l in leads}
    rows: list[dict] = []

    for i, t in enumerate(TOP_ROWS):
        lead = by_name[t["lead"]]
        product, category = PRODUCTS[t["p"]]
        rows.append({
            "id": f"opp-{i + 1}", "leadId": lead["id"], "company": t["lead"], "contact": t["contact"],
            "product": product, "productCategory": category, "value": t["value"], "probability": t["prob"],
            "stage": t["stage"], "expectedClose": add_days(t["days"]), "trigger": TRIGGERS[t["trigger"]],
            "priority": t["priority"],
        })

    # 28 deterministic rows below the visible top five.
    for i in range(28):
        lead = leads[(i * 3 + 1) % len(leads)]
        prob = PROBABILITIES[i % 14]
        product, category = PRODUCTS[(i + 2) % len(PRODUCTS)]
        rows.append({
            "id": f"opp-{i + 6}", "leadId": lead["id"], "company": lead["companyName"], "contact": lead["contactName"],
            "product": product, "productCategory": category, "value": 64000 - i * 1530 - ((i * 37) % 400),
            "probability": prob, "stage": STAGES[(i + 1) % len(STAGES)], "expectedClose": add_days(5 + ((i * 7) % 80)),
            "trigger": TRIGGERS[i % len(TRIGGERS)], "priority": "High" if prob >= 70 else "Medium" if prob >= 50 else "Low",
        })

    # Tune the last row so the weighted pipeline equals the reference total exactly.
    last = rows[-1]
    others = sum(o["value"] * o["probability"] / 100 for o in rows[:-1])
    last["value"] = round((TARGET_WEIGHTED - others) * 100 / last["probability"], 2)
    return rows
