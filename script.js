const $ = (id) => document.getElementById(id);
const today = () => new Date().toLocaleDateString('en-CA');
const defaultQuests = [
  {id:1,name:'Study for 25 minutes',category:'Study',icon:'📚',xp:25,coins:10,done:false},
  {id:2,name:'Move your body for 20 minutes',category:'Fitness',icon:'🏃',xp:25,coins:10,done:false},
  {id:3,name:'Read 10 pages',category:'Reading',icon:'📖',xp:25,coins:10,done:false}
];
let storedState = null;
try { storedState = JSON.parse(localStorage.getItem('questupState') || 'null'); } catch (_) {}
let state = storedState || {
  name:'Adventurer', avatar:'🧙🏻‍♂️', xp:0, coins:0, completed:0, streak:0,
  lastCompletedDate:'', quests:defaultQuests, historyDate:today()
};
if (!Array.isArray(state.quests) || state.quests.length === 0) state.quests = defaultQuests.map(q => ({...q}));
if (!state.studentProfile) state.studentProfile = {fullName:'',scholarNo:'',branchSection:''};
let currentFilter='all', timerSeconds=1500, timerInterval=null, timerRunning=false;
function save(){localStorage.setItem('questupState',JSON.stringify(state));}
function level(){return Math.floor(state.xp/100)+1}
function rank(){return ['Novice Explorer','Curious Adventurer','Rising Hero','Quest Champion','Legendary Pathfinder'][Math.min(level()-1,4)]}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){
  const lvl=level(), progress=state.xp%100;
  $('sideName').textContent=state.name;$('sideLevel').textContent=`Level ${lvl} ${rank()}`;
  $('pageTitle').innerHTML=`Good day, ${escapeHTML(state.name)} <span>✦</span>`;
  $('streakTop').textContent=state.streak;$('coinsTop').textContent=state.coins;
  $('xpStat').textContent=state.xp;$('coinStat').textContent=state.coins;
  $('completedStat').textContent=state.completed;$('streakStat').textContent=`${state.streak} days`;
  $('levelBadge').textContent=`LVL ${lvl}`;$('levelTitle').textContent=rank();
  $('xpProgressText').textContent=`${progress} / 100 XP to next level`;
  $('levelProgress').style.width=progress+'%';$('nextLevel').textContent=`${100-progress} XP to Level ${lvl+1}`;
  $('questCount').textContent=`(${state.quests.filter(q=>q.done).length}/${state.quests.length})`;
  $('dashboardQuests').innerHTML=state.quests.slice(0,3).map(cardHTML).join('')||emptyHTML();
  renderAllQuests();renderCharacter();renderBadges();
  $('todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();
}
function cardHTML(q){
 const done=q.done;
 return `<article class="quest-card"><div class="quest-top"><div class="quest-icon">${q.icon||'✦'}</div><span class="category">${escapeHTML(q.category)}</span></div><h3>${escapeHTML(q.name)}</h3><p>${done?'Quest completed. Great work!':'A small action today makes a stronger you.'}</p><div class="quest-rewards"><span>⚡ ${q.xp} XP</span><span>🪙 ${q.coins} coins</span></div><button class="complete-btn ${done?'done':''}" data-complete="${q.id}" ${done?'disabled':''}>${done?'✓ Completed':'Complete quest +'}</button></article>`;
}
function emptyHTML(){return '<div class="panel"><h3>No quests yet</h3><p class="muted">Create a small quest to get started.</p></div>'}
function renderAllQuests(){
 let list=state.quests.filter(q=>currentFilter==='all'||(currentFilter==='active'&&!q.done)||(currentFilter==='done'&&q.done));
 $('allQuests').innerHTML=list.map(cardHTML).join('')||emptyHTML();
}
function renderCharacter(){
 $('bigCharacter').textContent=state.avatar;$('characterName').textContent=state.name;
 $('characterRank').textContent=rank().toUpperCase();$('charLevel').textContent=level();
 $('charXP').textContent=state.xp+' XP';$('charCoins').textContent=state.coins+' 🪙';
 $('charCompleted').textContent=state.completed;$('nameInput').value=state.name;
 $('studentName').value=state.studentProfile.fullName || '';
 $('scholarNo').value=state.studentProfile.scholarNo || '';
 $('branchSection').value=state.studentProfile.branchSection || '';
 document.querySelectorAll('.avatar-option').forEach(b=>b.classList.toggle('selected',b.textContent===state.avatar));
}
const badges=[
 ['🌱','First Step','Complete your first quest.',()=>state.completed>=1],
 ['🔥','On a Roll','Build a 3-day streak.',()=>state.streak>=3],
 ['⚡','Powering Up','Earn 100 XP.',()=>state.xp>=100],
 ['🏅','Quest Collector','Complete 10 quests.',()=>state.completed>=10],
 ['🪙','Coin Keeper','Earn 100 coins.',()=>state.coins>=100],
 ['👑','Rising Legend','Reach level 5.',()=>level()>=5]
];
function renderBadges(){$('badgesGrid').innerHTML=badges.map(([icon,title,desc,check])=>`<article class="badge-card ${check()?'':'locked'}"><div class="badge-icon">${icon}</div><strong>${title}</strong><p>${desc}</p><small>${check()?'UNLOCKED':'LOCKED'}</small></article>`).join('')}
function completeQuest(id){
 const q=state.quests.find(x=>x.id===Number(id));if(!q||q.done)return;
 q.done=true;state.xp+=q.xp;state.coins+=q.coins;state.completed++;
 const d=today();
 if(state.lastCompletedDate!==d){const yesterday=new Date(Date.now()-86400000).toLocaleDateString('en-CA');state.streak=state.lastCompletedDate===yesterday?state.streak+1:1;state.lastCompletedDate=d;}
 save();render();toast(`Quest complete! +${q.xp} XP and +${q.coins} coins ✨`);
}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function showView(view){
 document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));
 $(view+'View').classList.remove('hidden');
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 const titles={dashboard:'Your dashboard',quests:'My quests',character:'My character',achievements:'Achievements'};
 if(view!=='dashboard')$('pageTitle').innerHTML=titles[view]+' <span>✦</span>';else render();
}
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-view]');if(nav)showView(nav.dataset.view);
 const complete=e.target.closest('[data-complete]');if(complete)completeQuest(complete.dataset.complete);
});
$('jumpQuests').onclick=()=>showView('quests');$('seeAll').onclick=()=>showView('quests');
$('addQuestBtn').onclick=()=>$('questModal').classList.remove('hidden');
$('closeModal').onclick=()=>$('questModal').classList.add('hidden');
$('questModal').addEventListener('click',e=>{if(e.target===$('questModal'))$('questModal').classList.add('hidden')});
$('questForm').onsubmit=e=>{
 e.preventDefault();const name=$('questName').value.trim();if(!name)return;
 const cat=$('questCategory').value;const icons={Study:'📚',Fitness:'🏃',Reading:'📖',Coding:'💻',Mindfulness:'🧘',Personal:'✨'};
 state.quests.push({id:Date.now(),name,category:cat,icon:icons[cat],xp:25,coins:10,done:false});
 save();render();$('questForm').reset();$('questModal').classList.add('hidden');toast('New quest added to your board!');
};
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{currentFilter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));renderAllQuests()});
$('saveName').onclick=()=>{const n=$('nameInput').value.trim();if(n){state.name=n.slice(0,18);save();render();toast('Character name updated!')}};
$('saveStudentProfile').onclick=()=>{
 state.studentProfile={
  fullName:$('studentName').value.trim().slice(0,50),
  scholarNo:$('scholarNo').value.trim().slice(0,30),
  branchSection:$('branchSection').value.trim().slice(0,50)
 };
 save();toast('Student profile saved on this device.');
};
$('editName').onclick=()=>showView('character');
document.querySelectorAll('.avatar-option').forEach(b=>b.onclick=()=>{state.avatar=b.textContent;save();render();toast('Avatar updated!')});
function updateTimer(){const m=String(Math.floor(timerSeconds/60)).padStart(2,'0'),s=String(timerSeconds%60).padStart(2,'0');$('timerDisplay').textContent=`${m}:${s}`}
$('timerStart').onclick=()=>{
 if(timerRunning){clearInterval(timerInterval);timerRunning=false;$('timerStart').textContent='Resume';return}
 timerRunning=true;$('timerStart').textContent='Pause';
 timerInterval=setInterval(()=>{timerSeconds--;updateTimer();if(timerSeconds<=0){clearInterval(timerInterval);timerRunning=false;$('timerStart').textContent='Start focus';toast('Focus session complete. Take a short break!');timerSeconds=1500;updateTimer()}},1000);
};
$('timerReset').onclick=()=>{clearInterval(timerInterval);timerRunning=false;timerSeconds=1500;updateTimer();$('timerStart').textContent='Start focus'};
render();updateTimer();
