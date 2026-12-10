/* Exposed: a teenager reports that a small online trainer shop has left its customer files open to the internet.
   Story data for adventures/engine.html. build.js inlines it to make docs/cyberquest-exposed.html. */
const CFG = {
 key:"cyberquest-exposed", caseNo:"KK-0917",
 learnLabel:"Read: Disclosure on CyberLearn",
 subtitle:"Exposed · data breach and disclosure story edition",
 hello:"Welcome, responder.",
 lead:"Kestrel Kicks, a small online trainer shop, gets an email from a 16-year-old who has found its customer files sitting open on the internet. Friday is the biggest product launch in the shop's history. Your team makes the calls across eight acts, and how you treat the person who warned you matters as much as how you fix the leak.",
 rules:["Each act gives you <b>evidence</b> and a set of <b>choices</b>. Earlier decisions <b>unlock</b> or <b>lock</b> some of them. Talk it through as a team, then decide.",
  "Four <b>hidden meters</b> track customer trust, data safety, cost and community goodwill. They decide your ending.",
  "There's no perfect score and no single right answer, just <b>consequences</b>.",
  "After each choice, use the <b>Talk about it</b> question before moving on.",
  "Work in teams of 2–4, or play as a whole room and vote."],
 ethics:"Everything here is fictional or simulated. Leo found the files by accident, stopped, and reported them: that is the behaviour this story celebrates. Looking further into a system you don't own, even out of curiosity, can be a crime under the Computer Misuse Act 1990.",
 startLabel:"Open the inbox",
 names:{trust:"Customer trust",data:"Data safety",cost:"Cost",goodwill:"Goodwill"}, inverse:["cost"],
 start:{trust:55,data:40,cost:10,goodwill:50}, meterNote:"Higher is better, except cost. Goodwill is how the security community, and Leo, see you.",
 roles:[["Amira Hassan, founder","The business, the launch, the law"],["Ravi Shah, IT and website","Fixing the leak, the logs, the evidence"],["Beth, customer service","Customers, the inbox, social media"],["Leo Carter, Year 12","The person who found it: wants it fixed and to be treated fairly"]],
 pacing:[["0–5 min","Intro, teams and roles"],["5–55 min","Eight acts, about 6 minutes each with discussion"],["55–65 min","Ending, path reveal and debrief"],["Optional","Second playthrough chasing a better ending (+25 min)"]]
};
const leoOnSide = () => !!S.f.leoHelps && !S.f.blameLeo;
const burnedLeo = () => !!(S.f.threatened || S.f.blameLeo);

/* ---------- evidence builders ---------- */
const leoMail = () => `<div class="email"><dl>
<dt>From</dt><dd>Leo Carter &lt;leo.c.codes@mail.example&gt;</dd><dt>To</dt><dd>hello@kestrel-kicks.example</dd>
<dt>Subject</dt><dd><b>I think your customer files are public (not spam!)</b></dd></dl>
<div class="bd"><p>Hi, I'm a Year 12 student. I bought some trainers from you last month and I was looking at how your order confirmation page loads its images for my computing project.</p>
<p>The image link goes to a storage folder, and if you remove the file name it shows a list of <b>every file</b> in there, including one called <b>customers-export-final.csv</b>. I opened it to check it was real (it had my own name in it) and then closed it. I haven't downloaded anything else or told anyone.</p>
<p>Couldn't find a security contact on your site so I'm sending it here. Hope that's OK.</p><p>Leo</p></div>
${S.level>=1?`<div class="hover">Attached screenshot: <span class="mono">kestrel-assets.storage.example/</span> showing a list of 2,140 files</div>`:""}</div>
${S.level>=2?`<pre class="code">$ curl https://kestrel-assets.storage.example/?list-type=2
&lt;ListBucketResult&gt;
  &lt;Key&gt;img/aero-white-01.jpg&lt;/Key&gt;        &lt;Size&gt;   184322&lt;/Size&gt;
  &lt;Key&gt;exports/orders-2026.csv&lt;/Key&gt;     &lt;Size&gt; 9104771&lt;/Size&gt;
  &lt;Key&gt;<span class="r">exports/customers-export-final.csv</span>&lt;/Key&gt; &lt;Size&gt;<span class="r">14388012</span>&lt;/Size&gt;
Bucket policy: Principal "*"  Action "GetObject","ListBucket"  <span class="r">(public)</span>
https://kestrel-kicks.example/.well-known/security.txt  →  <span class="y">404 Not Found</span></pre>`:""}`;

const ACTS = [
{ act:1, clock:"Mon 10:05", title:"The tip-off", who:"Beth + Amira", tab:"Customer service inbox",
  text:()=>[
   "Kestrel Kicks sells trainers online. On Friday it launches the Aero, its most hyped shoe ever. On Monday morning, Beth in customer service finds this email between 200 others about delivery dates.",
   "Kestrel Kicks is a 20-person online trainer shop four days from its biggest ever launch. Beth spots this email in the shared customer service inbox and flags it to Amira, the founder.",
   "Kestrel Kicks (20 staff, ~38,000 customer accounts) has no security contact and no vulnerability disclosure policy. Four days before a major product launch, this unsolicited report arrives in the general inbox."],
  ev:leoMail,
  q:["Beth shows Amira the email. What should they do?","How does Kestrel Kicks respond to Leo?","Decide the company's response to an unsolicited vulnerability report."],
  choices:[
   {t:"Thank Leo, ask for details and get IT on it now", d:["Say thank you and take it seriously","Reply kindly, ask what he saw, and pass it straight to Ravi in IT","Acknowledge, request reproduction details, escalate to IT and start an incident log"], fx:{trust:5,data:15,goodwill:20}, flag:"thanked",
    out:"Leo replies within the hour with the exact link and a list of what he did and didn't open. Ravi starts checking straight away."},
   {t:"Pass it to IT but don't reply to Leo", d:["Fix it, but don't talk to the stranger","Forward it to Ravi and leave Leo hanging","Triage internally; no acknowledgement to the reporter"], fx:{data:10,goodwill:-10}, flag:"silent",
    out:"Ravi gets the email but has to work out the details himself. Leo hears nothing and starts to wonder whether anyone read it."},
   {t:"Warn Leo that accessing your systems is a crime", d:["Scare him off: he was snooping","Reply that what he did is illegal and you may involve the police","Respond with a legal threat citing the Computer Misuse Act"], fx:{goodwill:-30,data:5}, flag:"threatened",
    out:"Leo is terrified and stops replying. Ravi still finds the open folder from the email, but the person who knew most about the problem has gone quiet."},
   {t:"Mark it as spam, it's launch week", d:["Probably a scam. Delete","Too busy this week: bin it","Discard as an unverified report"], fx:{data:-20}, flag:"spam",
    out:"The email goes in the spam folder. The customer files stay open to anyone with the link."}],
  dflt:3,
  talk:["Leo found something that wasn't his to see. What did he do right?","Why might people who find security problems be scared to report them?","What would a security.txt file and a disclosure policy have changed about this morning?"] },

{ act:2, clock:"Mon 11:30", title:"Is it real?", who:"Ravi (IT)", tab:["What's in the file","Storage settings","Bucket config and file sample"],
  enter(){ if(S.f.spam){ S.m.data = clamp(S.m.data-5); S.event = "Leo's email sat in spam until Wednesday, when he sent it again, this time to Amira's work profile online. You've lost two days."; } },
  text:()=>{
   const pre = S.f.spam ? "" : S.f.threatened ? "Leo has stopped answering, but his email gave enough to go on. " : S.f.silent ? "Ravi works from the forwarded email alone. " : "Leo has sent the exact link. ";
   return [pre+"Ravi opens the link. It's real: a folder anyone can see, holding a spreadsheet of customers.",
           pre+"Ravi confirms it. The storage folder that serves the website's product photos is public, and someone put the customer exports in it too.",
           pre+"Confirmed: the asset bucket allows anonymous list and read. Customer and order exports were written there by a reporting script last year."]; },
  ev:()=>{
   const rows = `<table class="pkt"><thead><tr><th>Column in customers-export-final.csv</th><th>Example</th></tr></thead><tbody>
<tr><td>Name</td><td><span class="redact">Xxxxx Xxxxxx</span></td></tr><tr><td>Email, phone</td><td><span class="redact">xxxxx@xxxx.xxx</span></td></tr>
<tr><td>Delivery address</td><td><span class="redact">00 Xxxxxx Xxxx</span></td></tr><tr><td>Order history</td><td>Aero pre-order, size 9</td></tr>
<tr class="hot"><td>Password</td><td>${S.level>=2?"<span class='mono'>5f4dcc3b5aa765d61d8327deb882cf99</span>":"stored scrambled (but weakly)"}</td></tr>
<tr><td>Card number</td><td>Not stored: payments go through a payment company</td></tr></tbody></table>`;
   const cfg = `<ul class="check" style="margin-top:10px"><li>Who can list files <span class="no">Anyone ✘</span></li><li>Who can read files <span class="no">Anyone ✘</span></li>
<li>Product photos for the website <span class="mid">same folder</span></li><li>Access logging <span class="ok">on ✔</span></li></ul>`;
   const tech = `<pre class="code">Rows: 38,214   Exported by: nightly-report.py (since Mar last year)
Password column: <span class="r">unsalted MD5</span> (legacy site, migrated 2023)
5f4dcc3b5aa765d61d8327deb882cf99 = md5("password")  <span class="y">← 412 rows share it</span>
Server access logs: <span class="g">retained 90 days</span></pre>`;
   return [rows, rows+cfg, rows+cfg+tech][S.level]; },
  q:["What should Ravi do first?","How do you close the leak?","Choose your containment step."],
  choices:[
   {t:"Make the folder private now, but keep its logs and settings", d:["Lock the door, but don't wipe the footprints","Switch off public access and save the access logs","Remove public access, snapshot the policy and preserve server access logs"], fx:{data:20,cost:5},
    out:"The files are locked within minutes. The website's product photos break for an hour until Ravi moves them to a separate folder, but the logs of who looked are safe."},
   {t:"Delete the whole folder to make the problem vanish", d:["If it's gone, it can't leak","Delete everything in it, logs and all","Destroy the bucket and its contents"], fx:{data:10}, flag:"deletedLogs",
    out:"The files are gone, and so is the record of everyone who ever opened them. Nobody will be able to say who else took a copy."},
   {t:"Leave it open until after Friday's launch", d:["The launch matters more. Fix it next week","Product photos live there too, so wait until Saturday","Defer remediation to avoid breaking production"], fx:{data:-25}, flag:"leftOpen",
    out:"The launch page looks perfect. The customer files stay open for four more days."},
   {t:"Ask Leo exactly what he did, and fix it together", d:["The person who found it can help fix it","Use Leo's details to close it fast and safely","Use the reporter's reproduction steps to verify the fix and scope his access"], fx:{data:20,goodwill:15,trust:5}, flag:"leoHelps",
    lock:()=> S.f.thanked ? null : S.f.threatened ? "Locked: Leo stopped replying after the legal threat in Act 1" : "Locked: nobody replied to Leo in Act 1, so you can't ask him",
    unlock:"Unlocked: you thanked Leo in Act 1",
    out:"Leo walks Ravi through it on a call. The folder is locked, photos move to their own public folder, and Leo confirms the list has gone. He also mentions that the file seemed to have been there a long time."}],
  dflt:2,
  talk:["Why not just delete everything?","Card numbers weren't in the file. Does that mean nothing bad can happen?","Why is unsalted MD5 a bad way to store passwords, and what should be used instead?"] },

{ act:3, clock:"Tue 09:00", title:"Who else looked?", who:"Ravi + Amira", tab:["Access log","Access log","Access log + analysis"],
  enter(){ if(S.f.leftOpen){ S.m.data = clamp(S.m.data-10); S.event = "The folder was still open overnight. A second unknown address downloaded the customer file at 01:12."; } },
  text:()=>{
   if(S.f.deletedLogs) return ["Amira asks Ravi a simple question: did anyone apart from Leo open the file? Ravi has nothing to look at.",
     "The obvious question: who else downloaded the export? The logs went with the folder.",
     "Scoping question: was the export accessed by anyone other than the reporter? Server access logs were destroyed with the bucket."];
   return ["Ravi checks the record of who opened the files. Leo is there, exactly as he said. So is someone else.",
           "The access log shows every download. Leo's visit matches his email. One other address does not.",
           "Access log review: the reporter's requests match his account. One other source pulled the full export three weeks ago."]; },
  ev:()=>{
   if(S.f.deletedLogs) return `<pre class="code">Server access logs: <span class="r">deleted Mon 11:42 with bucket</span>
Backups of logs:     <span class="r">none</span>
Who downloaded customers-export-final.csv?  <span class="y">unknown</span></pre>`;
   const log = `<table class="pkt"><thead><tr><th>When</th><th>From</th><th>File</th></tr></thead><tbody>
<tr class="hot"><td>3 weeks ago, Sat 02:14</td><td>198.51.100.23</td><td>customers-export-final.csv (whole file)</td></tr>
<tr class="hot"><td>3 weeks ago, Sat 02:15</td><td>198.51.100.23</td><td>orders-2026.csv (whole file)</td></tr>
<tr><td>Sun 19:40</td><td>Leo (home broadband)</td><td>file list, then customers-export-final.csv</td></tr>
${S.f.leftOpen?`<tr class="hot"><td>Tue 01:12</td><td>203.0.113.9</td><td>customers-export-final.csv (whole file)</td></tr>`:""}</tbody></table>`;
   const tech = `<pre class="code">198.51.100.23  user-agent: python-requests/2.31  (automated)
  first request: ListBucket  →  then every file in /exports/ in 40 s
  matches: <span class="r">a scanner that hunts for open storage</span>
Leo: 2 requests, one file, closed after 11 s  <span class="g">(consistent with his report)</span></pre>`;
   return [log, log, log+tech][S.level]; },
  q:["Someone else downloaded the customer file. What now?","What do you do with what the log shows?","Decide how to treat the access log findings."],
  choices:[
   {t:"Treat it as a data breach and get expert help", d:["Admit it's serious and call in people who know","Start the 72-hour reporting clock and bring in an incident response firm","Declare a personal data breach; engage IR support; start the Art. 33 clock"], fx:{data:10,cost:10,trust:5}, flag:"breach",
    out:"An incident response company joins by lunchtime. They confirm the worst: someone took the whole customer list. Now you know what you're dealing with."},
   {t:"Assume it was only Leo", d:["It's probably fine. Move on","Decide the risk is small and get back to the launch","Treat the exposure as unexploited"], fx:{trust:-5,data:-15}, flag:"assumed",
    out:"Everyone is relieved, for now. The customer list is already being passed around somewhere you can't see."},
   {t:"Report Leo to the police as the hacker", d:["Blame the person who told you","Say the teenager broke in","Make a criminal complaint against the reporter"], fx:{goodwill:-30,trust:-10}, flag:"blameLeo",
    out:"Officers speak to Leo and his parents, see his emails, and take no action: he reported a problem in good faith. Word gets around that Kestrel Kicks called the police on a kid who helped."},
   {t:"Work out exactly what the unknown downloader took, and from whom", d:["Follow the footprints and find out whose data went","Match the log to the files and the customers inside them","Full scoping from preserved logs: affected records, data types, timeline"], fx:{data:20,trust:5}, flag:"scoped",
    lock:()=> S.f.deletedLogs ? "Locked: the access logs were deleted with the folder in Act 2" : null,
    unlock:"Unlocked: you kept the access logs in Act 2",
    out:"You now know exactly who is affected: every customer who signed up before March, 38,214 people, with names, contact details and weakly protected passwords. It's bad, but it's precise."}],
  dflt:1,
  talk:["Why does it matter so much to know who else opened the file?","Leo and the unknown downloader both opened the same file. What makes them different?","How do you tell a good-faith researcher apart from an attacker in a log?"] },

{ act:4, clock:"Wed 14:00", title:"Logins under attack", who:"Ravi", tab:["Login dashboard","Login dashboard","Auth logs"],
  enter(){ if(S.f.assumed){ S.m.data = clamp(S.m.data-5); S.event = "Because nobody treated the download as a breach, customers' passwords were never reset."; } },
  text:()=>["Customers are emailing: someone has logged into their account and changed the delivery address on their Aero pre-order.",
            "Thousands of login attempts are hitting customer accounts from all over the world. Some are getting in.",
            "A credential-stuffing campaign is under way against the customer login, using pairs from the stolen export and older breaches. Successful logins are changing delivery addresses."],
  ev:()=>{
   const mail = `<div class="chat"><p><b>Customer email</b>Why has my order changed to an address in another city??? I didn't do that.</p><p><b>Customer email</b>I got a "new sign-in" email from you at 3am. Wasn't me.</p></div>`;
   const dash = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Hour</th><th>Login attempts</th><th>Succeeded</th></tr></thead><tbody>
<tr><td>Normal Wednesday</td><td>~300</td><td>~280</td></tr><tr class="hot"><td>13:00–14:00 today</td><td>41,602</td><td>756</td></tr></tbody></table>`;
   const tech = `<pre class="code">Source IPs: 9,880 distinct, residential ranges  <span class="y">(botnet)</span>
Usernames: <span class="r">97% appear in customers-export-final.csv</span>
Success rate 1.8%: accounts that reused a password, or used one that was cracked
After login: change address → apply store credit → checkout</pre>`;
   return [mail, mail+dash, mail+dash+tech][S.level]; },
  q:["Attackers are breaking into customer accounts. What should Ravi do?","How do you stop the account takeovers?","Choose your response to the credential-stuffing attack."],
  choices:[
   {t:"Reset every customer's password and add a login code by email", d:["New passwords for everyone, plus a second check","Force resets for all accounts and send a one-time code on new devices","Global password reset, invalidate sessions, add email OTP step-up"], fx:{data:20,trust:5,cost:5}, flag:"resetAll",
    out:"The break-ins stop within the hour. Some customers grumble about resetting, but nobody else loses their order."},
   {t:"Block the attacking IP addresses", d:["Block the computers doing it","Add every attacking address to a block list","IP-based blocking of observed sources"], fx:{data:5}, flag:"blockedIPs",
    out:"There are nearly ten thousand of them, mostly hacked home devices, and new ones appear faster than Ravi can add them. The break-ins slow down, but they don't stop."},
   {t:"Turn off customer logins until after the launch", d:["Nobody can log in, so nobody can break in","Disable accounts and only allow guest checkout","Disable authentication entirely until Saturday"], fx:{data:15,trust:-10,cost:15}, flag:"shutLogin",
    out:"The attack stops dead. So do loyal customers trying to check their pre-orders. Social media fills with angry posts."},
   {t:"Reset the exposed accounts first, and warn those customers personally", d:["Help the people whose details were taken, first","Use the Act 3 list to reset and email exactly the affected customers","Targeted forced reset and notification for the scoped records, then MFA for all"], fx:{data:25,trust:10}, flag:"targeted",
    lock:()=> S.f.scoped ? null : S.f.deletedLogs ? "Locked: without the logs, you don't know whose details were taken" : "Locked: you never worked out exactly whose data was taken in Act 3",
    unlock:"Unlocked: Act 3 told you exactly which customers were affected",
    out:"Every affected customer gets a reset and a personal warning before most of them have noticed anything. The attack runs out of working passwords by teatime."}],
  dflt:1,
  talk:["Why does using the same password on lots of sites make this attack work?","Why didn't blocking IP addresses work?","What's the difference between credential stuffing and brute force, and which defences work against each?"] },

{ act:5, clock:"Thu 09:00", title:"Telling people", who:"Amira + Beth", tab:["Draft messages","Draft messages + who to tell","Drafts + legal duties"],
  enter(){ if(S.f.blameLeo){ S.m.trust = clamp(S.m.trust-5); S.event = "Leo's parents have written to complain about the police visit. They've copied in a local newspaper."; } },
  text:()=>["Customers are confused, and some are scared. Amira has to decide what to tell them.",
            "Customers, the regulator and possibly the press all need to hear something. What, and when?",
            "Breach awareness: Tuesday 09:00. Notification decisions are due, with the launch tomorrow."],
  ev:()=>{
   const drafts = `<div class="pitch"><div><b>Draft A: Full email</b>"On Monday a member of the public told us some customer details could be seen online. Here is what happened, what was taken, and what you should do..."</div>
<div><b>Draft B: Website banner</b>"We take your security extremely seriously. Some customers may need to reset their passwords."</div></div>`;
   const who = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Who</th><th>Why</th></tr></thead><tbody>
<tr><td>Customers</td><td>Their details are out there</td></tr><tr><td>ICO</td><td>The UK data protection regulator</td></tr>
<tr><td>Police (Report Fraud)</td><td>Stolen data is a crime</td></tr><tr><td>Payment company</td><td>Store credit was misused</td></tr></tbody></table>`;
   const law = `<pre class="code">UK GDPR Art. 33: tell the ICO within <span class="y">72 hours</span> of becoming aware
  Aware: Tue 09:00  →  deadline: <span class="r">Fri 09:00 (launch morning)</span>
UK GDPR Art. 34: tell affected people without undue delay if high risk
${S.f.scoped?'Scope: <span class="g">38,214 customers; names, contacts, MD5 passwords</span>':'Scope: <span class="r">unknown</span>'}</pre>`;
   return [drafts, drafts+who, drafts+who+law][S.level]; },
  q:["What should Kestrel Kicks tell customers?","What do you say, and when?","Decide your notification strategy."],
  choices:[
   {t:"Report to the ICO and email every customer the honest truth", d:["Tell people straight, even if it hurts sales","Send Draft A to everyone, and notify the ICO today","Art. 33 notification plus an Art. 34 email with clear protective advice"], fx:{trust:20}, flag:"told",
    out:"Some customers are cross, but most write back to say thanks for being straight with them. The ICO logs the report well inside the deadline."},
   {t:"Wait until after Friday's launch", d:["Don't spoil the big day","Hold off until Monday so the launch isn't hit","Delay notification until after the commercial event"], fx:{trust:-15}, flag:"waited",
    out:"The 72-hour deadline passes on launch morning. Customers find out from a tech news site instead."},
   {t:"Put up the vague \"we take security seriously\" banner", d:["Say something, but not too much","Use Draft B and nothing more","Minimal holding statement with no specifics"], fx:{trust:-20}, flag:"vague",
    out:"Nobody knows what the banner means. Customers who were hacked feel fobbed off and say so, loudly."},
   {t:"Publish an honest timeline, and thank Leo (with his permission)", d:["Tell the whole story, including who helped","Explain what happened day by day and credit the student who reported it","Transparent incident timeline, Art. 34 notice, and public credit to the reporter"], fx:{trust:25,goodwill:20}, flag:"credited",
    lock:()=> leoOnSide() ? null : S.f.blameLeo ? "Locked: you reported Leo to the police in Act 3" : S.f.threatened ? "Locked: Leo stopped talking to you after the legal threat in Act 1" : "Locked: you never worked with Leo in Act 2",
    unlock:"Unlocked: Leo is still helping you",
    out:"The post is shared widely. People are more interested in the student who spotted it than in the leak, and customers praise the honesty."}],
  dflt:1,
  talk:["Would you rather hear bad news from a company or from the news?","What should a good breach email tell customers to do?","Why does the law set a deadline for telling the regulator, rather than leaving it to the company?"] },

{ act:6, clock:"Fri 08:00", title:"Launch day scams", who:"Beth + Amira", tab:["Texts customers are getting","Texts + customer reports","Texts + lookalike site"],
  enter(){ if(S.f.waited||S.f.vague){ S.m.trust = clamp(S.m.trust-10); S.event = "Customers who were never properly warned fall for it first. 38 report losing money before 9am."; } },
  text:()=>["The Aero goes on sale at 10:00. Customers start getting texts about their order, and some of them aren't from Kestrel Kicks.",
            "Launch morning. Scammers who bought the stolen customer list are sending convincing fake delivery texts.",
            "Launch morning. A smishing campaign is using the stolen data (names, order history) to target customers with a lookalike payment page."],
  ev:()=>{
   const sms = `<div class="sms"><p><small>From: KestrelKix</small>Hi ${S.level>=1?"<span class='redact'>Xxxxx</span>":"Sam"}, your Aero order (size 9) is on hold. Pay the £1.99 delivery fee within 2 hrs or it will be cancelled: kestrel-kicks-delivery.example/pay</p></div>`;
   const rep = `<div class="chat" style="margin-top:10px"><p><b>Customer message</b>It knew my name AND my shoe size. Of course I thought it was you.</p><p><b>Customer message</b>I paid the £1.99 and now there are £300 of payments on my card.</p></div>`;
   const tech = `<pre class="code">kestrel-kicks-delivery.example  registered: <span class="y">yesterday</span>
Hosting: offshore, TLS cert issued 14:02 yesterday
Form fields: name, card number, expiry, CVV  <span class="r">→ card theft</span>
UK reporting: texts → 7726 · emails → report@phishing.gov.uk · fraud → Report Fraud</pre>`;
   return [sms+rep.replace(/<p><b>Customer message<\/b>I paid[\s\S]*?<\/p>/,""), sms+rep, sms+rep+tech][S.level]; },
  q:["Fake texts are tricking your customers. What do you do?","How do you protect customers from the scam?","Choose your response to the smishing campaign."],
  choices:[
   {t:"Warn customers everywhere, and tell them how to report it", d:["Shout about the scam on every channel","Post and email: \"We'll never text you for a payment.\" Forward fakes to 7726","Multi-channel warning, 7726 and Report Fraud guidance, advise affected customers to call their bank"], fx:{trust:15,data:5}, flag:"warned",
    out:"Customers start screenshotting the fakes and sending them to you. Most people who get the text now ignore it."},
   {t:"Say nothing. It's not your website", d:["Not our problem: we didn't send them","The scam isn't on our systems, so keep out of it","No action: third-party infrastructure"], fx:{trust:-20}, flag:"ignoredScam",
    out:"The texts keep working all day. Customers blame Kestrel Kicks anyway: it was their data."},
   {t:"Refund everyone who was scammed, no questions asked", d:["Pay people back yourself","Cover every customer's losses out of your own pocket","Goodwill reimbursement regardless of liability"], fx:{trust:10,cost:25}, flag:"refunds",
    out:"Customers are grateful, but the claims keep coming, and some aren't genuine. It's an expensive day, and the scam is still running."},
   {t:"Get the fake site taken down, and add it to your warning", d:["Report the fake website so it gets switched off","Report the lookalike site and add a screenshot to your customer email","Takedown via registrar and the NCSC reporting service; update the Art. 34 notice"], fx:{trust:15,data:10}, flag:"takedown",
    lock:()=> (S.f.told||S.f.credited) ? null : "Locked: customers were never properly told about the breach in Act 5, so your warning has nothing to build on",
    unlock:"Unlocked: customers already trust your Act 5 email",
    out:"The fake site is offline by lunchtime. Customers already knew to expect scams, so the update lands straight away."}],
  dflt:1,
  talk:["Why does a scam work better when it knows your name and shoe size?","What should you do if you've already paid on a fake site?","Which UK services handle scam texts, scam emails and fraud reports, and what does each do?"] },

{ act:7, clock:"Next Mon 10:00", title:"The write-up", who:"Amira", tab:["Messages","Messages","Messages + disclosure timeline"],
  enter(){ if(burnedLeo()){ S.m.trust = clamp(S.m.trust-10); S.m.goodwill = clamp(S.m.goodwill-10); S.event = "A post titled \"I reported a data leak and got threatened\" is trending in UK tech circles. It's about you."; } },
  text:()=>{
   if(burnedLeo()) return ["A tech journalist wants a comment on how Kestrel Kicks treated Leo.","A journalist is writing about how Kestrel Kicks handled Leo's report.","Press enquiry about the handling of the original vulnerability report."];
   return ["Leo wants to write about what he found for his computing coursework. A tech journalist has also been in touch.",
           "Leo asks whether he can publish a write-up of what he found. A journalist wants the story too.",
           "The reporter requests permission to publish a technical write-up. A journalist is also asking questions."]; },
  ev:()=>{
   const leo = burnedLeo() ? `<div class="post bad"><div class="who"><span class="av">?</span><b>anon_student</b><span>· forum post</span></div><p>I found a shop's customer list open on the internet and emailed them to help. They ${S.f.blameLeo?"called the police on me":"threatened me with the police"}. Lesson learned: never report anything.</p><div class="meta">2,300 replies</div></div>`
    : `<div class="email"><dl><dt>From</dt><dd>Leo Carter</dd><dt>Subject</dt><dd><b>Can I write about it?</b></dd></dl><div class="bd"><p>My teacher says it'd make a great case study. I won't name customers or post the link. Could I publish it once you're happy it's fixed?</p></div></div>`;
   const press = `<div class="email" style="margin-top:10px"><dl><dt>From</dt><dd>desk@techweekly.example</dd><dt>Subject</dt><dd><b>Kestrel Kicks data exposure: comment?</b></dd></dl><div class="bd"><p>We're running a piece on Wednesday. Would you like to comment?</p></div></div>`;
   const tl = `<pre class="code">Common practice in coordinated disclosure:
  reporter and company agree a publication date once fixed
  write-up names the issue, not the people affected
  many organisations publish a thank-you page for reporters
${S.f.credited?'Your status: <span class="g">already credited Leo publicly</span>':''}</pre>`;
   return [leo+press, leo+press, leo+press+tl][S.level]; },
  q:["What should Amira say?","How do you handle the write-up and the press?","Decide your disclosure position."],
  choices:[
   {t:"Agree a date with Leo, and check his write-up has no customer details", d:["Say yes, and help him get it right","Agree a publication date and review it for personal data","Coordinated disclosure: agreed date, review for personal data, joint statement to press"], fx:{goodwill:15,trust:5}, flag:"coordinated",
    lock:()=> burnedLeo() ? "Locked: after Act "+(S.f.blameLeo?"3":"1")+", Leo won't work with you" : null,
    out:"Leo's write-up is clear and careful. The journalist quotes both of you, and the story is about a fix, not a cover-up."},
   {t:"Make Leo sign a strict non-disclosure agreement", d:["Make him promise never to talk about it","Ask him to sign an NDA and stay silent","Request a confidentiality agreement covering the finding"], fx:{goodwill:-15}, flag:"nda",
    out:"Leo's parents say no. The journalist hears about the NDA request and adds a paragraph about it."},
   {t:"Decline to comment", d:["Say nothing and hope it blows over","\"No comment\" to the journalist","No statement"], fx:{trust:-10}, flag:"noComment",
    out:"The article runs without your side. \"Kestrel Kicks declined to comment\" is the line everyone remembers."},
   {t:"Offer Leo work experience, and publish a proper way to report bugs", d:["Turn the finder into a helper","Invite Leo in for a week, and add a security contact page to the website","Work placement for the reporter, plus a published vulnerability disclosure policy and security.txt"], fx:{goodwill:25,trust:10}, flag:"hiredLeo",
    lock:()=> S.f.credited ? null : burnedLeo() ? "Locked: after Act "+(S.f.blameLeo?"3":"1")+", Leo won't work with you" : "Locked: you didn't credit Leo publicly in Act 5",
    unlock:"Unlocked: you credited Leo publicly in Act 5",
    out:"The journalist's headline is \"Teen who found shop's data leak now helps protect it\". Leo's teacher pins it on the classroom wall."}],
  dflt:2,
  talk:["Should people who find security problems get thanked, rewarded, or neither?","What's the difference between telling the world about a problem before and after it's fixed?","Why do many organisations now publish a vulnerability disclosure policy, and what should it promise?"] },

{ act:8, clock:"One month later", title:"Never again", who:"Amira (with the team)", tab:["Proposals","Review findings","Incident timeline"],
  text:()=>["The launch went ahead. Amira has £25,000 to stop anything like this happening again. There's only enough for one plan.",
            "The review is complete. £25,000, and three proposals on the table.",
            "Post-incident review complete. £25,000 budget. Choose the plan that addresses root cause."],
  ev:()=>{
   const pitch = `<div class="pitch"><div><b>Plan A: Fix the basics</b>Automatic checks that no storage is public, stronger password storage, 2-step login for customers, and a security contact page.</div>
<div><b>Plan B: Insurance</b>A cyber insurance policy that pays out after the next breach.</div>
<div><b>Plan C: Lawyers</b>A legal firm on standby to send warning letters to anyone who probes the website.</div></div>`;
   const causes = [["Customer exports saved in a public folder", true],["Passwords stored with weak, old hashing", true],["No way for outsiders to report problems", true],["Report ignored or delayed", S.f.spam||S.f.silent],["Reporter threatened or blamed", burnedLeo()],["Evidence destroyed during response", S.f.deletedLogs]].filter(x=>x[1]);
   const find = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Root cause found</th></tr></thead><tbody>${causes.map(c=>`<tr><td>${c[0]}</td></tr>`).join("")}</tbody></table>`;
   const tl = S.path.map((p,k)=>`${ACTS[k].clock.padEnd(16)}${ACTS[k].choices[p.i].t}${p.to?" (timed out)":""}`).join("\n");
   return [pitch, pitch+find, pitch+find+`<pre class="code">${esc(tl)}</pre>`][S.level]; },
  q:["Which plan should Kestrel Kicks pay for?","Which proposal gets the money?","Which proposal addresses the root cause?"],
  choices:[
   {t:"Fix the basics: storage checks, better passwords, 2-step login, a report page", d:["Fix what actually went wrong","Cheap fixes that tackle each cause the review found","Config monitoring, modern password hashing, MFA and a VDP: controls mapped to root cause"], fx:{data:15,goodwill:10}, flag:"fixedRight",
    out:"Not glamorous, but every finding in the review now has a fix and someone responsible for it."},
   {t:"Buy cyber insurance and change nothing else", d:["Pay someone else to worry about it","Insure against the next one instead of preventing it","Risk transfer without remediation"], fx:{cost:15,data:-5}, flag:"insured",
    out:"The policy arrives. So does a questionnaire from the insurer asking what you've fixed. The honest answer is nothing."},
   {t:"Hire lawyers to warn off anyone who probes the site", d:["Scare people away from looking","Legal letters for anyone who reports or tests anything","Aggressive legal posture towards researchers"], fx:{goodwill:-25,cost:10}, flag:"lawyers",
    out:"Reports of problems stop arriving. The problems don't stop existing."},
   {t:"The basics, plus a disclosure page and yearly expert test", d:["Fix things, and make it safe for people like Leo to help","Plan A, plus a public reporting policy and an annual check by professionals","Root-cause fixes plus a VDP, security.txt and an annual authorised penetration test"], fx:{data:20,goodwill:20,cost:5}, flag:"fixedRight", flag2:"vdp",
    lock:()=> (S.f.coordinated||S.f.hiredLeo) ? null : burnedLeo() ? "Locked: after how Leo was treated, no researcher wants to work with you" : "Locked: you never built a working relationship with a researcher in Act 7",
    unlock:"Unlocked: researchers trust you after Act 7",
    out:"Within six months, two more people report small problems through the new page. Both are fixed in a day, quietly and properly."}],
  dflt:1,
  talk:["What's the one thing that would have stopped all of this?","Which plan fixes the cause and which only deals with what happens afterwards?","How would you measure whether Kestrel Kicks is now easier or harder to breach?"] }
];

const ENDS = {
 trusted:{t:"Patched and trusted", k:"Ending 1 of 3", d:"Kestrel Kicks came out of it stronger. The leak was closed, customers were told the truth, and the student who warned them is now part of the story people tell about the brand."},
 bruised:{t:"Fixed, but bruised", k:"Ending 2 of 3", d:"The leak was closed and the launch went ahead, but customers and the security community remember the things you got wrong as much as the things you got right."},
 lost:{t:"Breach of trust", k:"Ending 3 of 3", d:"Customers' details were used against them, and Kestrel Kicks spent the rest of the year dealing with complaints, the regulator and its reputation."}
};
const ENDING = m => (m.data<35 || m.trust<30) ? "lost" : (m.data>=65 && m.trust>=60 && m.goodwill>=50) ? "trusted" : "bruised";
const DEB = ["Which choice felt hardest, and why?","Was there a moment you'd go back and change?","How did the way you treated Leo change the rest of the story?","Who was really to blame for the leak?",
 ["What one thing will you do differently with your own passwords after today?","If you found a security problem on a website, what would you do, and what wouldn't you do?","Which single control would have changed the outcome most, and at which act?"]];

function epilogue(){
 const f = S.f, leaked = S.m.data<35 || f.assumed || f.leftOpen;
 return [
  ["Leo", f.hiredLeo ? "Spent a week of work experience at Kestrel Kicks and now wants to study cyber security at university. His write-up got full marks." : f.coordinated ? "Published a careful write-up that his teacher now uses as a case study." : f.blameLeo ? "Was cleared by the police, but says he will never report a security problem again." : f.threatened ? "Never heard from Kestrel Kicks again. He told his friends not to bother reporting things." : f.nda ? "Refused to sign the NDA, and never got a thank you either." : "Got a short thank-you email in the end. He'd hoped for a little more."],
  ["Customers", f.targeted||f.resetAll ? (f.warned||f.takedown ? "A few lost a small amount to scam texts, but most spotted the trick because they'd been warned." : "Kept control of their accounts, but many were caught out by the scam texts.") : leaked ? "Many had accounts taken over and orders redirected, and some lost money to scam texts." : "Had to reset passwords and put up with some disruption, but most were fine."],
  ["Kestrel Kicks", f.waited ? "Was criticised by the ICO for reporting late." : f.vague ? "Was told by the ICO that its customer messages were too vague to help anyone." : f.told||f.credited ? "The ICO closed the case, noting the quick, honest notification and the fixes made." : "Had a difficult conversation with the ICO about what it knew and when."],
  ["Next year", f.vdp ? "Two more people reported small problems through the new page. Both were fixed within a day." : f.fixedRight ? "A routine scan found another folder set to public by mistake. It was locked within minutes, before anyone else saw it." : f.lawyers ? "A researcher found another open folder and decided not to report it, after reading about the lawyers." : "Another misconfigured folder was found the same way, by a stranger, and the whole story nearly repeated itself."],
  ["The downloader", f.scoped&&(f.told||f.credited) ? "Their stolen list was much less useful: passwords had been reset and customers knew to expect scams." : "Sold the customer list on, and it turned up in scam campaigns for months."]
 ];
}
