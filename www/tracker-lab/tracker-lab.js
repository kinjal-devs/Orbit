(() => {
  const STORAGE_KEY = "orbit_tracker_lab_v1";
  const $ = (id) => document.getElementById(id);
  const today = new Date(); today.setHours(0,0,0,0);
  const dateKey = (d) => { const x=new Date(d); x.setHours(0,0,0,0); return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
  const fromKey = (key) => { const [y,m,d]=key.split("-").map(Number); return new Date(y,m-1,d); };
  const fmtDate = (d) => d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric",year:"numeric"});
  const starter = {
    logs:{},
    skills:[
      {id:1,name:"Web Development",detail:"HTML · CSS · JavaScript",progress:35},
      {id:2,name:"Java",detail:"Core concepts and practice",progress:20},
      {id:3,name:"Communication",detail:"Practice and confidence",progress:10}
    ],
    nextId:4
  };
  let data;
  try { data=JSON.parse(localStorage.getItem(STORAGE_KEY)) || starter; }
  catch { data=starter; }
  if(!data.logs || !data.skills) data=starter;
  let selectedDay=dateKey(today);

  function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));render();}
  function level(min){if(!min)return 0;if(min<20)return 1;if(min<45)return 2;if(min<90)return 3;return 4;}
  function allDates(){return Object.keys(data.logs).filter(k=>Number(data.logs[k])>0).sort();}
  function currentStreak(){
    const active=new Set(allDates());let cursor=new Date(today);
    if(!active.has(dateKey(cursor))){cursor.setDate(cursor.getDate()-1);}
    let count=0;while(active.has(dateKey(cursor))){count++;cursor.setDate(cursor.getDate()-1);}return count;
  }
  function renderStats(){
    const dates=allDates();
    const yearDates=dates.filter(k=>fromKey(k).getFullYear()===today.getFullYear());
    const monthMinutes=dates.filter(k=>{const d=fromKey(k);return d.getFullYear()===today.getFullYear()&&d.getMonth()===today.getMonth();}).reduce((s,k)=>s+Number(data.logs[k]||0),0);
    $("currentStreak").innerHTML=currentStreak()+" <small>days</small>";
    $("activeDays").innerHTML=yearDates.length+" <small>days</small>";
    $("monthMinutes").innerHTML=monthMinutes+" <small>min</small>";
  }
  function renderHeatmap(){
    const root=$("heatmap");root.innerHTML="";
    const year=today.getFullYear();$("yearLabel").textContent=year;
    const jan1=new Date(year,0,1);const start=new Date(jan1);start.setDate(start.getDate()-jan1.getDay());
    const last=new Date(year,11,31);const totalWeeks=Math.ceil((last-start)/(7*86400000))+1;
    root.style.gridTemplateColumns="repeat("+totalWeeks+",13px)";
    
    for(let w=0;w<totalWeeks;w++){
      const weekStart=new Date(start);weekStart.setDate(start.getDate()+w*7);
      const previousWeek=new Date(start);previousWeek.setDate(start.getDate()+(w-1)*7);\n      if(w===0||weekStart.getMonth()!==previousWeek.getMonth()){
        const label=document.createElement("span");label.className="month-label";label.style.gridColumn=(w+1);label.textContent=weekStart.toLocaleDateString(undefined,{month:"short"});root.append(label);
      }
      for(let dow=0;dow<7;dow++){
        const d=new Date(start);d.setDate(start.getDate()+w*7+dow);
        if(d.getFullYear()!==year)continue;
        const cell=document.createElement("button");cell.type="button";cell.className="heat-cell l"+level(Number(data.logs[dateKey(d)]||0));cell.style.gridColumn=(w+1);cell.style.gridRow=(dow+2);cell.title=fmtDate(d)+": "+(data.logs[dateKey(d)]||0)+" minutes";
        cell.setAttribute("aria-label",cell.title);cell.dataset.date=dateKey(d);
        cell.addEventListener("click",()=>selectDay(dateKey(d)));root.append(cell);
      }
    }
  }
  function selectDay(key){
    selectedDay=key;const d=fromKey(key);const minutes=Number(data.logs[key]||0);
    $("dayDetail").textContent=fmtDate(d)+" · "+(minutes?minutes+" minutes logged":"No study time logged")+" — tap “Log today” to add or update.";
  }
  function renderSkills(){
    const list=$("skillsList");list.innerHTML="";
    if(!data.skills.length){list.innerHTML='<p class="muted">No skills yet. Add one to begin tracking.</p>';return;}
    data.skills.forEach(skill=>{
      const row=document.createElement("article");row.className="skill-row";
      row.innerHTML='<div><div class="skill-name"></div><div class="skill-sub"></div></div><div class="skill-controls"><button class="tiny-btn" aria-label="Decrease progress">−</button><button class="tiny-btn" aria-label="Increase progress">＋</button><button class="tiny-btn remove-btn" aria-label="Remove skill">×</button></div><div class="progress-wrap"><div class="progress"><div class="progress-fill"></div></div><span class="percent"></span></div>';
      row.querySelector(".skill-name").textContent=skill.name;row.querySelector(".skill-sub").textContent=skill.detail||"Personal learning goal";
      row.querySelector(".progress-fill").style.width=skill.progress+"%";row.querySelector(".percent").textContent=skill.progress+"%";
      const buttons=row.querySelectorAll("button");
      buttons[0].addEventListener("click",()=>{skill.progress=Math.max(0,skill.progress-5);save();});
      buttons[1].addEventListener("click",()=>{skill.progress=Math.min(100,skill.progress+5);save();});
      buttons[2].addEventListener("click",()=>{if(confirm("Remove "+skill.name+" from this tracker?")){data.skills=data.skills.filter(s=>s.id!==skill.id);save();}});
      list.append(row);
    });
  }
  function renderMilestones(){
    const days=allDates().length;const minutes=allDates().reduce((n,k)=>n+Number(data.logs[k]||0),0);const best=currentStreak();const completed=data.skills.some(s=>s.progress>=100);
    const milestones=[
      ["🌱","First log","Record your first study day",days>=1],
      ["🔥","7-day rhythm","Build a 7-day streak",best>=7],
      ["⏳","One hour","Log 60 minutes total",minutes>=60],
      ["✨","Skill completed","Reach 100% on a skill",completed],
      ["📚","10 active days","Log study on 10 days",days>=10],
      ["🌟","30-day explorer","Log 30 active days",days>=30]
    ];
    $("milestones").innerHTML="";
    milestones.forEach(([emoji,title,desc,unlocked])=>{const card=document.createElement("div");card.className="milestone"+(unlocked?" unlocked":"");card.innerHTML='<span class="badge"></span><div><strong></strong><small></small></div>';card.querySelector(".badge").textContent=unlocked?emoji:"🔒";card.querySelector("strong").textContent=title;card.querySelector("small").textContent=unlocked?"Unlocked · "+desc:desc;$("milestones").append(card);});
  }
  function render(){renderStats();renderHeatmap();renderSkills();renderMilestones();selectDay(selectedDay);}
  $("logToday").addEventListener("click",()=>{$("logDateLabel").textContent=fmtDate(fromKey(selectedDay));$("minutesInput").value=data.logs[selectedDay]||30;$("logDialog").showModal();});
  $("heatmap").addEventListener("dblclick",event=>{const cell=event.target.closest(".heat-cell");if(!cell)return;selectedDay=cell.dataset.date;$("logDateLabel").textContent=fmtDate(fromKey(selectedDay));$("minutesInput").value=data.logs[selectedDay]||30;$("logDialog").showModal();});
  $("logForm").addEventListener("submit",event=>{if(event.submitter&&event.submitter.id==="saveLog"){const value=Math.max(0,Math.min(1440,Number($("minutesInput").value)||0));if(value===0)delete data.logs[selectedDay];else data.logs[selectedDay]=value;save();} });
  $("addSkill").addEventListener("click",()=>{const name=prompt("Name this skill:");if(!name||!name.trim())return;const detail=prompt("Add a short note or focus area (optional):")||"";data.skills.push({id:data.nextId++,name:name.trim(),detail:detail.trim(),progress:0});save();});
  render();
})();