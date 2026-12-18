// ============================================================
// dashboard.js - EASY VERSION, full layout
// 1) data  2) score() math  3) update() redraw
// ============================================================

// ---------- 1) DATA: levels only, no scores stored ----------
var suppliers = [
  {name:"Cedar Textiles",    ratio:0.9, runway:18, buyerShare:78, onTime:82, defect:4.5, q1:90, q2:86, q3:82, survives:12},
  {name:"Delta Plastics",    ratio:1.4, runway:50, buyerShare:55, onTime:88, defect:2.5, q1:92, q2:90, q3:88, survives:28},
  {name:"Beacon Packaging",  ratio:1.9, runway:80, buyerShare:35, onTime:68, defect:7,   q1:85, q2:76, q3:68, survives:35}
];
var selected = 0; // which supplier row is clicked: 0, 1, or 2

// ---------- 2) HELPERS ----------
function clamp(x) {
  if (x < 0) return 0;
  if (x > 100) return 100;
  return x;
}
function flag(score) {
  if (score >= 70) return "GREEN";
  if (score >= 50) return "YELLOW";
  return "RED";
}
function round1(x) { return Math.round(x * 10) / 10; }

// ---------- 3) SCORE ONE SUPPLIER ----------
function score(s) {
  var funderShare = Number(document.getElementById("funderShare").value);
  var stressDays  = Number(document.getElementById("stressDays").value);
  var reliability = Number(document.getElementById("buyerReliability").value);

  // CASH: half ratio, half runway
  var cash = 0.5 * clamp((s.ratio - 0.8) / 1.2 * 100) + 0.5 * clamp(s.runway / 90 * 100);
  // DEPENDENCE: relying on one buyer/funder is risky
  var dependence = 0.6 * (100 - s.buyerShare) + 0.4 * (100 - funderShare);
  // DELIVERY: on-time, defects, trend
  var slope = ((s.q3 - s.q2) + (s.q2 - s.q1)) / 2;
  var delivery = 0.5 * s.onTime + 0.3 * clamp(100 - s.defect * 10) + 0.2 * clamp(50 + slope * 5);
  // STABILITY: days it survives, minus stress
  var daysLeft = s.survives - stressDays;
  if (daysLeft < 0) daysLeft = 0;
  var stability = clamp(daysLeft / 60 * 100) * (0.7 + 0.3 * reliability / 100);
  // COMPOSITE: weighted average
  var composite = 0.30*cash + 0.20*dependence + 0.30*delivery + 0.20*stability;

  cash = round1(cash); dependence = round1(dependence);
  delivery = round1(delivery); stability = round1(stability);
  composite = round1(composite);

  return {
    cash:cash, dependence:dependence, delivery:delivery,
    stability:stability, composite:composite,
    cashFlag:flag(cash), flag:flag(composite),
    missed: flag(cash) == "GREEN" && flag(composite) != "GREEN",
    decline: round1(s.q1 - s.q3), daysLeft: daysLeft
  };
}

// ---------- 4) UPDATE: score everyone, redraw everything ----------
function update() {
  document.getElementById("buyerValue").innerHTML = document.getElementById("buyerReliability").value;
  document.getElementById("funderValue").innerHTML = document.getElementById("funderShare").value;
  document.getElementById("stressValue").innerHTML = document.getElementById("stressDays").value;
  var buyerName = document.getElementById("buyerName").value;
  document.getElementById("buyerInTable").innerHTML = buyerName;

  var tableRows = "", alertText = "", compareText = "";
  var total = 0, highRisk = 0, misses = 0, alertCount = 0;

  for (var i = 0; i < suppliers.length; i++) {
    var s = suppliers[i];
    var r = score(s);
    total += r.composite;
    if (r.flag == "RED") highRisk++;
    if (r.missed) misses++;
    if (r.delivery < 50 || r.decline >= 10) {
      alertCount++;
      alertText += "<div class='alert'><b>" + s.name + ":</b> delivery " + r.delivery +
                   ", decline " + r.decline + " pp" +
                   (r.missed ? ". Cash-only view missed this." : "") + "</div>";
    }
    // One table row. Clicking it selects that supplier.
    var rowClass = "";
    if (i == selected) rowClass = "selected";
    tableRows += "<tr class='" + rowClass + "' onclick='selectSupplier(" + i + ")'>";
    tableRows += "<td><b>" + s.name + "</b>";
    if (r.missed) tableRows += " <span class='missed'>CASH-ONLY MISSED</span>";
    tableRows += "</td><td><b>" + r.composite + "</b></td>";
    tableRows += "<td><span class='flag " + r.flag + "'>" + r.flag + "</span></td>";
    tableRows += "<td><span class='flag " + r.cashFlag + "'>" + r.cashFlag + "</span></td>";
    if (r.decline > 0) tableRows += "<td class='decline'>\u25bc " + r.decline + " pp</td></tr>";
    else tableRows += "<td class='improve'>\u25b2 " + Math.abs(r.decline) + " pp</td></tr>";

    // Mini comparison bars for every supplier
    compareText += "<p style='margin:14px 0 2px 0'><b>" + s.name + "</b> " + r.composite + "</p>";
    compareText += bar("Cash", r.cash, "cash-bar");
    compareText += bar("Delivery", r.delivery, "delivery-bar");
  }

  // 4 metric cards
  var average = round1(total / suppliers.length);
  document.getElementById("metrics").innerHTML =
    metric("SUPPLIERS", suppliers.length, "One buyer \u00b7 " + buyerName, "") +
    metric("AVERAGE HEALTH", average, "Four-factor composite / 100", "") +
    metric("HIGH RISK", highRisk, "Suppliers flagged RED", "red-number") +
    metric("CASH-ONLY MISSES", misses, alertCount + " delivery decline alerts", "");

  document.getElementById("table").innerHTML =
    "<table><tr><th>SUPPLIER</th><th>SCORE / 100</th><th>FOUR-FACTOR</th><th>CASH-ONLY</th><th>DELIVERY CHANGE</th></tr>" +
    tableRows + "</table>";
  document.getElementById("alerts").innerHTML =
    alertText || "<div class='alert safe'>No delivery alerts at current levels.</div>";
  document.getElementById("compare").innerHTML = compareText;

  // Detail panel: the selected supplier, big
  var s = suppliers[selected];
  var r = score(s);
  var detail = "<div class='detail-head'><h2 style='margin:0'>" + s.name + "</h2>";
  detail += "<span class='flag " + r.flag + "'>" + r.flag + "</span></div>";
  detail += "<p class='small'>Supplier to " + buyerName + " \u00b7 " + s.buyerShare + "% of sales to this buyer</p>";
  detail += bar("Cash", r.cash, "cash-bar");
  detail += bar("Dependence", r.dependence, "dependence-bar");
  detail += bar("Delivery", r.delivery, "delivery-bar");
  detail += bar("Stability", r.stability, "stability-bar");
  detail += "<p class='small' style='margin-top:16px'>Composite " + r.composite +
            " / 100 \u00b7 Q1 to Q3 delivery decline: " + r.decline +
            " pp \u00b7 Survives " + r.daysLeft + "d after stress</p>";
  if (r.missed) detail += "<p><span class='missed'>CASH-ONLY MISSED</span></p>";
  document.getElementById("detail").innerHTML = detail;

  // Edit form: levels for the selected supplier only
  var form = "";
  form += input("ratio", "Current ratio", s.ratio);
  form += input("runway", "Cash runway days", s.runway);
  form += input("buyerShare", "Single-buyer share %", s.buyerShare);
  form += input("onTime", "On-time delivery %", s.onTime);
  form += input("defect", "Defect rate %", s.defect);
  form += input("q1", "Trend Q1 %", s.q1);
  form += input("q2", "Trend Q2 %", s.q2);
  form += input("q3", "Trend Q3 %", s.q3);
  form += input("survives", "Days survives if stretched to 30d", s.survives);
  document.getElementById("editForm").innerHTML = form;
}

// ---------- SMALL BUILDERS ----------
function metric(title, number, note, extraClass) {
  return "<div class='metric'><div class='metric-title'>" + title + "</div>" +
         "<div class='metric-number " + extraClass + "'>" + number + "</div>" +
         "<div class='metric-note'>" + note + "</div></div>";
}
function bar(label, value, colorClass) {
  return "<div class='bar-label'><span>" + label + "</span><b>" + value + "</b></div>" +
         "<div class='bar-track'><div class='bar-fill " + colorClass +
         "' style='width:" + value + "%'></div></div>";
}
function input(key, label, value) {
  return "<div class='row'><label>" + label + "</label>" +
         "<input type='number' step='any' value='" + value + "' " +
         "onchange='changeLevel(\"" + key + "\", this.value)'></div>";
}
function selectSupplier(i) { selected = i; update(); }
function changeLevel(key, value) {
  suppliers[selected][key] = Number(value);
  update();
}

update(); // draw once when page loads

