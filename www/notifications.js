/* ORBIT notification inbox: persistent, filterable and navigable */
(function(){
 const KEY="orbitNotifications",bell=document.getElementById("notification-bell"),overlay=document.getElementById("notification-overlay"),list=document.getElementById("notification-list"),badge=document.getElementById("notification-badge");
 if(!bell||!overlay||!list)return;
 let filter="all",items=[];try{items=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
 const persist=function(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){console.warn("Unable to save notifications",e)}render()};
 const esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
 const time=function(t){let d=Date.now()-new Date(t).getTime();if(d<60000)return"Just now";if(d<3600000)return Math.floor(d/60000)+" min ago";if(d<86400000)return Math.floor(d/3600000)+" hr ago";return new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric"})};
 function render(){
  let count=items.filter(function(x){return !x.read}).length;badge.textContent=count>99?"99+":count;badge.classList.toggle("visible",count>0);bell.setAttribute("aria-label",count?"Notifications, "+count+" unread":"Notifications");
  overlay.querySelectorAll(".notification-tab").forEach(function(t){t.classList.toggle("active",t.dataset.filter===filter)});
  let shown=items.filter(function(x){return filter==="all"||!x.read});
  if(!shown.length){list.innerHTML='<div class="notification-empty"><div class="notification-empty-icon">✧</div><h3>'+(filter==="unread"?"You\'re all caught up!":"A quiet little space")+'</h3><p>'+(filter==="unread"?"No unread notifications right now.":"Your notifications will appear here when Orbit has something to tell you.")+'</p></div>';return}
  list.innerHTML=shown.map(function(x){return '<article class="notification-card '+(x.read?"":"unread")+'" data-id="'+esc(x.id)+'" role="button" tabindex="0"><div class="notification-icon">'+esc(x.icon||"✧")+'</div><div class="notification-copy"><div class="notification-copy-heading"><h3>'+esc(x.title)+'</h3><span class="notification-time">'+esc(time(x.createdAt))+'</span></div><p>'+esc(x.message)+'</p></div><button class="notification-expand" data-expand="'+esc(x.id)+'" aria-label="Expand notification" aria-expanded="false">⌄</button><button class="notification-delete" data-delete="'+esc(x.id)+'" aria-label="Delete notification">×</button></article>'}).join("");
 }
 function open(){overlay.classList.add("open");overlay.setAttribute("aria-hidden","false")}
 function close(){overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true")}
 window.addOrbitNotification=function(o){o=o||{};if(!o.title||!o.message)return null;let n={id:o.id||("orbit-"+Date.now()+"-"+Math.random().toString(36).slice(2,7)),title:o.title,message:o.message,icon:o.icon||"✧",page:o.page||null,createdAt:Date.now(),read:false};items.unshift(n);items=items.slice(0,100);persist();return n.id};
 window.markOrbitNotificationsRead=function(){items=items.map(function(n){return Object.assign({},n,{read:true})});persist()};
 window.clearOrbitNotifications=function(){items=[];persist()};
 bell.addEventListener("click",open);overlay.addEventListener("click",function(e){if(e.target===overlay)close()});overlay.querySelector(".notification-close").addEventListener("click",close);
 overlay.querySelectorAll(".notification-tab").forEach(function(t){t.addEventListener("click",function(){filter=t.dataset.filter;render()})});
 overlay.querySelector("#notification-mark-all").addEventListener("click",window.markOrbitNotificationsRead);
 overlay.querySelector("#notification-clear-all").addEventListener("click",function(){items=[];persist()});
 list.addEventListener("click",function(e){let del=e.target.closest("[data-delete]");if(del){e.stopPropagation();items=items.filter(function(n){return n.id!==del.dataset.delete});persist();return}let exp=e.target.closest("[data-expand]");if(exp){e.stopPropagation();let card=exp.closest(".notification-card");card.classList.toggle("expanded");exp.setAttribute("aria-expanded",card.classList.contains("expanded")?"true":"false");return}let card=e.target.closest("[data-id]");if(!card)return;let n=items.find(function(x){return x.id===card.dataset.id});if(!n)return;n.read=true;persist();close();if(n.page){let nav=document.querySelector('.nav-item[data-page="'+n.page+'"]');if(nav)nav.click()}});
 list.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){let card=e.target.closest("[data-id]");if(card&&e.target===card){e.preventDefault();card.click()}}});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});render();
 // One-shot visual test, activated only by ?testNotification=1 in the URL.
 if(new URLSearchParams(window.location.search).get("testNotification")==="1"){
  window.addOrbitNotification({title:"Study reminder",message:"Your ORBIT notification is working! Tap to expand this preview and see the new card design.",icon:"📚"});
  open();
 }
})();
