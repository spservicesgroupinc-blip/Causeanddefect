const $=sel=>document.querySelector(sel)
const date=new Date()
$('#date').textContent=date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
$('#date').dateTime=date.toLocaleDateString('sv-SE')
const toggle=$('#toggle'),menu=$('#menu')
function setMenu(open){
 menu.hidden=!open
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'Close menu':'Menu')
}
toggle.onclick=()=>setMenu(menu.hidden)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus()}
})
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)})
const cards=[...document.querySelectorAll('[data-story]')]
// Keep the full feed readable without scripts and on history restores.
if($('.latest') && 'IntersectionObserver' in window &&
   matchMedia('(prefers-reduced-motion: no-preference)').matches &&
   performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue
     observer.unobserve(entry.target)
     entry.target.classList.replace('awaiting-entry','arriving')
   }
 })
 for(const card of cards){
   card.classList.add('awaiting-entry')
   observer.observe(card)
 }
}
const buttons=[...document.querySelectorAll('[data-save]')]
function bookmarks(){
 try{return new Set(JSON.parse(localStorage.getItem('cd-saved')||'[]'))}catch{return new Set()}
}
function sync(){
 const saved=bookmarks()
 buttons.forEach(btn=>{
   const on=saved.has(btn.dataset.save)
   btn.setAttribute('aria-pressed',String(on))
   btn.setAttribute('aria-label',on?'Remove from saved':'Save story')
   btn.querySelector('span').textContent=on?'Saved':'Save'
 })
 if($('#saved')){
   cards.forEach(c=>c.hidden=!saved.has(c.dataset.story))
   $('#saved').hidden=false
   $('#empty').hidden=cards.some(c=>!c.hidden)
 }
}
buttons.forEach(btn=>btn.onclick=()=>{
 const saved=bookmarks(),id=btn.dataset.save
 if(saved.has(id))saved.delete(id)
 else saved.add(id)
 try{localStorage.setItem('cd-saved',JSON.stringify([...saved]));sync()}
 catch{alert('Bookmarks require browser storage.')}
})
sync()
window.addEventListener('storage',sync)
window.addEventListener('pageshow',sync)
const highlights=$('.highlights')
if(highlights)setupHighlights(highlights)
function setupHighlights(root){
 const track=root.querySelector('.slides')
 const slides=[...track.children]
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0, visible=true, drag=null, timer
 const interval=6000

 function schedule(){
   clearTimeout(timer)
   if(motion.matches || !visible || document.hidden || drag || root.matches(':focus-within'))return
   timer=setTimeout(()=>show(1,false),interval)
 }
 function show(direction,manual=true){
   const next=(current+direction+slides.length)%slides.length
   const outgoing=slides[current], incoming=slides[next]
   track.classList.toggle('manual',manual)
   outgoing.setAttribute('inert','')
   outgoing.setAttribute('aria-hidden','true')
   current=next
   incoming.removeAttribute('inert')
   incoming.removeAttribute('aria-hidden')
   schedule()
 }
 root.addEventListener('keydown',e=>{
   if(e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight','ArrowLeft'].includes(e.key))return
   e.preventDefault()
   show(e.key==='ArrowRight'?1:-1)
   slides[current].querySelector('h1 a').focus({preventScroll:true})
 })
 root.addEventListener('focusin',schedule)
 root.addEventListener('focusout',()=>queueMicrotask(schedule))
 document.addEventListener('visibilitychange',schedule)
 motion.addEventListener('change',schedule)
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{
     visible=entry.intersectionRatio>=.25
     schedule()
   },{threshold:.25}).observe(track)
 }

 // Let vertical scrolling and pinch zoom stay native. Capture only a horizontal swipe.
 track.addEventListener('dragstart',e=>e.preventDefault())
 track.addEventListener('pointerdown',e=>{
   if(!e.isPrimary || e.button!==0 || e.target.closest('button'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
   schedule()
 })
 track.addEventListener('pointerleave',e=>{
   if(e.pointerId===drag?.id && !drag.active)finishSwipe()
 })
 track.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.active){
     if(Math.hypot(dx,dy)<10)return
     if(Math.abs(dx)<=Math.abs(dy))return finishSwipe()
     drag.active=true
     track.setPointerCapture(e.pointerId)
     track.classList.add('dragging')
   }
   slides[current].style.setProperty('--drag',Math.max(-44,Math.min(44,dx*.35))+'px')
 })
 function finishSwipe(e){
   const start=drag
   drag=null
   track.classList.remove('dragging')
   if(e && start.active){
     const dx=e.clientX-start.x
     const velocity=Math.abs(dx)/Math.max(1,e.timeStamp-start.time)
     if(Math.abs(dx)>55 || (Math.abs(dx)>20 && velocity>.35))
       return show(-Math.sign(dx))
   }
   slides[current].style.removeProperty('--drag')
   schedule()
 }
 track.addEventListener('transitionend',e=>{
   if(e.propertyName==='opacity' && e.target.hasAttribute('inert'))e.target.style.removeProperty('--drag')
 })
 track.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)finishSwipe()})
 track.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)finishSwipe(e)})
 schedule()
}
const query=$('#query')
if(query){
 const search=()=>{
  const terms=query.value.trim().toLowerCase().split(/\s+/)
  for(const c of cards){
   const text=c.querySelector('.cardline a').textContent+' '+c.querySelector('h2').textContent
   c.hidden=!terms.every(t=>text.toLowerCase().includes(t))
  }
  $('#empty').hidden=cards.some(c=>!c.hidden)
 }
 query.oninput=search
 window.addEventListener('pageshow',search)
}
if($('#share'))$('#share').onclick=async()=>{
 try{
   if(navigator.share)await navigator.share({title:document.title,url:location.href})
   else{await navigator.clipboard.writeText(location.href);$('#status').textContent='Link copied.'}
 }catch(err){if(err.name!=='AbortError')$('#status').textContent=location.href}
}
async function postEndpoint(endpoint,payload){
 const isAppsScript=/script\.google(usercontent)?\.com/i.test(endpoint)
 const response=await fetch(endpoint,{
   method:'POST',
   redirect:'follow',
   headers:{'Content-Type':isAppsScript?'text/plain;charset=utf-8':'application/json'},
   body:JSON.stringify(payload)
 })
 const data=await response.json().catch(()=>null)
 if(!response.ok||!data||data.ok!==true)throw new Error(data?.error||'Delivery could not be confirmed.')
 return data
}
const form=$('form[data-kind]')
if(form){
 const status=$('#status')
 form.oninput=()=>status.textContent=''
 form.onsubmit=async e=>{
   e.preventDefault()
   const values=Object.fromEntries(new FormData(form))
   const tip=form.dataset.kind==='receipts'
   if(!form.dataset.endpoint){
     const shown={...values};delete shown.website
     status.textContent=(tip?'Tip preview\n':'Subscription preview\n')+Object.values(shown).filter(Boolean).join('\n')+'\nNothing was sent.'
     return
   }
   const submit=form.querySelector('button[type="submit"]')
   submit.disabled=true
   status.textContent='Sending…'
   try{
     const data=await postEndpoint(form.dataset.endpoint,{action:form.dataset.kind,...values})
     status.textContent=data.message||(tip?'Tip received. Thank you.':'Subscription request received.')
     form.reset()
   }catch(err){status.textContent=err?.message||'Delivery could not be confirmed. Check your connection and try again.'}
   finally{submit.disabled=false}
 }
}
const engagement=$('[data-engagement]')
if(engagement)setupEngagement(engagement)
function setupEngagement(root){
 const slug=root.dataset.engagement
 const api=(root.dataset.api||'').trim()
 const likeButtons=[...root.querySelectorAll('[data-like]')]
 const likeCounts=[...root.querySelectorAll('[data-like-count]')]
 const commentForm=root.querySelector('[data-comment-form]')
 const commentList=$('#comment-list')
 const commentCount=$('#comment-count')
 const commentEmpty=$('#comment-empty')
 const commentStatus=$('#comment-status')
 const syncNote=$('#sync-note')

 function readJson(key,fallback){
   try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}
 }
 function writeJson(key,value){
   try{localStorage.setItem(key,JSON.stringify(value))}catch{}
 }
 function likedSet(){return new Set(readJson('cd-liked',[]))}
 function localLikes(){return readJson('cd-local-likes',{})}
 function localComments(){return readJson('cd-local-comments',{})}

 let currentLikes=api?0:Math.max(0,Number(localLikes()[slug])||0)
 let currentComments=api?[]:(Array.isArray(localComments()[slug])?localComments()[slug]:[])
 let likeBusy=false

 function renderLikes(){
   const isLiked=likedSet().has(slug)
   likeButtons.forEach(btn=>{
     btn.setAttribute('aria-pressed',String(isLiked))
     btn.setAttribute('aria-label',isLiked?'Unlike story':'Like story')
     const label=btn.querySelector('span')
     if(label)label.textContent=isLiked?'Liked':'Like'
   })
   likeCounts.forEach(el=>{el.textContent=String(currentLikes)})
 }
 function formatCommentDate(iso){
   const d=new Date(iso)
   if(Number.isNaN(d.getTime()))return ''
   return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
 }
 function renderComments(){
   if(!commentList)return
   commentList.textContent=''
   const list=Array.isArray(currentComments)?currentComments:[]
   if(commentCount)commentCount.textContent=String(list.length)
   if(commentEmpty)commentEmpty.hidden=list.length>0
   for(const item of list){
     const li=document.createElement('li')
     li.className='comment-item'
     const head=document.createElement('div')
     head.className='comment-head'
     const author=document.createElement('strong')
     author.textContent=item.name||'Reader'
     head.appendChild(author)
     const when=formatCommentDate(item.createdAt)
     if(when){
       const time=document.createElement('time')
       time.dateTime=item.createdAt||''
       time.textContent=when
       head.appendChild(time)
     }
     const body=document.createElement('p')
     body.textContent=item.body||''
     li.append(head,body)
     commentList.appendChild(li)
   }
 }

 likeButtons.forEach(btn=>btn.onclick=async()=>{
   if(likeBusy)return
   const liked=likedSet()
   const wasLiked=liked.has(slug)
   const delta=wasLiked?-1:1
   const prevLikes=currentLikes
   if(wasLiked)liked.delete(slug)
   else liked.add(slug)
   currentLikes=Math.max(0,currentLikes+delta)
   writeJson('cd-liked',[...liked])
   if(!api){
     const counts=localLikes()
     counts[slug]=currentLikes
     writeJson('cd-local-likes',counts)
     renderLikes()
     return
   }
   likeBusy=true
   renderLikes()
   try{
     const data=await postEndpoint(api,{action:'like',slug,delta})
     if(typeof data.likes==='number')currentLikes=Math.max(0,data.likes)
     renderLikes()
   }catch{
     if(wasLiked)liked.add(slug)
     else liked.delete(slug)
     writeJson('cd-liked',[...liked])
     currentLikes=prevLikes
     renderLikes()
     if(commentStatus)commentStatus.textContent='Could not sync like right now. Please try again.'
   }finally{likeBusy=false}
 })

 if(commentForm){
   commentForm.oninput=()=>{if(commentStatus)commentStatus.textContent=''}
   commentForm.onsubmit=async e=>{
     e.preventDefault()
     const fd=new FormData(commentForm)
     const name=String(fd.get('name')||'').trim()
     const body=String(fd.get('body')||'').trim()
     const website=String(fd.get('website')||'').trim()
     if(!name){if(commentStatus)commentStatus.textContent='Please enter your name.';return}
     if(body.length<2){if(commentStatus)commentStatus.textContent='Please write a comment before posting.';return}
     if(!api){
       const entry={id:'local-'+Date.now(),name:name.slice(0,60),body:body.slice(0,1500),createdAt:new Date().toISOString()}
       currentComments=[entry,...currentComments]
       const map=localComments()
       map[slug]=currentComments
       writeJson('cd-local-comments',map)
       renderComments()
       commentForm.reset()
       if(commentStatus)commentStatus.textContent='Saved locally in preview mode.'
       return
     }
     const submit=commentForm.querySelector('button[type="submit"]')
     submit.disabled=true
     if(commentStatus)commentStatus.textContent='Posting…'
     try{
       const data=await postEndpoint(api,{action:'comment',slug,name,body,website})
       if(data.pending){
         if(commentStatus)commentStatus.textContent='Comment received and awaiting review.'
       }else if(data.comment){
         currentComments=[data.comment,...currentComments]
         renderComments()
         if(commentStatus)commentStatus.textContent='Comment posted.'
       }
       commentForm.reset()
     }catch(err){
       if(commentStatus)commentStatus.textContent=err?.message||'Could not post comment. Check your connection and try again.'
     }finally{submit.disabled=false}
   }
 }

 renderLikes()
 renderComments()

 if(api){
   fetch(api+'?action=engagement&slug='+encodeURIComponent(slug),{redirect:'follow'})
     .then(r=>r.json())
     .then(data=>{
       if(!data||data.ok!==true)throw Error()
       currentLikes=Math.max(0,Number(data.likes)||0)
       currentComments=Array.isArray(data.comments)?data.comments:[]
       renderLikes()
       renderComments()
       if(syncNote)syncNote.hidden=true
     })
     .catch(()=>{
       if(syncNote)syncNote.textContent='Reader notes could not be loaded right now. Try refreshing.'
     })
 }
}
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{})

const activeSection=$('.sections [aria-current]')
if(activeSection){
 const bar=activeSection.parentElement
 bar.scrollLeft=activeSection.offsetLeft-(bar.clientWidth-activeSection.offsetWidth)/2
}
const progress=$('#progress')
if(progress){
 const story=$('.bodytext')
 function updateProgress(){
   const end=story.getBoundingClientRect().bottom+scrollY-innerHeight
   progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,end))+')'
 }
 addEventListener('scroll',updateProgress,{passive:true})
 addEventListener('resize',updateProgress)
 addEventListener('pageshow',updateProgress)
}
