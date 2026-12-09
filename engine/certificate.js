/*CERT-START*/
/* ---------- printable certificates ----------
   Shared by every engine quest and, via build.js, by the hand-written CyberQuest.html.
   certSection(o) returns the block shown in the mission report; wireCert(o) makes it work.
   o = {quest, subtitle, team, score, total, solved, count, cats:[category names solved]}
   One A4 landscape page is printed per name, or one for the whole team if no names are given. */
const CERT_CSS=`#cqCert{display:none}
.certbox{margin-top:16px;padding:12px 14px;border:1px dashed var(--line);border-radius:10px}
.certbox textarea{width:100%;min-height:64px;margin:8px 0;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;resize:vertical}
@media print{
  @page{size:A4 landscape;margin:0}
  body.cq-printing{background:#fff!important}
  body.cq-printing>*:not(#cqCert){display:none!important}
  body.cq-printing #cqCert{display:block}
  .cert{box-sizing:border-box;width:297mm;height:209mm;padding:14mm;page-break-after:always;break-after:page;background:#fff;color:#111;font-family:Georgia,'Times New Roman',serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cert:last-child{page-break-after:auto;break-after:auto}
  .cert .frame{box-sizing:border-box;height:100%;border:3px solid var(--cert,#1f9d55);outline:1px solid var(--cert,#1f9d55);outline-offset:-9px;padding:12mm 18mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center}
  .cert .brand{font:700 13pt ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3em;color:#222}
  .cert h1{font-size:34pt;margin:2mm 0 0;font-weight:400;letter-spacing:.04em;color:#111}
  .cert .small{font-size:13pt;color:#444;margin:0}
  .cert .who{font-size:30pt;font-weight:700;margin:2mm 0;border-bottom:1px solid #999;padding:0 12mm 2mm;color:#111}
  .cert .what{font-size:15pt;margin:0;line-height:1.5;color:#222}
  .cert .skills{font-size:11.5pt;color:#444;margin:0;max-width:220mm}
  .cert .sig{display:flex;gap:30mm;width:100%;justify-content:center;font-size:11pt;color:#444}
  .cert .sig div{border-top:1px solid #777;padding-top:2mm;min-width:65mm}
  .cert .foot{font:9pt ui-monospace,Menlo,Consolas,monospace;color:#666}
}`;
function certNames(text){return String(text||'').split(/[\n,]+/).map(s=>s.trim()).filter(Boolean).slice(0,60)}
function certPages(o,names){
  const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const people=names.length?names:[o.team];
  const perfect=o.solved===o.count;
  return people.map(n=>`<div class="cert"><div class="frame">
    <div class="brand">CYBERQUEST</div>
    <div><h1>Certificate of Achievement</h1><p class="small">This is to certify that</p></div>
    <div><div class="who">${e(n)}</div>${names.length?`<p class="small">of team <b>${e(o.team)}</b></p>`:''}</div>
    <p class="what">took on <b>${e(o.quest)}</b>${o.subtitle?` (${e(o.subtitle)})`:''}<br>
      capturing <b>${o.solved}</b> of ${o.count} flags and scoring <b>${o.score}</b> of ${o.total} points${perfect?'<br><b>🏆 Perfect score</b>':''}</p>
    ${o.cats.length?`<p class="skills">Skills practised: ${o.cats.map(e).join(' · ')}</p>`:''}
    <div class="sig"><div>Date: ${e(date)}</div><div>Host</div></div>
    <div class="foot">Everything in CyberQuest is simulated, fictional and legal · keep learning with CyberLearn</div>
  </div></div>`).join('');
}
function certSection(o){
  if(!o.solved)return '';
  return `<div class="certbox"><b>🎓 Certificates</b>
    <p class="lead" style="font-size:13px;margin:4px 0 0">Print a certificate for the team, or one each: type one name per line. Names are only used for printing and are not saved.</p>
    <textarea id="certNames" aria-label="Names for certificates" placeholder="Leave blank for one team certificate"></textarea>
    <button class="btn sec" id="certPrint">🖨 Print certificates</button></div>`;
}
function wireCert(o){
  const b=document.getElementById('certPrint');if(!b)return;
  if(!document.getElementById('cqCertStyle')){const st=document.createElement('style');st.id='cqCertStyle';st.textContent=CERT_CSS;document.head.appendChild(st)}
  b.onclick=()=>{
    let box=document.getElementById('cqCert');
    if(!box){box=document.createElement('div');box.id='cqCert';document.body.appendChild(box)}
    box.innerHTML=certPages(o,certNames(document.getElementById('certNames').value));
    const acc=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();if(acc)box.style.setProperty('--cert',acc);
    document.body.classList.add('cq-printing');
    const done=()=>{document.body.classList.remove('cq-printing');window.removeEventListener('afterprint',done)};
    window.addEventListener('afterprint',done);
    window.print();
  };
}
/*CERT-END*/
