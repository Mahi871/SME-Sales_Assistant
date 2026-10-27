"""
SIMULATED AI. The original app calls an LLM backend that is not accessible.
These functions return deterministic, template-based answers so the chat
surfaces behave realistically without any external API.
"""

CITIES = ["bredstedt", "darmstadt", "offenbach", "neustadt", "frankfurt", "ibbenbüren", "bremen", "oldenburg", "munich", "germany"]
INDUSTRIES = ["manufacturing", "healthcare", "retail", "technology", "consulting", "logistics", "construction"]


def workflow_assistant(query: str, leads: list[dict]) -> dict:
    q = query.lower()
    filters: dict[str, str] = {}
    city = next((c for c in CITIES if c in q), None)
    industry = next((i for i in INDUSTRIES if i in q or (i == "technology" and "tech" in q)), None)
    if city and city != "germany":
        filters["region"] = city.capitalize()
    if industry:
        filters["industry"] = industry.capitalize()
    if "high intent" in q:
        filters["intent"] = "High"
    if "qualified" in q:
        filters["status"] = "Qualified"
    if "mid-sized" in q or "medium" in q:
        filters["size"] = "Medium"

    matches = [
        l for l in leads
        if (not filters.get("region") or filters["region"].lower() in l["location"].lower())
        and (not filters.get("industry") or l["industry"] == filters["industry"])
        and (not filters.get("intent") or l["intentLevel"] == filters["intent"])
        and (not filters.get("size") or l["size"] == filters["size"])
    ]
    if matches:
        names = ", ".join(l["companyName"] for l in matches[:3])
        plural = "s" if len(matches) > 1 else ""
        reply = (f"I found {len(matches)} matching lead{plural} — including {names}. "
                 "I've applied the matching filters on the Leads page so you can review and prioritise them.")
    else:
        reply = (f'I couldn\'t find leads that match "{query}" in the current workspace. '
                 "Try broadening the location or industry, or add a new lead.")
    return {"reply": reply, "filters": filters}


def lead_assistant(lead: dict, message: str) -> str:
    q = message.lower()
    name, fit = lead["companyName"], lead["productFit"]
    if "competit" in q:
        return (f"{name} most likely evaluates Deutsche Telekom and O2/Telefónica alongside Vodafone. "
                f"Lead with coverage reliability, managed service SLAs and the {fit} bundle; "
                "confirm their current provider before positioning against it.")
    if "email" in q or "talking" in q:
        contact = lead["contactName"] or "the contact"
        return (f'Suggested opener for {contact}: "I noticed {name}\'s growth in {lead["industry"].lower()} — '
                f'many peers in {lead["location"]} are reducing connectivity costs by ~30% with {fit}. '
                'Would a 15-minute call this week be useful?"')
    if "score" in q or "intent" in q:
        return (f"{name} has a propensity score of {lead['propensityScore']}/100 with {lead['intentLevel'].lower()} intent. "
                f"The score is driven by company size ({lead['size']}), industry fit ({lead['industry']}) and recent engagement signals.")
    return (f"Here's a quick summary for {name}: {lead['size']} {lead['industry'].lower()} company in {lead['location']}, "
            f"{lead['intentLevel'].lower()} intent, best product fit {fit}. "
            "Ask me about competitors, talking points, timing or the buying committee.")
