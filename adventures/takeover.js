/* Takeover: a volunteer-run teen music festival loses its main social media account to scammers ten days before the gates open.
   Story data for adventures/engine.html. build.js inlines it to make docs/cyberquest-takeover.html. */
const CFG = {
 key:"cyberquest-takeover", caseNo:"RS-1006",
 learnLabel:"Read: Staying safe on CyberLearn",
 subtitle:"Takeover · account hijack and scam story edition",
 hello:"Welcome, crew.",
 lead:"Riverside Sound is a small music festival run by a few staff and a lot of student volunteers. Ten days before the gates open, scammers take over its social media account and start selling fake tickets to fans. Your team makes the calls across eight acts, and every choice changes who gets hurt.",
 rules:["Each act gives you <b>evidence</b> and a set of <b>choices</b>. Earlier decisions <b>unlock</b> or <b>lock</b> some of them. Talk it through as a team, then decide.",
  "Four <b>hidden meters</b> track fan trust, fan safety, cost and crew morale. They decide your ending.",
  "There's no perfect score and no single right answer, just <b>consequences</b>.",
  "After each choice, use the <b>Talk about it</b> question before moving on.",
  "Work in teams of 2–4, or play as a whole room and vote."],
 ethics:"Everything here is fictional or simulated, including the Flocker app. The scams are described so you can <b>recognise and stop</b> them. If it ever happens to you for real, tell a trusted adult, contact your bank straight away if money is involved, and report it.",
 startLabel:"Open the crew chat",
 names:{trust:"Fan trust",safety:"Fan safety",cost:"Cost",crew:"Crew morale"}, inverse:["cost"],
 start:{trust:60,safety:50,cost:10,crew:60}, meterNote:"Higher is better, except cost. Fan safety is how well fans were protected from the scammers.",
 roles:[["Tola Adeyemi, festival manager","The festival, the money, the final say"],["Jordan, 17, social media volunteer","The account, owning up, fixing it"],["Comms crew","Fans, parents, the other channels"],["Gate team","Festival day and who gets in"]],
 pacing:[["0–5 min","Intro, teams and roles"],["5–55 min","Eight acts, about 6 minutes each with discussion"],["55–65 min","Ending, path reveal and debrief"],["Optional","Second playthrough chasing a better ending (+25 min)"]]
};
const backIn = () => !!(S.f.quickBack || S.f.officialRecovery);
const honestLine = () => (took(4,0)||took(4,3)) && (took(5,0)||took(5,3));

/* ---------- evidence builders ---------- */
const strikeDM = () => `<div class="post"><div class="who"><span class="av" style="background:#1f6feb">F</span><b>Flocker Support Team ✔</b><span>· direct message</span></div>
<p><b>Final notice: copyright violation.</b> Your account @RiversideSound used music without permission in a recent video. Your account will be <b>permanently deleted in 24 hours</b> unless you appeal.</p>
<span class="fake">Appeal now</span><div class="meta">Sent 16:18 · This account follows 0 people</div></div>
${S.level>=1?`<div class="hover">The "Appeal now" button goes to <span class="mono">flocker-appeals-centre.example/login</span>, which asks for the password <b>and</b> the 6-digit code from the text message.</div>`:""}
${S.level>=2?`<pre class="code">Display name: "Flocker Support Team ✔"  (the tick is an emoji in the name)
Handle: @flockr_help_desk_2291   created: <span class="y">3 days ago</span>
Appeal page: real-time phishing kit: relays password <span class="r">and SMS code</span>
  to the real login within seconds, then changes email + phone
Account 2FA: <span class="y">SMS codes</span> · shared crew password · 4 admins</pre>`:""}`;

const ACTS = [
{ act:1, clock:"Fri 16:20", title:"The copyright strike", who:"Jordan + Tola", tab:"Festival account DMs",
  text:()=>[
   "Jordan, a 17-year-old volunteer, looks after Riverside Sound's Flocker account: 80,000 followers and the main way fans hear about tickets. This message pops up. Panicking, Jordan taps the button, types the password and the code from the text message. The page says \"Appeal received\".",
   "Jordan, a student volunteer, runs the festival's Flocker account. After reading this message they tap the link and enter the password and the login code from a text. The page says \"Appeal received\", then the app logs them out.",
   "16:19: the volunteer account manager submits credentials and an SMS one-time code to the page linked below. Thirty seconds later the session on their phone is terminated."],
  ev:strikeDM,
  q:["Jordan has a horrible feeling. What should they do?","What does Jordan do next?","Jordan asks you what to do. What's your advice?"],
  choices:[
   {t:"Tell Tola straight away, even though it's embarrassing", d:["Owning up fast is brave, and it helps","Message the festival manager now and screenshot the DM","Report immediately so the other admins can act before the attacker removes them"], fx:{safety:15,crew:5}, flag:"reported",
    out:"Tola gets Jordan's message at 16:24. She's not happy, but she's glad to know. The DM and the fake page are saved as screenshots."},
   {t:"Quietly try to change the password", d:["Fix it yourself and tell no one","Try to log back in and change the password","Attempt solo recovery without escalation"], fx:{safety:5}, flag:"quiet",
    out:"The password has already been changed and the recovery email isn't the festival's any more. Jordan spends the evening trying alone."},
   {t:"Ignore it: the page said the appeal worked", d:["It said 'appeal received', so it's fine","Assume the logout was a glitch","No action"], fx:{safety:-15}, flag:"ignored",
    out:"Jordan goes out with friends. The person who now controls @RiversideSound gets to work."}],
  dflt:2,
  talk:["Why did the message say \"24 hours\"?","Jordan typed in a code from a text message. Why didn't that stop the scammer?","Why can SMS codes be phished in real time, and which kinds of 2-step login resist it?"] },

{ act:2, clock:"Fri 22:40", title:"Locked out", who:"Tola + Jordan", tab:["Festival account","Account + recovery options","Account + audit trail"],
  text:()=>{
   const pre = S.f.reported ? "Tola has known since 16:24. " : S.f.quiet ? "Jordan finally tells Tola at 22:30, after six hours of trying alone. " : "Fans start tagging the festival in confused posts, and that's how Tola finds out. ";
   return [pre+"The festival's account has a new profile picture and is posting about a \"crypto giveaway\".",
           pre+"The account's email and phone number have been changed. It's now posting a fake giveaway to 80,000 followers.",
           pre+"Recovery email, phone and password have all been changed, and the attacker is posting from the account."]; },
  ev:()=>{
   const post = `<div class="post bad"><div class="who"><span class="av" style="background:#e3008c">RS</span><b>Riverside Sound</b><span>@RiversideSound · 21:58</span></div><p>🎉 To celebrate 10 years we're giving back! Send any amount of crypto to the wallet below and we'll send DOUBLE back. Only for the next 2 hours!! 🎉</p><div class="meta">1,204 reposts</div></div>`;
   const offer = `<div class="post"><div class="who"><span class="av">?</span><b>HackedAccountFixer</b><span>· DM to Tola</span></div><p>Saw ur account got hacked 😔 I work with Flocker and can get it back in 1 hr. £300 in gift cards, pay upfront.</p></div>`;
   const audit = `<pre class="code">Flocker Business Manager (separate login: Tola + Jordan + 2 ex-volunteers)
21:02  attacker removed admin: jordan.rs
21:03  attacker removed admin: ex-volunteer accounts
${S.f.reported?'<span class="g">Tola\'s admin role: still active (attacker hasn\'t reached it yet)</span>':'<span class="r">22:10  attacker removed admin: tola.adeyemi</span>'}
Official hacked-account form: proof of ownership + ID, typical 12–24 h</pre>`;
   return [post+offer, post+offer, post+offer+audit][S.level]; },
  q:["How do you get the account back?","What's the fastest safe way back in?","Choose your recovery route."],
  choices:[
   {t:"Use Flocker's official hacked-account process", d:["Go through the proper help pages","Fill in the official recovery form and send proof you own it","Official recovery: ownership proof, ID verification, original email history"], fx:{safety:10,crew:5}, flag:"officialRecovery",
    out:"It's slow and the form asks a lot of questions, but by 10am tomorrow the account is back in festival hands."},
   {t:"Pay the \"recovery expert\" who messaged you", d:["They say they can fix it in an hour","Pay £300 in gift cards to the person offering help","Engage an unsolicited third-party recovery service"], fx:{cost:10,safety:-10}, flag:"paidRecovery",
    out:"The gift card codes go. HackedAccountFixer blocks Tola. It was a second scam, aimed at people who'd just been scammed."},
   {t:"Wait for Flocker to notice and fix it", d:["Someone at Flocker will spot it","Report the posts and wait","Passive: rely on platform detection"], fx:{safety:-10}, flag:"waited",
    out:"Flocker removes the giveaway post at 3am. The attacker posts another one at 3:05."},
   {t:"Use Tola's admin access to kick the scammer out now", d:["Tola still has a key. Use it, fast","Log in through the business manager and remove the attacker","Use the surviving Business Manager admin to revoke sessions and reset credentials"], fx:{safety:25,trust:10}, flag:"quickBack",
    lock:()=> S.f.reported ? null : "Locked: by the time anyone knew, the scammer had removed Tola as an admin too",
    unlock:"Unlocked: Jordan reported it within minutes in Act 1",
    out:"Tola gets in through the business manager, logs every device out and resets everything. The account is back by 23:00. But the scammer has already downloaded every private message."}],
  dflt:2,
  talk:["Why would a scammer target someone who has just been scammed?","Why did it matter that Jordan told Tola so quickly?","What does a 'separate admin layer' give you, and why should ex-volunteers lose access?"] },

{ act:3, clock:"Sat 10:00", title:"Fake tickets", who:"Comms crew + Tola", tab:["What fans are seeing","What fans are seeing","Fan reports + scam pattern"],
  text:()=>{
   const x = backIn() ? " You have the main account back, but copycat accounts have popped up." : " The real account is still in the scammer's hands.";
   return ["Fans are seeing posts offering the last tickets at half price."+x,
           "Fake ticket posts are spreading, and fans are asking whether they're real."+x,
           "A ticket-fraud campaign is targeting the fan base."+x]; },
  ev:()=>{
   const src = backIn() ? `<b>Riverside Sound Tickets</b><span>@RiversideSound_Tix · new account</span>` : `<b>Riverside Sound</b><span>@RiversideSound · hijacked</span>`;
   const fake = `<div class="post bad"><div class="who"><span class="av" style="background:#e3008c">RS</span>${src}</div><p>LAST 200 weekend tickets, HALF PRICE 🎟 £35! Box office is down so pay by bank transfer and DM us your email for the e-ticket.</p><div class="meta">Shared 2,900 times</div></div>`;
   const fans = `<div class="chat" style="margin-top:10px"><p><b>Fan, 15</b>is this real?? my mum said she'd pay if it's legit</p><p><b>Parent</b>I've transferred £70 for two. When do the tickets arrive?</p></div>`;
   const tech = `<pre class="code">Real ticket sales: website checkout only (card, with buyer protection)
Scam asks for: <span class="r">bank transfer</span> (hard to reverse) + email address
Receiving accounts: 3 different names  <span class="y">(money mule accounts)</span>
E-tickets sent: copies of one real QR code, screenshotted from a fan's post</pre>`;
   return [fake+fans, fake+fans, fake+fans+tech][S.level]; },
  q:["Fans are falling for fake tickets. What does the crew do?","How do you stop the fake ticket scam?","Choose your response to the ticket fraud."],
  choices:[
   {t:"Warn fans on every other channel you have", d:["Use the website, email and other apps to warn fans","Banner on the website, an email to every ticket buyer, posts on other apps, local radio","Out-of-band warning across all owned channels: only buy via the website, never by bank transfer"], fx:{safety:20,trust:5}, flag:"warnedFans",
    out:"Hundreds of fans reply \"thank you, nearly fell for it\". The scam keeps going, but fewer people believe it."},
   {t:"Report the fake posts and wait", d:["Tell Flocker and let them sort it","Report each post as a scam","Platform reporting only"], fx:{safety:5},
    out:"Some posts come down. New ones go up. The reports are a tiny bit of help."},
   {t:"Post that Jordan caused this, to show you've acted", d:["Tell fans who to blame","Name the volunteer who clicked the link","Publicly attribute the compromise to the staff member"], fx:{crew:-25,trust:-5}, flag:"blamedJordan",
    out:"Jordan reads the comments and leaves the crew. The other volunteers get the message: never admit a mistake."},
   {t:"Pin a warning on the real account and get the fakes removed", d:["You have the account back, so use it","Pin a scam warning and report the copycats as impersonation","Pinned advisory on the verified account; impersonation takedowns via the platform"], fx:{safety:25,trust:10}, flag:"pinned",
    lock:()=> backIn() ? null : S.f.paidRecovery ? "Locked: the 'recovery expert' took the money and vanished in Act 2" : "Locked: you still don't have the account back",
    unlock:"Unlocked: you got the account back in Act 2",
    out:"The pinned post is seen 200,000 times. Flocker removes the copycat accounts within hours because the real one is reporting them."}],
  dflt:1,
  talk:["What's the clue that a ticket seller is a scammer?","Why do scammers ask for bank transfers instead of card payments?","What is a money mule, and why are young people often recruited to be one?"] },

{ act:4, clock:"Sat 15:00", title:"Fans who paid", who:"Tola", tab:["Messages from fans","Messages + numbers","Messages + reporting routes"],
  text:()=>["Sixty fans, many of them teenagers, sent money to the scammers. They're upset and asking what to do.",
            "About 60 fans paid scammers £35 to £70 each. Some are under 18 and used a parent's bank app.",
            "Roughly 60 victims, total losses around £3,000, mostly by bank transfer. Victims include minors."],
  ev:()=>{
   const msgs = `<div class="chat"><p><b>Fan, 16</b>I paid £35 from my savings. I feel so stupid. Please don't tell my parents.</p><p><b>Parent</b>My daughter paid these people. What are you going to do about it?</p></div>`;
   const nums = `<table class="pkt" style="margin-top:10px"><thead><tr><th>How they paid</th><th>Fans</th><th>Can it be reversed?</th></tr></thead><tbody>
<tr class="hot"><td>Bank transfer</td><td>51</td><td>Sometimes, if the bank is told quickly</td></tr><tr><td>Card</td><td>9</td><td>Usually, through the card company</td></tr></tbody></table>`;
   const routes = `<pre class="code">UK: victims contact their bank first (reimbursement rules for
  authorised push payment fraud), then report to <span class="g">Report Fraud</span>
Scam posts/accounts: report to the platform
Under-18s: tell a parent, carer or trusted adult
${S.f.reported?'Evidence held: <span class="g">phishing DM, fake page, login alerts</span>':'Evidence held: <span class="r">almost none</span>'}</pre>`;
   return [msgs, msgs+nums, msgs+nums+routes][S.level]; },
  q:["What do you tell the fans who paid?","How do you help the fans who lost money?","Decide your victim support approach."],
  choices:[
   {t:"Tell them exactly how to get help, and that it's not their fault", d:["Be kind, and tell them what to do next","Contact your bank today, report it to Report Fraud, keep screenshots, tell a trusted adult","Clear victim guidance: bank first, Report Fraud, preserve evidence, safeguarding message for minors"], fx:{safety:15,trust:10}, flag:"guided",
    out:"Most fans contact their bank the same day. Over the next fortnight, about half get their money back."},
   {t:"Let every scammed fan in for free", d:["They paid someone, so let them in","Honour the fake tickets out of the festival's money","Absorb victims' losses as free entry"], fx:{trust:15,cost:20}, flag:"honoured",
    out:"Fans are thrilled. Then the scammers start advertising \"tickets the festival has promised to honour\", and new fans fall for it."},
   {t:"Say it's not the festival's problem", d:["They bought from a fake account. Not your fault","Reply that you can't help with third-party scams","Decline responsibility"], fx:{trust:-25}, flag:"notOurProblem",
    out:"Screenshots of your reply spread fast. Parents are furious, and the local news picks it up."},
   {t:"Put every fan's evidence into one police report, with your account records", d:["Gather the proof so the police can act","Collect fans' screenshots and payment details into one report, with Jordan's DM and the login alerts","Consolidated Report Fraud submission: victim evidence plus the phishing and account-takeover artefacts"], fx:{safety:15,trust:10}, flag:"police",
    lock:()=> S.f.reported ? null : "Locked: nobody kept the phishing DM or login alerts in Act 1, so there's no evidence to link it all",
    unlock:"Unlocked: Jordan saved the evidence in Act 1",
    out:"The police link your report to three other festivals hit by the same gang. Banks freeze two of the receiving accounts."}],
  dflt:2,
  talk:["Why might a teenager not want to tell their parents they'd been scammed?","Why does it matter how quickly someone tells their bank?","How does joining up many small reports help the police more than each one on its own?"] },

{ act:5, clock:"Sun 11:00", title:"The threat", who:"Tola + the headliner's agent", tab:["New message","New message + what's in the DMs","Message + data audit"],
  enter(){ if(S.f.honoured){ S.m.safety = clamp(S.m.safety-10); S.event = "A new wave of fake posts claims \"the festival will honour these tickets\". Another 40 fans pay."; } },
  text:()=>["The scammer sends a new message. They have the festival's private messages, and they want money.",
            "An email arrives from the scammer. They downloaded the account's private messages and are threatening to post them.",
            "Extortion attempt: the attacker exported the account's DM history during the takeover."],
  ev:()=>{
   const note = `<div class="ransom"><strong>WE HAVE YOUR DMs.</strong><br><br>Artist fees. Volunteer phone numbers. That argument with the headliner. Pay £2,000 in crypto by Tuesday or it all goes public.</div>`;
   const what = `<table class="pkt" style="margin-top:10px"><thead><tr><th>In the messages</th><th>Risk</th></tr></thead><tbody>
<tr class="hot"><td>Volunteers' phone numbers (some under 18)</td><td>Scam calls and texts</td></tr><tr><td>Artist fees</td><td>Embarrassing, not dangerous</td></tr><tr><td>Fans' questions and emails</td><td>Targeted scams</td></tr></tbody></table>`;
   const tech = `<pre class="code">Wallet in demand:  bc1q...7f3k
${S.f.police?'Wallet seen in: <span class="g">your Act 4 police report (the fake giveaway)</span>':'Wallet seen in: <span class="y">unknown</span>'}
Personal data in DMs → likely a reportable breach to the ICO</pre>`;
   return [note, note+what, note+what+tech][S.level]; },
  q:["Should the festival pay?","Pay, ignore or refuse?","Make the call on the extortion demand."],
  choices:[
   {t:"Refuse, report it, and warn the people in those messages", d:["Don't pay, and protect the people affected","Refuse, report it, and tell volunteers and fans to watch out for scam calls","Refuse; report to police and the ICO; notify affected individuals"], fx:{trust:10,safety:10}, flag:"warnedPeople",
    out:"The volunteers are grateful for the warning. Two of them get scam calls that week, and both hang up straight away."},
   {t:"Pay to make it go away", d:["Just pay and be done","Pay the £2,000 and hope they delete it","Pay for a deletion promise"], fx:{cost:25,safety:-10}, flag:"paid",
    out:"The money goes. A week later the scammer asks for more."},
   {t:"Ignore it and tell nobody", d:["Don't reply, don't tell anyone","Pretend it never arrived","No response, no notification"], fx:{safety:-10}, flag:"silent",
    out:"The scammer posts a few volunteer phone numbers online. The volunteers find out from strangers calling them."},
   {t:"Give it to the police with your Act 4 report: it's the same wallet", d:["Connect the dots for the police","The wallet matches the fake giveaway, so add it to the report","Link the extortion wallet to the prior fraud report for attribution"], fx:{safety:15,trust:10}, flag:"linked",
    lock:()=> S.f.police ? null : "Locked: there's no earlier police report from Act 4 to connect it to",
    unlock:"Unlocked: your Act 4 police report already has the giveaway wallet",
    out:"The match helps investigators trace the wallet. The threats stop when the gang realises the police are on to them."}],
  dflt:2,
  talk:["Is paying a blackmailer ever a good idea?","Whose private information was in those messages, and who should be told?","Why does a payment rarely make a threat go away for good?"] },

{ act:6, clock:"Tue 18:00", title:"Lock it down", who:"Jordan + Tola", tab:["Account check","Account check","Account audit"],
  enter(){ if(S.f.paidRecovery){ S.m.safety = clamp(S.m.safety-10); S.event = "The fake \"recovery expert\" used the details Tola sent them to try to get into the festival's email account too."; } },
  text:()=>{
   const who = S.f.blamedJordan ? "With Jordan gone, Tola works through the accounts alone." : "Jordan and Tola sit down to make sure this can't happen again.";
   return [who+" They find some scary things.", who+" The account check isn't pretty.", who+" Access review findings below."]; },
  ev:()=>{
   const chk = `<ul class="check"><li>Password shared in the crew group chat <span class="no">yes ✘</span></li><li>2-step login <span class="mid">text message codes</span></li>
<li>Admins who left the crew last year <span class="no">2 still active ✘</span></li><li>Connected app "FollowerBoost Pro" <span class="no">full access ✘</span></li></ul>`;
   const tech = `<pre class="code">Same password used on: Flocker, festival email, ticketing admin
FollowerBoost Pro scopes: <span class="r">post, read DMs, manage account</span>
Passkey / authenticator app support: <span class="g">available, not enabled</span></pre>`;
   return [chk, chk, chk+tech][S.level]; },
  q:["How do you lock the accounts down?","What's the fix?","Choose your access control changes."],
  choices:[
   {t:"Everyone gets their own login, with an app or passkey for 2-step", d:["One person, one login, a proper second step","Separate logins, an authenticator app or passkey, remove old admins and unknown apps","Individual accounts, phishing-resistant MFA, least privilege, revoke stale access and third-party apps"], fx:{safety:20,crew:5}, flag:"lockedDown",
    out:"It takes an evening. Every account now has named owners, a proper second step and no strangers."},
   {t:"Change the shared password and post the new one in the group chat", d:["New password, same habits","Quick fix: share the new password like before","Credential rotation without changing practice"], fx:{safety:-5}, flag:"sharedAgain",
    out:"Done in thirty seconds. Forty people now know the new password, including two who left the crew last year."},
   {t:"Only Tola can post from now on", d:["One person in charge of everything","Lock everyone else out of the accounts","Single-admin model"], fx:{safety:10,crew:-15}, flag:"tolaOnly",
    out:"It's safer, but Tola now has a festival to run and every post to write. The volunteers feel trusted with nothing."},
   {t:"Jordan leads the clean-up, using what they learned the hard way", d:["The person who made the mistake helps fix it","Jordan runs the account check and teaches the crew","Remediation led by the compromised user, plus MFA and access review"], fx:{safety:20,crew:15}, flag:"jordanLeads",
    lock:()=> S.f.blamedJordan ? "Locked: Jordan left the crew after being blamed in Act 3" : null,
    unlock:"Unlocked: you stood by Jordan",
    out:"Jordan explains to the crew exactly how the trick worked. Everyone sets up an authenticator app that evening, and the old admins and the FollowerBoost app are removed."}],
  dflt:1,
  talk:["Why is sharing one password with a big group risky?","Why should people who leave a team lose their access?","What makes a passkey or authenticator app harder to phish than a text message code?"] },

{ act:7, clock:"Fri 12:00", title:"Gates open", who:"Gate team + Tola", tab:["Gate scanners","Gate scanners","Gate scanners + numbers"],
  enter(){ if(S.f.sharedAgain){ S.m.trust = clamp(S.m.trust-15); S.m.safety = clamp(S.m.safety-5); S.event = "Last night someone posted \"FESTIVAL CANCELLED\" from the festival account. A former volunteer's hacked phone still had the group chat, and the new password in it."; } },
  text:()=>["Festival day! Thousands of fans are queuing. Some of them have fake tickets and don't know it yet.",
            "The gates open at noon. The scanners are rejecting a steady stream of fake e-tickets.",
            "Gates open. Fraudulent tickets are presenting at entry and crowd pressure is building at gate B."],
  ev:()=>{
   const board = `<div class="led">Gate A scans ......... <span class="ok">4,210 valid</span><br>Gate B scans ......... <span class="ok">3,980 valid</span><br>Rejected (copied QR) ... <span class="bad">${S.f.honoured?"140":"96"}</span><br>Queue at Gate B ....... <span class="bad">40 min</span></div>`;
   const tech = `<pre class="code">Site capacity: 9,000   Valid tickets sold: 8,700
Rejected: duplicates of one real QR code (posted by a fan online)
Crowd safety: overfilling the site is a <span class="r">safety</span> risk, not just a money one</pre>`;
   return [board, board, board+tech][S.level]; },
  q:["Fans with fake tickets are at the gate. What happens?","How does the gate team handle fake tickets?","Decide your entry policy for fraud victims."],
  choices:[
   {t:"Open a help desk: check names against the victim list, offer cheap tickets", d:["Be fair, but keep count","A help desk for scammed fans with a discounted ticket, up to the safe limit","Victim desk with verification against reports; discounted entry within capacity"], fx:{trust:10,cost:5},
    out:"It's slow, but fans who were scammed feel treated fairly, and the site stays under its safe limit."},
   {t:"Turn away anyone without a real ticket", d:["Rules are rules","No valid ticket, no entry","Strict entry policy"], fx:{trust:-10,safety:5},
    out:"The gate is orderly, but some teenagers are left crying outside. A parent films it."},
   {t:"Let everyone in to avoid trouble at the gate", d:["Wave them all through","Open the gates to clear the queue","Suspend ticket checks"], fx:{safety:-15,cost:10}, flag:"overcrowd",
    out:"The queue disappears, and so does any idea of how many people are inside. By evening the main stage area is dangerously packed."},
   {t:"Welcome scammed fans with free tickets donated by the headliner", d:["The band heard your story and wants to help","Neon Harbour donates 100 tickets after seeing how honest you've been","Artist-funded entry for verified victims, within capacity"], fx:{trust:20,crew:10}, flag:"headliner",
    lock:()=> honestLine() ? null : "Locked: the headliner only stepped in because of honest, helpful choices in both Act 4 and Act 5",
    unlock:"Unlocked: your honesty in Acts 4 and 5 won the headliner over",
    out:"Neon Harbour announce it from the stage: \"This one's for everyone who got scammed. You're with us.\" The crowd goes wild."}],
  dflt:1,
  talk:["Was it fair to turn people away who'd been tricked?","Why is letting everyone in a safety problem, not just a money problem?","How do you balance kindness to victims with the risk of rewarding the scam?"] },

{ act:8, clock:"Two weeks later", title:"Next year", who:"Tola (with the crew)", tab:["Proposals","Review findings","Incident timeline"],
  text:()=>["The festival is over. Tola has £8,000 to make sure next year is different. There's only enough for one plan.",
            "The review is done. £8,000 and three proposals.",
            "Post-incident review complete. £8,000 budget. Choose the plan that addresses root cause."],
  ev:()=>{
   const pitch = `<div class="pitch"><div><b>Plan A: Basics and culture</b>Passkeys or authenticator apps on every account, a social media security checklist, and a \"report it, no blame\" rule.</div>
<div><b>Plan B: Buy the blue tick</b>Pay for a verified badge so fans know it's the real account.</div>
<div><b>Plan C: No more volunteers</b>Ban student volunteers from touching social media.</div></div>`;
   const causes = [["Phishable text-message codes", true],["One password shared with the whole crew", true],["Old admins and apps never removed", true],["Report delayed", !S.f.reported],["Volunteer blamed in public", S.f.blamedJordan],["Fans not told how to buy safely", !S.f.warnedFans&&!S.f.pinned]].filter(x=>x[1]);
   const find = `<table class="pkt" style="margin-top:10px"><thead><tr><th>Root cause found</th></tr></thead><tbody>${causes.map(c=>`<tr><td>${c[0]}</td></tr>`).join("")}</tbody></table>`;
   const tl = S.path.map((p,k)=>`${ACTS[k].clock.padEnd(16)}${ACTS[k].choices[p.i].t}${p.to?" (timed out)":""}`).join("\n");
   return [pitch, pitch+find, pitch+find+`<pre class="code">${esc(tl)}</pre>`][S.level]; },
  q:["Which plan should Riverside Sound pay for?","Which proposal gets the money?","Which proposal addresses the root cause?"],
  choices:[
   {t:"Basics and culture: passkeys, a checklist, no-blame reporting", d:["Fix the habits, not just the account","Cheap fixes that tackle what really went wrong","Phishing-resistant MFA, access hygiene and a just culture: controls mapped to root cause"], fx:{safety:10,crew:10}, flag:"fixedRight",
    out:"Not exciting, but every problem in the review now has a fix and a name next to it."},
   {t:"Buy the blue tick", d:["A badge will make it safe","Pay for verification and nothing else","Brand verification without security change"], fx:{cost:10}, flag:"tick",
    out:"The badge looks great. It would look just as great on a hijacked account."},
   {t:"Ban volunteers from social media", d:["No students, no mistakes","Only paid staff run the accounts","Remove the human factor by excluding volunteers"], fx:{crew:-20}, flag:"banned",
    out:"The volunteers feel blamed. The paid staff use the same shared password the volunteers did."},
   {t:"Jordan's crew runs a scam-awareness campaign for fans, plus the basics", d:["Fans learn from the people who lived it","Plan A, plus a video series by the student crew on spotting fake tickets","Root-cause fixes plus peer-led awareness aimed at the fan base"], fx:{safety:15,crew:15,trust:5}, flag:"fixedRight", flag2:"campaign",
    lock:()=> S.f.jordanLeads ? null : S.f.blamedJordan ? "Locked: Jordan left after being blamed in Act 3" : "Locked: Jordan didn't lead the clean-up in Act 6",
    unlock:"Unlocked: Jordan led the clean-up in Act 6",
    out:"The crew's \"Is that ticket real?\" videos get more views than the festival's line-up announcement."}],
  dflt:1,
  talk:["What's the one habit that would have stopped all of this?","Which plan fixes the cause and which only makes things look better?","How would you know if next year's crew is safer than this year's?"] }
];

const ENDS = {
 control:{t:"Back in control", k:"Ending 1 of 3", d:"Riverside Sound got its account back, looked after the fans who were tricked, and came out with a crew that knows exactly how the scam works. Fans trust it more than before."},
 hurt:{t:"Recovered, but fans got hurt", k:"Ending 2 of 3", d:"The festival went ahead and the account came back, but too many fans lost money or were let down along the way. Some won't be back next year."},
 lost:{t:"Lost the crowd", k:"Ending 3 of 3", d:"Scammers ran rings round the festival for days. Fans lost money, volunteers were exposed, and Riverside Sound's name is now linked with the scam."}
};
const ENDING = m => (m.safety<35 || m.trust<30 || S.f.overcrowd&&m.safety<50) ? "lost" : (m.safety>=65 && m.trust>=60) ? "control" : "hurt";
const DEB = ["Which choice felt hardest, and why?","Was there a moment you'd go back and change?","How did the way the team treated Jordan change the story?","Who was most to blame: Jordan, the festival, Flocker or the scammers?",
 ["What one thing will you change about your own accounts after today?","What would you tell a friend who's just been scammed?","Which single control would have changed the outcome most, and at which act?"]];

function epilogue(){
 const f = S.f;
 return [
  ["Jordan", f.campaign ? "Fronts the crew's scam-awareness videos and has been asked to talk at three local schools." : f.jordanLeads ? "Now runs the crew's security checklist. Their training starts with \"I fell for it, here's how.\"" : f.blamedJordan ? "Left the crew and deleted their account. They've never told anyone what happened." : "Still volunteers, but quietly. Nobody ever really talked to them about what happened."],
  ["Fans", f.guided||f.police ? "About half of those scammed got their money back through their banks. Most say they'd spot the trick now." : f.honoured ? "The first wave got in free. The second wave, who fell for scams 'the festival would honour', didn't." : f.notOurProblem ? "Lost their money, and felt the festival didn't care." : "Some got their money back, most didn't, and few were sure what to do."],
  ["The festival", f.headliner ? "Neon Harbour's gesture went viral, and next year sold out in a day." : f.overcrowd ? "Was investigated by the council for letting the site get dangerously overcrowded." : f.sharedAgain ? "Spent the opening morning convincing fans it hadn't been cancelled." : "Went ahead, a little bruised, with a few more empty spaces than planned."],
  ["Next year", f.fixedRight ? "A near-identical 'copyright strike' message arrived. Three volunteers reported it within minutes, and nobody clicked." : f.tick ? "A volunteer fell for a 'verify your badge' message. The blue tick was on the hijacked account within the hour." : "Another phishing message got through. The crew had nothing new to stop it."],
  ["The scammers", f.linked ? "Two were traced through the crypto wallet and arrested, along with the mule accounts." : f.police ? "Lost two of their mule accounts to bank freezes." : f.paid ? "Came back a week later asking for more." : "Moved on to the next festival."]
 ];
}
