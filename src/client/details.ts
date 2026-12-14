// Modern Harness uses a DisclosureRow with a separate header. Leave the
// original React subtree mounted so selection, copy and streaming keep working.
export function installDetails() {
  const key = Symbol.for('dsh.arcade.details.v1')
  const host = window as any
  if (host[key]) return () => {}
  host[key] = true
  const entries = new Map<HTMLElement, { toggle: HTMLElement, repair: () => void, update: () => void, dispose: () => void }>()
  const selected = new WeakSet<Element>()
  const selector = '[data-disclosure-header] [data-disclosure-row][aria-expanded="true"], [data-disclosure-header] [data-disclosure-row] > button[aria-expanded="true"]'
  const vv = window.visualViewport
  const isChinese = () => Array.from(document.querySelectorAll('[role=tab],button[aria-label]')).some(el => /对话|会话|设置/.test(el.getAttribute('aria-label') || el.textContent || '')) || document.documentElement.lang.startsWith('zh')
  function attach(panel: HTMLElement, toggle: HTMLElement, think: boolean) {
    const zh = isChinese()
    const bar = document.createElement('div')
    bar.className = 'arcade-bar'
    const title = document.createElement('span')
    title.textContent = think ? (zh ? '思考详情' : 'Reasoning') : (zh ? '工具输出' : 'Tool output')
    bar.append(title)
    let x: number | undefined, y: number | undefined, w: number | undefined, h: number | undefined
    let full = false
    function button(label: string, icon: string, action: () => void) {
      const b = document.createElement('button')
      b.type = 'button'
      b.title = label
      b.setAttribute('aria-label', label)
      b.dataset.icon = icon
      b.onclick = action
      bar.append(b)
      return b
    }
    function close() {
      if (toggle.isConnected && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.click()
        toggle.focus({ preventScroll: true })
      }
    }
    const change = (factor: number) => {
      const rect = panel.getBoundingClientRect()
      full = false
      w = rect.width * factor
      h = rect.height * factor
      update()
    }
    button(zh ? '缩小面板' : 'Shrink', 'minus', () => change(.8))
    button(zh ? '放大面板' : 'Enlarge', 'plus', () => change(1.25))
    const expand = button('', 'maximize', () => { full = !full; update() })
    button(zh ? '关闭面板' : 'Close', 'close', close)
    const controls = Array.from(bar.children)
    panel.dataset.arcadeWindow = think ? 'think' : 'tool'
    panel.prepend(bar)
    // Top layer escapes transformed transcript ancestors on small viewports.
    const pop = typeof panel.showPopover === 'function' && !panel.hasAttribute('popover')
    if (pop) {
      panel.setAttribute('popover', 'manual')
      try { panel.showPopover() } catch { panel.removeAttribute('popover') }
    }
    // The grips live in viewport coordinates, outside the scrollable text.
    // Clamp each dragged side independently so its opposite edge stays put.
    const grips = document.createElement('div')
    grips.className = 'arcade-grips'
    grips.setAttribute('aria-hidden','true')
    const directions = ['n','ne','e','se','s','sw','w','nw']
    for (const side of directions) {
      const grip = document.createElement('i')
      grip.dataset.edge = side
      grip.style.setProperty('cursor', side + '-resize', 'important')
      grip.onpointerdown = e => {
        if (full || e.button !== 0 || e.isPrimary === false) return
        e.preventDefault()
        e.stopPropagation()
        const rect = panel.getBoundingClientRect()
        const offsetX = vv?.offsetLeft || 0
        const offsetY = vv?.offsetTop || 0
        const left = rect.left - offsetX, top = rect.top - offsetY
        const right = left + rect.width, bottom = top + rect.height
        const width = vv?.width || innerWidth, height = vv?.height || innerHeight
        const gap = width < 580 ? 8 : 16
        const minW = Math.min(290, width - 2 * gap)
        const minH = Math.min(154, height - 2 * gap)
        const clamp = (v:number, min:number, max:number) => Math.min(max,Math.max(min,v))
        const move = (m:PointerEvent) => {
          if (m.pointerId !== e.pointerId) return
          const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY
          x = side.includes('w') ? clamp(left + dx, gap, right - minW) : left
          y = side.includes('n') ? clamp(top + dy, gap, bottom - minH) : top
          w = (side.includes('e') ? clamp(right + dx, left + minW, width - gap) : right) - x
          h = (side.includes('s') ? clamp(bottom + dy, top + minH, height - gap) : bottom) - y
          update()
        }
        const finish = (m:PointerEvent) => {
          if (m.pointerId !== e.pointerId) return
          if (m.type === 'pointerup') move(m)
          grip.onpointermove = grip.onpointerup = grip.onpointercancel = grip.onlostpointercapture = null
          delete panel.dataset.arcadeSizing
          if (grip.hasPointerCapture?.(e.pointerId)) grip.releasePointerCapture(e.pointerId)
        }
        grip.setPointerCapture?.(e.pointerId)
        panel.dataset.arcadeSizing = side
        grip.onpointermove = move
        grip.onpointerup = grip.onpointercancel = grip.onlostpointercapture = finish
      }
      grips.append(grip)
    }
    panel.append(grips)
    function update() {
      grips.hidden = full
      const width = vv?.width || innerWidth
      const height = vv?.height || innerHeight
      const gap = full ? 4 : width < 580 ? 8 : 16
      const maxW = Math.max(1, width - 2 * gap)
      const maxH = Math.max(1, height - 2 * gap)
      const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
      const pw = full ? maxW : clamp(w ?? Math.min(740, Math.max(560, width * .66)), 290, maxW)
      const ph = full ? maxH : clamp(h ?? Math.min(520, height * .63), 154, maxH)
      const px = clamp(x ?? (width - pw) / 2, gap, width - pw - gap)
      const py = clamp(y ?? (height - ph) * .38, gap, height - ph - gap)
      for (const [name, v] of Object.entries({w:pw, h:ph, x:px+(vv?.offsetLeft || 0), y:py+(vv?.offsetTop || 0)})) {
        panel.style.setProperty('--aw-' + name, Math.round(v) + 'px')
      }
      expand.title = full ? (zh ? '还原' : 'Restore') : (zh ? '最大化' : 'Maximize')
      expand.setAttribute('aria-label', expand.title)
      expand.setAttribute('aria-pressed', String(full))
    }
    title.onpointerdown = e => {
      if (e.button !== 0 || full) return
      const rect = panel.getBoundingClientRect()
      title.setPointerCapture(e.pointerId)
      title.onpointermove = m => {
        if (m.pointerId !== e.pointerId) return
        x = rect.left + m.clientX - e.clientX - (vv?.offsetLeft || 0)
        y = rect.top + m.clientY - e.clientY - (vv?.offsetTop || 0)
        update()
      }
      title.onlostpointercapture = () => { title.onpointermove = null }
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !e.defaultPrevented && !document.querySelector('[aria-modal="true"]') &&
          (panel.contains(e.target as Node) || toggle.contains(e.target as Node))) {
        e.stopPropagation()
        close()
      }
    }
    document.addEventListener('keydown', escape, true)
    update()
    entries.set(panel, { toggle, update, repair() {
      // Streaming updates can replace just one control or the entire toolbar.
      // Restore the same elements so keyboard handlers and bounds survive.
      if (controls.some((el, i) => bar.children[i] !== el)) bar.replaceChildren(...controls)
      if (bar.parentElement !== panel) panel.prepend(bar)
      if (grips.parentElement !== panel) panel.append(grips)
    }, dispose() {
      document.removeEventListener('keydown', escape, true)
      grips.remove()
      delete panel.dataset.arcadeSizing
      bar.remove()
      if (pop) panel.removeAttribute('popover')
      delete panel.dataset.arcadeWindow
      for (const k of ['x','y','w','h']) panel.style.removeProperty('--aw-' + k)
    } })
  }
  let frame = 0
  function sync() {
    frame = 0
    const active = document.body.hasAttribute('data-dsh-arcade')
    for (const [panel, record] of entries) {
      if (!active || !panel.isConnected || !record.toggle.isConnected ||
          record.toggle.getAttribute('aria-expanded') !== 'true' ||
          record.toggle.closest('[data-disclosure-header]')?.nextElementSibling !== panel) {
        record.dispose()
        entries.delete(panel)
      } else record.repair()
    }
    if (!active) return
    for (const toggle of document.querySelectorAll<HTMLElement>(selector)) {
      const header = toggle.closest('[data-disclosure-header]')!
      const panel = header.nextElementSibling
      if (!(panel instanceof HTMLElement) || entries.has(panel) || panel.closest('[data-dsh-detail-panel],[data-arcade-window],[role="dialog"]')) continue
      const think = panel.matches('[class*="thinkBody"]') && !!panel.closest('[data-variant="think"]')
      // Do not turn automatically expanded tools or permission prompts into popups.
      if (!think && !(selected.has(header) && panel.matches('[class*="bodyWrap"]') && panel.closest('[data-chat-flow-kind="tool-call"]'))) continue
      attach(panel, toggle, think)
    }
  }
  const queue = () => { if (!frame) frame = window.requestAnimationFrame(sync) }
  const click = (e: Event) => {
    const header = (e.target as Element)?.closest?.('[data-disclosure-header]')
    if (header) { selected.add(header); queue() }
  }
  const resize = () => {
    for (const item of entries.values()) item.update()
    const editor = document.activeElement?.closest('[data-composer-card]')
    if (editor && document.body.hasAttribute('data-dsh-arcade') && window.innerWidth < 650) {
      const scroller = editor.closest<HTMLElement>('[data-conversation-scroll]')
      if (scroller && editor.closest('[data-content-phase="hero"]')) {
        const overflow = editor.getBoundingClientRect().bottom - ((vv?.height || window.innerHeight) + (vv?.offsetTop || 0))
        if (overflow > 0) scroller.scrollTop += overflow + 6
      }
    }
  }
  const observer = new MutationObserver(records => {
    if (records.some(r => r.type === 'attributes' || Array.from(r.addedNodes).some(n => n instanceof Element && (n.matches('[data-disclosure-header],[class*="thinkBody"],[class*="bodyWrap"]') || n.querySelector('[data-disclosure-header]'))) ||
      (entries.size && r.removedNodes.length))) queue()
  })
  observer.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['aria-expanded','data-dsh-arcade']})
  document.addEventListener('click', click, true)
  window.addEventListener('resize', resize)
  vv?.addEventListener('resize', resize)
  vv?.addEventListener('scroll', resize)
  sync()
  return () => {
    observer.disconnect()
    window.cancelAnimationFrame(frame)
    document.removeEventListener('click', click, true)
    window.removeEventListener('resize', resize)
    vv?.removeEventListener('resize', resize)
    vv?.removeEventListener('scroll', resize)
    for (const item of entries.values()) item.dispose()
    entries.clear()
    delete host[key]
  }
}
