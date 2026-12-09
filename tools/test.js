#!/usr/bin/env node
/* Loads each built quest in headless Chromium, then:
   1. submits every flag via the real UI and checks it is accepted (and a wrong flag is rejected)
   2. checks hint costs, persistence, no console errors
   Extra per-quest checks live in tools/checks/<id>.js */
let ok_report;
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
    await page.evaluate(()=>closeModal());
    const score=await page.textContent('#hScore');
    if(+score!==total){console.log('  ✗ score',score,'expected',total);bad++}
    const chk=path.join(__dirname,'checks',q.id+'.js');
    if(fs.existsSync(chk)){const r=await require(chk)(page,q,H);bad+=r||0}
    if(errs.length){console.log('  ✗ browser errors:\n   '+errs.join('\n   '));bad++}
    console.log((bad?'FAIL':'PASS')+'  '+q.id+'  ('+q.challenges.length+' challenges, '+total+' pts)');fail+=bad;await page.close();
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
  /* activities: the role quiz (activities/roles.html) */
  if(!only.length||only.includes('roles')){
    const page=await browser.newPage();const errs=[];let bad=0;const no=m=>{console.log('  ✗ '+m);bad++};
    page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    const url='file://'+path.resolve(__dirname,'../docs/cyberquest-roles.html');
    await page.goto(url);
    if(!(await page.title()).includes('Which Cyber Role'))no('unexpected page title');
    if(!(await page.$('a.back[href="index.html"]')))no('no link back to the CyberQuest landing page');
    if(!(await page.$('.sitebar nav a.on[href="cyberquest-roles.html"]')))no('the role quiz is not highlighted in the site bar');
    const {roles,qs}=await page.evaluate(()=>({roles:Object.fromEntries(Object.entries(ROLES).map(([k,r])=>[k,{name:r.name,lesson:r.lesson[0],quest:r.quest[0]}])),qs:QS.map(q=>q.o.map(o=>o[1]))}));
    const learnDocs=path.resolve(__dirname,'../../CyberLearn/docs');
    for(const [id,r] of Object.entries(roles)){
      if(!fs.existsSync(path.resolve(__dirname,'../docs',r.quest)))no(id+': quest page does not exist '+r.quest);
      if(fs.existsSync(learnDocs)&&!fs.existsSync(path.join(learnDocs,r.lesson)))no(id+': CyberLearn has no page '+r.lesson);
    }
    if(qs.some(o=>o.length!==4))no('every question needs four options');
    /* every role must be reachable: answer each question with the option that favours it most */
    for(const [id,r] of Object.entries(roles)){
      await page.goto(url);await page.click('#startBtn');
      for(const o of qs){const best=o.reduce((b,w,i)=>(w[id]||0)>(o[b][id]||0)?i:b,0);await page.click(`#qOpts .opt[data-i="${best}"]`)}
      const top=await page.textContent('#topRole');
      if(top!==r.name)no(`answers favouring ${r.name} gave ${top}`);
      if((await page.$$('#result .mini[data-role]')).length!==2)no('result should suggest two more roles');
      if(!(await page.$(`#result a[href="../CyberLearn/${r.lesson}"]`))||!(await page.$(`#result a[href="${r.quest}"]`)))no(id+': result does not link to its lesson and quest');
    }
    /* back button keeps earlier answers */
    await page.goto(url);await page.click('#startBtn');await page.click('#qOpts .opt[data-i="2"]');await page.click('#prevBtn');
    if((await page.textContent('#qNum'))!=='Question 1 of '+qs.length||!(await page.$('#qOpts .opt[data-i="2"][aria-pressed="true"]')))no('back button did not return to question 1 with its answer');
    /* last result is remembered on reload; browse all roles */
    await page.reload();
    if(!(await page.textContent('#lastResult')).includes('Last time on this device'))no('last result is not remembered');
    await page.click('#allBtn');
    if((await page.$$('#allRoles .mini[data-role]')).length!==Object.keys(roles).length)no('browse all roles does not list every role');
    await page.setViewportSize({width:390,height:800});await page.click('#startBtn2');
    const w=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);if(w[0]>w[1]+1)no('does not fit a phone screen ('+w+')');
    const idx=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
    if(!idx.includes('href="cyberquest-roles.html"'))no('landing page does not link to the role quiz');
    if(errs.length)no('browser errors:\n   '+errs.join('\n   '));
    console.log((bad?'FAIL':'PASS')+'  roles  (quiz, '+Object.keys(roles).length+' roles, '+qs.length+' questions)');fail+=bad;await page.close();
  }
  await browser.close();process.exit(fail?1:0);
})();
