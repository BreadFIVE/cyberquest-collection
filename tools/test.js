#!/usr/bin/env node
/* Loads each built quest in headless Chromium, then:
   1. submits every flag via the real UI and checks it is accepted (and a wrong flag is rejected)
   2. checks hint costs, persistence, no console errors
   Extra per-quest checks live in tools/checks/<id>.js */
let ok_report;
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const H=require('./helpers');
const only=process.argv.slice(2);
const ADV=JSON.parse(fs.readFileSync(path.join(__dirname,'../adventures/adventures.json'),'utf8'));
/* evaluate an adventure's story file outside the page to read its acts, endings and default (timed-out) choices */
const story=id=>new Function('S',fs.readFileSync(path.join(__dirname,'../adventures/'+id+'.js'),'utf8')+'\n;return {ACTS,ENDS};')(null);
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
    if(await page.$('.sitebar nav a[href^="cyberquest-"]')){console.log('  ✗ site bar should not link to the team adventures');bad++}
    for(const h of ['index.html','../CyberLearn/'])if(!(await page.$(`.sitebar nav a[href="${h}"]`))){console.log('  ✗ site bar has no link to',h);bad++}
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
    await page.evaluate(()=>closeModal());
    const score=await page.textContent('#hScore');
    if(+score!==total){console.log('  ✗ score',score,'expected',total);bad++}
    const chk=path.join(__dirname,'checks',q.id+'.js');
    if(fs.existsSync(chk)){const r=await require(chk)(page,q,H);bad+=r||0}
    if(errs.length){console.log('  ✗ browser errors:\n   '+errs.join('\n   '));bad++}
    console.log((bad?'FAIL':'PASS')+'  '+q.id+'  ('+q.challenges.length+' challenges, '+total+' pts)');fail+=bad;await page.close();
  }
  /* team adventures (adventures/engine.html + adventures/<id>.js, built into docs/ by build.js) */
  const idx=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
  for(const a of ADV){
    if(only.length&&!only.includes(a.id))continue;
    const ctx=await browser.newContext(),page=await ctx.newPage();const errs=[];let bad=0;const no=m=>{console.log('  ✗ '+m);bad++};   // own context: file:// pages otherwise share localStorage
    page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    const {ACTS,ENDS}=story(a.id);
    ACTS.forEach((x,k)=>{if(x.act!==k+1)no(`act ${k+1} is numbered ${x.act}`);if(!x.choices[x.dflt])no(`act ${x.act}: no default choice`);else if(x.choices[x.dflt].lock)no(`act ${x.act}: the timed-out default choice can be locked`)});
    await page.goto('file://'+path.resolve(__dirname,'../docs/cyberquest-'+a.id+'.html'));
    await page.evaluate(()=>localStorage.clear());await page.reload();
    if(await page.title()!=='CyberQuest: '+a.name)no('unexpected page title');
    if(!(await page.$('a.back[href="index.html"]')))no('no link back to the CyberQuest landing page');
    if(!(await page.$(`a.back[href="${a.learn}"]`)))no('no link to the CyberLearn lesson '+a.learn);
    const learnDocs=path.resolve(__dirname,'../../CyberLearn/docs');   // checked when CyberLearn is cloned next to this repo
    if(fs.existsSync(learnDocs)){const [f,anchor]=a.learn.slice('../CyberLearn/'.length).split('#');const lp=path.join(learnDocs,f);
      if(!fs.existsSync(lp))no('CyberLearn has no page '+f);else if(anchor&&!fs.readFileSync(lp,'utf8').includes(`id="${anchor}"`))no(`CyberLearn ${f} has no section #${anchor}`)}
    await page.fill('#teamname','TestTeam');await page.click('#startbtn');
    let acts=0;
    for(let n=0;n<20&&!(await page.$('#again'));n++){
      await page.click('#tab-story .ch:not([disabled])');acts++;
      await page.click('#next');
    }
    if(acts!==ACTS.length)no(`expected ${ACTS.length} acts before the ending, played ${acts}`);
    if(!(await page.$('#again')))no('never reached an ending');
    await page.reload();
    if(!(await page.textContent('#welcome')).includes('Resume TestTeam'))no('progress was not saved');
    await page.click('#resume');
    /* random playthroughs at every level: every choice must be reachable, and every ending */
    const ex=await page.evaluate(n=>{
      const q=s=>document.querySelector(s), seen={}, ends={}; let r=7, stuck=0;
      const rnd=k=>{r=(r*1103515245+12345)%2147483648;return Math.floor(r/2147483648*k)};
      for(let lv=0;lv<3;lv++){
        q('#menu').click(); q(`.seg button[data-k="level"][data-v="${lv}"]`).click(); q('#startbtn').click();
        for(let run=0;run<n;run++){
          for(let step=0;step<60&&!q('#again');step++){
            const act=q('#hAct').textContent, ch=[...document.querySelectorAll('#tab-story .ch:not([disabled])')];
            if(ch.length){ch.forEach(b=>seen[act.split('/')[0]+':'+b.dataset.i]=1);ch[rnd(ch.length)].click();continue}
            if(q('#undo')&&rnd(8)===0)q('#undo').click();else if(q('#next'))q('#next').click();else{stuck++;break}
          }
          if(!q('#again')){stuck++;break}
          ends[q('#tab-story h1').textContent]=1;
          if(run<n-1)q('#again').click();
        }
      }
      return {seen:Object.keys(seen),ends:Object.keys(ends),stuck};
    },40);
    if(ex.stuck)no('a random playthrough got stuck');
    ACTS.forEach(x=>x.choices.forEach((c,i)=>{if(!ex.seen.includes(x.act+':'+i))no(`act ${x.act} choice "${c.t}" was never available in 120 random playthroughs`)}));
    for(const k in ENDS)if(!ex.ends.includes(ENDS[k].t))no(`ending "${ENDS[k].t}" was never reached in 120 random playthroughs`);
    const h=fs.readFileSync(path.join(__dirname,'../docs/cyberquest-'+a.id+'.html'),'utf8');
    if((h.match(/class="sitebar"/g)||[]).length!==1)no('page should have exactly one site bar');
    if(/Action Fraud/i.test(h))no('mentions Action Fraud: the UK service is now Report Fraud');
    if(!(await page.$('.sitebar nav a[href="index.html"]')))no('site bar has no link to the landing page');
    if(await page.$('.sitebar nav a[href^="cyberquest-"]'))no('site bar should not link to the team adventures');
    if(!idx.includes(`href="cyberquest-${a.id}.html"`))no('landing page does not link to '+a.name);
    if(errs.length)no('browser errors:\n   '+errs.join('\n   '));
    console.log((bad?'FAIL':'PASS')+`  ${a.id}  (team adventure, ${acts} acts, ${ex.ends.length} endings reached)`);fail+=bad;await ctx.close();
  }
  if(!only.length)for(const f of ['index.html','CyberQuest.html']){const h=fs.readFileSync(path.join(__dirname,'../docs/',f),'utf8');if((h.match(/class="sitebar"/g)||[]).length!==1){console.log('  ✗ '+f+' should have exactly one site bar');fail++}}
  await browser.close();process.exit(fail?1:0);
})();
