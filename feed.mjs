const tagPattern=/^v\d+(?:\.\d+)+(?:-LINK-\d+)?$/

// Skip headings, Markdown decoration and the compatibility banner above Link OS releases.
export function excerpt(body='') {
  const lines=body.split(/\r?\n/).map(s=>s.trim())
  const line=lines.find(s=>s&&!/^(?:#|>|!\[|<|```|https?:|\*\*Только для Netis)/.test(s))||''
  const text=line.replace(/^(?:[-*+]|\d+[.)])\s+/,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
    .replace(/[*`]|~~|__/g,'').replace(/\s+/g,' ').trim()
  const sentence=text.match(/^.{24,155}?[.!?](?=\s|$)/u)?.[0]||text
  return sentence.length<=160?sentence:sentence.slice(0,157).replace(/\s+\S*$/,'')+'…'
}

export function releases(rows) {
  const stable=rows.filter(r=>!r.draft&&!r.prerelease&&r.published_at&&typeof r.tag_name==='string'&&tagPattern.test(r.tag_name))
    .sort((a,b)=>b.published_at.localeCompare(a.published_at))
  if(!stable.length)throw Error('Missing stable releases')
  return {tags:stable.map(r=>r.tag_name),note:excerpt(stable[0].body||'')}
}

export function validRelease(data) {
  return Array.isArray(data?.tags)&&data.tags.length>0&&
    data.tags.every(t=>typeof t==='string'&&tagPattern.test(t))&&typeof data.note==='string'
}

export function activityDays(today) {
  const end=Date.parse(today)
  return Array.from({length:14},(_,i)=>new Date(end-(13-i)*86400000).toISOString().slice(0,10))
}

export function countCommits(days,items) {
  const unique=new Set()
  const bars=days.map(()=>0)
  for(const item of items) {
    if(unique.has(item.sha))continue
    unique.add(item.sha)
    const day=new Date(item.commit.author.date).toISOString().slice(0,10)
    const i=days.indexOf(day)
    if(i!==-1)bars[i]++
  }
  return bars
}
async function github(path) {
  const response=await fetch('https://api.github.com/'+path,{
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7000)
  })
  if(!response.ok)throw Error(`GitHub ${response.status}`)
  return response.json()
}

async function history(repo) {
  const rows=[]
  for(let page=1;;page++){
    const batch=await github(`repos/Leuvex/${repo}/releases?per_page=100&page=${page}`)
    rows.push(...batch)
    if(batch.length<100)return releases(rows)
  }
}

async function activity(today) {
  const days=activityDays(today)
  const q=encodeURIComponent(`author:Leuvex is:public author-date:${days[0]}..${today}`)
  const items=[]
  for(let page=1;;page++) {
    const result=await github(`search/commits?q=${q}&per_page=100&page=${page}`)
    if(result.incomplete_results||result.total_count>1000)throw Error('Partial commit search')
    items.push(...result.items)
    if(items.length>=result.total_count)break
    if(!result.items.length||page===10)throw Error('Incomplete page')
  }
  return {days,bars:countCommits(days,items)}
}

function validActivity(data,today) {
  return Array.isArray(data?.bars)&&data.bars.length===14&&
    data.bars.every(n=>Number.isSafeInteger(n)&&n>=0)&&
    Array.isArray(data.days)&&data.days.join()===activityDays(today).join()
}

export function watch(name,render,version='') {
  const key='leuvex-feed-'+name
  const commits=name==='commits'
  const interval=commits?3600000:900000
  async function refresh() {
    if(document.hidden){
      document.addEventListener('visibilitychange',refresh,{once:true})
      return
    }
    const today=new Date().toISOString().slice(0,10)
    let data,saved=0
    try {
      const cache=JSON.parse(localStorage.getItem(key))
      if(cache&&Number.isFinite(cache.saved)&&cache.saved<=Date.now()&&
        (commits?validActivity(cache.data,today):validRelease(cache.data)&&cache.version===version)){
        data=cache.data
        saved=cache.saved
      }
    }catch{}
    if(Date.now()-saved>=interval){
      try {
        data=commits?await activity(today):await history(name)
        saved=Date.now()
        try{localStorage.setItem(key,JSON.stringify({saved,data,version}))}catch{}
      }catch{} // Stick to the previous complete snapshot on network errors or rate limits.
    }
    if(data||commits)render(data)
    setTimeout(refresh,Math.max(300000,saved+interval-Date.now()))
  }
  refresh()
}
