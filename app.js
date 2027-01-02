const art=document.querySelector('.art')
const projects=[...document.querySelectorAll('#pixel .repo')]
const theme=document.querySelector('#invert')
const root=document.documentElement

function select(i) {
  art.classList.toggle('show-router',i===1)
  projects.forEach((a,n)=>a.classList.toggle('chosen',n===i))
}
art.disabled=false
art.onclick=()=>select(art.classList.contains('show-router')?0:1)
projects.forEach((a,i)=>{
  a.parentElement.onpointerenter=()=>select(i)
  a.parentElement.onfocusin=()=>select(i)
})
document.querySelector('.row').onpointerleave=e=>{
  if (e.pointerType==='mouse') select(histories[1].open?1:0)
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('details')||!['ArrowUp','ArrowDown','j','k'].includes(e.key))return
  e.preventDefault()
  projects[art.classList.contains('show-router')?0:1].focus()
})

const system=matchMedia('(prefers-color-scheme: dark)')
function syncTheme() {
  const choice=root.style.colorScheme
  theme.setAttribute('aria-pressed',choice?choice==='dark':system.matches)
}
theme.hidden=false
syncTheme()
system.onchange=syncTheme
theme.onclick=()=>{
  const dark=theme.getAttribute('aria-pressed')!=='true'
  const choice=dark===system.matches?'':dark?'dark':'light'
  root.style.colorScheme=choice
  syncTheme()
  try {
    if(choice)localStorage.setItem('leuvex-theme',choice)
    else localStorage.removeItem('leuvex-theme')
  } catch {}
}
const hosted=location.protocol==='https:'||location.protocol==='http:'
if (!hosted) {
  for(const a of document.querySelectorAll('.languages a')) a.href+='index.html'
}

const logo=document.querySelector('#logo')
const kitten=document.querySelector('#kitten')
kitten.disabled=false
let purr
kitten.onclick=()=>{
  clearTimeout(purr)
  kitten.classList.add('purr')
  purr=setTimeout(()=>kitten.classList.remove('purr'),850)
}
let taps=0,lastTap=0
logo.disabled=false
logo.onclick=()=>{
  const now=performance.now()
  taps=now-lastTap<1200?taps+1:1
  lastTap=now
  if(taps!==3)return
  taps=0
  fireworks()
}

function fireworks() {
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const colors=['var(--orange)','var(--link)','var(--fg)','#e84b69','#23afa1']
  const sky=document.createElement('div')
  sky.className='fireworks'
  sky.setAttribute('aria-hidden','true')
  document.body.append(sky)
  const bursts=[[24,26],[77,36],[49,15],[18,69],[80,73]]
  for (const [n,[x,y]] of bursts.entries()) {
    for(let i=0;i<24;i++) {
      const dot=document.createElement('i')
      const angle=i*Math.PI/12
      const r=(i%2?0.6:1)*Math.min(innerWidth*.15,94)
      const dx=Math.round(r*Math.cos(angle)),dy=Math.round(r*Math.sin(angle))
      dot.style.cssText=`left:${x}%;top:${y}%;background:${colors[(n+i%2)%colors.length]}`
      sky.append(dot)
      const place=`translate(${dx}px,${dy}px)`
      if(reduced)dot.style.transform=place
      else dot.animate([
        {transform:'scale(.6)',opacity:0},
        {opacity:1,offset:.12},
        {transform:place,opacity:1,offset:.67},
        {transform:place+' translateY(18px)',opacity:0}
      ],{duration:850,delay:155*n,easing:'steps(16)',fill:'both'})
    }
  }
  setTimeout(()=>sky.remove(),1500)
}

const ru=root.lang==='ru'
const histories=document.querySelectorAll('details')
histories.forEach((details,i)=>{
  details.ontoggle=()=>{if(details.open)select(i)}
  details.onkeydown=e=>{
    if(e.key==='Escape'){
      details.open=false
      details.querySelector('summary').focus()
    }
  }
  const button=details.querySelector('button')
  const list=details.querySelector('.versions')
  const label=button.textContent
  list.hidden=true
  button.hidden=false
  button.onclick=()=>{
    list.hidden=!list.hidden
    button.setAttribute('aria-expanded',!list.hidden)
    button.textContent=list.hidden?label:(ru?'Свернуть':'Collapse')
  }
})

const activity=document.querySelector('.activity')
const pulse=document.querySelector('.pulse')
const holiday=document.querySelector('.holiday')
function showActivity(show) {
  activity.hidden=!show
  pulse.hidden=holiday.hidden=show
}
activity.onclick=()=>{showActivity(false);pulse.focus()}
pulse.onclick=()=>{showActivity(true);activity.focus()}

function displayActivity(data) {
  if(!data){
    showActivity(false)
    pulse.disabled=true
    return
  }
  const {days,bars}=data
  const count=activity.querySelector('.count')
  const total=bars.reduce((a,b)=>a+b,0)
  const plural=new Intl.PluralRules(root.lang)
  function commits(n) {
    return n+' '+(ru?{one:'коммит',few:'коммита',many:'коммитов'}[plural.select(n)]:n===1?'commit':'commits')
  }
  const summary=commits(total)+(ru?' за 14 дней':' in 14 days')
  count.textContent=summary
  const peak=Math.max(1,...bars)
  const chart=activity.querySelector('.bars')
  chart.replaceChildren(...bars.map((n,i)=>{
    const bar=document.createElement('i')
    bar.style.setProperty('--level',Math.round(n/peak*15)+'px')
    const day=new Date(days[i]).toLocaleDateString(root.lang,{month:'short',day:'numeric',timeZone:'UTC'})
    bar.onpointerenter=()=>{count.textContent=`${day} · ${commits(n)}`}
    return bar
  }))
  chart.onpointerleave=()=>{count.textContent=summary}
  if(pulse.disabled){
    pulse.disabled=false
    showActivity(true)
  }
}

function displayRelease(details,{tags,note}) {
  const list=details.querySelector('.versions')
  const base=`https://github.com/Leuvex/${details.dataset.repo}/releases/tag/`
  const excerpt=details.querySelector('.excerpt')
  excerpt.textContent=note
  excerpt.hidden=!note
  details.querySelector('.digest a').href=base+tags[0]
  if(tags.length===list.childElementCount&&tags.every((tag,i)=>list.children[i].href===base+tag))return
  const links=tags.map(tag=>{
    const a=list.firstElementChild.cloneNode(false)
    a.href=base+tag
    a.textContent=tag.replace('-LINK-','-')
    return a
  })
  details.querySelector('.version').textContent=links[0].textContent
  list.replaceChildren(...links)
}

if(hosted)import('./feed.mjs').then(({watch})=>{
  for(const details of histories) {
    const version=details.querySelector('.version').textContent
    watch(details.dataset.repo,data=>displayRelease(details,data),version)
  }
  watch('commits',displayActivity)
}).catch(()=>{}) // The embedded history stays usable offline.
