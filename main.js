const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const toggle = document.querySelector('#motion-toggle')
const animations = []
let paused = false

const loop = { duration: 1732.138, iterations: Infinity, direction: 'alternate' }
const introTracks = [...document.querySelectorAll('.intro-line p')].map((paragraph) => {
  const grain = paragraph.cloneNode(true)
  grain.classList.add('grain')
  grain.setAttribute('aria-hidden', 'true')
  grain.style.filter = 'url(#paragraph-grain)'
  paragraph.after(grain)
  return { paragraph, grain }
})

function animateOpacity(element, offsets, values, easings) {
  animations.push(element.animate(offsets.map((offset, index) => ({
    offset,
    opacity: values[index],
    easing: easings[index] ?? 'linear',
  })), loop))
}

function updateMotion() {
  for (const animation of animations.splice(0)) animation.cancel()
  toggle.hidden = motionPreference.matches
  toggle.textContent = paused ? 'Play animation' : 'Pause animation'
  if (paused || motionPreference.matches) return

  for (const { paragraph, grain } of introTracks) {
    animateOpacity(paragraph, [0, .44717, 1], [0, 1, 1], ['ease-in-out'])
    animateOpacity(grain, [0, .44717, 1], [1, 0, 0], ['ease-in-out'])
  }

  for (const tile of document.querySelectorAll('[data-timing]')) {
    const times = tile.dataset.timing.split(',').map(Number)
    const offsets = [0, ...times, 1]
    const opacity = times.length === 4 ? [1, 1, 0, 0, 1, 1] : [1, 1, 0, 0, 1, 1, 0, 0, 1, 1]
    const easings = times.map((_, index) => index % 2 ? 'ease-in-out' : 'cubic-bezier(.5, 0, .5, 1)')
    animateOpacity(tile.querySelector('i'), offsets, opacity, easings)
    if (tile.hasAttribute('data-sync')) {
      animateOpacity(tile.querySelector('img, .image-fallback'), offsets, opacity, easings)
    }
  }
}

let hasStarted = false
for (const image of document.images) {
  const showFallback = () => {
    if (image.classList.contains('divider')) return
    const fallback = document.createElement('span')
    fallback.className = 'image-fallback'
    fallback.textContent = image.alt || (image.closest('.repo') ? 'GH' : '★')
    if (!image.alt) fallback.setAttribute('aria-hidden', 'true')
    image.replaceWith(fallback)
    if (hasStarted && fallback.closest('[data-sync]')) updateMotion()
  }
  if (image.complete && !image.naturalWidth) showFallback()
  else image.addEventListener('error', showFallback, { once: true })
}

toggle.addEventListener('click', () => {
  paused = !paused
  updateMotion()
})
motionPreference.addEventListener('change', updateMotion)
hasStarted = true
updateMotion()
