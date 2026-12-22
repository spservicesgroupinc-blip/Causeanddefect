import {advisory,rules,series} from './series.mjs'
import {readFileSync} from 'node:fs'
const sections={
 family:['The Family Machine','Child support, family courts, Title IV-D, and parenting.'],
 classroom:['The Classroom','School administration, curriculum, and lunch programs.'],
 'food-pharma':['The Food & Pharma Loop','Industry funding, nutrition guidelines, and chronic illness.'],
 local:['The Local Tab','County budgets, zoning, and the consultants on your tab.'],
 'fine-print':['The Fine Print','Insurance loopholes, licensing rules, and the terms you agreed to.']
}
const tagline='Tracing today’s madness back to yesterday’s bad idea.'
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=name=>readFileSync(`node_modules/lucide-static/icons/${name}.svg`,'utf8').replace('<svg','<svg aria-hidden="true"')
const logo=(sub=false)=>`<a href="/" class="logo${sub?' masthead':''}" aria-label="${sub?'Cause and Defect home: an independent news organization by Ryan Russell':'Cause and Defect home'}"><img src="/assets/wordmark.svg" alt="Cause &amp; Defect">${sub?'<span class="masthead-sub"><span class="keep">Independent news organization</span> <span class="keep">by <b>Ryan Russell</b></span></span>':''}</a>`
const nav=active=>Object.entries(sections).map(([key,[name]])=>`<a href="/section/${key}/" ${active===key?'aria-current="page"':''}>${escape(name)}</a>`).join('')
const shortSections={family:'Family',classroom:'Classroom','food-pharma':'Food & Pharma',local:'Local','fine-print':'Fine Print'}
const sectionBar=active=>'<nav class="sections" aria-label="Sections">'+Object.entries(shortSections).map(([key,title])=>`<a href="/section/${key}/" ${active===key?'aria-current="page"':''}>${escape(title)}</a>`).join('')+'</nav>'
const actions=`<div class="actions"><a class="btn outline" href="/receipts/">Send receipts</a><a class="btn" href="/subscribe/">Subscribe</a></div>`
const utilities=`<div class="tools"><a href="/search/" aria-label="Search">${icon('search')}<span>Search</span></a><a href="/saved/" aria-label="Saved stories">${icon('bookmark')}<span>Saved</span></a></div>`
const header=active=>`<header>
  <div class="utility"><div class="wrap"><time id="date"></time>${utilities}</div></div>
  <div class="wrap bar">${logo(true)}<nav aria-label="Sections">${nav(active)}</nav>${actions}
    <div class="mobile">${utilities}<button aria-label="Menu" aria-expanded="false" aria-controls="menu" id="toggle">${icon('menu')}${icon('x')}</button></div>
  </div>
  <div id="menu" hidden><nav class="wrap" aria-label="Main navigation"><a href="/">Front page</a><a href="/investigations/">All investigations</a>${nav(active)}<a href="/domino-chain/">Domino Chain</a><a href="/about/">Ground Rules</a>${actions}</nav></div>
${sectionBar(active)}
</header>`
const footer=`<footer><div class="wrap"><div>${logo()}<em>${tagline}</em></div>
<nav aria-label="Footer"><a href="/investigations/">Investigations</a><a href="/domino-chain/">Domino Chain</a><a href="/about/">Ground Rules</a><a href="/receipts/">Send receipts</a><a href="/subscribe/">Subscribe</a></nav>
<p class="owner">Cause &amp; Defect is an independent news organization owned and published by Ryan Russell.</p></div></footer>`
const href=s=>'/article/'+s.slug+'/'
const image=(s,priority=false)=>`<img src="/assets/${escape(s.image)}" alt="${escape(s.alt)}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`
const save=(s,compact=false)=>`<button class="save ${compact?'compact':''}" data-save="${s.slug}" aria-label="Save story" aria-pressed="false">${icon('bookmark')}<span>Save</span></button>`
const headline=s=>s.highlight?escape(s.headline).replace(escape(s.highlight),`<mark>${escape(s.highlight)}</mark>`):escape(s.headline)
const label=s=>escape(sections[s.section][0])
const metadata=s=>s.draft?'Draft':s.preview?'Preview':s.commentary?'Commentary':`${s.verified?'Verified &nbsp;•&nbsp; ':''}${s.sources.length} source${s.sources.length===1?'':'s'}`
const trail=(s,full=false)=>`<div class="trail ${full?'full':''}">
  <div>Cause${full?'':s.causeLabel?' '+escape(s.causeLabel):s.cause.match(/^\d{4}/)?' '+s.cause.slice(0,4):''}${full?`<strong>${escape(s.cause)}</strong>`:''}</div>
  <i></i><div>Defect${full?'':s.defectLabel?' '+escape(s.defectLabel):s.defect.match(/^\d{4}/)?' '+s.defect.slice(0,4):''}${full?`<strong>${escape(s.defect)}</strong>`:''}</div></div>`
const authorName=s=>String(s.author||'Ryan Russell').replace(/^By\s+/i,'')
const storyByline=(s,cls='')=>`<p class="story-byline${cls?' '+cls:''}">By <b>${escape(authorName(s))}</b></p>`
const hero=(s,index=0)=>`<article class="hero"${index?' inert aria-hidden="true"':''}>
  <div class="lead ${s.headline.length>85?'long extended':s.headline.length>55?'long':''}">
    <div class="meta"><b>${index?'Featured':'Lead investigation'}</b><span>${label(s)} &nbsp;•&nbsp; ${metadata(s)}</span></div>
    <h1><a href="${href(s)}">${headline(s)}</a></h1>
    ${storyByline(s,'hero-byline')}
    ${s.leadTeaser||s.deck||s.paragraphs[0]?`<p>${escape(s.leadTeaser||s.deck||s.paragraphs[0])}</p>`:''}
    <div class="row"><a class="btn" href="${href(s)}">Read investigation ${icon('arrow-right')}</a>${save(s)}</div>
  </div>
  <a class="feature" href="${href(s)}" tabindex="-1">${image(s,index===0)}${trail(s)}</a>
</article>`
function highlights(stories){
 if(stories.length===1)return hero(stories[0])
 return `<section class="highlights" aria-label="Featured stories" aria-roledescription="carousel">
   <div class="slides">${stories.map(hero).join('')}</div>
 </section>`
}
const card=s=>`<article class="card" data-story="${s.slug}" data-section="${s.section}">
  <a class="photo" tabindex="-1" href="${href(s)}">${image(s)}</a>
  <div class="cardline"><a href="/section/${s.section}/">${label(s)}</a>${save(s,true)}</div>
  <h2><a href="${href(s)}">${escape(s.headline)}</a></h2>
  ${storyByline(s)}
  <div class="smallchain"><span>Cause <i></i> Defect</span> ${s.commentary?'Commentary':s.draft?'Draft':s.preview?'Preview':'Chain #'+escape(s.chain)}</div>${advisory}
</article>`
const grid=stories=>`<div class="grid">${stories.map(card).join('')}</div>`
function readTime(s){
 const words=s.paragraphs.join(' ').trim()
 return words?Math.ceil(words.split(/\s+/).length/225)+' min read':''
}
const feedStory=s=>`<article class="feed-story" data-story="${s.slug}">
  <div class="cardline"><a href="/section/${s.section}/">${label(s)}</a>${save(s,true)}</div>
  <h2><a href="${href(s)}">${escape(s.headline)}</a></h2>
  ${storyByline(s)}
  <div class="photo">${image(s)}</div>
  ${s.deck?`<p>${escape(s.deck)}</p>`:''}
  <div class="feed-meta">${[metadata(s),readTime(s)].filter(Boolean).join(' &nbsp;·&nbsp; ')} ${icon('arrow-right')}</div>
</article>`
function frontPage(list){
 if(!list.length)return heading('Cause & Defect',tagline)
 const stories=list.slice(1)
 const top=stories.slice(0,3),rest=stories.slice(3)
 return highlights(list.slice(0,5))+(top.length?`<section class="latest"><div class="sectionbar"><h2>Latest Investigations</h2>${link('/investigations/','View all')}</div>${grid(top)}</section>`:'')
  +(rest.length?`<section class="feed" aria-label="More investigations">${rest.map(feedStory).join('')}</section>`:'')
}
const link=(url,title)=>`<a class="more" href="${url}">${title} ${icon('arrow-right')}</a>`
const back=`<a class="back" href="/">${icon('arrow-left')} Front page</a>`
const heading=(title,desc='')=>`${back}<h1>${escape(title)}</h1>${desc?`<p class="deck">${escape(desc)}</p>`:''}`
const empty=(text,hidden=false)=>`<div id="empty" ${hidden?'hidden':''}><p>${text}</p>${link('/investigations/','Browse investigations')}</div>`
function inline(text){
 return escape(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
}
function paragraph(text){
 if(text.startsWith('## '))return `<h2>${escape(text.slice(3))}</h2>`
 return `<p>${inline(text)}</p>`
}
function receipt(src){
 const anchor=record=>`<a href="${escape(record.url)}" rel="noopener noreferrer" target="_blank">${escape(record.title)} ${icon('arrow-up-right')}</a>`
 const links=[src.update,...(src.links||[])].filter(Boolean)
 return `<li>${src.url?anchor(src):escape(src.title)}${src.claim?`<div>${inline(src.claim)}</div>`:''}${src.note?`<div>${src.claim?'<strong class="review-label">Source check</strong>':''}${escape(src.note)}</div>`:''}${links.map(l=>`<div>${anchor(l)}</div>`).join('')}</li>`
}
const likeBtn=(s,api='')=>`<button class="like" type="button" data-like="${s.slug}" data-api="${escape(api)}" aria-label="Like story" aria-pressed="false">${icon('heart')}<span>Like</span><b class="like-count" data-like-count="${s.slug}">0</b></button>`
function article(s,stories,settings={}){
 const next=stories.find(item=>item.slug===s.next)||(s.seriesPart&&stories.find(item=>item.seriesPart===s.seriesPart+1))
 const readingTime=readTime(s)
 const api=settings.apiEndpoint||''
 return `<article class="reader${s.commentary?' commentary':''}" data-engagement="${s.slug}" data-api="${escape(api)}">${readingTime?'<div id="progress" aria-hidden="true"></div>':''}
  ${back}
  <div class="meta"><a href="/section/${s.section}/">${label(s)}</a><span>Chain #${escape(s.chain)} &nbsp;•&nbsp; ${metadata(s)}</span></div>
  <h1${s.headline.length>95?' class="extended"':''}>${headline(s)}</h1>
  ${storyByline(s,'reader-byline')}
  ${s.deck?`<p class="deck">${escape(s.deck)}</p>`:''}
  <div class="byline"><span>${s.draft?'Source review pending':s.preview?'Layout preview · Unverified example':escape(s.date||'')}</span>
  ${readingTime?`<div class="reading">${readingTime} <a href="#sources">${s.sources.length} receipts ↓</a> <a href="#comments">Comments ↓</a></div>`:''}
  <div class="byline-actions">${likeBtn(s,api)}${save(s)}<button id="share" type="button">${icon('share-2')} Share</button></div></div>
  <div role="status" id="status"></div>
  ${image(s,true)}
  ${trail(s,true)}
  <div class="copy ${readingTime?'bodytext':''}">
   ${s.preview&&!s.draft?'<p class="notice">This sample headline shows the page layout. The reporting and source documents have not been published.</p>':''}
   ${s.paragraphs.map(p=>p===s.pullQuote?`<p class="pullquote">${escape(p)}</p>`:paragraph(p)).join('')}
   <aside id="sources"><h2>${icon('files')} ${escape(s.receiptsTitle||'No, seriously.')}</h2>
   ${s.sources.length?`<ol>${s.sources.map(receipt).join('')}</ol>`:'Primary sources will appear here.'}</aside>
   <section id="comments" class="comments" aria-labelledby="comments-heading">
    <div class="comments-bar">
     <h2 id="comments-heading">${icon('message-square')} Reader Notes <span class="comment-count" id="comment-count">0</span></h2>
     ${likeBtn(s,api)}
    </div>
    <p class="sync-note" id="sync-note">${api?'Loading reader notes…':'Local preview — add your Google Apps Script Web App URL to content/settings.json (apiEndpoint) to sync likes &amp; comments across visitors.'}</p>
    <form class="comment-form" data-comment-form data-slug="${s.slug}" data-api="${escape(api)}">
     <label>Name<input type="text" name="name" required maxlength="60" placeholder="Your name or initials" autocomplete="name"></label>
     <label>Comment<textarea rows="3" name="body" required maxlength="1500" placeholder="Add a receipt, correction, or observation…"></textarea></label>
     <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
     <div class="comment-actions"><button class="btn" type="submit">Post comment ${icon('arrow-right')}</button></div>
     <p id="comment-status" class="comment-status" role="status"></p>
    </form>
    <p class="comment-empty" id="comment-empty">No reader notes yet. Start the thread.</p>
    <ol class="comment-list" id="comment-list" aria-live="polite"></ol>
   </section>
   ${next?`<div class="domino"><b>Next in the series ${icon('arrow-right')}</b><a href="${href(next)}">${escape(next.headline)}</a></div>`:link('/domino-chain/','Explore the Domino Chain')}
  </div>
 </article>`
}
function form(tip,endpoint){
 const title=tip?'Send receipts':'Subscribe'
 return `<section class="narrow">
 ${heading(title,tip?'Got a broken budget, absurd statute, or FOIA doc? Drop the link.':'Get new investigations in your inbox, primary sources included.')}
 <form method="post" data-endpoint="${escape(endpoint)}" data-kind="${tip?'receipts':'subscribe'}">
 ${tip?`<label>Document link<input type="url" name="url" required pattern="https?://.+" placeholder="https://" maxlength="2000"></label>
 <label>What should we look for? <small>Optional</small><textarea rows="4" name="context" maxlength="4000" placeholder="A page number, a line item, a familiar name…"></textarea></label>`:''}
 <label>Email address ${tip?'<small>Optional</small>':''}<input autocomplete="email" type="email" name="email" ${tip?'':'required'} placeholder="you@example.com"></label>
 <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
 ${endpoint?'':`<p class="notice">Preview only. ${tip?'The tip line':'The mailing list'} isn’t connected yet. Paste your Google Apps Script Web App URL into <code>content/settings.json</code> to go live.</p>`}
 <button class="btn" type="submit">${endpoint?title:'Preview '+(tip?'tip':'subscription')} ${icon('arrow-right')}</button>
 <p id="status" role="status"></p>
 </form></section>`
}
export function pages(stories,settings){
 const pages=[]
 function add(path,title,content,active='',story=null){
   const name=title?title+' | Cause & Defect':'Cause & Defect'
   const meta=story?.draft?'Draft · '+(story.deck||story.paragraphs[0]||story.headline):story?.preview?'Unverified layout preview. '+tagline:story?.commentary?'Commentary · '+story.headline:story?.deck||tagline
   const base=settings.siteUrl.replace(/\/$/,'')
   pages.push({path,html:`<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escape(name)}</title><meta name="description" content="${escape(meta)}">
${story?.preview||(!story&&!stories.some(s=>!s.preview))?'<meta name="robots" content="noindex">':''}
<meta name="theme-color" content="#f7f5f0"><link rel="manifest" href="/app.webmanifest">
<meta property="og:title" content="${escape(name)}"><meta property="og:description" content="${escape(meta)}">
<meta property="og:type" content="${story?'article':'website'}"><meta property="og:url" content="${base}${path}">
<meta property="og:image" content="${base}/share/${story?.slug||'front'}.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/cd-64.png"><link rel="apple-touch-icon" href="/cd-180.png">
<link rel="preload" href="/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><script defer src="/client.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a>${header(active)}<main class="wrap" id="main">${content}</main>${footer}</body></html>`})
 }
 const published=stories.filter(s=>!s.preview)
 const list=published.length?published:stories
 add('/','',frontPage(list)+`<div class="seriesbar"><div><b>Four-part series</b><h2>The Domino Chain</h2></div>${link('/domino-chain/','Explore the series')}</div>`)
 for(const [key,[name,description]] of Object.entries(sections)){
   const matches=list.filter(s=>s.section===key)
   add('/section/'+key+'/',name,heading(name,description)+(matches.length?grid(matches):`<div class="upcoming"><img src="/assets/contract.webp" alt="">${empty('No investigations in this section yet.')}</div>`),key)
 }
 for(const s of list)add(href(s),s.headline,article(s,list,settings),s.section,s)
 add('/investigations/','All investigations',heading('All Investigations')+grid(list))
 add('/search/','Search',heading('Search')+`<label class="search">${icon('search')}<input type="search" id="query" placeholder="Search investigations and sections" aria-label="Search investigations" autofocus></label>${grid(list)}${empty('No matches. Try another word or section.',true)}`)
 add('/saved/','Saved',heading('Saved Investigations','Bookmarks stay in this browser.')+`<div id="saved" hidden>${grid(list)}</div>`+empty('Use the bookmark on any investigation to save it here.',true))
 add('/receipts/','Send receipts',form(true,settings.receiptsEndpoint||settings.apiEndpoint||''))
 add('/subscribe/','Subscribe',form(false,settings.subscribeEndpoint||settings.apiEndpoint||''))
 add('/about/','The Ground Rules',back+rules+link('/domino-chain/','Explore the Domino Chain'))
 add('/domino-chain/','The Domino Chain',heading('The Domino Chain','Four ways adults put childhood on a worksheet, from counting overnights to booking a slot for free speech.')+series(list,link))
 add('/404.html','Page missing',heading('Page missing','We couldn’t find this page.')+link('/','Back to the front page'))
 return pages
}
