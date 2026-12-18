// dashboard.js — SCF SIGNAL. Vanilla JS, no libraries. Matches scoring.py.
// No precoded scores: every score is calculated from editable levels + sidebar sliders.
const FIELDS=[
 ["name","Supplier name","text"],["currentRatio","Current ratio","number"],["runwayDays","Cash runway (days)","number"],
 ["buyerShare","Single-buyer share %","number"],["onTime","On-time delivery %","number"],["defect","Defect rate %","number"],
 ["q1","Trend Q1 on-time %","number"],["q2","Trend Q2 on-time %","number"],["q3","Trend Q3 on-time %","number"],
 ["survives30d","Days survives if stretched to 30d","number"]];
let suppliers=[
 {name:"Cedar Textiles",currentRatio:0.9,runwayDays:18,buyerShare:78,onTime:82,defect:4.5,q1:90,q2:86,q3:82,survives30d:12},
 {name:"Delta Plastics",currentRatio:1.4,runwayDays:50,buyerShare:55,onTime:88,defect:2.5,q1:92,q2:90,q3:88,survives30d:28},
 {name:"Beacon Packaging",currentRatio:1.9,runwayDays:80,buyerShare:35,onTime:68,defect:7,q1:85,q2:76,q3:68,survives30d:35}];
let selected=0;
const $=id=>document.getElementById(id);
const clamp=x=>Math.max(0,Math.min(100,x)), round1=x=>Math.round(x*10)/10;
const flag=s=>s>=70?"GREEN":s>=50?"YELLOW":"RED";
function levels(){return{buyer:$("buyerName").value,reliability:+$("buyerReliability").value,funder:+$("funderShare").value,stress:+$("stressDays").value};}
function score(s){
