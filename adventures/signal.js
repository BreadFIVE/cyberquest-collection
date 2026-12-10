/* Signal Failure: attackers get into a city tram network through a supplier's remote support tool, on the morning of a big football match.
   Story data for adventures/engine.html. build.js inlines it to make docs/cyberquest-signal.html. */
const CFG = {
 key:"cyberquest-signal", caseNo:"HL-2211",
 learnLabel:"Read: Networks on CyberLearn",
 subtitle:"Signal Failure · supply chain attack story edition",
 hello:"Welcome, controller.",
 lead:"Harbourline runs the trams in the fictional city of Portmere. On the morning of the biggest football match of the season, its ticket machines and station screens start acting strangely. The attackers came in through a trusted supplier. Your team makes the calls across eight acts, and here a bad call can put people in danger, not just data.",
 rules:["Each act gives you <b>evidence</b> and a set of <b>choices</b>. Earlier decisions <b>unlock</b> or <b>lock</b> some of them. Talk it through as a team, then decide.",
  "Four <b>hidden meters</b> track passenger safety, service running, public trust and cost. They decide your ending.",
  "There's no perfect score and no single right answer, just <b>consequences</b>.",
  "After each choice, use the <b>Talk about it</b> question before moving on.",
  "Work in teams of 2–4, or play as a whole room and vote."],
 ethics:"Everything here is fictional or simulated: Harbourline, Portmere and TicketPoint don't exist. Attacks are described at a high level so you can <b>understand and defend</b> against them. Skills for defence, not harm.",
 startLabel:"Start the shift",
 names:{safety:"Passenger safety",service:"Service running",trust:"Public trust",cost:"Cost"}, inverse:["cost"],
 start:{safety:70,service:70,trust:55,cost:10}, meterNote:"Higher is better, except cost. Safety matters most: a low safety score ends the story badly whatever else you do.",
 roles:[["Control room supervisor","Trams, signals, keeping people safe"],["IT and security lead","The networks, the supplier, the evidence"],["Operations director","The timetable, the money, the final say"],["Comms officer","Passengers, fans, the press"]],
 pacing:[["0–5 min","Intro, teams and roles"],["5–55 min","Eight acts, about 6 minutes each with discussion"],["55–65 min","Ending, path reveal and debrief"],["Optional","Second playthrough chasing a better ending (+25 min)"]]
};
const routeKnown = () => !!(S.f.suspended || S.f.knownRoute);
const routeClosed = () => !!(S.f.ruleClosed || S.f.knownRoute || S.f.rebuilt);

/* ---------- evidence builders ---------- */
const accessLog = () => `<table class="pkt"><thead><tr><th>Remote support session</th><th>Who</th><th>Booked?</th></tr></thead><tbody>
<tr><td>Tue 14:00–14:40</td><td>TicketPoint engineer</td><td>Yes, monthly check</td></tr>
<tr class="hot"><td>Fri 03:02–03:51</td><td>TicketPoint support account</td><td>No booking</td></tr></tbody></table>
${S.level>=1?`<p class="lead" style="font-size:13px;margin:8px 0 0">TicketPoint supplies Harbourline's ticket machines and looks after them remotely. Nobody at Harbourline booked the 3am session.</p>`:""}
${S.level>=2?`<pre class="code">Tool: RemoteAssist v7 on jump host JMP-01 (ticketing network)
Account: tp-support (shared by all TicketPoint engineers)  <span class="r">MFA: not enforced</span>
Source: 203.0.113.77  (not TicketPoint's usual range 198.51.100.0/24)
Files copied in: <span class="y">update.ps1, svc.exe</span>
Session note: "routine patch - contact ops@ticketpoint-support.example"</pre>`:""}`;

const ACTS = [
{ act:1, clock:"Fri 15:10", title:"The 3am visitor", who:"IT and security lead", tab:["Supplier access log","Supplier access log","Remote access audit"],
  text:()=>[
   "Tomorrow, 40,000 football fans will ride Harbourline's trams to the derby. Doing a routine check, the IT lead notices that the company that looks after the ticket machines logged in at 3am, and nobody knows why.",
   "Harbourline's IT lead is checking supplier access before the big match tomorrow. TicketPoint, who maintain the ticket machines, connected in the middle of the night without a booking.",
   "Pre-match review of third-party access: an unscheduled vendor session occurred overnight from an unusual source address, with file transfers to the ticketing jump host."],
  ev:accessLog,
  q:["What should the IT lead do about the 3am login?","How do you check out the unbooked session?","Decide how to verify the vendor session."],
  choices:[
   {t:"Phone TicketPoint on a number you already have, and pause their access", d:["Check with them using a number you trust, and lock the door meanwhile","Call TicketPoint's known support line and suspend their remote access until they confirm","Out-of-band verification via contract contact; suspend the vendor account pending confirmation"], fx:{safety:10,service:-5}, flag:"suspended",
    out:"TicketPoint's duty manager is baffled: none of their engineers worked last night. Their access is switched off at 15:40. Something is wrong, but at least the door is shut."},
   {t:"Assume it was routine maintenance", d:["Suppliers do this all the time","It's probably a patch they forgot to book","Accept as routine vendor activity"], fx:{safety:-10}, flag:"assumed",
    out:"The IT lead makes a note to mention it at Monday's meeting and goes home for the weekend."},
   {t:"Email the address in the session note to ask", d:["Ask the contact they left","Email ops@ticketpoint-support.example for details","Query the contact in the session notes"], fx:{safety:-5}, flag:"tippedOff",
    out:"A friendly reply arrives: \"Routine patch, all fine!\" The address isn't really TicketPoint's. Whoever wrote it now knows Harbourline is looking."}],
  dflt:1,
  talk:["Why phone a number you already have, rather than the one in the note?","Why is a supplier's access just as important to protect as your own staff's?","What's risky about a single shared supplier account with no MFA?"] },

{ act:2, clock:"Sat 07:30", title:"Strange screens", who:"Control room supervisor + IT lead", tab:["Station screens","Station screens + network map","Network map + alerts"],
  enter(){ if(S.f.tippedOff){ S.m.safety = clamp(S.m.safety-5); S.event = "Overnight, the attackers moved faster. They knew someone was asking questions."; } },
  text:()=>{
   const pre = S.f.suspended ? "TicketPoint's access was cut yesterday afternoon, but the attackers had already left something behind. " : "";
   return [pre+"Match day. Ticket machines say \"TRAVEL FREE TODAY\" and some station screens show messages nobody wrote.",
           pre+"Match day. Ticket machines and passenger information screens across the network are showing fake messages.",
           pre+"Match day, 07:30. Ticket vending machines and passenger information displays are displaying attacker-controlled content."]; },
  ev:()=>{
   const led = `<div class="led">Platform 2 · Stadium line<br><span class="bad">ALL SERVICES CANCELLED</span><br>Ticket machine: <span class="bad">OUT OF ORDER · TRAVEL FREE TODAY</span><br>Next tram: <span class="ok">2 min</span> (trams are still running)</div>`;
   const map = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Network</th><th>What's on it</th><th>Status</th></tr></thead><tbody>
<tr class="hot"><td>Ticketing and screens</td><td>Ticket machines, station screens, TicketPoint's remote tool</td><td>Attacker present</td></tr>
<tr><td>Tram control</td><td>Signals, points, tram positions</td><td>Separate network, working</td></tr>
<tr><td>Office</td><td>Email, payroll</td><td>Working</td></tr></tbody></table>`;
   const tech = `<pre class="code">ALERT 07:12  svc.exe started on 212 ticket machines (scheduled task)
ALERT 07:19  JMP-01 → control network: <span class="r">connection attempts blocked</span> (x37)
Firewall rule 14: "TicketPoint support" JMP-01 → ANY  <span class="y">(too broad)</span></pre>`;
   return [led, led+map, led+map+tech][S.level]; },
  q:["The screens have been hacked. What do you do first?","What's your first move?","Choose your containment strategy."],
  choices:[
   {t:"Cut the ticket and screen network off, keep the trams running", d:["Quarantine the sick part and keep the rest going","Disconnect the ticketing network from everything else; tram control stays up","Isolate the ticketing segment at the firewall; maintain operations on the separate control network"], fx:{safety:10}, flag:"isolated",
    out:"The fake messages freeze in place, but they can't spread. The trams keep moving on their own separate system."},
   {t:"Stop every tram until you know what's going on", d:["Stop everything, just in case","Halt the whole network while you investigate","Full operational shutdown pending assessment"], fx:{safety:10,service:-35,trust:-10}, flag:"fullStop",
    out:"Nobody can be hurt by a hacked tram if no trams are moving. But 40,000 fans now need another way to get to the match."},
   {t:"Restart the screens and carry on", d:["Turn them off and on again","Reboot the screens and machines","Restart affected devices"], fx:{safety:-15}, flag:"rebooted",
    out:"For twenty minutes the screens look normal. Then the fake messages come back, because the attacker's program restarts with them."},
   {t:"Block the supplier route you already suspected, and check its logs", d:["You shut the door yesterday, so check what came through it","Use Friday's findings to block the supplier route completely and trace it","Block the known vendor path, pull JMP-01 logs and scope from the initial access"], fx:{safety:15,service:5}, flag:"knownRoute",
    lock:()=> S.f.suspended ? null : "Locked: nobody checked the 3am session in Act 1, so you don't know where they came in",
    unlock:"Unlocked: you suspended the supplier's access in Act 1",
    out:"Because you already knew where to look, the IT lead finds the attacker's program and the one firewall rule it was using within the hour. The trams never stop."}],
  dflt:2,
  talk:["Why does it matter that the trams run on a separate network?","Why didn't restarting the screens fix them?","What is network segmentation, and why do operators keep control systems apart from office and customer systems?"] },

{ act:3, clock:"Sat 09:00", title:"Is control safe?", who:"Control room supervisor", tab:["Engineer's report","Engineer's report","Firewall evidence"],
  text:()=>{
   if(S.f.fullStop) return ["All trams are stopped. The engineers have news: the attackers tried to reach the system that controls the trams.",
     "The network is at a standstill. Engineers report that the attacker tried to reach tram control.",
     "Operations halted. Firewall logs show repeated attempts from the ticketing jump host to the control network."];
   return ["Trams are running, but engineers have worrying news: the attackers tried to reach the system that controls the trams. The firewall stopped them, for now.",
           "Engineers report that the attacker tried, and failed, to reach the tram control network. Kick-off is in six hours.",
           "Firewall logs show repeated blocked attempts from the ticketing jump host to the control network. Kick-off 15:00."]; },
  ev:()=>{
   const rep = `<div class="memo"><h4>Engineer's report, 08:50</h4><p>The attacker's computer tried to talk to the tram control system 37 times. Every attempt was blocked. But one firewall rule, set up years ago so TicketPoint could fix things quickly, is wider than it should be.</p></div>`;
   const tech = `<pre class="code">07:19:04  DENY  JMP-01 → 10.40.0.12:502  (signalling controller, industrial protocol)
07:19:05  DENY  JMP-01 → 10.40.0.13:502
...
Rule 14  ALLOW JMP-01 → ANY:3389  <span class="r">(remote desktop to anything)</span>
Manual "line of sight" running: speed limit 25 km/h, radio clearance per section</pre>`;
   return [rep, rep, rep+tech][S.level]; },
  q:["How do you keep passengers safe?","How should the trams run today?","Decide the operating mode for the control network."],
  choices:[
   {t:"Switch to manual driving: slower, but safe whatever happens", d:["Drivers drive by sight, slowly and carefully","Manual running with radio control: slower, but no computers in charge","Line-of-sight operation under radio control; remove dependence on automatic signalling"], fx:{safety:20,service:-15}, flag:"manual",
    out:"Drivers slow right down and the control room talks every tram through each section by radio. It's slower, but nothing the attacker does can move a tram."},
   {t:"Keep automatic signalling: the firewall blocked them", d:["It worked, so carry on","Trust the firewall and keep full speed","Maintain automatic operation; firewall held"], fx:{service:10,safety:-15}, flag:"trustedFirewall",
    out:"Full service runs. Everyone keeps half an eye on the firewall logs and hopes nothing changes."},
   {t:"Call in national experts: report it to the NCSC", d:["Get help from people who handle this every day","Report it to the National Cyber Security Centre and ask for support","Report to NCSC as a significant incident affecting critical infrastructure"], fx:{safety:10,cost:10,trust:5}, flag:"ncsc",
    out:"An NCSC incident team is on a call within the hour, and they've seen this supplier tool attacked before. You're not alone any more."},
   {t:"Close the one rule the attacker used, and watch closely", d:["Shut the exact gap and keep going carefully","Close rule 14 and keep automatic running with extra monitoring","Remove the over-permissive rule; maintain automatic operation with enhanced monitoring"], fx:{safety:15,service:5}, flag:"ruleClosed",
    lock:()=> (S.f.isolated||S.f.knownRoute) ? null : S.f.rebooted ? "Locked: the restarted screens keep reinfecting things, so you can't tell which route matters" : "Locked: with everything stopped in Act 2, nobody has traced the attacker's route yet",
    unlock:"Unlocked: your Act 2 containment shows exactly which route they tried",
    out:"The over-wide rule is closed at 09:40. The blocked attempts stop appearing, because there's nothing left for them to try."}],
  dflt:1,
  talk:["Why might slower and safer be the right choice on the busiest day of the year?","What does the NCSC do, and why would a tram company call them?","Why are old 'temporary' firewall rules for suppliers so dangerous?"] },

{ act:4, clock:"Sat 11:30", title:"Kick-off crowds", who:"Comms officer + Operations director", tab:["What passengers see","What passengers see","Crowd numbers"],
  enter(){
   const ev = [];
   if(S.f.rebooted){ S.m.trust = clamp(S.m.trust-10); ev.push("The restarted screens were reinfected and now say \"TRAMS UNSAFE: STAY AWAY\"."); }
   if(S.f.fullStop){ S.m.safety = clamp(S.m.safety-10); ev.push("With no trams, 8,000 fans are crammed into queues for replacement buses that won't arrive for hours."); }
   if(ev.length) S.event = ev.join(" "); },
  text:()=>["Fans are pouring into the city. The screens are wrong or blank, and rumours are spreading fast online.",
            "The crowds are building towards kick-off. Station screens are unreliable and social media is full of rumours.",
            "Peak inbound demand. Passenger information is degraded and misinformation is spreading on social media."],
  ev:()=>{
   const posts = `<div class="post"><div class="who"><span class="av" style="background:#d4380d">?</span><b>PortmereFanZone</b><span>· 11:12</span></div><p>trams have been HACKED, they could crash, DON'T get on!!! 🚨</p><div class="meta">5,400 reposts</div></div>
<div class="post"><div class="who"><span class="av">?</span><b>freebie_finder</b><span>· 11:20</span></div><p>Harbourline is free all day lol, machines say so 😂</p></div>`;
   const tech = `<pre class="code">Expected inbound 12:00–14:30: 40,000 passengers
Stadium stop capacity: 1,200 per 10 minutes before platform crowding becomes unsafe
${S.f.manual?'Manual running: <span class="y">one tram every 6 min</span>':S.f.fullStop?'Service: <span class="r">stopped</span>':'Service: <span class="g">one tram every 3 min</span>'}</pre>`;
   return [posts, posts, posts+tech][S.level]; },
  q:["How do you keep fans moving safely?","How do you handle the crowds and the rumours?","Decide your passenger communications and crowd plan."],
  choices:[
   {t:"Put staff at every stop with printed timetables, and post real updates every 15 minutes", d:["Real people giving real answers","Staff with megaphones at every stop, plus regular honest posts online","Staffed stops, printed information and a fixed 15-minute update cadence"], fx:{trust:15,safety:10,cost:5}, flag:"staffed",
    out:"The rumours fade as people hear the facts from a real person in a hi-vis jacket. The \"trams could crash\" post gets a correction underneath."},
   {t:"Say nothing until it's fixed", d:["Don't make it worse by talking about it","Stay quiet until IT says it's sorted","No public statement"], fx:{trust:-15,safety:-10}, flag:"silent",
    out:"The rumours fill the silence. Some fans walk along the road to the stadium. Others pile onto the few trams that are running."},
   {t:"Cram as many people as possible onto every tram", d:["Get everyone there, fast","Run every tram packed to the doors","Maximise throughput regardless of loading limits"], fx:{service:15,safety:-20}, flag:"packed",
    out:"The crowds clear quickly, but platforms at the stadium stop become dangerously overcrowded. Police have to step in."},
   {t:"Agree a crowd plan with the police and the club, announced in the stadium", d:["Work with the club and police so everyone knows the plan","Staggered travel times shared by the club, police and stadium screens","Joint crowd management with police and the club, using a reliable reduced timetable"], fx:{safety:20,trust:10}, flag:"crowdPlan",
    lock:()=> (S.f.manual||S.f.ruleClosed) ? null : "Locked: without a safe, reliable timetable from Act 3, the police and club can't build a plan around you",
    unlock:"Unlocked: your Act 3 decision gives the club a timetable it can trust",
    out:"The club's announcer reads out the travel plan at half-time. Fans leave in waves, and the stadium stop never gets dangerously full."}],
  dflt:1,
  talk:["Why do rumours spread so fast when official information goes quiet?","Why is overcrowding a safety problem, even when nothing has been hacked?","How do you communicate honestly about an attack without causing panic?"] },

{ act:5, clock:"Sat 16:00", title:"The demand", who:"Operations director", tab:["Message to Harbourline","Message + what's at risk","Message + data audit"],
  text:()=>["During the match, an email arrives. The attackers say they've copied Harbourline's passenger smartcard records.",
            "The attackers have sent a ransom demand. They claim to have the passenger smartcard database.",
            "Extortion demand received, claiming exfiltration of the smartcard account database."],
  ev:()=>{
   const note = `<div class="ransom"><strong>HARBOURLINE: WE HAVE YOUR PASSENGERS.</strong><br><br>Names, emails and every journey on every smartcard. Pay 15 BTC in 5 days or we publish it, and the screens go dark again.</div>`;
   const what = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Smartcard records hold</th><th>Why it matters</th></tr></thead><tbody>
<tr class="hot"><td>Journey history</td><td>Shows where people go, and when, every day</td></tr><tr><td>Names and emails</td><td>Targeted scams</td></tr><tr><td>Card payments</td><td>${S.f.ncsc?"NCSC check: <b>not stored here</b>":"Unknown"}</td></tr></tbody></table>`;
   const tech = `<pre class="code">Ticketing DB: 410,000 smartcard accounts
${S.f.ncsc?'NCSC analysis: <span class="g">412 MB copied Fri 03:40; names, emails, journeys; no card data</span>':'Exfiltration: <span class="y">unconfirmed</span>'}
UK GDPR Art. 33: ICO notification within 72 hours of awareness</pre>`;
   return [note, note+what, note+what+tech][S.level]; },
  q:["What should Harbourline do about the demand?","Pay, refuse or wait?","Make the call on the extortion demand."],
  choices:[
   {t:"Refuse, report it to the police and NCSC, and tell the ICO", d:["Don't pay criminals, and tell the right people","Refuse, report it, and notify the data regulator in time","Refuse; report to NCA/NCSC; Art. 33 notification to the ICO"], fx:{trust:10,cost:5}, flag:"reported",
    out:"The attackers go quiet. The ICO logs your report, and the police add it to a case that's growing fast."},
   {t:"Pay the ransom", d:["Pay so the screens stay on","Pay and hope they keep their word","Pay for deletion and a promise of no further attacks"], fx:{cost:30,safety:-5}, flag:"paid",
    out:"The money goes. You get a short message saying \"deleted\", and no way to check."},
   {t:"Say nothing for now", d:["Wait and see if they mean it","Don't reply and don't tell anyone yet","Defer response and notification"], fx:{trust:-10}, flag:"quiet",
    out:"The deadline creeps closer. So does the 72-hour deadline for telling the ICO."},
   {t:"Use the NCSC's analysis to tell passengers exactly what was taken", d:["Find out the facts, then tell people straight","Confirm that journeys were copied but card details weren't, and tell passengers","Evidence-led Art. 34 notice: journey data and contact details, no payment data"], fx:{trust:20,cost:5}, flag:"precise",
    lock:()=> S.f.ncsc ? null : "Locked: without NCSC help from Act 3, nobody can confirm what was really copied",
    unlock:"Unlocked: the NCSC joined in Act 3",
    out:"Passengers get a clear message: what was taken, what wasn't, and how to spot scam emails. The attackers' threat loses most of its power."}],
  dflt:2,
  talk:["Why might someone's journey history be just as private as their bank details?","What happens to other organisations when one pays a ransom?","Why does confirming exactly what was taken make the extortion threat weaker?"] },

{ act:6, clock:"Sun 06:00", title:"The supplier", who:"IT lead + Operations director", tab:["Supplier statement","Supplier statement","Supplier advisory"],
  text:()=>["TicketPoint has found the problem: their own support tool was hacked, and Harbourline wasn't the only victim.",
            "TicketPoint confirms its remote support system was compromised. Twelve other transport operators use it.",
            "Supply chain compromise confirmed: the vendor's remote access platform was breached, affecting 12 other operators."],
  ev:()=>{
   const mail = `<div class="email"><dl><dt>From</dt><dd>Chief Executive, TicketPoint</dd><dt>Subject</dt><dd><b>Security incident affecting our support service</b></dd></dl><div class="bd"><p>We have found that criminals accessed our remote support system using a stolen engineer password. We are very sorry. We'd like to reconnect your machines today to install a fix.</p></div></div>`;
   const tech = `<pre class="code">Root cause at supplier: shared support account, <span class="r">no MFA</span>, password reused
Other customers affected: 12 transport operators, 3 councils
Indicators: 203.0.113.77, svc.exe, update.ps1
${S.f.reported||S.f.precise?'Your report to NCSC: <span class="g">already filed</span>':''}</pre>`;
   return [mail, mail, mail+tech][S.level]; },
  q:["What do you do about TicketPoint?","How do you deal with the supplier?","Decide your supplier response."],
  choices:[
   {t:"Share what you found with the other operators", d:["Warn the others so they don't get hit","Share the attacker's tools and addresses with TicketPoint's other customers via the NCSC","Share indicators of compromise with affected operators through NCSC channels"], fx:{trust:10,safety:5}, flag:"shared",
    out:"Two other operators find the same program on their machines before it does anything. They send you their findings in return."},
   {t:"Sue TicketPoint and keep the details to yourself", d:["It's their fault, so make them pay","Call the lawyers and share nothing","Legal action; withhold incident details"], fx:{cost:10,trust:-5}, flag:"sued",
    out:"The lawyers are delighted. The other operators are left to find the attacker's program on their own."},
   {t:"Let TicketPoint reconnect today so the machines work on Monday", d:["Get things back to normal fast","Let them back in to install their fix","Restore vendor remote access to accelerate recovery"], fx:{service:15,safety:-20}, flag:"reconnected",
    out:"TicketPoint's engineers connect at 11:00 and the machines start to wake up."},
   {t:"Rebuild the machines from clean copies, and only let the supplier in by appointment with 2-step login", d:["Start fresh, and lock the supplier's door properly","Wipe and reinstall the machines, then allow supplier access only when booked, with MFA","Reimage from known-good builds; vendor access just-in-time, MFA-enforced, individually named accounts"], fx:{safety:20,service:10}, flag:"rebuilt",
    lock:()=> routeKnown() ? null : "Locked: without Act 1 and 2's early work on the supplier route, you don't know what to rebuild or how they got in",
    unlock:"Unlocked: you found the supplier route early",
    out:"By Sunday night, 212 ticket machines have been wiped and reinstalled. TicketPoint can only connect when Harbourline books them in, with named accounts and 2-step login."}],
  dflt:2,
  talk:["Why should Harbourline help other companies that might be its rivals?","Is it fair to blame Harbourline for its supplier's mistake?","What is a supply chain attack, and why do attackers target suppliers instead of their victims directly?"] },

{ act:7, clock:"Mon 07:00", title:"Monday commute", who:"Operations director", tab:["Status board","Status board","Status board + checks"],
  enter(){ if(S.f.reconnected){ S.m.safety = clamp(S.m.safety-10); S.m.service = clamp(S.m.service-15); S.event = "On Sunday night, the attackers came back through TicketPoint's reconnected tool and wiped 60 ticket machines."; } },
  text:()=>["It's Monday morning. Thousands of people need the trams to get to school and work. How much do you switch back on?",
            "The Monday rush hour is starting. You have to decide how much of the network to bring back.",
            "Monday peak. Decide restoration scope for ticketing, passenger information and automatic signalling."],
  ev:()=>{
   const board = `<ul class="check"><li>Trams <span class="ok">running ✔</span></li><li>Ticket machines <span class="${S.f.rebuilt?"ok":"mid"}">${S.f.rebuilt?"212 rebuilt ✔":"not yet checked"}</span></li>
<li>Station screens <span class="mid">off</span></li><li>Attacker's route closed <span class="${routeClosed()?"ok":"no"}">${routeClosed()?"yes ✔":"not confirmed ✘"}</span></li></ul>`;
   const tech = `<pre class="code">Firewall rule 14: ${routeClosed()?'<span class="g">removed</span>':'<span class="r">still present</span>'}
svc.exe found on: ${S.f.rebuilt?'<span class="g">0 machines (rebuilt)</span>':'<span class="y">unknown</span>'}
${S.f.shared?'Fixes from other operators: <span class="g">received</span>':''}</pre>`;
   return [board, board, board+tech][S.level]; },
  q:["How much of the network do you switch back on?","What's the plan for Monday?","Decide the restoration plan."],
  choices:[
   {t:"Free travel today, with staff selling paper tickets", d:["Keep it simple and safe for one more day","Trams run, travel is free, screens stay off until checked","Run service with ticketing and PIDs offline; revenue loss accepted"], fx:{service:10,cost:10,trust:10},
    out:"Commuters are pleasantly surprised. Harbourline loses a day's fares, but nothing goes wrong."},
   {t:"Switch everything back on now", d:["Back to normal!","Restore ticket machines, screens and automatic running","Full restoration now; verification in parallel"], dyn:true,
    out:""},
   {t:"Keep the whole network shut all week", d:["Don't risk anything","Close until every system is checked","Extended shutdown until full assurance"], fx:{service:-30,trust:-10,cost:10}, flag:"weekShut",
    out:"Nothing can go wrong on a network that isn't running. Schools, hospitals and shops across Portmere feel it all week."},
   {t:"Use the fixes other operators sent back to restore the screens safely", d:["Your neighbours helped you back","Apply the checks and fixes the other operators shared, then bring screens back","Restore PIDs using peer-shared detections and hardening, verified before reconnecting"], fx:{service:15,trust:5,safety:5},
    lock:()=> S.f.shared ? null : "Locked: you didn't share with the other operators in Act 6, so they have nothing to share back",
    unlock:"Unlocked: you shared with other operators in Act 6, and they shared back",
    out:"The screens come back by 08:00, checked against everything the other operators found. Passengers barely notice anything happened."}],
  dflt:2,
  talk:["What's the difference between 'working' and 'safe'?","Why does helping others in Act 6 pay off now?","How would you decide when a restored system is clean enough to reconnect?"] },

{ act:8, clock:"Six weeks later", title:"The review", who:"Everyone (board meeting)", tab:["Proposals","Review findings","Incident timeline"],
  text:()=>["Harbourline's board has £150,000 to stop this happening again. There's only enough for one plan.",
            "The incident review is finished. £150,000 and three proposals.",
            "Post-incident review complete. £150,000 budget. Choose the plan that addresses root cause."],
  ev:()=>{
   const pitch = `<div class="pitch"><div><b>Plan A: Supplier controls</b>Suppliers only connect by appointment, with named accounts and 2-step login. Review every firewall rule. Practise manual running twice a year.</div>
<div><b>Plan B: New supplier</b>Sack TicketPoint and sign with a different company. Change nothing else.</div>
<div><b>Plan C: No remote access</b>Ban all remote support. Engineers must visit in person.</div></div>`;
   const causes = [["Shared supplier account with no 2-step login", true],["Over-wide firewall rule for the supplier", true],["Unbooked access not checked", !S.f.suspended],["Passengers left without information", S.f.silent],["Supplier let back in too early", S.f.reconnected]].filter(x=>x[1]);
   const find = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Root cause found</th></tr></thead><tbody>${causes.map(c=>`<tr><td>${c[0]}</td></tr>`).join("")}</tbody></table>`;
   const tl = S.path.map((p,k)=>`${ACTS[k].clock.padEnd(16)}${ACTS[k].choices[p.i].t}${p.to?" (timed out)":""}`).join("\n");
   return [pitch, pitch+find, pitch+find+`<pre class="code">${esc(tl)}</pre>`][S.level]; },
  q:["Which plan should Harbourline pay for?","Which proposal gets the money?","Which proposal addresses the root cause?"],
  choices:[
   {t:"Supplier controls, firewall review and manual-running drills", d:["Lock the supplier's door properly, and practise for bad days","Appointment-only supplier access, rule review, regular drills","Just-in-time vendor access with MFA, rule recertification and resilience exercises"], fx:{safety:15,trust:5}, flag:"fixedRight",
    out:"Every finding in the review has an owner and a fix. The first drill finds two more old firewall rules nobody remembered."},
   {t:"Swap to a new supplier and change nothing else", d:["Different company, same habits","Replace TicketPoint, keep the same setup","Vendor replacement without control changes"], fx:{cost:15}, flag:"swapped",
    out:"The new supplier is given exactly the same shared login and the same wide firewall rule."},
   {t:"Ban all remote support", d:["No remote access means no remote attacks","Engineers must travel to every fault","Prohibit remote vendor access"], fx:{cost:15,service:-10}, flag:"banned",
    out:"Simple fixes now take days instead of minutes. Within months, a frustrated engineer sets up an unofficial remote tool."},
   {t:"Plan A, plus joining the transport sector's sharing group and joint exercises", d:["Fix things, and keep helping each other","Plan A, plus regular practice exercises with other operators and the NCSC","Root-cause fixes plus sector information sharing and joint tabletop exercises"], fx:{safety:20,trust:10,cost:5}, flag:"fixedRight", flag2:"sector",
    lock:()=> (S.f.shared||S.f.ncsc) ? null : "Locked: you didn't work with the NCSC or other operators during the incident",
    unlock:"Unlocked: you worked with others during the incident",
    out:"Six months later, another operator spots an attack early because of something Harbourline shared. They phone to say thank you."}],
  dflt:1,
  talk:["What's the one thing that would have stopped all of this?","Which plan fixes the cause and which just moves the problem?","How would you test whether Harbourline is now ready for the next attack?"] }
];

const ENDS = {
 running:{t:"Safe and running", k:"Ending 1 of 3", d:"Nobody was hurt, the trams kept people moving, and Portmere trusted Harbourline more by the end of the week, because it was honest and careful when it mattered."},
 limped:{t:"Limped home", k:"Ending 2 of 3", d:"Harbourline got through it, but it was messy. Some decisions kept people safe; others cost the city a lot of time, money and patience."},
 unsafe:{t:"Pulled from service", k:"Ending 3 of 3", d:"Passengers were put at risk. The safety regulator ordered an investigation, and Harbourline's trams will run under special supervision for months."}
};
const ENDING = m => m.safety<35 ? "unsafe" : (m.safety>=65 && m.trust>=55 && m.service>=45) ? "running" : "limped";
const DEB = ["Which choice felt hardest, and why?","Was there a moment you'd go back and change?","When did keeping people safe clash with keeping things running?","Was TicketPoint, Harbourline or the attackers most to blame?",
 ["Which things you use every day depend on computers you never see?","Should a company ever stop a service people depend on, to keep them safe?","Which single control would have changed the outcome most, and at which act?"]];

/* switching everything back on in Act 7 only works if the attacker's route was really closed */
function ADJUST(c, fx){
 let extra = "";
 if(c.dyn){
  if(!routeClosed() || S.f.reconnected){ fx = {service:-20,trust:-10,safety:-5}; S.f.reinfected = true; extra = "At 08:10, during the busiest part of the rush hour, the screens flip to fake messages again and ticket machines lock up. Trams are held for 40 minutes while staff check what's happening. The attacker's way back in was never closed."; }
  else { fx = {service:15}; extra = "It works. The attacker's route was closed earlier and nothing comes back. You got away with rushing because of the work you'd already done."; }
 }
 return [fx, extra];
}

function epilogue(){
 const f = S.f;
 return [
  ["Passengers", f.packed ? "Several fans were hurt in the crush at the stadium stop. The video was on the national news." : f.crowdPlan ? "Got to the match and home again safely. Most never knew how close it came." : f.fullStop ? "Walked, waited for buses or missed kick-off. Many were furious." : "Got where they needed to go, slowly, with some confusion along the way."],
  ["The control room", f.manual ? "Was praised for switching to manual running. The drivers' radio work is now used in training." : f.trustedFirewall ? "Spent the day watching the firewall logs and hoping. It held, but nobody wants to rely on luck again." : "Learned more about its own network in one weekend than in the previous five years."],
  ["Other operators", f.shared ? "Two caught the attacker's program before it did any damage, thanks to what Harbourline shared." : f.sued ? "Had to find the problem themselves. One didn't, until its own screens went dark." : "Heard about it on the news."],
  ["Next season", f.sector ? "A joint exercise with other operators, a lot like the one you just played, caught a weak spot before anyone exploited it." : f.fixedRight ? "A fake 'support engineer' called asking for remote access. They were told to book in, with 2-step login. They never called back." : f.banned ? "An unofficial remote tool set up by a frustrated engineer became the next weak spot." : "The new supplier was set up exactly like the old one."],
  ["The attackers", f.paid ? "Used the ransom to fund attacks on two more transport companies." : f.reported||f.precise ? "Their tools and addresses were shared across the sector, making their next attack much harder." : "Moved on to an easier target."]
 ];
}
