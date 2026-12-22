import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pages} from './pages.mjs'
const read=name=>JSON.parse(readFileSync('content/'+name+'.json','utf8'))
const settings=read('settings')
const fixture={
  slug:'test-one', section:'family', headline:'Test headline',chain:'01',
  image:'court.webp',cause:'Policy',defect:'Outcome',seriesPart:1,
  paragraphs:['Text with <markup> & special characters.'],
  sources:[{title:'Document',url:'https://example.org/test.pdf'}],
  verified:true,preview:false
}
const preview={...fixture,slug:'sample',preview:true}
const sample=pages([preview],settings)
assert(sample.find(p=>p.path==='/').html.includes('noindex'))
assert(!sample.find(p=>p.path==='/').html.includes('class="slides"'))
const published=pages([preview,fixture,{...fixture,slug:'test-two',seriesPart:2}],settings)
const get=path=>published.find(p=>p.path===path)?.html
assert(!get('/').includes('noindex'))
assert(!get('/article/sample/'))
assert(!get('/').includes('/article/sample/'))
assert(get('/article/test-one/').includes('Text with &lt;markup&gt; &amp; special characters.'))
assert(get('/article/test-one/').includes('https://example.org/test.pdf'))
assert(get('/article/test-one/').includes('href="/article/test-two/"'))
assert(get('/domino-chain/').includes('/article/test-one/'))
const feedStories=Array.from({length:11},(_,i)=>({...fixture,slug:'feed-'+i,deck:'Teaser '+i}))
const front=pages([preview,...feedStories],settings).find(p=>p.path==='/').html
assert(front.includes('href="/article/feed-0/"'))
const slides=front.split('<div class="slides">')[1].split('</section>')[0]
assert.deepEqual([...slides.matchAll(/data-save="([^"]+)"/g)].map(m=>m[1]),feedStories.slice(0,5).map(s=>s.slug))
assert.equal((slides.match(/ inert aria-hidden="true"/g)||[]).length,4)
assert.equal((slides.match(/fetchpriority="high"/g)||[]).length,1)
assert(!front.includes('slide-controls'))
assert(!get('/investigations/').includes('class="slides"'))
assert.deepEqual([...front.matchAll(/data-story="([^"]+)"/g)].map(m=>m[1]),feedStories.slice(1).map(s=>s.slug))
assert.equal((front.match(/class="card"/g)||[]).length,3)
assert.equal((front.match(/class="feed-story"/g)||[]).length,7)
assert(front.includes('Teaser 10') && front.includes('1 min read'))
assert(!front.includes('/article/sample/'))
assert(!get('/').includes('class="feed"'))
for(const page of pages(read('stories'),settings)){
 for(const match of page.html.matchAll(/href="(\/[^"]*\/)"/g)){
  assert(pagesCache().has(match[1]),match[1])
 }
}
function pagesCache(){
 return pagesCache.paths??=new Set(pages(read('stories'),settings).map(p=>p.path))
}
console.log('Passed publication, escaping, source, series, and navigation checks.')
