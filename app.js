const events = [
  {id:1,title:"AI & Technology Meetup",category:"Технологи",date:"2026.12.20",time:"14:00",place:"Улаанбаатар",attendees:48,icon:"⌘",cover:"tech",description:"Хиймэл оюун ухаан болон шинэ технологийн чиг хандлагын талаар залуус, сонирхогчидтой хамт ярилцаж, туршлага солилцох уулзалт."},
  {id:2,title:"Creative Art Workshop",category:"Урлаг",date:"2026.12.22",time:"11:00",place:"Улаанбаатар",attendees:26,icon:"✳",cover:"art",description:"Бүтээлч сэтгэлгээгээ хөгжүүлж, шинэ хүмүүстэй хамт өөрийн бүтээлээ хийх нэг өдрийн workshop."},
  {id:3,title:"Career & Skills Day",category:"Боловсрол",date:"2026.12.24",time:"10:30",place:"Улаанбаатар",attendees:72,icon:"↗",cover:"learn",description:"Ирээдүйн мэргэжил, карьер төлөвлөлт, ур чадварын талаар мэргэжилтнүүдээс зөвлөгөө авах өдөрлөг."},
  {id:4,title:"Winter Sports Challenge",category:"Спорт",date:"2026.12.27",time:"09:00",place:"Улаанбаатар",attendees:34,icon:"◇",cover:"sport",description:"Найзуудтайгаа багаар оролцож, хөдөлгөөнтэй хөгжилтэй өдрийг өнгөрүүлэх спортын арга хэмжээ."},
  {id:5,title:"Indie Music Night",category:"Урлаг",date:"2026.12.29",time:"18:00",place:"Улаанбаатар",attendees:91,icon:"♫",cover:"music",description:"Залуу уран бүтээлчдийн амьд хөгжмийн тоглолт, шинэ хүмүүстэй танилцах үдэш."},
  {id:6,title:"Youth Community Meetup",category:"Боловсрол",date:"2027.01.05",time:"13:00",place:"Улаанбаатар",attendees:39,icon:"✦",cover:"community",description:"Сайн дурын ажил, нийгмийн санаачилга, хамтын төслүүдэд нэгдэхийг хүссэн залуусын уулзалт."}
];
const grid=document.querySelector("#eventGrid"), search=document.querySelector("#searchInput"), empty=document.querySelector("#emptyState");
let activeCategory="Бүгд";
function renderEvents(){
 const term=search.value.trim().toLowerCase();
 const filtered=events.filter(e=>(activeCategory==="Бүгд"||e.category===activeCategory)&&[e.title,e.category,e.place].some(v=>v.toLowerCase().includes(term)));
 grid.innerHTML=filtered.map(e=>`<article class="event-card" data-id="${e.id}" tabindex="0" role="button" aria-label="${e.title} дэлгэрэнгүй"><div class="event-cover cover-${e.cover}"><span class="event-category">${e.category}</span><span class="cover-symbol">${e.icon}</span></div><div class="event-body"><span class="event-date">${e.date} · ${e.time}</span><h3>${e.title}</h3><p>⌖ ${e.place}</p><div class="event-meta"><span>◉ ${e.attendees} оролцогч</span><span>Дэлгэрэнгүй ↗</span></div></div></article>`).join("");
 empty.hidden=filtered.length>0;
 grid.querySelectorAll(".event-card").forEach(card=>{card.addEventListener("click",()=>openEvent(Number(card.dataset.id)));card.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();openEvent(Number(card.dataset.id));}})});
}
function openEvent(id){
 const e=events.find(item=>item.id===id);if(!e)return;
 document.querySelector("#dialogContent").innerHTML=`<div class="dialog-content"><div class="dialog-cover cover-${e.cover}">${e.icon}</div><span class="event-date">${e.category} · ${e.date} · ${e.time}</span><h2>${e.title}</h2><p>${e.description}</p><p>⌖ ${e.place} &nbsp; · &nbsp; ◉ ${e.attendees} оролцогч</p><form class="register-form" id="registerForm"><input name="name" placeholder="Таны нэр" required maxlength="60"><input name="email" type="email" placeholder="Имэйл хаяг" required maxlength="100"><button class="button button-primary" type="submit">Оролцох хүсэлт илгээх →</button></form><small style="color:#8490a8;font-size:10px">Demo хувилбар: бүртгэлийн мэдээлэл серверт хадгалагдахгүй.</small></div>`;
 const dialog=document.querySelector("#eventDialog");dialog.showModal();
 document.querySelector("#registerForm").addEventListener("submit",ev=>{ev.preventDefault();dialog.close();showToast("Бүртгэлийн demo хүсэлт амжилттай илгээгдлээ!");});
}
function showToast(message){const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2800)}
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelector(".filter.active")?.classList.remove("active");btn.classList.add("active");activeCategory=btn.dataset.category;renderEvents()}));
search.addEventListener("input",renderEvents);
document.querySelector("#dialogClose").addEventListener("click",()=>document.querySelector("#eventDialog").close());
document.querySelector(".menu-toggle").addEventListener("click",()=>document.querySelector(".nav-links").classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav-links").classList.remove("open")));
renderEvents();