// Preloader je roze tabla preko celog ekrana. Kad se fotografija i fontovi
// učitaju, tabla se smanji i sedne tačno na pravu tablu na fotografiji.

// Uglovi table na radnja-tabla.* u pikselima: gore levo, gore desno, dole desno, dole levo.
const SIGN = [[113, 17], [357, 47], [362, 201], [114.5, 186]]
const PLANE = { w: 1000, h: 640 }

const MIN_VISIBLE = 1500
const MAX_WAIT = 5000
const LANDING = 1050

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

const corners = ({ left, top, right, bottom }) => [
  [left, top], [right, top], [right, bottom], [left, bottom],
]

const mix = (from, to, t) =>
  from.map(([x, y], i) => [x + (to[i][0] - x) * t, y + (to[i][1] - y) * t])

// Projektivna matrica koja ravan PLANE preslikava na zadati četvorougao.
function toMatrix([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3
  const d = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / d
  const h = (dx1 * sy - sx * dy1) / d
  const { w, h: H } = PLANE
  return `matrix3d(${[
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + h * x3) / H, (y3 - y0 + h * y3) / H, 0, h / H,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ].join(',')})`
}

// Gde je tabla na ekranu, uzimajući u obzir object-fit: cover i object-position.
function signOnScreen(img) {
  const box = img.getBoundingClientRect()
  const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight)
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
  const left = box.left + (box.width - img.naturalWidth * scale) * px
  const top = box.top + (box.height - img.naturalHeight * scale) * py
  return SIGN.map(([x, y]) => [left + x * scale, top + y * scale])
}

export async function runPreloader(img) {
  const root = document.documentElement
  const loader = document.getElementById('preloader')
  if (!loader || loader.dataset.started) return
  loader.dataset.started = 'true'

  const tasks = [
    img.decode(),
    document.fonts.load('800 1em "Bricolage Grotesque Variable"', 'Sž'),
    document.fonts.load('400 1em "Figtree Variable"', 'Sž'),
  ]
  let done = 0
  tasks.forEach((task) =>
    task.catch(() => {}).then(() => {
      done += 1
      loader.style.setProperty('--p', done / tasks.length)
    }),
  )
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  await Promise.all([
    Promise.race([Promise.allSettled(tasks), wait(MAX_WAIT)]),
    wait(Math.max(0, (reduced ? 500 : MIN_VISIBLE) - performance.now())),
  ])

  loader.style.animation = 'none'
  const open = () => root.classList.remove('loading')

  if (!reduced && img.naturalWidth) {
    const plate = loader.querySelector('.pl-plate')
    const art = loader.querySelector('.pl-start')
    const fromPlate = corners(loader.getBoundingClientRect())
    const fromArt = corners(art.getBoundingClientRect())
    art.className = 'pl-art'

    await new Promise((resolve) => {
      let start
      const frame = (now) => {
        start ??= now
        const t = Math.min((now - start) / LANDING, 1)
        const target = signOnScreen(img)
        plate.style.transform = toMatrix(mix(fromPlate, target, ease(t)))
        art.style.transform = toMatrix(mix(fromArt, target, ease(t)))
        loader.classList.add('landing')
        if (t > 0.5) open()
        if (t < 1) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
  }

  open()
  await loader.animate({ opacity: [1, 0] }, { duration: 320, fill: 'forwards' }).finished
  loader.remove()
}
