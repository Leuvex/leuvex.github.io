// Hosted on each site. The preference applies to both sites on leuvex.github.io.
(() => {
  const url = document.currentScript?.dataset.endpoint
  if (!url || location.origin !== 'https://leuvex.github.io') return

  const key = 'leuvex-no-stats'
  const optOut = document.getElementById('visit-opt-out')
  function sync() {
    try {
      optOut.checked = localStorage.getItem(key) === '1'
      optOut.disabled = false
    } catch {
      optOut.checked = optOut.disabled = true
    }
  }
  sync()
  optOut.addEventListener('change', () => {
    try {
      if (optOut.checked) localStorage.setItem(key, '1')
      else localStorage.removeItem(key)
    } catch {
      sync()
    }
  })
  window.addEventListener('storage', sync)
  window.addEventListener('pageshow', sync)
  if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return

  function visit() {
    if (document.visibilityState !== 'visible') return
    document.removeEventListener('visibilitychange', visit)
    sync()
    if (optOut.checked) return
    const source = document.referrer ? new URL(document.referrer).hostname : ''
    fetch(url, {
      method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      body: location.pathname + '\n' + source, keepalive: true
    }).catch(() => {})
  }
  document.addEventListener('visibilitychange', visit)
  visit()
})()
