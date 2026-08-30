/* TMT ESPORTS — dependency-free frontend prototype */
function safeArray(v, fallback=[]){return Array.isArray(v)?v:fallback;}
const state = {
  user: JSON.parse(localStorage.getItem("tmt_user") || "null"),
  registered: JSON.parse(localStorage.getItem("tmt_registered") || "[]"),
  teams: safeArray(JSON.parse(localStorage.getItem("tmt_teams") || "[]")),
  matchTeams: JSON.parse(localStorage.getItem("tmt_match_teams") || "{}"),
  publicTeams: safeArray(JSON.parse(localStorage.getItem("tmt_public_teams") || "null"), [
    {id:"PT1001",name:"Shadow Titans",tag:"STX",mode:"Squad",members:4,size:4,captain:"Rohit",game:"RohitOP",uid:"5548123091",status:"Recruiting"},
    {id:"PT1002",name:"Nova Reapers",tag:"NVR",mode:"Squad",members:3,size:4,captain:"Arjun",game:"NovaArjun",uid:"6821937450",status:"Looking for 1"},
    {id:"PT1003",name:"Velocity Duo",tag:"VLT",mode:"Duo",members:1,size:2,captain:"Karan",game:"KaranX",uid:"7319028456",status:"Looking for 1"},
    {id:"PT1004",name:"Night Owls",tag:"OWL",mode:"Squad",members:4,size:4,captain:"Aman",game:"OwlAman",uid:"9182736450",status:"Full"},
    {id:"PT1005",name:"Phoenix Esports",tag:"PHX",mode:"Squad",members:2,size:4,captain:"Dev",game:"PhoenixDev",uid:"4637281905",status:"Recruiting"}
  ]),
  joinRequests: safeArray(JSON.parse(localStorage.getItem("tmt_join_requests") || "[]")),
  teamInvites: safeArray(JSON.parse(localStorage.getItem("tmt_team_invites") || "[]")),
  notifications: safeArray(JSON.parse(localStorage.getItem("tmt_notifications") || "[]")),
  drafts: {},
  matches: [
    {id:"tm-1001",title:"TMT Winter Cup 2026",game:"Free Fire",mode:"Squad",status:"LIVE",date:"Aug 30, 2026",time:"7:30 PM",slots:"38/48",prize:"₹25,000",map:"Bermuda",roomOpen:true},
    {id:"tm-1002",title:"TMT Clash #24",game:"Free Fire",mode:"Duo",status:"UPCOMING",date:"Aug 31, 2026",time:"6:00 PM",slots:"24/32",prize:"₹10,000",map:"Kalahari",roomOpen:false},
    {id:"tm-1003",title:"Weekend Solo Rush",game:"Free Fire",mode:"Solo",status:"REGISTRATION",date:"Sep 1, 2026",time:"5:30 PM",slots:"71/100",prize:"₹5,000",map:"NexTerra",roomOpen:false},
    {id:"tm-1004",title:"TMT Invitational",game:"Free Fire",mode:"Squad",status:"COMPLETED",date:"Aug 28, 2026",time:"8:00 PM",slots:"48/48",prize:"₹50,000",map:"Alpine",roomOpen:false}
  ],
  users: [
    {id:"U1001",name:"Alex Gamer",email:"alex@example.com",game:"AlexOP",uid:"2187364512",status:"Active",joined:"Aug 24, 2026"},
    {id:"U1002",name:"Sarah",email:"sarah@example.com",game:"SarahX",uid:"9218374651",status:"Active",joined:"Aug 25, 2026"},
    {id:"U1003",name:"ProGamerX",email:"pro@example.com",game:"ProGamerX",uid:"7129837465",status:"Suspended",joined:"Aug 26, 2026"}
  ]
};

function normalizeTeamState(){
  state.teams.forEach(t=>{
    t.maxPlayers=6;
    t.size=6;
    t.members=Array.isArray(t.members)?t.members:[];
    if(!t.captainId && t.members[0])t.captainId=t.members[0].uid;
    t.status=t.members.length>=6?"Full":"Recruiting";
    t.members=t.members.map((m,i)=>({...m,role:m.uid===t.captainId||(!t.captainId&&i===0)?"Captain":"Teammate"}));
  });
  state.publicTeams.forEach(t=>{
    t.maxPlayers=6;
    t.size=6;
    const count=Array.isArray(t.members)?t.members.length:Number(t.members)||0;
    t.members=count;
    t.status=count>=6?"Full":"Recruiting";
  });
}
normalizeTeamState();

const nav = [
  ["Dashboard","/dashboard","▦"],["Matches","/matches","◈"],["My Matches","/my-matches","♢"],["My Team","/teams","♙"],["Profile","/profile","◎"]
];

function esc(v=""){return String(v).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}
function path(){return location.pathname.replace(/\/+$/,"") || "/";}
function go(url){history.pushState({}, "", url); render();}
window.addEventListener("popstate",render);

function icon(x){return `<span class="ico" aria-hidden="true">${x}</span>`}
function toast(message,type="info"){
  const root=document.getElementById("toast-root");
  const el=document.createElement("div"); el.className=`toast ${type}`;
  el.innerHTML=`${icon(type==="success"?"✓":type==="error"?"!":"i")}<span>${esc(message)}</span>`;
  root.appendChild(el); setTimeout(()=>el.remove(),3200);
}
function statusBadge(s){
  const c=s.toLowerCase().replace("registration","registration");
  return `<span class="badge ${c}"><i></i>${esc(s)}</span>`;
}
function layout(content,opts={}){
  const admin=opts.admin||false;
  const links=admin
    ? [["Overview","/admin","▦"],["Matches","/admin/matches","◈"],["Create Match","/admin/matches/create","＋"],["Users","/admin/users","◎"],["Audit Logs","/admin/audit-logs","≡"]]
    : nav;
  return `
  <div class="shell ${admin?"admin-shell":""}">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="${admin?"/admin":"/dashboard"}" data-link>
        <div class="brand-logo">◆</div><div><strong>TMT</strong><small>${admin?"ADMIN":"ESPORTS"}</small></div>
      </a>
      <div class="side-label">${admin?"CONTROL CENTER":"COMPETE"}</div>
      <nav>${links.map(([n,u,i])=>`<a class="${path()===u?"active":""}" href="${u}" data-link>${icon(i)}<span>${n}</span>${n==="My Matches"&&state.registered.length?'<b class="nav-count">'+state.registered.length+'</b>':""}</a>`).join("")}</nav>
      <div class="side-spacer"></div>
      <div class="side-card">
        <span class="side-card-icon">✦</span>
        <strong>${admin?"Platform Health":"Ready to compete?"}</strong>
        <p>${admin?"All core systems operational.":"Join a match and prove your skill."}</p>
        <a href="${admin?"/admin/matches/create":"/matches"} data-link class="small-btn">${admin?"Create Match":"Find Matches"} →</a>
      </div>
      <a href="/" data-link class="logout-link">${icon("↩")}<span>Back to Website</span></a>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="mobile-menu" id="menuBtn" aria-label="Open menu">☰</button>
        <div class="search"><span>⌕</span><input aria-label="Search" placeholder="Search matches, teams, players..." id="globalSearch"></div>
        <div class="top-actions">
          <div class="notif-wrap"><button class="icon-btn" id="notificationBtn" title="Notifications">♧<b class="notif-dot" style="${userNotifications().some(n=>!n.read)?"display:block":"display:none"}"></b></button><div class="notification-panel" id="notificationPanel">${userNotifications().slice(0,8).map(n=>`<div class="notification-item-wrap"><button class="notification-item ${n.read?"read":""}" data-notification="${esc(n.id)}"><span class="notification-type ${esc(n.type)}">●</span><span><strong>${esc(n.title)}</strong><small>${esc(n.message)}</small></span></button>${n.type==="team-invite"&&n.actionId&&state.teamInvites.some(i=>i.id===n.actionId&&i.status==="PENDING"&&i.playerUid===currentUid())?`<div class="notification-actions"><button class="notif-accept" data-invite-accept="${esc(n.actionId)}">Accept</button><button class="notif-decline" data-invite-decline="${esc(n.actionId)}">Decline</button></div>`:""}</div>`).join("")||`<div class="notification-empty">No notifications</div>`}</div></div>
          <div class="user-menu"><div class="avatar">${state.user?esc((state.user.name||"A")[0].toUpperCase()):"A"}</div><div class="user-meta"><strong>${esc(state.user?.name||"Admin User")}</strong><small>${admin?"Super Administrator":"Player"}</small></div><span>⌄</span></div>
        </div>
      </header>
      <main class="content">${content}</main>
    </div>
  </div>`;
}

function pageHeader(title,sub,action=""){
 return `<div class="page-head"><div><p class="eyebrow">TMT ESPORTS</p><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
}

function statCard(label,value,delta,ic){
 return `<div class="stat-card"><div class="stat-icon">${ic}</div><div><span>${label}</span><strong>${value}</strong><small class="positive">↑ ${delta}</small></div><div class="spark">${Array.from({length:12},(_,i)=>`<i style="height:${12+(i*7%25)}px"></i>`).join("")}</div></div>`;
}

function dashboard(){
 const recent=state.matches.slice(0,4);
 return layout(`
 ${pageHeader("Dashboard Overview","Welcome back! Here's what's happening with your competitive profile.","<a class='primary-btn' href='/matches' data-link>Find a Match →</a>")}
 <section class="stats-grid">
 ${statCard("Total Matches","24","12.5%","◈")}${statCard("Wins","17","8.3%","♛")}${statCard("Win Rate","70.8%","4.7%","◎")}${statCard("Leaderboard","#42","3 places","♧")}${statCard("Tournaments","8","2 this month","✦")}
 </section>
 <div class="dashboard-grid">
   <section class="panel chart-panel"><div class="panel-head"><div><h2>Performance Analytics</h2><p>Your recent competitive performance</p></div><select><option>Last 30 Days</option><option>Last 7 Days</option></select></div>
     <div class="chart"><div class="y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div class="chart-area"><div class="grid-lines"></div><svg viewBox="0 0 700 250" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8d42ff" stop-opacity=".38"/><stop offset="1" stop-color="#8d42ff" stop-opacity="0"/></linearGradient></defs><path d="M0 208 C35 190 55 202 80 170 S130 178 160 145 S205 176 235 115 S280 150 310 120 S355 135 385 92 S430 135 460 78 S505 116 535 72 S585 102 615 48 S665 80 700 28 L700 250 L0 250 Z" fill="url(#area)"/><path d="M0 208 C35 190 55 202 80 170 S130 178 160 145 S205 176 235 115 S280 150 310 120 S355 135 385 92 S430 135 460 78 S505 116 535 72 S585 102 615 48 S665 80 700 28" fill="none" stroke="#9c50ff" stroke-width="4"/></svg><div class="x-labels"><span>Aug 1</span><span>Aug 8</span><span>Aug 15</span><span>Aug 22</span><span>Aug 30</span></div></div></div>
   </section>
   <section class="panel activity"><div class="panel-head"><h2>Recent Activity</h2><a href="/my-matches" data-link>View All</a></div>
     ${["Match completed","Registered for TMT Clash #24","Leaderboard updated","Check-in opened"].map((x,i)=>`<div class="activity-row"><div class="activity-icon ${i%2?"purple":"blue"}">${["✓","◈","♧","◉"][i]}</div><div><strong>${x}</strong><small>${["TMT Winter Cup • 2 min ago","Duo • 15 min ago","Rank #42 • 1 hour ago","TMT Clash #24 • 2 hours ago"][i]}</small></div></div>`).join("")}
   </section>
 </div>
 <div class="two-panels">
   <section class="panel"><div class="panel-head"><div><h2>Upcoming Matches</h2><p>Matches you can join</p></div><a href="/matches" data-link>View All →</a></div>
     ${recent.slice(0,3).map(matchMini).join("")}
   </section>
   <section class="panel quick"><div class="panel-head"><div><h2>Quick Actions</h2><p>Jump into the platform</p></div></div>
     <div class="quick-grid"><a href="/matches" data-link>${icon("◈")}<strong>Browse Matches</strong><small>Find your next game</small></a><a href="/profile" data-link>${icon("◎")}<strong>Update Profile</strong><small>Keep player info current</small></a><a href="/my-matches" data-link>${icon("♢")}<strong>My Matches</strong><small>View registrations</small></a><a href="/matches" data-link>${icon("♛")}<strong>Leaderboard</strong><small>See your ranking</small></a></div>
   </section>
 </div>`,{});
}

function matchMini(m){
 return `<a class="match-mini" href="/matches/${m.id}" data-link><div class="game-logo">FF</div><div class="match-main"><strong>${esc(m.title)}</strong><span>${esc(m.game)} • ${esc(m.mode)} • ${esc(m.map)}</span></div><div class="match-time"><small>${esc(m.date)}</small><b>${esc(m.time)}</b></div>${statusBadge(m.status)}</a>`;
}

function matchCard(m){
 const pct=Math.min(100,parseInt(m.slots)/48*100);
 return `<article class="match-card"><div class="match-cover"><span class="game-tag">FREE FIRE</span><div class="cover-symbol">◆</div><span class="cover-mode">${esc(m.mode)}</span></div><div class="match-body"><div class="match-title-row"><div><h3>${esc(m.title)}</h3><p>${esc(m.game)} • ${esc(m.mode)} • ${esc(m.map)}</p></div>${statusBadge(m.status)}</div><div class="match-info"><div><small>DATE & TIME</small><strong>${esc(m.date)}</strong><span>${esc(m.time)}</span></div><div><small>PRIZE POOL</small><strong>${esc(m.prize)}</strong><span>Top placements</span></div><div><small>SLOTS</small><strong>${esc(m.slots)}</strong><div class="progress"><i style="width:${pct}%"></i></div></div></div><div class="card-actions"><a class="outline-btn" href="/matches/${m.id}" data-link>View Details</a>${m.status!=="COMPLETED"?`<a class="primary-btn" href="/matches/${m.id}/register" data-link>${state.registered.includes(m.id)?"Manage Registration":"Register"} →</a>`:""}</div></div></article>`;
}

function matchesPage(){
 return layout(`${pageHeader("Matches","Discover tournaments, scrims and competitive matches.","<button class='outline-btn' onclick='toast(\"Filters opened\")'>☷ Filters</button>")}
 <div class="filterbar"><button class="filter active">All</button><button class="filter">Registration Open</button><button class="filter">Upcoming</button><button class="filter">Live</button><button class="filter">Completed</button><div class="filter-spacer"></div><select id="sort"><option>Newest First</option><option>Prize Pool</option><option>Starting Soon</option></select></div>
 <div class="matches-grid" id="matchesGrid">${state.matches.map(matchCard).join("")}</div>`,{});
}

function matchDetails(id){
 const m=state.matches.find(x=>x.id===id)||state.matches[0];
 const registered=state.registered.includes(m.id);
 return layout(`
 <a class="back" href="/matches" data-link>← Back to Matches</a>
 <div class="detail-hero"><div><p class="eyebrow">${esc(m.game)} • ${esc(m.mode)}</p><h1>${esc(m.title)}</h1><p>${esc(m.map)} • ${esc(m.date)} • ${esc(m.time)}</p></div>${statusBadge(m.status)}</div>
 <div class="detail-grid"><div>
   <section class="panel"><div class="panel-head"><div><h2>Match Overview</h2><p>Everything you need before the match.</p></div></div><div class="overview-grid"><div><small>PRIZE POOL</small><strong>${esc(m.prize)}</strong></div><div><small>PARTICIPANTS</small><strong>${esc(m.slots)}</strong></div><div><small>FORMAT</small><strong>${esc(m.mode)}</strong></div><div><small>MAP</small><strong>${esc(m.map)}</strong></div></div></section>
   <section class="panel"><div class="panel-head"><h2>Rules & Requirements</h2></div><ul class="rules"><li>Players must use the registered in-game account.</li><li>Check-in is required before the match starts.</li><li>Do not share room credentials outside your registered team.</li><li>Match decisions by tournament admins are final.</li></ul></section>
 </div>
 <aside class="panel register-panel"><div class="countdown"><small>${m.status==="LIVE"?"MATCH IS LIVE":"STARTS IN"}</small><strong>${m.status==="LIVE"?"LIVE":"01:42:18"}</strong><div><span>HOURS</span><span>MINUTES</span><span>SECONDS</span></div></div><div class="secure"><span>▣</span><div><strong>Secure Match Access</strong><small>Room credentials unlock after check-in.</small></div></div>${m.status!=="COMPLETED"?`<a class="primary-btn full register-action" href="/matches/${m.id}/register" data-link>${registered?"✓ Registered — Manage":"Register Now →"}</a>`:"<button class='disabled-btn full'>Match Completed</button>"}<p class="micro">By registering, you agree to the tournament rules and platform terms.</p></aside></div>`,{});
}


function teamForMatch(id){
 const tid=state.matchTeams[id];
 return tid ? state.teams.find(t=>t.id===tid) : null;
}
function saveTeamWorkflow(){
 localStorage.setItem("tmt_teams",JSON.stringify(state.teams));
 localStorage.setItem("tmt_public_teams",JSON.stringify(state.publicTeams));
 localStorage.setItem("tmt_join_requests",JSON.stringify(state.joinRequests));
 localStorage.setItem("tmt_notifications",JSON.stringify(state.notifications));
}
function currentUid(){return state.user?.uid||state.user?.id||"2187364512";}
function teamMembers(team){return rosterMembers(team);}
function isTeamLeader(team,uid=currentUid()){
 if(!team)return false;
 return team.captainId===uid || (!team.captainId && teamMembers(team)[0]?.uid===uid);
}
function currentLeaderTeam(){
 const uid=currentUid();
 return state.teams.find(t=>isTeamLeader(t,uid));
}
function playerHasTeam(){
 const uid=currentUid();
 return state.teams.some(t=>teamMembers(t).some(m=>m.uid===uid));
}
function playerIsCurrentLeader(){
 return !!currentLeaderTeam();
}
function playerTeamMembership(){
 const uid=currentUid();
 return state.teams.find(t=>teamMembers(t).some(m=>m.uid===uid));
}
function notifyUser(userUid,title,message,type="info",actionId=null){
 state.notifications.unshift({id:"N"+Date.now()+Math.random().toString(16).slice(2),userUid,title,message,type,actionId,read:false,createdAt:new Date().toISOString()});
 saveTeamWorkflow();
}
function userNotifications(){
 return state.notifications.filter(n=>n.userUid===currentUid());
}
function hasPendingRequest(teamId){
 return state.joinRequests.some(r=>r.teamId===teamId&&r.playerUid===currentUid()&&r.status==="PENDING");
}
function canRequestTeam(team){
 if(!team||team.status==="DISCONTINUED")return false;
 if(playerIsCurrentLeader())return false;
 if(playerHasTeam())return false;
 if(teamMembers(team).length >= teamMaxPlayers(team))return false;
 return true;
}
function sendJoinRequest(teamId){
 const team=state.teams.find(t=>t.id===teamId)||state.publicTeams.find(t=>t.id===teamId);
 if(!team)return toast("Team is no longer available","error");
 if(!canRequestTeam(team))return toast(playerIsCurrentLeader()?"Current team leaders cannot join another team":"You already belong to a team or this roster is full","error");
 if(hasPendingRequest(teamId))return toast("Request already pending","info");
 const player=state.user||{name:"Player",game:"Player",uid:currentUid()};
 const leaderUid=team.captainId||teamMembers(team)[0]?.uid||team.uid;
 const req={id:"JR"+Date.now(),teamId,teamName:team.name,playerUid:currentUid(),playerName:player.name,playerGame:player.game,playerUidLabel:player.uid||currentUid(),leaderUid,status:"PENDING",createdAt:new Date().toISOString()};
 state.joinRequests.push(req); notifyUser(leaderUid,"New team join request",`${player.name} wants to join ${team.name}.`,"request"); saveTeamWorkflow(); toast("Join request sent to the team leader","success"); render();
}
function cancelJoinRequest(id){
 const r=state.joinRequests.find(x=>x.id===id&&x.playerUid===currentUid());
 if(!r)return;
 if(r.status!=="PENDING")return toast("This request can no longer be cancelled","info");
 r.status="CANCELLED"; r.updatedAt=new Date().toISOString(); saveTeamWorkflow(); toast("Join request cancelled","success"); render();
}
function acceptJoinRequest(id){
 const r=state.joinRequests.find(x=>x.id===id);
 const team=state.teams.find(t=>t.id===r?.teamId);
 if(!r||!team)return cancelMissingRequest(r);
 if(!playerIsCurrentLeader() || (team.captainId!==currentUid() && teamMembers(team)[0]?.uid!==currentUid()))return toast("Only the current team leader can accept requests","error");
 if(r.status!=="PENDING")return toast("Request is no longer pending","info");
 if(teamMembers(team).length >= teamMaxPlayers(team)){r.status="CANCELLED";notifyUser(r.playerUid,"Join request cancelled",`The team ${team.name} is already full.`,"warning");saveTeamWorkflow();return toast("Team is full","error");}
 if(playerHasTeamForUid(r.playerUid)){r.status="CANCELLED";notifyUser(r.playerUid,"Join request cancelled","You are already a member of another team.","warning");saveTeamWorkflow();return toast("Player already belongs to a team","error");}
 team.members=teamMembers(team); team.members.push({id:"member-"+Date.now(),name:r.playerName,game:r.playerGame||r.playerName,uid:r.playerUid,role:"Teammate",status:"Ready"});
 r.status="ACCEPTED";r.updatedAt=new Date().toISOString();
 syncPublicTeam(team); notifyUser(r.playerUid,"Join request approved",`You are now a member of ${team.name}.`,"success"); saveTeamWorkflow(); toast(`${r.playerName} joined ${team.name}`,"success"); render();
}
function rejectJoinRequest(id){
 const r=state.joinRequests.find(x=>x.id===id), team=state.teams.find(t=>t.id===r?.teamId);
 if(!r||!team)return cancelMissingRequest(r);
 if(team.captainId!==currentUid() && teamMembers(team)[0]?.uid!==currentUid())return toast("Only the team leader can decline requests","error");
 r.status="REJECTED";r.updatedAt=new Date().toISOString();notifyUser(r.playerUid,"Join request declined",`Your request to join ${team.name} was declined.`,"warning");saveTeamWorkflow();toast("Request declined","info");render();
}
function cancelMissingRequest(r){
 if(!r)return;
 r.status="CANCELLED";notifyUser(r.playerUid,"Team unavailable",`Your request could not be completed because the team was discontinued or is no longer available.`,"warning");saveTeamWorkflow();
}
function playerHasTeamForUid(uid){return state.teams.some(t=>teamMembers(t).some(m=>m.uid===uid));}
function syncPublicTeam(team){
 const p=state.publicTeams.find(x=>x.id===team.id);
 if(!p)return;
 const ms=teamMembers(team),cap=ms.find(m=>m.uid===team.captainId)||ms[0];
p.members=ms.length;p.size=6;p.maxPlayers=6;p.captain=cap?.name||"—";p.game=cap?.game||"";p.uid=cap?.uid||"";p.status=ms.length>=6?"Full":"Recruiting";
}
function leaveTeam(teamId){
 const team=state.teams.find(t=>t.id===teamId),uid=currentUid();
 if(!team)return;
 if(isTeamLeader(team,uid))return toast("Transfer team leadership before leaving","error");
 if(isTeamLockedInLiveMatch(team.id))return toast("You cannot leave while your team is in a live match","error");
 const i=teamMembers(team).findIndex(m=>m.uid===uid);if(i<0)return;
 team.members.splice(i,1);syncPublicTeam(team);saveTeamWorkflow();toast("You left the team","success");render();
}
function transferLeadership(teamId,newUid){
 const team=state.teams.find(t=>t.id===teamId);
 if(!team||!isTeamLeader(team))return toast("Only the current leader can transfer leadership","error");
 if(isTeamLockedInLiveMatch(team.id))return toast("Leadership cannot be transferred during an active match","error");
 const member=teamMembers(team).find(m=>m.uid===newUid);
 if(!member)return toast("Select a team member","error");
 team.captainId=newUid;team.members=teamMembers(team).map(m=>({...m,role:m.uid===newUid?"Captain":"Teammate"}));
 syncPublicTeam(team);notifyUser(newUid,"You are now team leader",`Leadership of ${team.name} has been transferred to you.`,"success");saveTeamWorkflow();toast("Team leadership transferred","success");render();
}
function deleteTeam(teamId){
 const team=state.teams.find(t=>t.id===teamId);
 if(!team||!isTeamLeader(team))return toast("Only the current team leader can discontinue the team","error");
 if(isTeamLockedInLiveMatch(team.id))return toast("You cannot discontinue a team during an active match","error");
 const affected=state.joinRequests.filter(r=>r.teamId===teamId&&r.status==="PENDING");
 affected.forEach(r=>{r.status="CANCELLED";notifyUser(r.playerUid,"Team unavailable",`Your request to join ${team.name} was cancelled because the team was discontinued.`,"warning");});
 team.status="DISCONTINUED";state.publicTeams=state.publicTeams.filter(p=>p.id!==teamId);state.teams=state.teams.filter(t=>t.id!==teamId);saveTeamWorkflow();toast("Team discontinued and pending requests cancelled","success");render();
}
function processStaleRequests(){
 state.joinRequests.forEach(r=>{
   if(r.status!=="PENDING")return;
   const t=state.teams.find(x=>x.id===r.teamId);
   if(!t){r.status="CANCELLED";notifyUser(r.playerUid,"Team unavailable","Your join request was cancelled because the team was discontinued or is no longer available.","warning");}
 });
 saveTeamWorkflow();
}

function saveTeams(){
 localStorage.setItem("tmt_teams",JSON.stringify(state.teams));
 localStorage.setItem("tmt_match_teams",JSON.stringify(state.matchTeams));
}
function teamSize(mode){ return mode==="Solo"?1:mode==="Duo"?2:4; }
function teamMaxPlayers(team){ return Math.min(6, Number(team?.maxPlayers||6)); }
function registrationPage(id){
 const m=state.matches.find(x=>x.id===id)||state.matches[0];
 const size=teamSize(m.mode), existing=teamForMatch(m.id), u=state.user||{name:"Alex Gamer",game:"AlexOP",uid:"2187364512"};
 const draft=state.drafts[m.id];
 const members=existing?.members||draft||[{id:"captain",name:u.name||"Captain",game:u.game||"Player",uid:u.uid||"—",role:"Captain",status:"Ready"}];
 const slots=Array.from({length:size},(_,i)=>members[i]);
 const registered=state.registered.includes(m.id);
 return layout(`${pageHeader(registered?"Manage Match Registration":"Match Registration",`${m.title} • ${m.mode} • ${size===1?"1 player":`${size} players`} required`, `<a class='outline-btn' href='/matches/${m.id}' data-link>← Match Details</a>`)}
 <div class="registration-steps"><div class="step active"><b>01</b><span>Registration</span></div><div class="step ${registered?"active":""}"><b>02</b><span>Assemble Team</span></div><div class="step"><b>03</b><span>Confirm & Check-in</span></div></div>
 <div class="registration-grid"><section class="panel"><div class="panel-head"><div><h2>${m.mode} Line-up</h2><p>${size===1?"Solo registration — no team assembly required.":`Build your ${m.mode.toLowerCase()} squad before confirming registration.`}</p></div><span class="team-limit">${members.length}/${size} READY</span></div>
 <div class="team-banner"><div class="team-emblem">◆</div><div><small>TEAM NAME</small><strong id="teamNamePreview">${esc(existing?.name||"Create your team")}</strong></div><button class="outline-btn tiny" type="button" id="renameTeam">${size===1?"Edit Player":"Set Team Name"}</button></div>
 <div class="roster" id="roster">${slots.map((member,i)=>member?`<div class="roster-slot filled"><div class="slot-num">${i+1}</div><div class="roster-avatar">${esc((member.name||"P")[0].toUpperCase())}</div><div class="roster-main"><strong>${esc(member.name)}</strong><span>${esc(member.game)} • UID ${esc(member.uid)}</span></div><span class="ready-pill">✓ ${esc(member.status||"Ready")}</span>${i>0?`<button class="remove-member" data-index="${i}" type="button" title="Remove player">×</button>`:""}</div>`:`<div class="roster-slot empty-slot"><div class="slot-num">${i+1}</div><div><strong>Empty slot</strong><span>Invite a registered player</span></div><button class="outline-btn tiny invite-btn" data-slot="${i}" type="button">+ Invite</button></div>`).join("")}</div>
 ${size>1?`<div class="invite-box"><div><strong>Invite teammates</strong><p>Use their TMT nickname or Game UID. They must accept before final submission.</p></div><div class="invite-row"><input id="inviteInput" placeholder="Nickname or Game UID"><button class="primary-btn" id="inviteBtn" type="button">Send Invite</button></div></div>`:""}
 <div class="registration-checks"><label><input type="checkbox" id="rulesCheck"> <span>I confirm all players are using their own registered game accounts.</span></label><label><input type="checkbox" id="termsCheck"> <span>I accept the match rules, code of conduct and registration terms.</span></label></div>
 <div class="form-actions"><a class="outline-btn" href="/matches/${m.id}" data-link>Cancel</a><button class="primary-btn" id="confirmRegistration" type="button">${registered?"Save Team & Continue":"Confirm Registration"} →</button></div><p class="status" id="registrationStatus"></p></section>
 <aside><section class="panel registration-summary"><div class="panel-head"><div><h2>Registration Summary</h2><p>Review before locking your entry.</p></div></div><div class="summary-match"><div class="game-logo">FF</div><div><strong>${esc(m.title)}</strong><span>${esc(m.date)} • ${esc(m.time)}</span></div></div><div class="summary-row"><span>Format</span><strong>${esc(m.mode)}</strong></div><div class="summary-row"><span>Players required</span><strong>${size}</strong></div><div class="summary-row"><span>Prize pool</span><strong>${esc(m.prize)}</strong></div><div class="summary-row"><span>Map</span><strong>${esc(m.map)}</strong></div><div class="secure"><span>🔒</span><div><strong>Secure Match Access</strong><small>Room ID/password stay hidden until check-in.</small></div></div></section><section class="panel"><div class="panel-head"><h2>Team Assembly Tips</h2></div><ul class="rules"><li>Captain creates and submits the final roster.</li><li>Every teammate must use the Game UID on their profile.</li><li>Do not share one account across multiple players.</li><li>Incomplete rosters cannot check in for team modes.</li></ul></section></aside></div>`,{});
}

function rosterMembers(team){
 if(Array.isArray(team?.members)) return team.members;
 if(team?.members && typeof team.members==="number"){
   return Array.from({length:team.members},(_,i)=>({name:i===0?(team.captain||"Captain"):`Player ${i+1}`,game:i===0?(team.game||"Player"):`Player ${i+1}`,uid:i===0?(team.uid||"—"):"—",role:i===0?"Captain":"Teammate"}));
 }
 return [];
}
function ownedTeams(){
 const uid=state.user?.uid, id=state.user?.id;
 return state.teams.filter(t=>t.captainId===id || t.captainId===uid || t.createdBy===uid || teamMembers(t).some(m=>m.uid===uid));
}
function canCreateTeam(){
 return !playerHasTeam();
}

function isTeamLockedInLiveMatch(teamId){
 return Object.keys(state.matchTeams).some(mid=>{
   if(state.matchTeams[mid]!==teamId)return false;
   const m=state.matches.find(x=>x.id===mid);
   return m && (m.status==="LIVE" || m.status==="CHECK-IN");
 });
}
function teamOwner(team){
 return team?.captainId===state.user?.id || team?.captainId===state.user?.uid || team?.members?.[0]?.uid===state.user?.uid;
}
function createOwnTeam(){
 const u=state.user||{id:"local-"+Date.now(),name:"Alex Gamer",game:"AlexOP",uid:"2187364512"};
 if(playerHasTeam()){toast("You are already in a team. Leave that team before creating another one.","error");return;}
 const name=document.getElementById("newTeamName")?.value.trim();
 const mode=document.getElementById("newTeamMode")?.value||"Squad";
 if(!name){toast("Enter a team name","error");return;}
 const team={id:"team-"+Date.now(),name,tag:name.replace(/[^a-zA-Z0-9]/g,"").slice(0,4).toUpperCase()||"TEAM",mode,size:6,maxPlayers:6,captainId:u.id||u.uid,members:[{id:u.id||"captain",name:u.name||"Captain",game:u.game||"Player",uid:u.uid||"—",role:"Captain",status:"Ready"}],status:"Recruiting",createdBy:u.uid};
 state.teams.push(team);
 state.publicTeams.push({id:team.id,name:team.name,tag:team.tag,mode:team.mode,members:1,size:6,maxPlayers:6,captain:u.name,game:u.game,uid:u.uid,status:"Recruiting",own:true});
 saveTeams(); localStorage.setItem("tmt_public_teams",JSON.stringify(state.publicTeams));
 toast("Team created successfully","success"); render();
}
function teamSearchResults(query="",mode=""){
 const q=String(query||"").trim().toLowerCase();
 const merged=[...state.publicTeams,...state.teams.filter(t=>!state.publicTeams.some(p=>p.id===t.id))]
   .filter(t=>t.status!=="DISCONTINUED");
 return merged.filter(t=>{
   const members=Array.isArray(t.members)?t.members.length:Number(t.members)||0;
   const size=t.size||teamSize(t.mode);
   const hay=[t.name,t.tag,t.captain,t.game,t.uid,t.mode].filter(Boolean).join(" ").toLowerCase();
   return (!q||hay.includes(q))&&(!mode||t.mode===mode);
 });
}
function teamSearchCard(t){
 const members=Array.isArray(t.members)?t.members.length:Number(t.members)||0;
 const size=teamMaxPlayers(t), full=members>=size, own=playerTeamMembership()?.id===t.id;
 const pending=hasPendingRequest(t.id), leaderBlocked=playerIsCurrentLeader()&&!own;
 const disabled=full||own||pending||leaderBlocked;
 const label=full?"Full":own?"Your Team":pending?"Request Pending":leaderBlocked?"Leader Cannot Join":"Request to Join";
 return `<article class="discover-team-card">
  <div class="discover-team-icon">${esc((t.tag||t.name||"T").slice(0,3).toUpperCase())}</div>
  <div class="discover-team-main"><div class="discover-team-title"><strong>${esc(t.name)}</strong><span class="team-tag">${esc(t.tag||"TEAM")}</span></div>
  <p>${esc(t.mode)} • Leader: ${esc(t.captain||"Unknown")}</p><div class="discover-team-meta"><span>👥 ${members}/${size}</span><span class="${full?"team-full":"team-open"}">${full?"Full":esc(t.status||"Recruiting")}</span></div></div>
  <button class="outline-btn tiny team-request-btn" type="button" data-team-id="${esc(t.id)}" ${disabled?"disabled":""}>${label}</button>
 </article>`;
}
function pendingTeamInvite(teamId,uid=currentUid()){
 return state.teamInvites.some(i=>i.teamId===teamId&&i.playerUid===uid&&i.status==="PENDING");
}
function sendTeamInvite(teamId,value){
 const team=state.teams.find(t=>t.id===teamId);
 if(!team)return toast("Team is no longer available","error");
 if(!isTeamLeader(team))return toast("Only the team leader can invite players","error");
 if(isTeamLockedInLiveMatch(team.id))return toast("Invites are locked during an active match","error");
 if(teamMembers(team).length>=teamMaxPlayers(team))return toast("Team roster is full (maximum 6 players)","error");
 const q=String(value||"").trim().toLowerCase();
 if(!q)return toast("Enter a teammate nickname or Game UID","error");
 const found=state.users.find(u=>u.game?.toLowerCase()===q||u.uid===value||u.name?.toLowerCase()===q);
 if(!found)return toast("Player not found. Use a registered nickname or Game UID.","error");
 if(found.uid===currentUid())return toast("You are already the team leader","error");
 if(playerHasTeamForUid(found.uid))return toast("That player is already in a team","error");
 if(pendingTeamInvite(team.id,found.uid))return toast("Invitation already pending","info");
 const inv={id:"TI"+Date.now()+Math.random().toString(16).slice(2),teamId:team.id,teamName:team.name,playerUid:found.uid,playerName:found.name,leaderUid:currentUid(),status:"PENDING",createdAt:new Date().toISOString()};
 state.teamInvites.push(inv);
 notifyUser(found.uid,"Team invitation",`${team.name} invited you to join their team.`, "team-invite", inv.id);
 saveTeamWorkflow();toast(`Invitation sent to ${found.name}`,"success");render();
}
function acceptTeamInvite(id){
 const inv=state.teamInvites.find(i=>i.id===id&&i.playerUid===currentUid());
 if(!inv||inv.status!=="PENDING")return toast("This invitation is no longer available","info");
 const team=state.teams.find(t=>t.id===inv.teamId);
 if(!team){inv.status="CANCELLED";notifyUser(inv.playerUid,"Team unavailable","The team was discontinued or is no longer available.","warning");saveTeamWorkflow();return toast("Team is no longer available","error");}
 if(playerHasTeam())return toast("Leave your current team before accepting an invitation","error");
 if(teamMembers(team).length>=teamMaxPlayers(team)){inv.status="CANCELLED";notifyUser(inv.playerUid,"Invitation cancelled",`The team ${team.name} is full.`,"warning");saveTeamWorkflow();return toast("Team is full","error");}
 team.members=teamMembers(team);
 team.members.push({id:"member-"+Date.now(),name:inv.playerName,game:state.users.find(u=>u.uid===inv.playerUid)?.game||inv.playerName,uid:inv.playerUid,role:"Teammate",status:"Ready"});
 inv.status="ACCEPTED";
 syncPublicTeam(team);notifyUser(inv.leaderUid,"Invitation accepted",`${inv.playerName} accepted your invitation to ${team.name}.`,"success");
 saveTeamWorkflow();toast(`You joined ${team.name}`,"success");render();
}
function declineTeamInvite(id){
 const inv=state.teamInvites.find(i=>i.id===id&&i.playerUid===currentUid());
 if(!inv||inv.status!=="PENDING")return;
 inv.status="DECLINED";saveTeamWorkflow();toast("Team invitation declined","info");render();
}
function manageTeamCard(team){
 const members=teamMembers(team), locked=isTeamLockedInLiveMatch(team.id);
 const leader=isTeamLeader(team);
 const maxPlayers=teamMaxPlayers(team), leaderMember=members.find(m=>m.uid===team.captainId)||members[0];
 if(!leader && !members.some(m=>m.uid===currentUid()))return "";
 const full=members.length>=maxPlayers;
 return `<article class="managed-team">
   <div class="managed-team-head">
     <div class="managed-team-title-wrap">
       <div class="managed-team-logo">${esc((team.tag||team.name||"T").slice(0,3).toUpperCase())}</div>
       <div class="managed-team-title"><strong>${esc(team.name)}</strong><span>${esc(team.mode)} <b>•</b> ${members.length}/${maxPlayers} players</span></div>
     </div>
     <span class="managed-roster-status ${locked?"locked":full?"full":"open"}">${locked?"🔒 MATCH LOCKED":full?"● TEAM FULL":"● ROSTER OPEN"}</span>
   </div>
   <div class="managed-team-divider"></div>
   <div class="managed-section-label">TEAM ROSTER <span>${members.length}/${maxPlayers}</span></div>
   <div class="managed-members">
     ${members.map((m,i)=>{
       const isLeader=m.uid===leaderMember?.uid;
       return `<div class="managed-member">
         <div class="member-avatar">${esc((m.name||"P")[0].toUpperCase())}</div>
         <div class="managed-member-info"><strong>${esc(m.name||"Player")}</strong><small>${esc(m.game||"—")} <b>•</b> UID ${esc(m.uid||"—")}</small></div>
         ${isLeader?`<span class="captain-badge">LEADER</span>`:""}
         ${leader?`<button class="member-menu-btn" type="button" aria-label="Player actions" aria-expanded="false" data-team="${esc(team.id)}" data-uid="${esc(m.uid)}">⋯</button>`:""}
         ${leader?`<div class="member-action-menu" data-team="${esc(team.id)}" data-uid="${esc(m.uid)}" hidden>
            ${!isLeader?`<button type="button" class="member-menu-action" data-action="remove" data-team="${esc(team.id)}" data-uid="${esc(m.uid)}" ${locked?"disabled":""}>Remove Player</button>`:""}
            ${!isLeader?`<button type="button" class="member-menu-action" data-action="transfer" data-team="${esc(team.id)}" data-uid="${esc(m.uid)}" ${locked?"disabled":""}>Transfer Leadership</button>`:""}
            ${isLeader?`<button type="button" class="member-menu-action" data-action="transfer-from-leader" data-team="${esc(team.id)}" ${locked||members.length<2?"disabled":""}>Transfer Leadership</button>`:""}
         </div>`:""}
       </div>`;
     }).join("")}
   </div>
   ${leader?`
     <div class="managed-controls compact-team-controls">
       ${!full?`<div class="managed-control-group">
         <label>INVITE PLAYER</label>
         <div class="control-inline">
           <input class="team-member-invite-input" data-team="${esc(team.id)}" placeholder="Nickname or Game UID">
           <button class="primary-btn invite-team-member" data-team="${esc(team.id)}">Invite Player</button>
         </div>
       </div>`:`<div class="team-full-note">Team roster is full (6/6). Invite Player is unavailable until a player leaves.</div>`}
       <button class="danger-btn delete-team-btn managed-discontinue" data-team="${esc(team.id)}" ${locked?"disabled":""}>Discontinue Team</button>
     </div>`
     :`<div class="managed-member-actions"><button class="outline-btn leave-team-btn" data-team="${esc(team.id)}" ${locked?"disabled":""}>Leave Team</button></div>`}
   ${locked?`<div class="managed-lock-note">This team is in an active/check-in match. Roster changes are temporarily locked.</div>`:""}
 </article>`;
}
function teamsPage(){
 const teams=state.teams.filter(t=>teamMembers(t).some(m=>m.uid===currentUid()));
 processStaleRequests(); const initial=teamSearchResults();
 return layout(`${pageHeader("Teams","Create your own team, find players and manage your roster.","<a class='primary-btn' href='/matches' data-link>Find Team Matches →</a>")}
 ${canCreateTeam()?`<section class="panel create-team-panel">
   <div class="panel-head"><div><h2>Create Your Team</h2><p>You can create one team only. After joining or creating a team, this option is removed until you leave that team.</p></div><span class="team-pill">1 / 1</span></div>
   <div class="create-team-form"><input id="newTeamName" placeholder="Team name" maxlength="32"><select id="newTeamMode"><option value="Squad">Squad • 4 players</option><option value="Duo">Duo • 2 players</option><option value="Solo">Solo • 1 player</option></select><button class="primary-btn" id="createTeamBtn">Create Team →</button></div>
 </section>`:`<section class="panel team-membership-notice">
   <div class="team-membership-icon">✓</div>
   <div><h2>You're already in a team</h2><p>You can belong to only one team at a time. Leave your current team before creating or joining another team.</p></div>
 </section>`}
 <section class="panel team-discover-panel">
   <div class="panel-head"><div><h2>Find a Team</h2><p>Search by team name, tag, captain, game name or Game UID.</p></div><span class="team-limit">${state.publicTeams.length} TEAMS</span></div>
   <div class="team-search-toolbar"><div class="team-search-input"><span>⌕</span><input id="teamSearchInput" type="search" placeholder="Search teams, tags, captains or UID..." autocomplete="off"></div><select id="teamModeFilter" aria-label="Filter team mode"><option value="">All Modes</option><option value="Solo">Solo</option><option value="Duo">Duo</option><option value="Squad">Squad</option></select></div>
   <div id="teamSearchResults" class="discover-team-list">${initial.map(teamSearchCard).join("")}</div>
   <div id="teamSearchEmpty" class="empty team-search-empty" style="display:${initial.length?"none":"block"}"><div>⌕</div><h2>No teams found</h2><p>Try another team name, tag, captain or Game UID.</p></div>
 </section>
 <section class="panel requests-panel">
   <div class="panel-head"><div><h2>Join Requests</h2><p>Track requests you sent and requests waiting for your decision as team leader.</p></div><span class="team-limit">${state.joinRequests.filter(r=>(r.playerUid===currentUid()||r.leaderUid===currentUid())&&r.status==="PENDING").length} PENDING</span></div>
   <div class="request-list">
   ${state.joinRequests.filter(r=>r.playerUid===currentUid()||r.leaderUid===currentUid()).map(r=>{
      const mine=r.playerUid===currentUid(), t=state.teams.find(x=>x.id===r.teamId);
      return `<article class="request-card"><div class="request-avatar">${esc((r.playerName||"P")[0].toUpperCase())}</div><div class="request-main"><strong>${esc(mine?`Request to ${r.teamName}`:r.playerName)}</strong><small>${mine?`Status: ${r.status} • ${esc(r.teamName)}`:`${esc(r.playerGame||"Player")} wants to join ${esc(t?.name||r.teamName)}`}</small></div>${mine&&r.status==="PENDING"?`<button class="outline-btn tiny cancel-request-btn" data-request="${esc(r.id)}">Cancel Request</button>`:!mine&&r.status==="PENDING"?`<div class="request-actions"><button class="primary-btn tiny accept-request-btn" data-request="${esc(r.id)}">Accept</button><button class="outline-btn tiny reject-request-btn" data-request="${esc(r.id)}">Decline</button></div>`:`<span class="request-status ${r.status.toLowerCase()}">${esc(r.status)}</span>`}</article>`;
   }).join("")||`<div class="empty compact-empty"><div>♢</div><h3>No active requests</h3><p>Search teams above to send a join request.</p></div>`}
   </div>
 </section>
 <section class="panel my-teams-panel"><div class="panel-head"><div><h2>My Teams</h2><p>Manage invitations and roster members. Live-match rosters are locked against removals.</p></div><span class="team-limit">${teams.length} TEAM${teams.length===1?"":"S"}</span></div>${teams.length?`<div class="my-teams-list">${teams.map(manageTeamCard).join("")}</div>`:`<div class="empty"><div>♙</div><h2>Create your first team</h2><p>Every player can create a team above.</p></div>`}</section>`,{});
}

function roomPage(id){
 const m=state.matches.find(x=>x.id===id)||state.matches[0];
 return layout(`${pageHeader("Match Room","Secure room access for "+m.title,statusBadge(m.status))}
 <div class="room-alert">${icon("▣")}<div><strong>Keep credentials private</strong><p>Only registered participants should access or share this information.</p></div></div>
 <div class="room-grid"><section class="panel"><div class="panel-head"><div><h2>Room Credentials</h2><p>Visible after successful check-in.</p></div><span class="secure-badge">🔒 SECURE</span></div><div class="credential"><small>ROOM ID</small><strong>784 291 663</strong><button onclick='copyText("784291663")'>Copy</button></div><div class="credential"><small>PASSWORD</small><strong id="roomPass">••••••••</strong><button onclick='document.getElementById("roomPass").textContent="TMT@2026"'>Reveal</button></div><div class="checkin"><div><span class="live-dot"></span><strong>Check-in status</strong><small>Checked in</small></div><button class="outline-btn" onclick='toast("You are already checked in","success")'>✓ Checked In</button></div></section>
 <section class="panel"><div class="panel-head"><h2>Match Information</h2></div><div class="room-info"><div><small>MATCH</small><strong>${esc(m.title)}</strong></div><div><small>MODE</small><strong>${esc(m.mode)}</strong></div><div><small>MAP</small><strong>${esc(m.map)}</strong></div><div><small>START</small><strong>${esc(m.time)}</strong></div></div><div class="warning">⚠ Never send room credentials in public chat.</div></section></div>`,{});
}

function myMatches(){
 const regs=state.matches.filter(m=>state.registered.includes(m.id));
 return layout(`${pageHeader("My Matches","Your registered competitions and match history.")}
 <div class="tabs"><button class="active">Upcoming</button><button>Completed</button><button>All</button></div>
 ${regs.length?`<div class="panel-list">${regs.map(m=>matchMini(m)+`<div class="row-action"><a href="/matches/${m.id}" data-link>Details</a>${m.roomOpen?`<a href="/matches/${m.id}/room" data-link>Enter Room</a>`:""}</div>`).join("")}</div>`:`<div class="empty panel"><div>◈</div><h2>No registered matches</h2><p>Find a tournament and register to see it here.</p><a class="primary-btn" href="/matches" data-link>Browse Matches →</a></div>`}`,{});
}

function profile(){
 const u=state.user||{name:"Alex Gamer",email:"alex@example.com",game:"AlexOP",uid:"2187364512",mobile:"+91 98XXXXXX12"};
 return layout(`${pageHeader("Player Profile","Manage your competitive identity and account information.","<button class='outline-btn' id='saveProfile'>Save Changes</button>")}
 <div class="profile-grid"><section class="panel profile-card"><div class="profile-top"><div class="big-avatar">${esc((u.name||"A")[0].toUpperCase())}</div><div><h2>${esc(u.name)}</h2><p>@${esc(u.game||"player")}</p><span class="verified">✓ Verified Player</span></div></div><div class="profile-stats"><div><strong>24</strong><span>Matches</span></div><div><strong>17</strong><span>Wins</span></div><div><strong>#42</strong><span>Rank</span></div></div></section>
 <section class="panel form-panel"><div class="panel-head"><div><h2>Player Details</h2><p>Keep your tournament identity accurate.</p></div></div><div class="form-grid"><label>Nick Name<input id="pName" value="${esc(u.name)}"></label><label>In-Game Name<input id="pGame" value="${esc(u.game)}"></label><label>Game UID<input value="${esc(u.uid)}"></label><label>Email<input type="email" value="${esc(u.email)}"></label><label>Mobile Number<input value="${esc(u.mobile||"")}"></label><label>Country<select><option>India 🇮🇳</option></select></label></div></section>
 <section class="panel"><div class="panel-head"><div><h2>Security</h2><p>Protect your account.</p></div></div><div class="security-row"><span>✉</span><div><strong>Email verification</strong><small>Verified and protected</small></div><b>Verified</b></div><div class="security-row"><span>▣</span><div><strong>Password</strong><small>Last changed recently</small></div><button class="outline-btn" onclick='go("/forgot-password")'>Change</button></div></section></div>`,{});
}

function authPage(type){
 const login=type==="login";
 const css=login?'/auth-login.css':'/auth-register.css';
 const pageClass=login?'auth-login-page':'auth-register-page';
 return `<div class="${pageClass}"><link rel="stylesheet" href="${css}">
 ${login?`<div class="page-glow glow-one"></div><div class="page-glow glow-two"></div>
 <header class="topbar"><a class="brand" href="/" data-link><div class="brand-mark">◆</div><div><strong>TMT</strong><span>ESPORTS</span></div></a><div class="region-pill">◈ <span>India Only</span> 🇮🇳</div></header>
 <main class="layout"><aside class="sidebar glass"><nav><a class="active" href="/" data-link><span>⌂</span> Home</a><a href="/matches" data-link><span>♜</span> Tournaments</a><a href="/profile" data-link><span>♙</span> Teams</a><a href="/matches" data-link><span>♧</span> Leaderboard</a><a href="/matches" data-link><span>▣</span> News</a></nav><div class="player-art"><div class="arena-logo">TMT</div><div class="player-silhouette"></div></div><div class="social"><small>FOLLOW US</small><div class="social-row"><button type="button">▶</button><button type="button">◎</button><button type="button">◉</button><button type="button">f</button></div></div></aside>
 <section class="hero"><div class="hero-symbol">◆</div><p class="eyebrow">COMPETE. IMPROVE. DOMINATE.</p><h1>ENTER THE<br><span>BATTLEFIELD.</span></h1><p class="hero-copy">Join India's competitive esports community and prove your skills.</p></section>
 <section class="login-card glass"><div class="login-heading"><p class="eyebrow">WELCOME BACK</p><h2>LOGIN TO YOUR<br><span>ACCOUNT</span></h2><p>Compete. Improve. Dominate.</p></div><form id="loginForm"><label><span>♙</span><input id="identity" name="identity" type="text" placeholder="Email or Username" autocomplete="username" required></label><label><span>▣</span><input id="password" name="password" type="password" placeholder="Password" autocomplete="current-password" required><button type="button" class="eye" id="togglePassword">◉</button></label><div class="form-row"><label class="check"><input type="checkbox" id="remember"><span>Remember Me</span></label><a href="/forgot-password" data-link>Forgot Password?</a></div><button class="login-btn" type="submit"><span>LOGIN NOW</span><b>→</b></button><div class="divider"><span>OR CONTINUE WITH</span></div><div class="providers"><button type="button"><b>G</b><span>Google</span></button><button type="button"><b>◉</b><span>Discord</span></button><button type="button"><b>⌁</b><span>Guest</span></button></div><p class="signup">Don't have an account? <a href="/register" data-link>Create One</a></p><p class="status" id="authStatus"></p></form></section></main>
 <section class="stats glass"><div><strong>50K+</strong><span>PLAYERS</span></div><div><strong>1K+</strong><span>TOURNAMENTS</span></div><div><strong>100+</strong><span>TEAMS</span></div><div><strong>₹50L+</strong><span>TOTAL PRIZE POOL</span></div><a href="/register" data-link>REGISTER YOUR TEAM <b>BE THE CHAMPION! →</b></a></section>`:
 `<div class="glow glow-a"></div><div class="glow glow-b"></div><header class="topbar"><a class="brand" href="/" data-link><div class="brand-mark">◆</div><div><strong>TMT</strong><span>ESPORTS</span></div></a><div class="region-pill">◈ <span>India Only</span> 🇮🇳</div></header>
 <main class="layout"><section class="visual glass"><div class="visual-logo">◆</div><p class="eyebrow">WELCOME TO TMT ESPORTS</p><h1>BUILD YOUR<br><span>LEGACY.</span></h1><p class="copy">Create your competitive player profile and enter the battlefield.</p><div class="feature-list"><div><b>01</b><span>Compete in tournaments</span></div><div><b>02</b><span>Build your player profile</span></div><div><b>03</b><span>Climb the leaderboard</span></div></div><div class="player-glow"></div></section>
 <section class="register-card glass"><div class="heading"><p class="eyebrow">NEW PLAYER</p><h2>CREATE YOUR<br><span>ACCOUNT</span></h2><p>Register once. Compete everywhere.</p></div><form id="registerForm"><div class="grid two"><label><span>♙</span><input id="nickname" name="nickname" type="text" placeholder="Nick Name" autocomplete="nickname" required></label><label><span>◈</span><input id="gameName" name="gameName" type="text" placeholder="In-Game Name" required></label></div><div class="grid two"><label><span>⌁</span><input id="gameUid" name="uid" type="text" placeholder="Game UID" inputmode="numeric" required></label><label><span>✉</span><input id="email" name="email" type="email" placeholder="Email Address" autocomplete="email" required></label></div><label><span>☎</span><input id="mobile" name="mobile" type="tel" placeholder="Mobile Number (+91)" autocomplete="tel" inputmode="tel" required></label><label><span>▣</span><input id="password" name="password" type="password" placeholder="Create Password" autocomplete="new-password" minlength="8" required><button type="button" class="eye" id="togglePassword">◉</button></label><label><span>▣</span><input id="confirmPassword" name="confirm" type="password" placeholder="Confirm Password" autocomplete="new-password" minlength="8" required></label><label class="terms"><input id="terms" type="checkbox" required><span>I agree to the <a href="#">Terms & Conditions</a> and <a href="#">Privacy Policy</a>.</span></label><button class="create-btn" type="submit"><span>CREATE ACCOUNT</span><b>→</b></button><div class="divider"><span>OR</span></div><p class="login-link">Already have an account? <a href="/login" data-link>Login Now</a></p><p class="status" id="authStatus"></p></form></section></main><section class="bottom glass"><div><strong>50K+</strong><span>PLAYERS</span></div><div><strong>1K+</strong><span>TOURNAMENTS</span></div><div><strong>100+</strong><span>TEAMS</span></div><div><strong>24/7</strong><span>COMPETITION</span></div></section>`}</div>`;
}
function forgotPage(){
 return `<div class="auth-page simple-auth"><section class="auth-card"><a class="brand" href="/" data-link><div class="brand-logo">◆</div><div><strong>TMT</strong><small>ESPORTS</small></div></a><div class="auth-head"><p class="eyebrow">ACCOUNT RECOVERY</p><h2>RESET YOUR<br><span>PASSWORD</span></h2><p>Enter your registered email and we'll send recovery instructions.</p></div><form id="forgotForm"><label>${icon("✉")}<input type="email" placeholder="Email Address" required></label><button class="primary-btn full" type="submit">SEND RESET LINK →</button><p class="auth-bottom"><a href="/login" data-link>← Back to Login</a></p><p class="status" id="authStatus"></p></form></section></div>`;
}

function admin(){
 const activeUsers=state.users.filter(u=>u.status==="Active");
 const allTeams=[...state.publicTeams,...state.teams.filter(t=>!state.publicTeams.some(p=>p.id===t.id))];
 const activeTeams=allTeams.filter(t=>(t.status||"Active")!=="Full" || (t.members||0)>0);
 const planningMatch=state.matches.find(m=>m.status==="LIVE"||m.status==="REGISTRATION"||m.status==="UPCOMING")||state.matches[0];
 const plannedTeams=allTeams.filter(t=>t.mode===planningMatch.mode).slice(0,8);
 const plannedPlayers=plannedTeams.reduce((n,t)=>n+(Number(t.members)||0),0);
 const registeredSlots=state.matches.reduce((n,m)=>n+parseInt(String(m.slots).split("/")[0]||0,10),0);
 return layout(`${pageHeader("Dashboard Overview","Welcome back! Here's what's happening across your platform.","<select class='date-select'><option>Last 30 Days</option></select>")}
 <section class="stats-grid">${statCard("Total Views","1.2M","12.5%","◉")}${statCard("Subscribers","25.4K","8.3%","♙")}${statCard("Videos","150","6.7%","▷")}${statCard("Messages","320","15.2%","▣")}${statCard("Tournaments",String(state.matches.length),"3.1%","♛")}</section>

 <section class="panel tournament-monitor">
   <div class="panel-head">
     <div><p class="eyebrow">LIVE OPERATIONS</p><h2>Tournament Participation</h2><p>See which teams are currently planning for a tournament and how many players are active.</p></div>
     <select id="adminTournamentSelect">${state.matches.filter(m=>m.status!=="COMPLETED").map(m=>`<option value="${esc(m.id)}" ${m.id===planningMatch.id?"selected":""}>${esc(m.title)}</option>`).join("")}</select>
   </div>
   <div class="admin-live-stats" id="adminTournamentStats">
     <div class="admin-live-stat"><span>ACTIVE TEAMS</span><strong>${plannedTeams.length}</strong><small>Currently building / participating</small></div>
     <div class="admin-live-stat"><span>ACTIVE PLAYERS</span><strong>${plannedPlayers}</strong><small>Players across these teams</small></div>
     <div class="admin-live-stat"><span>REGISTERED SLOTS</span><strong>${registeredSlots}</strong><small>Across all active matches</small></div>
     <div class="admin-live-stat"><span>CAPACITY</span><strong>${esc(planningMatch.slots)}</strong><small>${esc(planningMatch.mode)} • ${esc(planningMatch.map)}</small></div>
   </div>
   <div class="planning-head"><strong>Teams currently planning</strong><span>${plannedTeams.length} visible</span></div>
   <div class="planning-teams" id="adminPlanningTeams">${plannedTeams.length?plannedTeams.map(t=>`<div class="planning-team"><div class="planning-logo">${esc((t.tag||t.name||"T").slice(0,3).toUpperCase())}</div><div class="planning-main"><strong>${esc(t.name)}</strong><span>${esc(t.mode)} • Captain ${esc(t.captain||t.members?.[0]?.name||"—")}</span></div><div class="planning-count"><b>${Number(t.members)||0}/${Number(t.size)||teamSize(t.mode)}</b><small>players</small></div><span class="${(Number(t.members)||0)>=(Number(t.size)||teamSize(t.mode))?"plan-full":"plan-active"}">${(Number(t.members)||0)>=(Number(t.size)||teamSize(t.mode))?"READY":"ACTIVE"}</span></div>`).join(""):`<div class="empty compact-empty"><div>♙</div><h3>No teams yet</h3><p>Teams will appear here as players assemble their rosters.</p></div>`}</div>
 </section>

 <div class="dashboard-grid"><section class="panel chart-panel"><div class="panel-head"><div><h2>Views Analytics</h2><p>Platform engagement over time</p></div><select><option>Daily</option><option>Weekly</option></select></div><div class="chart"><div class="y-labels"><span>80K</span><span>60K</span><span>40K</span><span>20K</span><span>0</span></div><div class="chart-area"><div class="grid-lines"></div><svg viewBox="0 0 700 250" preserveAspectRatio="none"><path d="M0 190 C30 80 55 170 85 125 S125 195 155 100 S205 155 235 130 S270 190 300 95 S350 160 380 110 S425 180 455 80 S500 140 530 100 S575 160 610 55 S665 100 700 35 L700 250 L0 250Z" fill="url(#area)"/><path d="M0 190 C30 80 55 170 85 125 S125 195 155 100 S205 155 235 130 S270 190 300 95 S350 160 380 110 S425 180 455 80 S500 140 530 100 S575 160 610 55 S665 100 700 35" fill="none" stroke="#8845ff" stroke-width="4"/></svg><div class="x-labels"><span>May 1</span><span>May 8</span><span>May 15</span><span>May 22</span><span>May 30</span></div></div></div></section>
 <section class="panel"><div class="panel-head"><h2>Recent Activity</h2><a href="/admin/audit-logs" data-link>View All</a></div>${["New tournament created","Team TMT ESPORTS registered","New video uploaded","New subscriber","Match completed"].map((x,i)=>`<div class="activity-row"><div class="activity-icon ${["purple","blue","green","gold","red"][i]}">${["♛","♙","▷","◎","×"][i]}</div><div><strong>${x}</strong><small>${["TMT Winter Cup 2026","Team registration","Grand Finals Highlight","ProGamerX","TMT vs NGX"][i]}</small></div><time>${i+2} min ago</time></div>`).join("")}</section></div>
 <div class="two-panels"><section class="panel"><div class="panel-head"><div><h2>Active Players</h2><p>${activeUsers.length} active accounts</p></div><a href="/admin/users" data-link>View All →</a></div>${activeUsers.map(u=>`<div class="user-row"><div class="avatar">${esc(u.name[0])}</div><div><strong>${esc(u.name)}</strong><small>${esc(u.email)} • UID ${esc(u.uid)}</small></div><span class="status-text ok">Active</span></div>`).join("")}</section><section class="panel quick"><div class="panel-head"><div><h2>Quick Actions</h2><p>Manage the platform</p></div></div><div class="quick-grid"><a href="/admin/matches/create" data-link>${icon("♛")}<strong>Create Tournament</strong><small>Start a new competition</small></a><a href="/admin/matches" data-link>${icon("◈")}<strong>Manage Matches</strong><small>Review all matches</small></a><a href="/admin/users" data-link>${icon("♙")}<strong>Manage Users</strong><small>Player accounts</small></a><a href="/admin/audit-logs" data-link>${icon("≡")}<strong>Audit Logs</strong><small>Review platform actions</small></a></div></section></div>`,{admin:true});
}
function adminMatches(){
 return layout(`${pageHeader("Manage Matches","Create, edit and control every competition.","<a class='primary-btn' href='/admin/matches/create' data-link>+ Create Match</a>")}
 <div class="panel table-panel"><div class="panel-head"><div><h2>All Matches</h2><p>${state.matches.length} matches in the platform</p></div><input class="table-search" placeholder="Search matches..."></div><div class="table-wrap"><table><thead><tr><th>Match</th><th>Status</th><th>Date</th><th>Slots</th><th>Prize</th><th>Action</th></tr></thead><tbody>${state.matches.map(m=>`<tr><td><strong>${esc(m.title)}</strong><small>${esc(m.mode)} • ${esc(m.map)}</small></td><td>${statusBadge(m.status)}</td><td>${esc(m.date)}<small>${esc(m.time)}</small></td><td>${esc(m.slots)}</td><td>${esc(m.prize)}</td><td><button class="icon-action" onclick='toast("Match actions opened")'>⋮</button></td></tr>`).join("")}</tbody></table></div></div>`,{admin:true});
}

function createMatch(){
 return layout(`${pageHeader("Create Match","Set up a new tournament or competitive match.")}
 <form class="panel create-form" id="createMatchForm"><div class="form-grid"><label>Match Title<input name="title" placeholder="e.g. TMT Summer Cup #01" required></label><label>Game<select name="game"><option>Free Fire</option></select></label><label>Mode<select name="mode"><option>Squad</option><option>Duo</option><option>Solo</option></select></label><label>Map<select name="map"><option>Bermuda</option><option>Kalahari</option><option>Alpine</option><option>NexTerra</option></select></label><label>Date<input type="date" name="date" required></label><label>Time<input type="time" name="time" required></label><label>Prize Pool<input name="prize" placeholder="₹10,000" required></label><label>Total Slots<input type="number" name="slots" value="48" min="2" required></label></div><label>Description<textarea name="description" rows="5" placeholder="Rules, requirements and match details..."></textarea><div class="form-actions"><a class="outline-btn" href="/admin/matches" data-link>Cancel</a><button class="primary-btn" type="submit">Publish Match →</button></div><p class="status" id="createStatus"></p></form>`,{admin:true});
}

function adminUsers(){
 const users=Array.isArray(state.users)?state.users:[];
 const teams=[...state.publicTeams,...state.teams.filter(t=>!state.publicTeams.some(p=>p.id===t.id))];
 const online=users.filter(u=>u.status==="Active" && u.online!==false).length;
 const offline=users.length-online;
 const teamPlayerCount=teams.reduce((n,t)=>n+(Array.isArray(t.members)?t.members.length:Number(t.members)||0),0);
 return layout(`${pageHeader("Users & Teams","Monitor players, online presence and current team rosters.","<span class='admin-live-badge'>● LIVE PRESENCE</span>")}
 <div class="stats-grid">${statCard("Online Players",String(online),"Live","●")}${statCard("Offline Players",String(offline),"Status","○")}${statCard("Total Teams",String(teams.length),"Active","♙")}${statCard("Players in Teams",String(teamPlayerCount),"Roster","◎")}</div>
 <section class="panel admin-users-panel">
  <div class="panel-head"><div><h2>Player Accounts</h2><p>Search by nickname, email, Game UID or team.</p></div></div>
  <div class="admin-user-toolbar"><div class="admin-user-search"><span>⌕</span><input id="adminUserSearch" type="search" placeholder="Search users, UID, email or team..." autocomplete="off"></div><select id="adminPresenceFilter"><option value="">All Presence</option><option value="online">Online</option><option value="offline">Offline</option></select></div>
  <div id="adminUserResults">${adminUserRows(users,teams)}</div>
 </section>
 <section class="panel"><div class="panel-head"><div><h2>Current Teams</h2><p>Roster size, captain and player presence across the platform.</p></div></div><div class="admin-team-grid">${teams.map(t=>{
 const roster=rosterMembers(t), size=t.size||teamSize(t.mode), leader=t.captain||roster[0]?.name||"—";
 const onlineCount=roster.filter(m=>{const u=users.find(x=>x.uid===m.uid);return u&&u.status==="Active"&&u.online!==false;}).length;
 const locked=isTeamLockedInLiveMatch(t.id);
 return `<article class="admin-team-card">
   <div class="admin-team-top">
    <div class="planning-logo">${esc((t.tag||t.name||"T").slice(0,3).toUpperCase())}</div>
    <div class="admin-team-heading"><strong>${esc(t.name)}</strong><span>${esc(t.mode)} • Captain <b>${esc(leader)}</b></span></div>
    <span class="admin-team-state ${locked?"locked":roster.length>=size?"full":"open"}">${locked?"LIVE":roster.length>=size?"FULL":"OPEN"}</span>
   </div>
   <div class="admin-team-stats"><div><small>ROSTER</small><strong>${roster.length}/${size}</strong></div><div><small>ONLINE</small><strong>${onlineCount}</strong></div><div><small>STATUS</small><strong>${locked?"Match locked":"Available"}</strong></div></div>
   <div class="admin-roster-list">${roster.map((m,i)=>{const u=users.find(x=>x.uid===m.uid);const on=u?u.status==="Active"&&u.online!==false:false;return `<div class="admin-roster-row"><span class="admin-member-avatar">${esc((m.name||"P")[0].toUpperCase())}</span><span class="admin-member-info"><strong>${esc(m.name)}</strong><small>${esc(m.game||"—")} • UID ${esc(m.uid||"—")}</small></span><span class="admin-member-presence ${on?"online":"offline"}"><i></i>${on?"Online":"Offline"}</span>${m.uid===t.captainId||i===0?`<span class="admin-leader-label">LEADER</span>`:""}</div>`}).join("")||`<div class="admin-empty-roster">No roster members</div>`}</div>
   <div class="admin-team-foot"><span>${onlineCount}/${roster.length} online</span><span>${locked?"🔒 Roster locked during match":"Roster changes available"}</span></div>
 </article>`;
 }).join("")||`<div class="empty compact-empty"><div>♙</div><h3>No teams yet</h3><p>Teams will appear here as players create them.</p></div>`}</div></section>`,{admin:true});
}
function adminUserRows(users,teams,query="",presence=""){
 const q=query.trim().toLowerCase();
 const filtered=users.filter(u=>{
   const team=teams.find(t=>rosterMembers(t).some(m=>m.uid===u.uid)||t.uid===u.uid);
   const hay=[u.name,u.email,u.game,u.uid,team?.name,team?.tag].filter(Boolean).join(" ").toLowerCase();
   const isOn=u.status==="Active"&&u.online!==false;
   return (!q||hay.includes(q))&&(!presence||(presence==="online"?isOn:!isOn));
 });
 if(!filtered.length)return `<div class="empty compact-empty"><div>⌕</div><h3>No users found</h3><p>Try another name, UID, email or team.</p></div>`;
 return `<div class="table-wrap"><table><thead><tr><th>Player</th><th>Game UID</th><th>Presence</th><th>Team</th><th>Last Seen</th><th>Action</th></tr></thead><tbody>${filtered.map(u=>{const team=teams.find(t=>rosterMembers(t).some(m=>m.uid===u.uid)||t.uid===u.uid);const isOn=u.status==="Active"&&u.online!==false;return `<tr><td><div class="table-user"><div class="avatar">${esc((u.name||"P")[0])}</div><div><strong>${esc(u.name)}</strong><small>${esc(u.email||"—")} • ${esc(u.game||"—")}</small></div></div></td><td>${esc(u.uid||"—")}</td><td><span class="presence ${isOn?"online":"offline"}"><i></i>${isOn?"Online":"Offline"}</span></td><td>${team?esc(team.name):"<span class='muted'>No team</span>"}</td><td>${esc(u.lastSeen||"Just now")}</td><td><button class="outline-btn tiny" data-user-manage="${esc(u.id||u.uid||"")}">Manage</button></td></tr>`}).join("")}</tbody></table></div>`;
}

function audit(){
 const logs=["Admin created TMT Winter Cup 2026","Player Alex Gamer registered for TMT Clash #24","Room credentials generated for TM-1001","User ProGamerX suspended","Match TM-1004 marked completed","New player registration approved"];
 return layout(`${pageHeader("Audit Logs","Security and administrative activity across the platform.")}
 <div class="panel audit-list">${logs.map((l,i)=>`<div class="audit-row"><div class="audit-icon">${["♛","◎","▣","×","✓","＋"][i]}</div><div><strong>${l}</strong><small>Admin User • ${i+1} hour${i?"s":""} ago • IP 10.0.0.${20+i}</small></div><span>Logged</span></div>`).join("")}</div>`,{admin:true});
}

function home(){
 return `<div class="landing"><header class="landing-nav"><a class="brand" href="/"><div class="brand-logo">◆</div><div><strong>TMT</strong><small>ESPORTS</small></div></a><nav><a href="/matches" data-link>Matches</a><a href="/matches" data-link>Tournaments</a><a href="/matches" data-link>Leaderboard</a><a href="/profile" data-link>Community</a></nav><div><a class="outline-btn" href="/login" data-link>Sign In</a><a class="primary-btn" href="/register" data-link>Join Now</a></div></header><section class="landing-hero"><div><p class="eyebrow">INDIA'S COMPETITIVE ESPORTS PLATFORM</p><h1>PLAY.<br><span>COMPETE.</span><br>DOMINATE.</h1><p>Enter the arena. Join tournaments, build your player profile, and climb the leaderboard.</p><div class="hero-buttons"><a class="primary-btn" href="/matches" data-link>Explore Matches →</a><a class="outline-btn" href="/register" data-link>Create Account</a></div></div><div class="hero-art"><div class="orb">◆</div><div class="hero-card"><small>LIVE MATCH</small><strong>TMT WINTER CUP</strong><span>Squad • Bermuda • ₹25,000</span><b>ENTER ARENA →</b></div></div></section><section class="landing-stats"><div><strong>50K+</strong><span>PLAYERS</span></div><div><strong>1K+</strong><span>TOURNAMENTS</span></div><div><strong>100+</strong><span>TEAMS</span></div><div><strong>₹50L+</strong><span>PRIZE POOL</span></div></section></div>`;
}

function bind(){
 document.querySelectorAll("[data-link]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.getAttribute("href"));}));
 const adminUserSearch=document.getElementById("adminUserSearch");
 const adminPresenceFilter=document.getElementById("adminPresenceFilter");
 if(adminUserSearch){
   const refreshAdminUsers=()=>{
     const q=adminUserSearch.value||"", pr=adminPresenceFilter?.value||"";
     const users=Array.isArray(state.users)?state.users:[], teams=[...state.publicTeams,...state.teams.filter(t=>!state.publicTeams.some(p=>p.id===t.id))];
     const target=document.getElementById("adminUserResults"); if(target)target.innerHTML=adminUserRows(users,teams,q,pr);
   };
   adminUserSearch.oninput=refreshAdminUsers;
   if(adminPresenceFilter)adminPresenceFilter.onchange=refreshAdminUsers;
 }

 const notificationBtn=document.getElementById("notificationBtn"), notificationPanel=document.getElementById("notificationPanel");
 if(notificationBtn&&notificationPanel){
   notificationBtn.onclick=()=>notificationPanel.classList.toggle("show");
   notificationPanel.querySelectorAll("[data-notification]").forEach(n=>n.onclick=()=>{const x=state.notifications.find(v=>v.id===n.dataset.notification);if(x)x.read=true;saveTeamWorkflow();});
  notificationPanel.querySelectorAll("[data-invite-accept]").forEach(b=>b.onclick=e=>{e.stopPropagation();acceptTeamInvite(b.dataset.inviteAccept);});
  notificationPanel.querySelectorAll("[data-invite-decline]").forEach(b=>b.onclick=e=>{e.stopPropagation();declineTeamInvite(b.dataset.inviteDecline);});
 }

 const globalSearch=document.getElementById("globalSearch");
 if(globalSearch){
   let box=document.getElementById("globalSearchResults");
   if(!box){
     box=document.createElement("div"); box.id="globalSearchResults"; box.className="global-search-results";
     globalSearch.parentElement.appendChild(box);
   }
   const renderGlobalSearch=()=>{
     const q=globalSearch.value.trim().toLowerCase();
     if(!q){box.innerHTML="";box.classList.remove("show");return;}
     const teams=teamSearchResults(q).slice(0,5);
     const players=state.users.filter(u=>[u.name,u.game,u.uid].join(" ").toLowerCase().includes(q)).slice(0,4);
     const matches=state.matches.filter(m=>[m.title,m.mode,m.map].join(" ").toLowerCase().includes(q)).slice(0,4);
     const html=`${teams.length?`<div class="search-group"><small>TEAMS</small>${teams.map(t=>`<button class="global-result" type="button" data-global-team="${esc(t.id)}"><span class="result-icon">◆</span><span><strong>${esc(t.name)}</strong><em>${esc(t.mode)} • ${t.members}/${t.size} players</em></span></button>`).join("")}</div>`:""}${players.length?`<div class="search-group"><small>PLAYERS</small>${players.map(u=>`<button class="global-result" type="button" data-global-player="${esc(u.id)}"><span class="result-icon">◎</span><span><strong>${esc(u.name)}</strong><em>${esc(u.game)} • UID ${esc(u.uid)}</em></span></button>`).join("")}</div>`:""}${matches.length?`<div class="search-group"><small>MATCHES</small>${matches.map(m=>`<button class="global-result" type="button" data-global-match="${esc(m.id)}"><span class="result-icon">◈</span><span><strong>${esc(m.title)}</strong><em>${esc(m.mode)} • ${esc(m.date)}</em></span></button>`).join("")}</div>`:""}${!teams.length&&!players.length&&!matches.length?`<div class="search-no-result">No teams, players or matches found.</div>`:""}`;
     box.innerHTML=html; box.classList.add("show");
     box.querySelectorAll("[data-global-team]").forEach(b=>b.onclick=()=>{globalSearch.value="";box.classList.remove("show");go("/teams");});
     box.querySelectorAll("[data-global-match]").forEach(b=>b.onclick=()=>{globalSearch.value="";box.classList.remove("show");go(`/matches/${b.dataset.globalMatch}`);});
     box.querySelectorAll("[data-global-player]").forEach(b=>b.onclick=()=>{toast("Player found — open Teams to send a team request","info");});
   };
   globalSearch.addEventListener("input",renderGlobalSearch);
   globalSearch.addEventListener("focus",()=>{if(globalSearch.value.trim())renderGlobalSearch();});
   document.addEventListener("click",e=>{if(!globalSearch.parentElement.contains(e.target))box.classList.remove("show");},{once:true});
 }
 const teamSearchInput=document.getElementById("teamSearchInput");
 const teamModeFilter=document.getElementById("teamModeFilter");
 if(teamSearchInput){
   const refreshTeams=()=>{
     const results=teamSearchResults(teamSearchInput.value,teamModeFilter?.value||"");
     const root=document.getElementById("teamSearchResults"), empty=document.getElementById("teamSearchEmpty");
     if(root)root.innerHTML=results.map(teamSearchCard).join("");
     if(empty)empty.style.display=results.length?"none":"block";
     document.querySelectorAll(".team-request-btn").forEach(b=>b.onclick=()=>sendJoinRequest(b.dataset.teamId));
   };
   teamSearchInput.addEventListener("input",refreshTeams);
   teamModeFilter?.addEventListener("change",refreshTeams);
   refreshTeams();
 }

 document.querySelectorAll(".cancel-request-btn").forEach(b=>b.onclick=()=>cancelJoinRequest(b.dataset.request));
 document.querySelectorAll(".accept-request-btn").forEach(b=>b.onclick=()=>acceptJoinRequest(b.dataset.request));
 document.querySelectorAll(".reject-request-btn").forEach(b=>b.onclick=()=>rejectJoinRequest(b.dataset.request));
 document.querySelectorAll(".leave-team-btn").forEach(b=>b.onclick=()=>{if(confirm("Leave this team?"))leaveTeam(b.dataset.team);});
 document.querySelectorAll(".delete-team-btn").forEach(b=>b.onclick=()=>{if(confirm("Discontinue this team? Pending join requests will be cancelled and players notified."))deleteTeam(b.dataset.team);});

 const createTeamBtn=document.getElementById("createTeamBtn");
 if(createTeamBtn)createTeamBtn.onclick=createOwnTeam;
 document.querySelectorAll(".invite-team-member").forEach(b=>b.onclick=()=>{
   const input=document.querySelector(`.team-member-invite-input[data-team="${b.dataset.team}"]`);
   sendTeamInvite(b.dataset.team,input?.value.trim());
 });
 document.querySelectorAll(".remove-team-member").forEach(b=>b.onclick=()=>{
   const team=state.teams.find(t=>t.id===b.dataset.team);
   if(!team)return;
   if(isTeamLockedInLiveMatch(team.id))return toast("Team roster is locked during a live match","error");
   const idx=team.members.findIndex(m=>m.uid===b.dataset.uid);
   if(idx<=0)return;
   team.members.splice(idx,1); team.status="Recruiting";
   const p=state.publicTeams.find(x=>x.id===team.id);if(p){p.members=team.members.length;p.status="Recruiting";}
   saveTeams();localStorage.setItem("tmt_public_teams",JSON.stringify(state.publicTeams));toast("Player removed from team","success");render();
 });
 document.querySelectorAll(".member-menu-btn").forEach(btn=>btn.onclick=()=>{
   document.querySelectorAll(".member-action-menu").forEach(m=>m.hidden=true);
   const menu=document.querySelector(`.member-action-menu[data-team="${btn.dataset.team}"][data-uid="${btn.dataset.uid}"]`);
   if(menu){menu.hidden=false;btn.setAttribute("aria-expanded","true");}
 });
 document.addEventListener("click",e=>{
   if(!e.target.closest(".managed-member"))document.querySelectorAll(".member-action-menu").forEach(m=>m.hidden=true);
 });
 document.querySelectorAll(".member-menu-action").forEach(btn=>btn.onclick=()=>{
   const team=state.teams.find(t=>t.id===btn.dataset.team); if(!team)return;
   const uid=btn.dataset.uid;
   if(isTeamLockedInLiveMatch(team.id))return toast("Team roster is locked during a live match","error");
   if(btn.dataset.action==="remove"){
     const idx=team.members.findIndex(m=>m.uid===uid);
     if(idx<=0)return toast("The team leader cannot be removed","error");
     if(!confirm("Remove this player from the team?"))return;
     team.members.splice(idx,1); team.status="Recruiting";
     const p=state.publicTeams.find(x=>x.id===team.id);if(p){p.members=team.members.length;p.status="Recruiting";}
     saveTeams();localStorage.setItem("tmt_public_teams",JSON.stringify(state.publicTeams));toast("Player removed from team","success");render();
   } else if(btn.dataset.action==="transfer"){
     if(uid && confirm("Transfer team leadership to this player?"))transferLeadership(team.id,uid);
   } else if(btn.dataset.action==="transfer-from-leader"){
     const choices=teamMembers(team).filter(m=>m.uid!==currentUid());
     if(!choices.length)return toast("No other players available","error");
     const list=choices.map((m,n)=>`${n+1}. ${m.name}${m.game?` (${m.game})`:""}`).join("\n");
     const answer=prompt(`Choose the new team leader:\n${list}\n\nEnter player number:`);
     const n=Number(answer)-1;
     if(Number.isInteger(n)&&choices[n])transferLeadership(team.id,choices[n].uid);
   }
 });

 const menu=document.getElementById("menuBtn"); if(menu)menu.onclick=()=>document.getElementById("sidebar").classList.toggle("open");
 document.querySelectorAll(".join-btn,.register-action").forEach(b=>b.onclick=()=>registerMatch(b.dataset.id));
 const login=document.getElementById("loginForm");
 if(login)login.onsubmit=e=>{e.preventDefault();const fd=new FormData(login);state.user={name:fd.get("identity")||"Player",email:fd.get("identity")};localStorage.setItem("tmt_user",JSON.stringify(state.user));toast("Login successful","success");setTimeout(()=>go("/dashboard"),500);}
 const reg=document.getElementById("registerForm");
 if(reg)reg.onsubmit=e=>{e.preventDefault();const fd=new FormData(reg);if(fd.get("password")!==fd.get("confirm")){document.getElementById("authStatus").textContent="Passwords do not match.";return;}state.user={name:fd.get("nickname"),game:fd.get("gameName"),uid:fd.get("uid"),email:fd.get("email"),mobile:fd.get("mobile")};localStorage.setItem("tmt_user",JSON.stringify(state.user));toast("Account created successfully","success");setTimeout(()=>go("/dashboard"),500);}
 const toggle=document.getElementById("togglePassword"); if(toggle)toggle.onclick=()=>{const input=document.getElementById("password");if(input)input.type=input.type==="password"?"text":"password";}
 const forgot=document.getElementById("forgotForm");
 if(forgot)forgot.onsubmit=e=>{e.preventDefault();document.getElementById("authStatus").textContent="If an account exists, recovery instructions have been sent.";toast("Reset link requested","success");}
 const inviteBtn=document.getElementById("inviteBtn");
 if(inviteBtn)inviteBtn.onclick=()=>{
   const input=document.getElementById("inviteInput"); const value=input?.value.trim();
   if(!value){toast("Enter a teammate nickname or Game UID","error");return;}
   const id=path().split("/")[2]; const m=state.matches.find(x=>x.id===id); const size=teamSize(m?.mode||"Squad");
   const u=state.user||{name:"Alex Gamer",game:"AlexOP",uid:"2187364512"};
   const draft=state.drafts[id]||[{id:"captain",name:u.name||"Captain",game:u.game||"Player",uid:u.uid||"—",role:"Captain",status:"Ready"}];
   if(draft.length>=size){toast("All team slots are already filled","error");return;}
   if(draft.some(x=>x.uid.toLowerCase()===value.toLowerCase()||x.game.toLowerCase()===value.toLowerCase())){toast("That player is already in the roster","error");return;}
   const uid=/^\d+$/.test(value)?value:String(9000000000+draft.length*137);
   draft.push({id:"invite-"+Date.now(),name:/^\d+$/.test(value)?"Invited Player":value,game:/^\d+$/.test(value)?"PendingPlayer":value,uid,role:"Teammate",status:"Invited"});
   state.drafts[id]=draft; toast(`${value} added to the roster`,"success"); render();
 };
 document.querySelectorAll(".invite-btn").forEach(b=>b.onclick=()=>{const i=document.getElementById("inviteInput"); if(i){i.focus();i.placeholder=`Invite player for slot ${Number(b.dataset.slot)+1}`;}});
 document.querySelectorAll(".remove-member").forEach(b=>b.onclick=()=>{
   const id=path().split("/")[2]; const draft=state.drafts[id]; if(draft){draft.splice(Number(b.dataset.index),1); state.drafts[id]=draft; render(); toast("Player removed from roster");}
 });
 const rename=document.getElementById("renameTeam");
 if(rename)rename.onclick=()=>{const current=document.getElementById("teamNamePreview")?.textContent||"";const value=prompt("Enter team name",current.includes("Create")?"TMT Squad":current);if(value?.trim())document.getElementById("teamNamePreview").textContent=value.trim();};
 const confirmReg=document.getElementById("confirmRegistration");
 if(confirmReg)confirmReg.onclick=()=>{
   const pathMatch=path().match(/^\/matches\/([^/]+)\/register$/); const id=pathMatch?.[1]; const m=state.matches.find(x=>x.id===id);
   if(!m)return;
   const size=teamSize(m.mode); const rules=document.getElementById("rulesCheck")?.checked; const terms=document.getElementById("termsCheck")?.checked;
   const currentTeam=teamForMatch(id); const draft=state.drafts[id]; const count=currentTeam?.members?.length || draft?.length || 1;
   if(!rules||!terms){toast("Accept both confirmations before registering","error");return;}
   if(size>1 && count<size){toast(`Add all ${size} players before confirming the roster`,"error");return;}
   let team=currentTeam;
   if(!team){team={id:"team-"+Date.now(),name:document.getElementById("teamNamePreview")?.textContent||"TMT Squad",mode:m.mode,size,members:draft||[{id:"captain",name:(state.user?.name||"Captain"),game:(state.user?.game||"Player"),uid:(state.user?.uid||"—"),role:"Captain",status:"Ready"}]};state.teams.push(team);state.matchTeams[id]=team.id;}
   else if(draft){team.members=draft;}
   if(!state.registered.includes(id))state.registered.push(id); delete state.drafts[id]; saveTeams(); localStorage.setItem("tmt_registered",JSON.stringify(state.registered));
   toast("Match registration confirmed","success"); setTimeout(()=>go("/my-matches"),500);
 };
 const adminTournamentSelect=document.getElementById("adminTournamentSelect");
 if(adminTournamentSelect){
   adminTournamentSelect.onchange=()=>{
     const m=state.matches.find(x=>x.id===adminTournamentSelect.value)||state.matches[0];
     const teams=[...state.publicTeams,...state.teams.filter(t=>!state.publicTeams.some(p=>p.id===t.id))].filter(t=>t.mode===m.mode).slice(0,8);
     const players=teams.reduce((n,t)=>n+(Number(t.members)||0),0);
     const registered=state.matches.reduce((n,x)=>n+parseInt(String(x.slots).split("/")[0]||0,10),0);
     const stats=document.getElementById("adminTournamentStats");
     const list=document.getElementById("adminPlanningTeams");
     if(stats)stats.innerHTML=`<div class="admin-live-stat"><span>ACTIVE TEAMS</span><strong>${teams.length}</strong><small>Currently building / participating</small></div><div class="admin-live-stat"><span>ACTIVE PLAYERS</span><strong>${players}</strong><small>Players across these teams</small></div><div class="admin-live-stat"><span>REGISTERED SLOTS</span><strong>${registered}</strong><small>Across all active matches</small></div><div class="admin-live-stat"><span>CAPACITY</span><strong>${esc(m.slots)}</strong><small>${esc(m.mode)} • ${esc(m.map)}</small></div>`;
     if(list)list.innerHTML=teams.map(t=>`<div class="planning-team"><div class="planning-logo">${esc((t.tag||t.name||"T").slice(0,3).toUpperCase())}</div><div class="planning-main"><strong>${esc(t.name)}</strong><span>${esc(t.mode)} • Captain ${esc(t.captain||t.members?.[0]?.name||"—")}</span></div><div class="planning-count"><b>${Number(t.members)||0}/${Number(t.size)||teamSize(t.mode)}</b><small>players</small></div><span class="${(Number(t.members)||0)>=(Number(t.size)||teamSize(t.mode))?"plan-full":"plan-active"}">${(Number(t.members)||0)>=(Number(t.size)||teamSize(t.mode))?"READY":"ACTIVE"}</span></div>`).join("")||`<div class="empty compact-empty"><div>♙</div><h3>No teams yet</h3><p>Teams will appear here as players assemble their rosters.</p></div>`;
   };
 }
 const create=document.getElementById("createMatchForm");
 if(create)create.onsubmit=e=>{e.preventDefault();const fd=new FormData(create);state.matches.unshift({id:"tm-"+Date.now(),title:fd.get("title"),game:fd.get("game"),mode:fd.get("mode"),map:fd.get("map"),status:"REGISTRATION",date:fd.get("date"),time:fd.get("time"),slots:"0/"+fd.get("slots"),prize:fd.get("prize"),roomOpen:false});toast("Match published successfully","success");setTimeout(()=>go("/admin/matches"),500);}
 const save=document.getElementById("saveProfile"); if(save)save.onclick=()=>{state.user=state.user||{};state.user.name=document.getElementById("pName").value;state.user.game=document.getElementById("pGame").value;localStorage.setItem("tmt_user",JSON.stringify(state.user));toast("Profile saved","success");}
}

function registerMatch(id){ go(`/matches/${id}/register`); }
function copyText(t){navigator.clipboard?.writeText(t);toast("Room ID copied","success")}
function togglePass(id){const e=document.getElementById(id);e.type=e.type==="password"?"text":"password"}

function render(){
 const p=path(); let out;
 if(p==="/")out=home();
 else if(p==="/login")out=authPage("login");
 else if(p==="/register")out=authPage("register");
 else if(p==="/forgot-password")out=forgotPage();
 else if(p==="/admin/roles")out=roleCapabilitiesPage();
 else if(p==="/dashboard")out=dashboard();
 else if(p==="/matches")out=matchesPage();
 else if(p==="/teams")out=teamsPage();
 else if(/^\/matches\/[^/]+\/register$/.test(p))out=registrationPage(p.split("/")[2]);
 else if(/^\/matches\/[^/]+\/room$/.test(p))out=roomPage(p.split("/")[2]);
 else if(/^\/matches\/[^/]+$/.test(p))out=matchDetails(p.split("/")[2]);
 else if(p==="/my-matches")out=myMatches();
 else if(p==="/profile")out=profile();
 else if(p==="/admin")out=admin();
 else if(p==="/admin/matches")out=adminMatches();
 else if(p==="/admin/matches/create")out=createMatch();
 else if(p==="/admin/users")out=adminUsers();
 else if(p==="/admin/audit-logs")out=audit();
 else out=home();
 document.getElementById("app").innerHTML=out; bind();
}
render();
const ROLE_CAPABILITIES={
 Player:{ownProfile:true,createTeam:true,manageOwnTeam:false,browseMatches:true,register:true,manageUsers:false,manageAllMatches:false,manageTournament:false,viewAuditLogs:false,manageAdmins:false,systemSettings:false},
 "Team Captain":{ownProfile:true,createTeam:false,manageOwnTeam:true,browseMatches:true,register:true,manageUsers:false,manageAllMatches:false,manageTournament:false,viewAuditLogs:false,manageAdmins:false,systemSettings:false},
 Admin:{ownProfile:true,createTeam:true,manageOwnTeam:true,browseMatches:true,register:true,manageUsers:true,manageAllMatches:true,manageTournament:true,viewAuditLogs:true,manageAdmins:false,systemSettings:false},
 "Super Admin":{ownProfile:true,createTeam:true,manageOwnTeam:true,browseMatches:true,register:true,manageUsers:true,manageAllMatches:true,manageTournament:true,viewAuditLogs:true,manageAdmins:true,systemSettings:true}
};
const CAPABILITY_ROWS=[
 ["Own profile","ownProfile"],["Create team","createTeam"],["Manage own team","manageOwnTeam"],["Browse matches","browseMatches"],["Register","register"],
 ["Manage users","manageUsers"],["Manage all matches","manageAllMatches"],["Manage tournaments","manageTournament"],["View audit logs","viewAuditLogs"],["Manage admins","manageAdmins"],["System settings","systemSettings"]
];
function currentRole(){return state.user?.role||"Player";}
function can(cap){return !!ROLE_CAPABILITIES[currentRole()]?.[cap];}
function capabilityMark(v){return v?"<span class='perm-yes'>✓</span>":"<span class='perm-no'>—</span>";}
function roleCapabilitiesPage(){
 return layout(`${pageHeader("Roles & Capabilities","Permission boundaries for every account type.","<span class='role-pill'>RBAC</span>")}
 <section class="panel capabilities-panel"><div class="panel-head"><div><h2>Capability Matrix</h2><p>Team Captains manage only their own team. Admins manage platform operations. Super Admins have full administrative control.</p></div></div>
 <div class="capability-table-wrap"><table class="capability-table"><thead><tr><th>Capability</th><th>Player</th><th>Team Captain</th><th>Admin</th><th>Super Admin</th></tr></thead><tbody>
 ${CAPABILITY_ROWS.map(([label,key])=>`<tr><td>${label}</td><td>${capabilityMark(ROLE_CAPABILITIES.Player[key])}</td><td>${capabilityMark(ROLE_CAPABILITIES["Team Captain"][key])}</td><td>${capabilityMark(ROLE_CAPABILITIES.Admin[key])}</td><td>${capabilityMark(ROLE_CAPABILITIES["Super Admin"][key])}</td></tr>`).join("")}
 </tbody></table></div></section>
 <section class="panel role-notes"><div class="panel-head"><div><h2>Role Rules</h2><p>Use least privilege by default.</p></div></div>
 <div class="role-cards"><article><strong>Player</strong><span>Own profile, create a team, browse matches and register.</span></article><article><strong>Team Captain</strong><span>Manage roster, invitations and the captain's own team.</span></article><article><strong>Admin</strong><span>Manage users, matches, tournaments and audit operations.</span></article><article><strong>Super Admin</strong><span>Full administrative control, including admins and system settings.</span></article></div></section>`,{admin:currentRole()==="Admin"||currentRole()==="Super Admin"});
}


