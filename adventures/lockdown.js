/* Lockdown: a fictional college is hit by phishing-led ransomware the week before exams.
   Story data for adventures/engine.html. build.js inlines it to make docs/cyberquest-lockdown.html. */
const CFG = {
 key:"cyberquest-lockdown", caseNo:"NFC-0412",
 learnLabel:"Read: Incident response on CyberLearn",
 subtitle:"Lockdown · incident response story edition",
 hello:"Welcome, responder.",
 lead:"Northfield College is hit by ransomware the week before exams. Your team makes the calls across seven acts. Every choice changes what happens next, and some come back to bite you much later.",
 rules:["Each act gives you <b>evidence</b> and a set of <b>choices</b>. Earlier decisions <b>unlock</b> or <b>lock</b> some of them. Talk it through as a team, then decide.",
  "Four <b>hidden meters</b> track trust, data safety, cost and staff morale. They decide your ending.",
  "There's no perfect score and no single right answer, just <b>consequences</b>.",
  "After each choice, use the <b>Talk about it</b> question before moving on.",
  "Work in teams of 2–4, or play as a whole room and vote."],
 ethics:"Everything here is fictional or simulated. The attack techniques are described at a high level so you can <b>recognise and respond</b> to them. Skills for defence, not harm.",
 startLabel:"Start the incident",
 names:{trust:"Trust",data:"Data safety",cost:"Cost",morale:"Staff morale"}, inverse:["cost"],
 start:{trust:50,data:50,cost:10,morale:60}, meterNote:"Higher is better, except cost.",
 roles:[["IT / security lead","Stopping the spread, evidence"],["Head of college","Reputation, the law, the ransom"],["Comms officer","Parents, students, the press"],["Ms Patel","Being honest under pressure"]],
 pacing:[["0–5 min","Intro, teams and roles"],["5–50 min","Seven acts, about 6 minutes each with discussion"],["50–60 min","Ending, path reveal and debrief"],["Optional","Second playthrough chasing a better ending (+25 min)"]]
};
const supported = () => !!S.path[1] && (S.path[1].i === 0 || S.path[1].i === 3);

/* ---------- evidence builders ---------- */
const phishMail = () => `<div class="email"><dl>
<dt>From</dt><dd>IT Services &lt;it-support@northfield-colege.co.uk&gt;</dd><dt>To</dt><dd>All staff</dd>
<dt>Subject</dt><dd><b>URGENT: confirm your password before exam results upload</b></dd></dl>
<div class="bd"><p>Dear colleague,</p><p>Because of the new exam results system, all staff must re-confirm their login <b>today</b> or their account will be locked.</p>
<span class="fake">Confirm my account</span><p>Thanks,<br>IT Servcies</p></div>
${S.level>=1?`<div class="hover">Hovering over the button shows <span class="mono">http://northfield-exams-portal.com/login.php</span></div>`:""}</div>
${S.level>=2?`<pre class="code">Return-Path: &lt;bounce@mailer-77.example.net&gt;
Reply-To: helpdesk.northfield@freemail.example
Received: from mailer-77.example.net (203.0.113.45)
Authentication-Results: <span class="r">spf=fail</span>; <span class="r">dkim=none</span>; <span class="r">dmarc=fail</span>
WHOIS northfield-exams-portal.com: <span class="y">created 2 days ago</span></pre>`:""}`;

const ACTS = [
{ act:1, clock:"Mon 08:40", title:"The email", who:"Ms Patel + IT lead", tab:"Staff inbox",
  text:()=>[
   "It's exam season at Northfield College. Ms Patel, a science teacher, is rushing between lessons when this email lands. She clicks the button and types in her password. The page goes blank.",
   "It's exam season at Northfield College. Between lessons, Ms Patel clicks the link in this email and enters her username and password. The page reloads to the normal college homepage, which feels odd.",
   "Exam season at Northfield College. At 08:41 Ms Patel submits her credentials to the page linked below. Staff email has no multi-factor authentication. You have the message and its headers."],
  ev:phishMail,
  q:["What should Ms Patel do now?","Ms Patel has a nagging feeling. What does she do?","Ms Patel asks you, the IT lead, what to do. What do you tell her?"],
  choices:[
   {t:"Report it to IT straight away", d:["Tell someone, even if it's embarrassing","Phone the IT helpdesk and forward them the email","Report now so the account can be locked and the session revoked"], fx:{trust:10,data:20,morale:5},
    out:"IT locks Ms Patel's account within 20 minutes and warns every member of staff. The attacker had her password for less than half an hour."},
   {t:"Quietly change her password", d:["Fix it herself and tell nobody","Change the password and hope that's enough","Rotate the password but don't report it"], fx:{data:5,trust:-5}, flag:"quietReset",
    out:"The new password stops the attacker logging in again, but nobody checks what they did in the half hour they had. Nobody else is warned either."},
   {t:"Ignore it, she's busy", d:["It's probably nothing. Back to lessons","Assume the link was just broken","No report, no reset"], fx:{data:-20}, flag:"ignored",
    out:"The attacker now has a working staff login, and nobody at Northfield knows."}],
  dflt:2,
  talk:["Why do scammers try to make you panic or rush?","Which clues in the email would you check before clicking?","What do SPF, DKIM and DMARC each prove, and why did all three fail here?"] },

{ act:2, clock:"Tue 03:12", title:"Strange signs", who:"IT lead + Head of college", tab:["Staff messages","Sign-in log","Security alerts"],
  text:()=>{
   const pre = S.f.ignored ? "Nobody reported anything on Monday. " : S.f.quietReset ? "Ms Patel changed her password but told nobody. Before she did, the attacker had already set up a hidden rule copying her emails. " : "Ms Patel reported the email on Monday and her account was locked. IT is still checking what happened before that. ";
   return [pre+"On Tuesday morning, odd things start happening around the college.", pre+"Overnight, the college's sign-in records show something unusual.", pre+"The overnight alert queue has a cluster of related detections."]; },
  ev:()=>[
   `<div class="chat"><p><b>Mr Okafor, maths</b>My computer is SO slow today and a black box keeps flashing up.</p><p><b>Jade, Year 10</b>I got an email from Ms Patel's account saying I need to log in to see my exam timetable?? She never emails us.</p><p><b>Reception</b>Has anyone else been locked out? I've had to reset my password twice.</p></div>`,
   `<table class="pkt"><thead><tr><th>Time</th><th>User</th><th>From</th><th>Result</th></tr></thead><tbody>
<tr><td>Mon 08:43</td><td>s.patel</td><td>College Wi-Fi</td><td>OK</td></tr>
<tr class="hot"><td>Mon 08:47</td><td>s.patel</td><td>203.0.113.45 (VPN)</td><td>OK</td></tr>
<tr class="hot"><td>Tue 02:58</td><td>s.patel</td><td>203.0.113.45 (VPN)</td><td>OK</td></tr>
<tr class="hot"><td>Tue 03:12</td><td>admin.backup</td><td>STAFF-PC-114</td><td>OK</td></tr>
<tr><td>Tue 07:55</td><td>reception</td><td>College Wi-Fi</td><td>Failed ×3</td></tr></tbody></table>
<p class="lead" style="font-size:13px;margin:8px 0 0">admin.backup is a service account. It normally only signs in from the backup server.</p>`,
   `<table class="pkt"><thead><tr><th>Time</th><th>Sev</th><th>Alert</th></tr></thead><tbody>
<tr><td>Mon 08:47</td><td class="sev m">MED</td><td>Impossible travel: s.patel signed in from two countries 4 minutes apart</td></tr>
<tr><td>Mon 08:52</td><td class="sev m">MED</td><td>New inbox rule on s.patel: forward mail containing "exam" or "password" to an external address</td></tr>
<tr class="hot"><td>Tue 03:05</td><td class="sev h">HIGH</td><td>Office application started PowerShell on STAFF-PC-114</td></tr>
<tr class="hot"><td>Tue 03:12</td><td class="sev h">HIGH</td><td>Service account admin.backup used interactively on STAFF-PC-114</td></tr>
<tr class="hot"><td>Tue 03:40</td><td class="sev h">HIGH</td><td>STAFF-PC-114 opened file-share connections to 37 hosts in 6 minutes</td></tr></tbody></table>`],
  q:["The trail leads back to Ms Patel's account. What should the college do?","You're the head of college. IT says Ms Patel's account was the way in. What now?","You have one call to make before containment: how do you handle the account owner and the attacker's access?"],
  choices:[
   {t:"Thank Ms Patel, reset every account, turn on 2-step login", d:["She was tricked. She isn't the bad guy","Support her, reset passwords, add 2-step verification","Support the user; rotate all credentials incl. service accounts; enforce MFA"], fx:{morale:20,data:15,trust:5},
    out:"Ms Patel tells IT everything she saw, which saves hours. Two other staff admit they got the same email. Every password is reset, but the attacker already has a foothold on one PC."},
   {t:"Name and shame her at the staff briefing", d:["Make an example so it doesn't happen again","Announce who caused it, as a warning","Publicly attribute the breach to the user"], fx:{morale:-25,trust:-5,data:5}, flag:"blamed",
    out:"Ms Patel is humiliated and goes home. Staff get a message, but not the one you wanted: if you make a mistake, keep quiet."},
   {t:"Keep watching to see what the attacker wants", d:["Spy on the hacker for a bit longer","Monitor quietly before acting","Observe the intruder to gather intelligence before evicting"], fx:{data:-20}, flag:"watched",
    out:"You learn a lot about the attacker. They learn even more about your network."},
   {t:"Trace exactly what the attacker did with her login", d:["Follow the hacker's footprints and close every door","Check her mailbox, sign-ins and anything the account touched","Full scoping from the early report: revoke sessions, kill the mail rule, rotate admin.backup"], fx:{data:25,trust:5,morale:10}, flag:"traced",
    lock:()=> took(1,0) ? null : "Locked: nobody reported the email in Act 1, so IT doesn't know where to start", unlock:"Unlocked: Ms Patel reported it in Act 1",
    out:"Because Ms Patel reported it so fast, IT can follow every step the attacker took: the mailbox rule, the 3am sign-in, the stolen service account. All of it is shut down, but ransomware had already been planted on one PC."}],
  dflt:2,
  talk:["Why might someone be scared to admit they clicked a link?","What does a normal sign-in look like, and what made these ones odd?","How would you tell lateral movement apart from normal admin activity?"] },

{ act:3, clock:"Wed 07:50", title:"The lock", who:"IT lead", tab:"Every staff screen",
  enter(){ if(S.f.watched) S.f.backupsHit = true; },
  text:()=>{
   const x = S.f.watched ? " While you were watching, the attacker reached the backup server too." : "";
   return ["Staff arrive to find every computer showing the same message. Students can't open their coursework. Exams start on Monday."+x,
           "Overnight, files on the main file server and the student records system were scrambled. A ransom note is on every screen. Exams start on Monday."+x,
           "Ransomware detonated at 05:30 across the file server, the student information system and around 60 staff endpoints. The on-site backup server is still joined to the domain. Exams start Monday."+x]; },
  ev:()=>{
   const note = `<div class="ransom"><strong>NORTHFIELD COLLEGE: YOUR FILES ARE ENCRYPTED.</strong><br><br>We have also copied your student records. Visit our chat portal within 72 hours or everything is published.<br><br>Do not contact the police. Do not try to restore.<br>— NIGHTJAR</div>`;
   const sys = `<table class="pkt"><thead><tr><th>System</th><th>Status</th></tr></thead><tbody>
<tr class="hot"><td>File server (coursework)</td><td>Encrypted</td></tr><tr class="hot"><td>Student records</td><td>Encrypted</td></tr><tr><td>Email</td><td>Working</td></tr>
<tr${S.f.backupsHit?' class="hot"':''}><td>On-site backup server</td><td>${S.f.backupsHit?"Encrypted":"Online, still on the network"}</td></tr>
<tr><td>Cloud backup (Sunday copy)</td><td>Safe, offline</td></tr></tbody></table>`;
   const tech = `<pre class="code">Extension: .njr    Note: READ_ME_NORTHFIELD.txt
Patient zero: STAFF-PC-114 (s.patel session)
Endpoints still encrypting: <span class="r">~14 and rising</span>
Memory on infected hosts: <span class="y">not yet captured</span></pre>`;
   return [note, note+sys, note+sys+tech][S.level]; },
  q:["What's the first thing the college should do?","You can only do one thing first. What is it?","Choose your containment strategy."],
  choices:[
   {t:"Unplug infected computers from the network, but leave them on", d:["Keep it from spreading, like keeping a sick person away from others","Disconnect affected systems and cut off the backups","Isolate hosts at the network, keep them powered for memory forensics, sever the backup server"], fx:{data:20,cost:10},
    out:"The spread stops within the hour. Lessons go back to pen and paper. Because the machines stayed on, investigators can later work out exactly what was taken."},
   {t:"Switch everything off and start rebuilding now", d:["Turn it all off and on again","Power down everything and rebuild from scratch","Hard power-off everything and start reimaging"], fx:{data:5,cost:15}, flag:"noEvidence",
    out:"The spread stops, but the evidence in the computers' memory is gone. Nobody will ever be able to say for certain what the attacker stole."},
   {t:"Keep things running so exam prep isn't disrupted", d:["Exams matter most. Carry on","Keep core systems up while you investigate","Prioritise availability and contain selectively later"], fx:{data:-25}, flag:"backupsHit",
    out:"By lunchtime the encryption reaches the on-site backup server. The only clean copy left is Sunday's cloud backup."},
   {t:"Block the attacker's routes using what you learned", d:["You watched them, so you know where they go","Cut off the exact accounts and machines you saw them use","Targeted containment from observed TTPs: block C2, disable the account, isolate the 37 hosts"], fx:{data:20,cost:5},
    lock:()=> S.f.watched ? null : "Locked: you'd only know their routes if you had watched the attacker in Act 2", unlock:"Unlocked: you watched the attacker in Act 2",
    out:"Watching was risky, but it pays off here: every route the attacker used is cut off within minutes. The backup server was already lost, though."}],
  dflt:2,
  talk:["Why not just turn everything off?","Why would you keep infected computers switched on?","What evidence exists only in memory, and why does it matter when you're working out what was stolen?"] },

{ act:4, clock:"Wed 13:00", title:"The ransom", who:"Head of college", tab:["NIGHTJAR chat portal","Chat portal + options","Chat portal + briefing"],
  text:()=>["The head of college opens the attackers' chat portal. They want money, and they've sent \"proof\" that they have student data.",
            "NIGHTJAR's chat portal sets out their demand and a sample of stolen records. The governors want a decision by this afternoon.",
            "NIGHTJAR has opened negotiations through their portal and posted proof-of-life data. Your insurer, the governors and the police liaison all want a recommendation."],
  ev:()=>{
   const chat = `<div class="chat"><p class="them"><b>NIGHTJAR</b>We have 4 GB of your student records. Here is a sample.</p>
<p class="them"><b>NIGHTJAR</b>Name: <span class="redact">Xxxxxx Xxxxx</span> · DOB: <span class="redact">00/00</span>/2009 · Medical notes: <span class="redact">xxxxxxxxxx</span></p>
<p class="them"><b>NIGHTJAR</b>Price: £250,000 in cryptocurrency. After 48 hours the price doubles.</p></div>`;
   const opts = `<table class="pkt"><thead><tr><th>Option</th><th>What you know</th></tr></thead><tbody>
<tr><td>Refuse and restore</td><td>${S.f.backupsHit?"Only Sunday's cloud copy is clean: about 3 weeks to rebuild":"Clean backups: about 5 days to rebuild"}</td></tr>
<tr><td>Stall them</td><td>Insurer's negotiator can buy time, but the criminals may leak a sample to add pressure</td></tr>
<tr><td>Pay</td><td>£250,000. No guarantee the key works or the data is deleted</td></tr></tbody></table>`;
   const legal = `<pre class="code">NCSC / NCA: paying does not guarantee decryption or deletion,
  and payers are often targeted again
Insurer: will not cover payments to sanctioned groups
NIGHTJAR sanctions status: <span class="y">unconfirmed</span></pre>`;
   return [chat, chat+opts, chat+opts+legal][S.level]; },
  q:["Should the college pay?","Pay, stall or refuse?","Make the call on the ransom."],
  choices:[
   {t:"Refuse to pay and restore from backups", d:["Don't reward the criminals","Refuse, and rebuild from the clean backup","Refuse; restore from offline backup; keep the chat logs for police"], fx:{trust:5,cost:10}, slow:true,
    out:"NIGHTJAR goes quiet. Rebuilding is slow and dull, but the college stays in control."},
   {t:"Keep them talking to buy time", d:["Chat to them to slow things down","Let the insurer's negotiator stall","Engage a professional negotiator, no commitment to pay"], fx:{cost:5}, flag:"stalled",
    out:"The negotiator buys three extra days. NIGHTJAR gets impatient and threatens to post a sample online."},
   {t:"Pay the ransom", d:["Make the problem go away fast","Pay and hope they keep their word","Pay for the decryptor and a deletion promise"], fx:{cost:40,data:-10}, flag:"paid",
    out:"The money goes. A decryption tool arrives. It is very slow, and there's no way to check whether the stolen data has really been deleted."},
   {t:"Refuse, and hand full evidence to the police and NCSC", d:["Help catch them, not just escape them","Give investigators everything you saved in Act 3","Refuse; share memory captures, IOCs and chat logs with NCA/NCSC"], fx:{trust:10,cost:10}, slow:true, flag:"police",
    lock:()=> (took(3,0)||took(3,3)) ? null : S.f.noEvidence ? "Locked: the evidence was wiped when everything was switched off in Act 3" : "Locked: the attack was never properly contained in Act 3, so there's no clean evidence",
    unlock:"Unlocked: you kept the evidence safe in Act 3",
    out:"Investigators use your evidence to link NIGHTJAR to attacks on other schools. The college is thanked publicly for helping."}],
  dflt:1,
  talk:["Is paying a ransom like paying a bully to leave you alone?","Who else is affected when organisations pay ransoms?","How do sanctions and cyber insurance change the ransom decision?"] },

{ act:5, clock:"Thu 09:00", title:"Telling people", who:"Comms officer + Head", tab:["Messages","Messages + who to tell","Messages + legal duties"],
  enter(){ if(S.f.blamed){ S.m.data = clamp(S.m.data-10); S.event = "A finance assistant finally admits she clicked a similar email last week. After what happened to Ms Patel, she was too scared to say. The attacker used her login too."; } },
  text:()=>["Parents are asking questions online, and a local journalist has been in touch. The college has to decide what to say.",
            "Families, staff and the local paper all want answers. Someone has to decide who is told what, and when.",
            "The college became aware of a personal data breach on Wednesday at 07:50. Stakeholders are asking questions and the press has a deadline."],
  ev:()=>{
   const msgs = `<div class="chat"><p><b>Parent WhatsApp group</b>Does anyone know why Northfield's website is down? My son says nobody can open their coursework.</p><p><b>Posted on social media</b>heard northfield got hacked?? is our data out there</p></div>
<div class="email" style="margin-top:10px"><dl><dt>From</dt><dd>news@northfield-gazette.example</dd><dt>Subject</dt><dd><b>Request for comment by 4pm</b></dd></dl><div class="bd"><p>We've been told student data was stolen from the college. Can you confirm?</p></div></div>`;
   const who = `<table class="pkt"><thead><tr><th>Who</th><th>Why they need to know</th></tr></thead><tbody>
<tr><td>Students and parents</td><td>Their data may be out there</td></tr><tr><td>Staff</td><td>Can't teach without knowing the plan</td></tr>
<tr><td>Police (Report Fraud)</td><td>It's a crime</td></tr><tr><td>ICO</td><td>Data protection regulator</td></tr><tr><td>Exam boards</td><td>Exams may be affected</td></tr></tbody></table>`;
   const law = `<pre class="code">UK GDPR Art. 33: notify the ICO within <span class="y">72 hours</span> of becoming aware
  Aware: Wed 07:50  →  deadline: <span class="r">Sat 07:50</span>
UK GDPR Art. 34: tell affected people without undue delay
  if the breach is likely to result in a high risk to them
${S.f.noEvidence?'Forensics: <span class="r">cannot confirm scope of theft</span>':'Forensics: <span class="g">~4 GB of student records exfiltrated</span>'}</pre>`;
   return [msgs, msgs+who, msgs+who+law][S.level]; },
  q:["What should the college tell people?","What do you say, and when?","Decide your disclosure strategy."],
  choices:[
   {t:"Tell everyone the truth now, and report it", d:["Be honest, even when it's scary","Write to every family, brief staff, report to police and the ICO","Proactive disclosure: ICO notification, Art. 34 letters, police, press statement"], fx:{trust:20,morale:5},
    out:"Parents are worried but grateful to hear it from the college first. The Gazette runs the college's statement alongside the story."},
   {t:"Wait until you know exactly what was taken", d:["Don't worry people until you're sure","Hold off until the investigation is finished","Delay notification until scope is confirmed"], fx:{trust:-10}, flag:"waited",
    out:"While you wait, the 72-hour reporting deadline passes. The Gazette runs the story without the college's side of it."},
   {t:"Call it a \"technical issue\"", d:["Keep it vague so nobody panics","Say it's a system fault and nothing more","Issue a holding statement that avoids the word breach"], fx:{trust:-25}, flag:"coverup",
    out:"Students know it isn't a technical issue: they've seen the ransom note. Screenshots spread, and the Gazette's headline is \"College hid hack\"."},
   {t:"Tell families exactly what was taken, and how to stay safe", d:["Tell people the facts, plus what to watch out for","Name the exact data stolen and the scams to expect","Specific Art. 34 notice with the confirmed data categories and protective advice"], fx:{trust:25,morale:5}, flag:"precise",
    lock:()=> S.f.noEvidence ? "Locked: without the evidence from Act 3, nobody knows what was taken" : took(3,2) ? "Locked: the attack was never properly investigated in Act 3" : null,
    unlock:"Unlocked: the Act 3 evidence shows exactly what was taken",
    out:"Families get a clear letter: what was taken, and the scams to look out for. When the scam calls start, parents already know the trick."}],
  dflt:1,
  talk:["Would you rather hear bad news early or late? Why?","Who needs to be told, and in what order?","Where is the line between confirmed facts and speculation in a breach notice?"] },

{ act:6, clock:"Next Mon 08:30", title:"Exam day", who:"Head + IT lead", tab:["IT status board","Restore status","Restore and persistence check"],
  enter(){
   const ev = [];
   if(S.f.paid){ S.m.morale = clamp(S.m.morale-5); ev.push("The decryption tool corrupted about one in five files. Some coursework is gone for good."); }
   if(S.f.stalled){ S.m.data = clamp(S.m.data-10); S.m.trust = clamp(S.m.trust-5); ev.push("NIGHTJAR got bored of waiting and posted 50 student records on their leak site over the weekend."); }
   if(ev.length) S.event = ev.join(" "); },
  text:()=>["The first exam starts at 9:00. IT has brought most systems back, but hasn't finished checking that the attacker is really gone.",
            "First exam at 9:00. Most systems are restored from backup, but nobody has confirmed they're clean.",
            "First paper at 09:00. Systems are restored from the Sunday snapshot. Persistence checks are incomplete."],
  ev:()=>{
   const reset = supported();
   const board = `<ul class="check"><li>Exam registers <span class="ok">on paper ✔</span></li><li>Wi-Fi and printers <span class="ok">working ✔</span></li>
<li>Staff PCs rebuilt <span class="mid">40 of 120</span></li><li>Checked for the attacker's way back in <span class="no">not yet ✘</span></li></ul>`;
   const tech = `<pre class="code">Restore point: Sun snapshot (before initial access Mon 08:41)
admin.backup credential rotated: ${reset?'<span class="g">YES</span>':'<span class="r">NO</span>'}
s.patel mailbox rules removed:   ${S.f.ignored||S.f.quietReset?'<span class="r">NO</span>':'<span class="g">YES</span>'}
EDR coverage on rebuilt hosts:   <span class="y">33%</span></pre>`;
   return [board, board, board+tech][S.level]; },
  q:["How should the college run exams today?","What's the plan for exam day?","Decide how to bring the network back."],
  choices:[
   {t:"Run exams on paper and keep the network offline until it's checked", d:["Slow and old-fashioned, but safe","Paper today, reconnect after checks","Keep the network segmented until persistence is cleared"], fx:{trust:5,morale:5,cost:5},
    out:"Exams run on paper. It's a bit chaotic, but every student sits their paper on time."},
   {t:"Switch the restored network back on now", d:["Everything's back, so let's use it","Reconnect so exams run as normal","Reconnect now and finish verification in parallel"], dyn:true,
    out:""},
   {t:"Postpone exams for a week", d:["Wait until everything is definitely fixed","Delay a week and apply to the exam boards","Postpone and request special consideration"], fx:{trust:-10,morale:-5,cost:5}, flag:"postponed",
    out:"Exam boards agree to special arrangements, but students who were ready are now stressed and annoyed."},
   {t:"Reconnect only the checked machines; paper for the rest", d:["Use the safe computers, keep the rest switched off","Bring back what's verified, keep the rest offline","Phased reconnection of verified hosts only"], fx:{trust:5,morale:10},
    lock:()=> supported() ? null : "Locked: the attacker's accounts were never reset in Act 2, so no machine counts as checked", unlock:"Unlocked: you reset every account in Act 2",
    out:"The exam hall runs on clean machines and the rest stays dark. It's the smoothest exam day anyone could have hoped for."}],
  dflt:2,
  talk:["Is it ever right to delay something important to stay safe?","What's the difference between \"restored\" and \"checked\"?","How would you verify persistence is gone before reconnecting?"] },

{ act:7, clock:"One month later", title:"Lessons learned", who:"Everyone (governors' meeting)", tab:["Proposals","Review findings","Incident timeline"],
  text:()=>["The governors have found £40,000 to stop this happening again. You can only afford one of these plans.",
            "The incident review is finished. The governors have £40,000 and three proposals on the table.",
            "Post-incident review complete. £40,000 budget, three proposals. Choose the one that addresses root cause."],
  ev:()=>{
   const pitch = `<div class="pitch"><div><b>Plan A: People and basics</b>2-step login for everyone, phishing training each term, and a no-blame rule for reporting mistakes.</div>
<div><b>Plan B: Shiny tool</b>An AI-powered security product that promises to stop all attacks.</div>
<div><b>Plan C: Zero tolerance</b>Staff who click a phishing email get a formal warning.</div></div>`;
   const causes = [["No 2-step login on staff email", true],["Report delayed or never made", S.f.ignored||S.f.quietReset],["Staff afraid to admit mistakes", S.f.blamed],["Backups reachable from the network", S.f.backupsHit||true],["Evidence lost during response", S.f.noEvidence]].filter(x=>x[1]);
   const find = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Root cause found</th></tr></thead><tbody>${causes.map(c=>`<tr><td>${c[0]}</td></tr>`).join("")}</tbody></table>`;
   const tl = S.path.map((p,k)=>`${ACTS[k].clock.padEnd(16)}${ACTS[k].choices[p.i].t}${p.to?" (timed out)":""}`).join("\n");
   const line = `<pre class="code">${esc(tl)}</pre>`;
   return [pitch, pitch+find, pitch+find+line][S.level]; },
  q:["Which plan should the college pay for?","Which proposal gets the money?","Which proposal addresses the root cause?"],
  choices:[
   {t:"People and basics: 2-step login, training, no-blame reporting", d:["Fix the habits, not just the computers","Cheap controls that tackle the actual causes","MFA, awareness and a just culture: controls mapped to root cause"], fx:{morale:10,data:10}, flag:"fixedRight",
    out:"It's not exciting, but every finding in the review now has an owner and a fix."},
   {t:"Buy the shiny AI security tool", d:["Let the computer protect the computers","One product to solve everything","Tool-led fix without process change"], fx:{cost:15,data:5}, flag:"boughtTool",
    out:"The product is installed. Within a week it has raised 3,000 alerts, and nobody has time to read them."},
   {t:"Zero tolerance: formal warnings for anyone who clicks", d:["Scare people into being careful","Discipline staff who fall for phishing","Punitive policy for user error"], fx:{morale:-20}, flag:"punish",
    out:"Clicks don't go down. Reports do."},
   {t:"Ms Patel leads the new training, plus 2-step login", d:["Learn from someone who's been there","A colleague who was tricked teaches everyone else","Peer-led awareness plus MFA and no-blame reporting"], fx:{morale:15,data:10}, flag:"fixedRight", flag2:"patelLeads",
    lock:()=> S.f.blamed ? "Locked: Ms Patel left after being blamed in Act 2" : supported() ? null : "Locked: Ms Patel was never brought into the response in Act 2",
    unlock:"Unlocked: you supported Ms Patel in Act 2",
    out:"Staff listen to a colleague who's been through it. Reports of suspicious emails go up four times in a term."}],
  dflt:1,
  talk:["What's the one habit that would have stopped all of this?","Which plan fixes the cause and which only fixes the symptoms?","How would you measure whether the college's security culture actually improved?"] }
];

const ENDS = {
 contained:{t:"Contained", k:"Ending 1 of 3", d:"Northfield got through it. Systems came back, exams went ahead and families trusted the college more than before, because it was honest with them."},
 bruised:{t:"Recovered but bruised", k:"Ending 2 of 3", d:"Northfield recovered, but it took weeks and cost a lot of goodwill. Some things the team did worked; others made the crisis longer than it needed to be."},
 leaked:{t:"Data leaked", k:"Ending 3 of 3", d:"Student records ended up online. The college spent the rest of the year dealing with the regulator, the press and worried families."}
};
const DEB = ["Which choice felt hardest, and why?","Was there a moment you'd go back and change?","Who was the most important person in this story, and why?","Should anyone ever pay a ransom?",
 ["What one online habit will you change after today?","What one rule would you add to your school or college's IT policy?","Which single control would have changed the outcome most, and at which act?"]];

function epilogue(){
 const f = S.f, leaked = f.paid || f.stalled || S.m.data<35;
 return [
  ["Ms Patel", f.patelLeads ? "Leads Northfield's phishing training. Staff say it's the only training they actually remember." : f.blamed ? "Left Northfield at the end of the year. She never told anyone at her new school what happened." : supported() ? "Now runs the staff phishing training. Her talk opens with \"I clicked it.\"" : "Still teaches at Northfield. She was never told how much her one click cost."],
  ["Students", leaked && f.precise ? "Some had their records published, but scam calls mostly failed: families had been told exactly what to look out for." : leaked ? "Some had their records published online. A few started getting scam calls that used their real details." : f.reinfected ? "Lost a morning of exams when the network locked up again, and resat the papers a fortnight later." : f.postponed ? "Sat their exams a week late. Their coursework was restored." : "Sat their exams on time. Their coursework was restored."],
  ["The college", f.police ? "Thanked by the NCSC: its evidence helped link NIGHTJAR to attacks on other schools." : f.coverup ? "Investigated by the ICO for misleading families about the breach." : f.waited ? "Criticised by the ICO for reporting late." : "The ICO closed the case, noting the quick and honest reporting."],
  ["Next spring", f.fixedRight ? "A near-identical email arrived. Fourteen staff reported it within ten minutes, and nobody clicked." : f.punish ? "A member of staff clicked a similar email and told nobody, for fear of a warning." : "The new tool flagged the next phishing email, buried among 3,000 other alerts nobody had time to read."],
  ["NIGHTJAR", f.paid ? "Used the payment to fund attacks on three more schools." : "Moved on to an easier target."]
 ];
}

const ENDING = m => (m.data<35 || S.f.paid) ? "leaked" : (m.data>=65 && m.trust>=60 && m.cost<=60) ? "contained" : "bruised";

/* rebuilds are slower without the on-site backups, and reconnecting early only works if Act 2 closed the way back in */
function ADJUST(c, fx){
 let extra = "";
 if(c.slow && S.f.backupsHit){ fx.cost = (fx.cost||0)+20; extra = " Because the on-site backups were lost, rebuilding takes three weeks instead of five days."; }
 if(c.dyn){
  if(!supported()){ fx = {data:-20,cost:15,trust:-5}; S.f.reinfected = true; extra = "At 10:15, screens start locking again. The attacker's hidden account was never removed, and they walk straight back in. Exams are abandoned halfway through."; }
  else { fx = {morale:5}; extra = "It works this time. All the accounts were reset back in Act 2, so the attacker's way back in was already closed. You got lucky that earlier choices covered you."; }
 }
 return [fx, extra];
}

