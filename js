// dashboard.js — SCF SIGNAL. Vanilla JS, no libraries. Matches scoring.py.
// No precoded scores: every score is calculated from editable levels + sidebar sliders.
const FIELDS=[
 ["name","Supplier name","text"],["currentRatio","Current ratio","number"],["runwayDays","Cash runway (days)","number"],
 ["buyerShare","Single-buyer share %","number"],["onTime","On-time delivery %","number"],["defect","Defect rate %","number"],
 ["q1","Trend Q1 on-time %","number"],["q2","Trend Q2 on-time %","number"],["q3","Trend Q3 on-time %","number"],
 ["survives30d","Days survives if stretched to 30d","number"]];
