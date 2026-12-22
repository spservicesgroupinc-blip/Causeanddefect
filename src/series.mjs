export const advisory='<a class="advisory" href="/about/">[Content advisory: Contains public records, basic math, and zero sympathy]</a>'
export const rules=`<section class="narrow rules">
 <h1>Cause &amp; Defect: The Ground Rules</h1>
 <div class="copy">
 <p>We are not here to protect your feelings, soften the language, or pretend broken systems are "complex."</p>
 <p>For the last fifty years, we systematically engineered fathers out of the home, handed child-rearing and public education over to a single-gender bureaucracy of risk-averse administrators, and then acted shocked when an entire generation grew up medicated, fragile, and allergic to accountability.</p>
 <p>Modern society treats discomfort like a crime and calls it progress. We treat it like a symptom. <strong>Cause &amp; Defect</strong> traces today’s cultural and institutional madness back to the exact policies, court incentives, and funding structures that built it.</p>
 <p>The tone is blunt. The math is real. If the receipts offend you, take it up with the public record.</p>
 </div></section>`
const stages=['The Family Court','The Teacher','The Playground','The Campus']
export function series(stories,link){
 const escape=(text='')=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 return '<div class="stages">'+stages.map((title,i)=>{
  const story=stories.find(s=>s.seriesPart===i+1&&!s.preview)
  if(!story)return ''
  const url='/article/'+story.slug+'/'
  return '<section id="link-'+(i+1)+'"><b>Link 0'+(i+1)+' · '+title+'</b><h2><a href="'+url+'">'+escape(story.headline)+'</a></h2><p>'+escape(story.deck)+'</p>'+link(url,'Read article')+'</section>'
 }).join('')+'</div>'
}
