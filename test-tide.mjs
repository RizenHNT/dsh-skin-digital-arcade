import { strict as assert } from 'node:assert'
import { JSDOM } from 'jsdom'
import { apply } from './index.js'

let route, render, source
apply({
  effect: run => run(),
  webServer: {
    register(config) { route = config; return () => {} },
    tapIndex(fn) { render = fn; return () => {} },
  },
})
const html = render('<html><head></head><body></body></html>')
assert.match(html, /<style data-plugin="digital-arcade-tide">/)
assert.match(html, /\.dsh-tide-surface/)
assert.match(html, /<script defer src="\/skin-assets\/tide-050\.js"><\/script>/)
route.handler({url:'/skin-assets/tide-050.js'}, {
  writeHead(status, headers) {
    assert.equal(status, 200)
    assert.match(headers['Content-Type'], /javascript/)
    return this
  },
  end(bytes) { source = bytes.toString() },
})
const {window} = new JSDOM('<html><body></body></html>', {
  runScripts: 'outside-only', pretendToBeVisual: true,
})
const document = window.document
const settle = () => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)))
const key = Symbol.for('dsh.arcade.tide.050')
function mount() {
  const previous = window[key]
  window.eval(source)
  if (previous) assert.equal(window[key], previous)
  return previous ? () => {} : () => window[key].stop()
}
// Test the optional animated surfaces with reduced motion. This is a DOM
// contract test, not a screenshot. The real drawing code uses a no-op context.
{
  let draws = 0
  window.ResizeObserver = class { observe() {} disconnect() {} }
  window.matchMedia = () => ({ matches: true })
  const gradient = { addColorStop() {} }
  const context = new Proxy({
    clearRect() { draws++ },
    createRadialGradient() { return gradient },
  }, { get(target, key) { return target[key] ?? (() => {}) } })
  window.HTMLCanvasElement.prototype.getContext = () => context
  window.HTMLCanvasElement.prototype.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 860, height: 405 })

  const q = selector => document.querySelector(selector)
  const count = () => document.querySelectorAll('.dsh-tide-surface').length
  document.body.removeAttribute('data-dsh-arcade')
  document.body.innerHTML = '<div data-whale-scene><div data-arcade-start-menu data-selected-option="01"></div><div data-whale-art></div></div>' +
    '<section class="sd-desk"><button class="sd-unit" aria-pressed="true"></button><button class="sd-unit" aria-pressed="false"></button><div class="sd-empty"></div></section>'
  q('[data-whale-art]').getBoundingClientRect = () =>
    ({ left: 480, top: 0, width: 280, height: 344 })
  const stop = mount()
  await settle()
  assert.equal(count(), 0, 'disabled theme should leave the page alone')
  document.body.setAttribute('data-dsh-arcade', '')
  await settle()
  await settle()
  assert.equal(count(), 2)
  assert.equal(draws, 2, 'reduced motion should draw a single frame per surface')
  assert.equal(q('.sd-empty').dataset.tide, 'wide')
  const another = mount()
  another()
  assert.equal(count(), 2, 'unmounting a second copy must not remove the first')
  const units = document.querySelectorAll('.sd-unit')
  units[0].setAttribute('aria-pressed', 'false')
  units[1].setAttribute('aria-pressed', 'true')
  q('[data-arcade-start-menu]').dataset.selectedOption = '03'
  await settle()
  assert.equal(q('.sd-empty').dataset.spectrum, '1')
  assert.equal(q('[data-whale-scene]').dataset.spectrum, '2')
  assert.equal(draws, 4)
  q('.sd-empty').remove()
  await settle()
  assert.equal(count(), 1, 'a real message removes the empty canvas')
  document.body.removeAttribute('data-dsh-arcade')
  await settle()
  assert.equal(count(), 0)
  document.body.setAttribute('data-dsh-arcade', '')
  await settle()
  assert.equal(count(), 1)
  stop()
  assert.equal(count(), 0)
  assert.equal(q('[data-whale-scene]').hasAttribute('data-tide'), false)
}

window.close()
console.log("Tide assets and lifecycle passed")
