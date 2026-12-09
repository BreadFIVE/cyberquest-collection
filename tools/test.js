#!/usr/bin/env node
/* Loads each built quest in headless Chromium, then:
   1. submits every flag via the real UI and checks it is accepted (and a wrong flag is rejected)
   2. checks hint costs, persistence, no console errors
   Extra per-quest checks live in tools/checks/<id>.js */
let ok_report;

/* printable certificates: the report offers them, one page per name, print view shows only the certificates */
async function checkCert(page,label,expect){
  let bad=0;const no=m=>{console.log('  ✗ '+label+': '+m);bad++};
  if(!(await page.$('#certPrint')))return no('mission report has no certificate button'),bad;
  await page.fill('#certNames','Ada Lovelace\nAlan <Turing>');
  await page.evaluate(()=>{window.print=()=>{const b=document.body;window.__printed={on:b.classList.contains('cq-printing'),pages:document.querySelectorAll('#cqCert .cert').length,text:document.querySelector('#cqCert').innerText,html:document.querySelector('#cqCert').innerHTML}}});
  await page.click('#certPrint');
  const p=await page.evaluate(()=>window.__printed);
  if(!p||!p.on)return no('print was not started in certificate mode'),bad;
  if(p.pages!==2)no('expected one certificate per name, got '+p.pages);
  for(const t of ['Certificate of Achievement','Ada Lovelace','TestTeam',expect.quest,expect.score+' of '+expect.total+' points',expect.flags+' of '+expect.count+' flags'])if(!p.text.includes(t))no('certificate is missing "'+t+'"');
  if(p.html.includes('<Turing>'))no('names are not escaped');
  await page.emulateMedia({media:'print'});
  const vis=await page.evaluate(()=>[...document.body.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.id||e.className));
  if(vis.length!==1||vis[0]!=='cqCert')no('print view should show only the certificates, shows: '+vis.join(', '));
  await page.emulateMedia({media:null});
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  if(await page.evaluate(()=>document.body.classList.contains('cq-printing')))no('page stays in certificate mode after printing');
  await page.fill('#certNames','');await page.click('#certPrint');
  const t=await page.evaluate(()=>window.__printed);
  if(t.pages!==1||!t.text.includes('TestTeam'))no('a blank name list should print one team certificate');
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  return bad;
}
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const H=require('./helpers');
const only=process.argv.slice(2);
(async()=>{
  const browser=await chromium.launch();let fail=0;
  const files=fs.readdirSync(path.join(__dirname,'../quests')).filter(f=>f.endsWith('.js')&&!f.endsWith('.widgets.js')).sort();
  for(const f of files){
    const q=require('../quests/'+f)(H);if(only.length&&!only.includes(q.id))continue;
    const page=await browser.newPage();const errs=[];
    page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    await page.goto('file://'+path.resolve(__dirname,'../docs/cyberquest-'+q.id+'.html'));
    await page.fill('#teamname','TestTeam');await page.click('#startbtn');
    const total=q.challenges.reduce((a,c)=>a+c.pts,0);let bad=0;
    for(const h of ['index.html','cyberquest-lockdown.html','../CyberLearn/'])if(!(await page.$(`.sitebar nav a[href="${h}"]`))){console.log('  ✗ site bar has no link to',h);bad++}
    if(!(await page.$('a.back[href="index.html"]'))){console.log('  ✗ no link back to the CyberQuest landing page');bad++}
    const learn='../CyberLearn/'+(q.learn||q.id+'.html');
    if(!(await page.$(`a.back[href="${learn}"]`))){console.log('  ✗ no link to the CyberLearn lesson',learn);bad++}
    const learnDocs=path.resolve(__dirname,'../../CyberLearn/docs');   // checked when CyberLearn is cloned next to this repo
    if(fs.existsSync(learnDocs)&&!fs.existsSync(path.join(learnDocs,learn.slice('../CyberLearn/'.length)))){console.log('  ✗ CyberLearn has no page',learn);bad++}
    for(const c of q.challenges){
      await page.evaluate(id=>openChallenge(id),c.id);
      await page.fill('#flagIn','CTF{definitely_wrong}');await page.click('#flagGo');
      if(!(await page.textContent('#flagMsg')).includes('Not quite')){console.log('  ✗ wrong flag not rejected',c.id);bad++}
      const flags=[].concat(c.flag);
      await page.fill('#flagIn',flags[flags.length-1].toUpperCase());await page.click('#flagGo');
      const msg=await page.textContent('#flagMsg');
      if(!msg.includes('Correct')){console.log('  ✗',c.id,'rejected its own flag:',msg);bad++}
      await page.evaluate(()=>closeModal());
    }
    await page.waitForTimeout(1500);                       // the 'all solved' report popup fires after 1.2s
    ok_report=await page.evaluate(()=>document.querySelector('#mbox').dataset.report==='1'&&!document.querySelector('#modal').classList.contains('hidden'));
    if(!ok_report){console.log('  ✗ expected the mission report to appear after the final flag');bad++}
    else bad+=await checkCert(page,q.id,{quest:'CyberQuest: '+q.name,score:total,total,flags:q.challenges.length,count:q.challenges.length});
    await page.evaluate(()=>closeModal());
    const score=await page.textContent('#hScore');
    if(+score!==total){console.log('  ✗ score',score,'expected',total);bad++}
    const chk=path.join(__dirname,'checks',q.id+'.js');
    if(fs.existsSync(chk)){const r=await require(chk)(page,q,H);bad+=r||0}
    if(errs.length){console.log('  ✗ browser errors:\n   '+errs.join('\n   '));bad++}
    console.log((bad?'FAIL':'PASS')+'  '+q.id+'  ('+q.challenges.length+' challenges, '+total+' pts)');fail+=bad;await page.close();
  }
  /* the hand-written day-event page: the build keeps its certificate code in step with the engine */
  if(!only.length||only.includes('original')){
    const page=await browser.newPage();const errs=[];let bad=0;
    page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    await page.goto('file://'+path.resolve(__dirname,'../docs/CyberQuest.html'));
    await page.fill('#teamname','TestTeam');await page.click('#startbtn');
    const info=await page.evaluate(()=>{const c=DATA[0];S.solved[c.id]={pts:c.pts,t:Date.now()};save();updateHeader();showReport(false);return {pts:c.pts,count:DATA.length,total:total()}});
    const src=fs.readFileSync(path.resolve(__dirname,'../docs/CyberQuest.html'),'utf8'),eng=fs.readFileSync(path.resolve(__dirname,'../engine/certificate.js'),'utf8').trim();
    if(!src.includes(eng)){console.log('  ✗ CyberQuest.html certificate code differs from engine/certificate.js (run npm run build)');bad++}
    bad+=await checkCert(page,'original',{quest:'CyberQuest',score:info.pts,total:info.total,flags:1,count:info.count});
    if(errs.length){console.log('  ✗ browser errors:\n   '+errs.join('\n   '));bad++}
    console.log((bad?'FAIL':'PASS')+'  original  (certificates)');fail+=bad;await page.close();
  }
  /* team adventures (adventures/<id>.html, copied into docs/ by build.js) */
  if(!only.length||only.includes('lockdown')){
    const page=await browser.newPage();const errs=[];let bad=0;const no=m=>{console.log('  ✗ '+m);bad++};
    page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    await page.goto('file://'+path.resolve(__dirname,'../docs/cyberquest-lockdown.html'));
    if(await page.title()!=='CyberQuest: Lockdown')no('unexpected page title');
    if(!(await page.$('a.back[href="index.html"]')))no('no link back to the CyberQuest landing page');
    if(!(await page.$('a[href="../CyberLearn/blueteam.html#incident-response"]')))no('no link to the CyberLearn incident response lesson');
    await page.fill('#teamname','TestTeam');await page.click('#startbtn');
    let acts=0;
    for(let n=0;n<20&&!(await page.$('#again'));n++){
      await page.click('#tab-story .ch:not([disabled])');acts++;
      await page.click('#next');
    }
    if(acts!==7)no('expected 7 acts before the ending, played '+acts);
    if(!(await page.$('#again')))no('never reached an ending');
    await page.reload();
    if(!(await page.textContent('#welcome')).includes('Resume TestTeam'))no('progress was not saved');
    const idx=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
    for(const f of ['index.html','CyberQuest.html','cyberquest-lockdown.html']){const h=fs.readFileSync(path.join(__dirname,'../docs/',f),'utf8');if((h.match(/class="sitebar"/g)||[]).length!==1)no(f+' should have exactly one site bar')}
    if(!(await page.$('.sitebar nav a.on[href="cyberquest-lockdown.html"]')))no('Lockdown is not highlighted in the site bar');
    if(!idx.includes('href="cyberquest-lockdown.html"'))no('landing page does not link to Lockdown');
    if(errs.length)no('browser errors:\n   '+errs.join('\n   '));
    console.log((bad?'FAIL':'PASS')+'  lockdown  (team adventure, '+acts+' acts)');fail+=bad;await page.close();
  }
  await browser.close();process.exit(fail?1:0);
})();
