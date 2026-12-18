# scoring.py - EASY VERSION. Same math as dashboard.js.
# Run it: python scoring.py

def clamp(x):
    if x < 0:
        return 0
    if x > 100:
        return 100
    return x

def flag(score):
    if score >= 70:
        return "GREEN"
    if score >= 50:
        return "YELLOW"
    return "RED"

def score(s, funder_share, stress_days, reliability):
    # CASH
    ratio_score = clamp((s["ratio"] - 0.8) / 1.2 * 100)
    runway_score = clamp(s["runway"] / 90 * 100)
    cash = 0.5 * ratio_score + 0.5 * runway_score

    # DEPENDENCE
    dependence = 0.6 * (100 - s["buyer_share"]) + 0.4 * (100 - funder_share)

    # DELIVERY
    defect_score = clamp(100 - s["defect"] * 10)
    slope = ((s["q3"] - s["q2"]) + (s["q2"] - s["q1"])) / 2
    trend_score = clamp(50 + slope * 5)
    delivery = 0.5 * s["on_time"] + 0.3 * defect_score + 0.2 * trend_score

    # STABILITY
    days_left = s["survives"] - stress_days
    if days_left < 0:
        days_left = 0
    stability = clamp(days_left / 60 * 100) * (0.7 + 0.3 * reliability / 100)

    # COMPOSITE
    composite = 0.30*cash + 0.20*dependence + 0.30*delivery + 0.20*stability

    return round(cash,1), round(dependence,1), round(delivery,1), round(stability,1), round(composite,1)

suppliers = [
    {"name":"Cedar Textiles",   "ratio":0.9, "runway":18, "buyer_share":78, "on_time":82, "defect":4.5, "q1":90, "q2":86, "q3":82, "survives":12},
    {"name":"Delta Plastics",   "ratio":1.4, "runway":50, "buyer_share":55, "on_time":88, "defect":2.5, "q1":92, "q2":90, "q3":88, "survives":28},
    {"name":"Beacon Packaging", "ratio":1.9, "runway":80, "buyer_share":35, "on_time":68, "defect":7,   "q1":85, "q2":76, "q3":68, "survives":35},
]

funder = float(input("Funder share %: "))
stress = float(input("Payment-term stress days 0-30: "))
reliability = float(input("Buyer reliability 0-100: "))

for s in suppliers:
    cash, dependence, delivery, stability, composite = score(s, funder, stress, reliability)
    print(s["name"], "cash", cash, "dependence", dependence, "delivery", delivery,
          "stability", stability, "composite", composite, flag(composite),
          "cash-only", flag(cash))
