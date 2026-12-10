import { supabase } from './supabase.js'

const GUESTS = [
  'Javier Gnisci', 'Vivi Guzman', 'Mia Gnisci', 'Juan Gnisci',
  'Consuelo Zarate', 'Miguel Gnisci', 'Silvina Maria Poggi', 'Sol Gnisci',
  'Cecilia Gnisci', 'Gustavo Kowienski', 'Graciela Filippelli', 'Jorge Kowienski',
  'Marcelo Alberto Gnisci',
]

document.getElementById('guest-count').textContent = `${GUESTS.length} invitados`
document.getElementById('guests').innerHTML = GUESTS.map(g => `<li>${g}</li>`).join('')

const list = document.getElementById('food-list')
const msg = document.getElementById('msg')
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

async function loadFood() {
  const { data, error } = await supabase.from('navidad_comidas').select('*').order('created_at')
  if (error) { list.innerHTML = '<li class="empty">No se pudo cargar la lista.</li>'; return }
  list.innerHTML = data.length
    ? data.map(r => `<li><span class="who">${esc(r.nombre)}</span><span class="what">${esc(r.comida)}<button class="del" data-id="${r.id}" title="Borrar">✕</button></span></li>`).join('')
    : '<li class="empty">Todavía nadie se anotó. ¡Sé el primero!</li>'
}

document.getElementById('food-form').addEventListener('submit', async e => {
  e.preventDefault()
  const nombre = document.getElementById('input-name').value.trim()
  const comida = document.getElementById('input-food').value.trim()
  if (!nombre || !comida) return
  const btn = document.getElementById('btn-submit')
  btn.disabled = true
  const { error } = await supabase.from('navidad_comidas').insert({ nombre, comida })
  btn.disabled = false
  if (error) { msg.textContent = 'Error al anotarte, probá de nuevo.'; return }
  msg.textContent = '¡Listo! Quedaste anotado 🎅'
  document.getElementById('input-food').value = ''
  loadFood()
})

list.addEventListener('click', async e => {
  const b = e.target.closest('.del')
  if (!b || !confirm('¿Borrar esta comida?')) return
  const { error } = await supabase.from('navidad_comidas').delete().eq('id', b.dataset.id)
  if (error) { msg.textContent = 'No se pudo borrar.'; return }
  loadFood()
})

supabase.channel('navidad').on('postgres_changes', { event: '*', schema: 'public', table: 'navidad_comidas' }, loadFood).subscribe()
loadFood()

// Snow
const cv = document.getElementById('snow'), ctx = cv.getContext('2d')
let flakes = []
function resize() { cv.width = innerWidth; cv.height = innerHeight }
resize(); addEventListener('resize', resize)
for (let i = 0; i < 90; i++) flakes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2.5 + .5, s: Math.random() * .8 + .3, d: Math.random() * 2 })
;(function tick() {
  ctx.clearRect(0, 0, cv.width, cv.height)
  ctx.fillStyle = 'rgba(255,255,255,.8)'
  for (const f of flakes) {
    f.y += f.s; f.x += Math.sin(f.y / 40 + f.d) * .4
    if (f.y > cv.height) { f.y = -5; f.x = Math.random() * cv.width }
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill()
  }
  requestAnimationFrame(tick)
})()
