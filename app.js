import {
  isFirebaseConfigured, isAdminConfigured, loadEvents, saveRegistration,
  signInAdmin, signOutAdmin, getCurrentUser, watchAuth,
  createEvent, updateEvent, deleteEvent
} from "./firebase.js";

const demoEvents = [
  {id:"demo-1",title:"AI & Technology Meetup",category:"Технологи",date:"2026-12-20",time:"14:00",place:"Улаанбаатар",attendees:48,icon:"⌘",cover:"tech",description:"Хиймэл оюун ухаан болон шинэ технологийн чиг хандлагын талаар залуус, сонирхогчидтой хамт ярилцаж, туршлага солилцох уулзалт."},
  {id:"demo-2",title:"Creative Art Workshop",category:"Урлаг",date:"2026-12-22",time:"11:00",place:"Улаанбаатар",attendees:26,icon:"✳",cover:"art",description:"Бүтээлч сэтгэлгээгээ хөгжүүлж, шинэ хүмүүстэй хамт өөрийн бүтээлээ хийх нэг өдрийн workshop."},
  {id:"demo-3",title:"Career & Skills Day",category:"Боловсрол",date:"2026-12-24",time:"10:30",place:"Улаанбаатар",attendees:72,icon:"↗",cover:"learn",description:"Ирээдүйн мэргэжил, карьер төлөвлөлт, ур чадварын талаар мэргэжилтнүүдээс зөвлөгөө авах өдөрлөг."},
  {id:"demo-4",title:"Winter Sports Challenge",category:"Спорт",date:"2026-12-27",time:"09:00",place:"Улаанбаатар",attendees:34,icon:"◇",cover:"sport",description:"Найзуудтайгаа багаар оролцож, хөдөлгөөнтэй хөгжилтэй өдрийг өнгөрүүлэх спортын арга хэмжээ."},
  {id:"demo-5",title:"Indie Music Night",category:"Урлаг",date:"2026-12-29",time:"18:00",place:"Улаанбаатар",attendees:91,icon:"♫",cover:"music",description:"Залуу уран бүтээлчдийн амьд хөгжмийн тоглолт, шинэ хүмүүстэй танилцах үдэш."},
  {id:"demo-6",title:"Youth Community Meetup",category:"Боловсрол",date:"2027-01-05",time:"13:00",place:"Улаанбаатар",attendees:39,icon:"✦",cover:"community",description:"Сайн дурын ажил, нийгмийн санаачилга, хамтын төслүүдэд нэгдэхийг хүссэн залуусын уулзалт."}
];
let events=[...demoEvents], activeCategory="Бүгд", adminUser=null;
const grid=document.querySelector("#eventGrid"), search=document.querySelector("#searchInput"), empty=document.querySelector("#emptyState");
const adminDialog=document.querySelector("#adminDialog"), adminContent=document.querySelector("#adminContent");
const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function showToast(message){const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),3500)}
function coverMarkup(e,large=false){
 const cls=esc(e.cover||"tech"), icon=esc(e.icon||"✦");
 return e.imageUrl
 ? `<div class="${large?"dialog-cover":"event-cover"} cover-${cls}" style="background-image:linear-gradient(#080b1644,#080b1644),url('${esc(e.imageUrl)}');background-size:cover;background-position:center">${large?"":`<span class="event-category">${esc(e.category)}</span>`}</div>`
 : large ? `<div class="dialog-cover cover-${cls}">${icon}</div>` : `<div class="event-cover cover-${cls}"><span class="event-category">${esc(e.category)}</span><span class="cover-symbol">${icon}</span></div>`;
}
function renderEvents(){
 const term=search.value.trim().toLowerCase();
 const filtered=events.filter(e=>(activeCategory==="Бүгд"||e.category===activeCategory)&&[e.title,e.category,e.place].some(v=>(v||"").toLowerCase().includes(term)));
 grid.innerHTML=filtered.map(e=>`<article class="event-card" data-id="${esc(e.id)}" tabindex="0" role="button" aria-label="${esc(e.title)} дэлгэрэнгүй">${coverMarkup(e)}<div class="event-body"><span class="event-date">${esc(e.date)} · ${esc(e.time||"")}</span><h3>${esc(e.title)}</h3><p>⌖ ${esc(e.place||"Байршил тодорхойгүй")}</p><div class="event-meta"><span>◉ ${Number(e.attendees)||0} оролцогч</span><span>Дэлгэрэнгүй ↗</span></div></div></article>`).join("");
 empty.hidden=filtered.length>0;
 grid.querySelectorAll(".event-card").forEach(card=>{card.addEventListener("click",()=>openEvent(card.dataset.id));card.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();openEvent(card.dataset.id)}})});
}
function openEvent(id){
 const e=events.find(item=>String(item.id)===String(id));if(!e)return;
 document.querySelector("#dialogContent").innerHTML=`<div class="dialog-content">${coverMarkup(e,true)}<span class="event-date">${esc(e.category)} · ${esc(e.date)} · ${esc(e.time||"")}</span><h2>${esc(e.title)}</h2><p>${esc(e.description||"")}</p><p>⌖ ${esc(e.place||"Байршил тодорхойгүй")} &nbsp; · &nbsp; ◉ ${Number(e.attendees)||0} оролцогч</p><form class="register-form" id="registerForm"><input name="name" placeholder="Таны нэр" required maxlength="60"><input name="email" type="email" placeholder="Имэйл хаяг" required maxlength="100"><button class="button button-primary" type="submit">Оролцох хүсэлт илгээх →</button></form><small style="color:#8490a8;font-size:10px">${isFirebaseConfigured()?"Таны бүртгэл Firestore-д хадгалагдана.":"Firebase тохиргоо хийгдээгүй тул demo горим ажиллаж байна."}</small></div>`;
 const dialog=document.querySelector("#eventDialog");dialog.showModal();
 document.querySelector("#registerForm").addEventListener("submit",async ev=>{
  ev.preventDefault();const form=ev.currentTarget,submit=form.querySelector("button"),data=new FormData(form);
  submit.disabled=true;submit.textContent="Илгээж байна...";
  try{if(!isFirebaseConfigured())throw new Error("Firebase тохиргоо хийгдээгүй байна.");await saveRegistration({eventId:id,name:data.get("name"),email:data.get("email")});dialog.close();showToast("Бүртгэл амжилттай хадгалагдлаа!")}
  catch(error){showToast(error.message||"Алдаа гарлаа.");submit.disabled=false;submit.textContent="Оролцох хүсэлт илгээх →"}
 });
}
function adminLoginView(error=""){
 adminContent.innerHTML=`<div class="eyebrow">STUDENT HUB / SECURE ACCESS</div><h2 class="admin-heading">Админ нэвтрэх</h2><p class="admin-note">Нэвтрэх нэрээ оруулаад Firebase Authentication дээр үүсгэсэн админы нууц үгээр нэвтэрнэ үү.</p><form class="admin-form" id="adminLoginForm"><label class="full">Нэвтрэх нэр<input name="username" value="123" autocomplete="username" required></label><label class="full">Нууц үг<input name="password" type="password" autocomplete="current-password" required></label><div class="full"><button class="button button-primary" type="submit">Нэвтрэх →</button></div></form><p class="admin-note" id="adminError">${esc(error)}</p>`;
 document.querySelector("#adminLoginForm").addEventListener("submit",async ev=>{
  ev.preventDefault();const form=ev.currentTarget,button=form.querySelector("button"),data=new FormData(form);button.disabled=true;button.textContent="Шалгаж байна...";
  try{await signInAdmin(data.get("username"),data.get("password"));adminUser=getCurrentUser();adminPanelView();showToast("Админ эрхээр нэвтэрлээ.")}
  catch(err){document.querySelector("#adminError").textContent=err.message||"Нэвтрэхэд алдаа гарлаа.";button.disabled=false;button.textContent="Нэвтрэх →"}
 });
}
function adminPanelView(editId=""){
 const editing=events.find(e=>String(e.id)===String(editId));
 const eventRows=events.map(e=>`<div class="admin-event-row"><div><strong>${esc(e.title)}</strong><small>${esc(e.date)} · ${esc(e.category)}</small></div><div class="admin-row-actions"><button type="button" data-edit="${esc(e.id)}">Засах</button><button type="button" class="danger" data-delete="${esc(e.id)}">Устгах</button></div></div>`).join("");
 adminContent.innerHTML=`<div class="eyebrow">STUDENT HUB / ADMIN PANEL</div><h2 class="admin-heading">Эвент удирдах</h2><p class="admin-note"><span class="admin-status">● Админ нэвтэрсэн</span> · ${esc(adminUser?.email||"")}</p><div class="admin-toolbar"><strong>Эвентүүд (${events.length})</strong><button class="admin-secondary" id="adminLogout" type="button">Гарах</button></div><div class="admin-list">${eventRows||"<p class='admin-note'>Эвент алга байна.</p>"}</div><div class="admin-toolbar"><strong>${editing?"Эвент засах":"Шинэ эвент нэмэх"}</strong><button class="admin-secondary" id="newEvent" type="button">Шинэ форм</button></div><form class="admin-form" id="adminEventForm"><input type="hidden" name="id" value="${esc(editing?.id||"")}"><label class="full">Эвентийн нэр<input name="title" maxlength="100" required value="${esc(editing?.title||"")}"></label><label>Ангилал<select name="category"><option ${editing?.category==="Боловсрол"?"selected":""}>Боловсрол</option><option ${editing?.category==="Технологи"?"selected":""}>Технологи</option><option ${editing?.category==="Урлаг"?"selected":""}>Урлаг</option><option ${editing?.category==="Спорт"?"selected":""}>Спорт</option></select></label><label>Огноо<input name="date" type="date" required value="${esc(editing?.date||"")}"></label><label>Цаг<input name="time" type="time" value="${esc(editing?.time||"")}"></label><label>Байршил<input name="place" maxlength="100" required value="${esc(editing?.place||"")}"></label><label>Оролцогчдын тоо<input name="attendees" type="number" min="0" value="${Number(editing?.attendees)||0}"></label><label>Дүрс тэмдэг<input name="icon" maxlength="5" value="${esc(editing?.icon||"✦")}"></label><label>Зураг (5MB хүртэл)<input name="image" type="file" accept="image/*"></label><label class="full">Тайлбар<textarea name="description" maxlength="1500" required>${esc(editing?.description||"")}</textarea></label><div class="full"><button class="button button-primary" type="submit">${editing?"Өөрчлөлт хадгалах":"Эвент нэмэх"} →</button></div><p class="admin-note full" id="adminFormMessage"></p></form>`;
 document.querySelector("#adminLogout").addEventListener("click",async()=>{await signOutAdmin();adminUser=null;adminLoginView();showToast("Системээс гарлаа.")});
 document.querySelector("#newEvent").addEventListener("click",()=>adminPanelView());
 adminContent.querySelectorAll("[data-edit]").forEach(btn=>btn.addEventListener("click",()=>adminPanelView(btn.dataset.edit)));
 adminContent.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",async()=>{const item=events.find(e=>String(e.id)===btn.dataset.delete);if(!item||!confirm(`"${item.title}" эвентийн мэдээллийг устгах уу?`))return;btn.disabled=true;try{await deleteEvent(item.id,item.imageUrl);await refreshEvents();adminPanelView();showToast("Эвент устгагдлаа.")}catch(err){showToast(err.message||"Устгахад алдаа гарлаа.");btn.disabled=false}}));
 document.querySelector("#adminEventForm").addEventListener("submit",async ev=>{
  ev.preventDefault();const form=ev.currentTarget,button=form.querySelector("button"),data=new FormData(form),message=document.querySelector("#adminFormMessage");button.disabled=true;button.textContent="Хадгалж байна...";
  const payload={title:data.get("title").trim(),category:data.get("category"),date:data.get("date"),time:data.get("time"),place:data.get("place").trim(),attendees:Number(data.get("attendees")||0),icon:data.get("icon")||"✦",cover:({Технологи:"tech",Урлаг:"art",Боловсрол:"learn",Спорт:"sport"})[data.get("category")]||"tech",description:data.get("description").trim(),imageFile:data.get("image")?.size?data.get("image"):null};
  try{if(data.get("id"))await updateEvent(data.get("id"),payload);else await createEvent(payload);await refreshEvents();adminPanelView();showToast(data.get("id")?"Эвент шинэчлэгдлээ.":"Шинэ эвент нэмэгдлээ.")}
  catch(err){message.textContent=err.message||"Хадгалахад алдаа гарлаа.";button.disabled=false;button.textContent=data.get("id")?"Өөрчлөлт хадгалах →":"Эвент нэмэх →"}
 });
}
async function refreshEvents(){
 const remote=await loadEvents();events=remote||[];renderEvents();
}
document.querySelector("#adminOpen").addEventListener("click",async()=>{
 adminDialog.showModal();
 if(!isFirebaseConfigured()||!isAdminConfigured()){adminContent.innerHTML='<h2 class="admin-heading">Firebase тохиргоо шаардлагатай</h2><p class="admin-note">Админ нэвтрэхийн өмнө FIREBASE_SETUP.md зааврын дагуу Firebase Authentication, Firestore, Storage болон adminEmail тохиргоог хийнэ үү.</p>';return}
 if(getCurrentUser()){adminUser=getCurrentUser();adminPanelView()}else adminLoginView();
});
document.querySelector("#adminDialogClose").addEventListener("click",()=>adminDialog.close());
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{document.querySelector(".filter.active")?.classList.remove("active");btn.classList.add("active");activeCategory=btn.dataset.category;renderEvents()}));
search.addEventListener("input",renderEvents);
document.querySelector("#dialogClose").addEventListener("click",()=>document.querySelector("#eventDialog").close());
document.querySelector(".menu-toggle").addEventListener("click",()=>document.querySelector(".nav-links").classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav-links").classList.remove("open")));
async function start(){
 renderEvents();
 if(!isFirebaseConfigured())return;
 try{const remote=await loadEvents();if(remote&&remote.length){events=remote;renderEvents()}}
 catch(error){console.error(error);showToast("Firestore мэдээлэл уншихад алдаа гарлаа. Rules болон тохиргоогоо шалгана уу.")}
 watchAuth(user=>{adminUser=user});
}
start();
