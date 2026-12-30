const $=s=>document.querySelector(s);
let all=[],filtered=[],page=1,pageSize=12,sortKey="Date",sortDir=-1;
const fmt=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);
const compact=n=>new Intl.NumberFormat("en-IN",{notation:"compact",maximumFractionDigits:1}).format(Number(n)||0);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function sum(rows,dir){return rows.filter(r=>r.Direction===dir).reduce((a,r)=>a+Number(r.Amount_INR||0),0)}
function populate(select,values){[...new Set(values)].sort().forEach(v=>{let o=document.createElement("option");o.value=v;o.textContent=v;select.append(o)})}
function renderKPIs(rows){
 const ins=rows.filter(r=>r.Direction==="Received"),outs=rows.filter(r=>r.Direction==="Paid out");
 $("#kpi-count").textContent=rows.length.toLocaleString("en-IN");
 $("#kpi-in").textContent=fmt(sum(rows,"Received"));$("#kpi-in-count").textContent=`${ins.length} receipt entries`;
 $("#kpi-out").textContent=fmt(sum(rows,"Paid out"));$("#kpi-out-count").textContent=`${outs.length} payment entries`;
 $("#kpi-review").textContent=rows.filter(r=>r.Bookkeeping_Status==="Review required").length.toLocaleString("en-IN");
}
function renderMonthly(rows){
 const months={};rows.forEach(r=>{let m=r.Date.slice(0,7);months[m]??={in:0,out:0};months[m][r.Direction==="Received"?"in":"out"]+=+r.Amount_INR});
 const vals=Object.entries(months).sort(([a],[b])=>a.localeCompare(b));let max=Math.max(1,...vals.flatMap(([m,v])=>[v.in,v.out]));
 $("#monthly-chart").innerHTML=vals.map(([m,v])=>`<div class="month-col" title="${m}: receipts ${fmt(v.in)}, payments ${fmt(v.out)}"><div class="bars"><div class="bar in" style="height:${Math.max(2,v.in/max*145)}px"></div><div class="bar out" style="height:${Math.max(2,v.out/max*145)}px"></div></div><span class="month-label">${new Date(m+"-01T00:00:00").toLocaleDateString("en-IN",{month:"short",year:"2-digit"})}</span></div>`).join("");
}
function renderChannels(rows){
 const sums={};rows.forEach(r=>sums[r.Channel]=(sums[r.Channel]||0)+Number(r.Amount_INR));
 const vals=Object.entries(sums).sort((a,b)=>b[1]-a[1]),max=vals[0]?.[1]||1;
 $("#channel-chart").innerHTML=vals.map(([k,v])=>`<div class="channel-row"><span>${esc(k)}</span><div class="track"><div class="fill" style="width:${v/max*100}%"></div></div><strong>${compact(v)}</strong></div>`).join("");
}
function applyFilters(){
 const q=$("#search").value.toLowerCase().trim(),a=$("#account").value,d=$("#direction").value,c=$("#channel").value,s=$("#status").value;
 filtered=all.filter(r=>(!a||r.Bank_Account===a)&&(!d||r.Direction===d)&&(!c||r.Channel===c)&&(!s||r.Bookkeeping_Status===s)&&(!q||[r.Date,r.Bank_Account,r.Direction,r.Channel,r.Reference_Masked,r.Counterparty_Alias,r.Proposed_Treatment,r.Review_Flags].join(" ").toLowerCase().includes(q)));
 filtered.sort((x,y)=>{let A=x[sortKey],B=y[sortKey];return (typeof A==="number"?A-B:String(A).localeCompare(String(B)))*sortDir});
 page=1;renderTable();renderKPIs(filtered);renderMonthly(filtered);renderChannels(filtered);
}
function renderTable(){
 const start=(page-1)*pageSize,rows=filtered.slice(start,start+pageSize);
 $("#transaction-body").innerHTML=rows.map((r,i)=>`<tr data-index="${start+i}"><td>${esc(r.Date)}</td><td>${esc(r.Bank_Account)}</td><td><span class="pill ${r.Direction==="Received"?"in":"out"}">${esc(r.Direction)}</span></td><td>${esc(r.Channel)}</td><td class="ref">${esc(r.Reference_Masked)}</td><td class="numeric"><b>${fmt(r.Amount_INR)}</b></td><td>${esc(r.Counterparty_Alias)}</td><td><span class="pill ${r.Bookkeeping_Status==="Review required"?"review":"ok"}">${r.Bookkeeping_Status==="Review required"?"Review required":"Provisional"}</span></td></tr>`).join("");
 $("#empty").hidden=rows.length!==0;$("#result-count").textContent=`Showing ${rows.length?start+1:0}–${Math.min(start+pageSize,filtered.length)} of ${filtered.length.toLocaleString("en-IN")} transactions`;
 $("#page-label").textContent=`Page ${page} of ${Math.max(1,Math.ceil(filtered.length/pageSize))}`;
 $("#prev").disabled=page<=1;$("#next").disabled=page>=Math.ceil(filtered.length/pageSize);
}
function showDetail(r){
 $("#detail").hidden=false;$("#detail").innerHTML=`<h3>${esc(r.Direction)} · ${fmt(r.Amount_INR)}</h3><div class="detail-grid">
 <div class="detail-item"><span>Date</span><strong>${esc(r.Date)}</strong></div><div class="detail-item"><span>Account</span><strong>${esc(r.Bank_Account)}</strong></div><div class="detail-item"><span>Channel / reference</span><strong>${esc(r.Channel)} · ${esc(r.Reference_Masked)}</strong></div>
 <div class="detail-item"><span>Counterparty group</span><strong>${esc(r.Counterparty_Alias)}</strong></div><div class="detail-item"><span>Bookkeeping status</span><strong>${esc(r.Bookkeeping_Status)}</strong></div><div class="detail-item"><span>Review flag</span><strong>${esc(r.Review_Flags)}</strong></div>
 </div><p><b>Proposed treatment:</b> ${esc(r.Proposed_Treatment)}</p><small>Provisional bookkeeping guidance only. Confirm the business purpose and supporting documents before posting.</small>`;
 $("#detail").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function exportCSV(){
 const cols=["Date","Bank_Account","Direction","Channel","Reference_Masked","Amount_INR","Counterparty_Alias","Bookkeeping_Status","Proposed_Treatment","Review_Flags"];
 const lines=[cols.join(","),...filtered.map(r=>cols.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))];
 const blob=new Blob(["\ufeff"+lines.join("\n")],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="ledgerlens-filtered-transactions.csv";a.click();URL.revokeObjectURL(url);
}
async function init(){
 try{
 const res=await fetch("data/transactions.json");if(!res.ok)throw new Error("Dataset not found");all=await res.json();
 populate($("#account"),all.map(r=>r.Bank_Account));populate($("#channel"),all.map(r=>r.Channel));
 $("#data-status").textContent=`Dataset loaded · ${all.length} records`;
 applyFilters();
 }catch(e){$("#data-status").textContent="Could not load dataset";$("#transaction-body").innerHTML=`<tr><td colspan="8">Open this project through GitHub Pages or a local web server so the JSON dataset can load.</td></tr>`}
}
["search","account","direction","channel","status"].forEach(id=>$("#"+id).addEventListener(id==="search"?"input":"change",applyFilters));
$("#reset-btn").addEventListener("click",()=>{["search","account","direction","channel","status"].forEach(id=>$("#"+id).value="");applyFilters();$("#detail").hidden=true});
$("#prev").addEventListener("click",()=>{page--;renderTable()});$("#next").addEventListener("click",()=>{page++;renderTable()});
$("#export-btn").addEventListener("click",exportCSV);
$("#transaction-body").addEventListener("click",e=>{let tr=e.target.closest("tr[data-index]");if(tr)showDetail(filtered[+tr.dataset.index])});
document.querySelectorAll("th[data-sort]").forEach(th=>th.addEventListener("click",()=>{let k=th.dataset.sort;sortDir=sortKey===k?-sortDir:1;sortKey=k;renderTable()}));
init();
