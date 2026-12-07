const state = {
  items: [],
  query: '',
}

const elements = {
  form: document.querySelector('#search-form'),
  input: document.querySelector('#search-input'),
  status: document.querySelector('#status-message'),
  grid: document.querySelector('#anime-grid'),
  count: document.querySelector('#item-count'),
  heroArt: document.querySelector('#hero-art'),
  heroImage: document.querySelector('#hero-image'),
  heroTitle: document.querySelector('#hero-title'),
  detailDialog: document.querySelector('#detail-dialog'),
  detailClose: document.querySelector('#detail-close'),
  detailImage: document.querySelector('#detail-image'),
  detailKind: document.querySelector('#detail-kind'),
  detailTitle: document.querySelector('#detail-title'),
  detailSubtitle: document.querySelector('#detail-subtitle'),
  detailMeta: document.querySelector('#detail-meta'),
  detailSynopsis: document.querySelector('#detail-synopsis'),
  detailGenres: document.querySelector('#detail-genres'),
}

function safeUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

function setStatus(message, isError) {
  elements.status.textContent = message
  elements.status.classList.toggle('is-error', Boolean(isError))
}

function createEmptyState(message) {
  const empty = document.createElement('p')
  empty.className = 'empty-state'
  empty.textContent = message
  return empty
}

function itemGenres(item) {
  if (Array.isArray(item.Genre)) return item.Genre.filter(Boolean)
  return typeof item.Genre === 'string'
    ? item.Genre.split(',').map((genre) => genre.trim()).filter(Boolean)
    : []
}

function matchesQuery(item) {
  if (!state.query) return true
  const searchable = [
    item.judul,
    item.Synopsis,
    item.Genre,
    item.Studio,
    item.year,
    item.status,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return searchable.includes(state.query)
}

function showDetails(item) {
  const title = item.judul || 'Judul tidak tersedia'
  const imageUrl = safeUrl(item.gambar)
  elements.detailKind.textContent = item.status || 'ANIME'
  elements.detailTitle.textContent = title
  elements.detailSubtitle.textContent = [item.Studio, item.year].filter(Boolean).join(' / ')
  elements.detailImage.hidden = !imageUrl
  elements.detailImage.classList.remove('is-missing')
  if (imageUrl) {
    elements.detailImage.src = imageUrl
    elements.detailImage.alt = title
  } else {
    elements.detailImage.removeAttribute('src')
    elements.detailImage.alt = ''
  }

  const details = [
    ['Status', item.status],
    ['Episode', item.episode],
    ['Rating', item.rating],
    ['Studio', item.Studio],
    ['Tahun', item.year],
  ].filter(([, value]) => value)
  elements.detailMeta.replaceChildren()
  details.forEach(([label, value]) => {
    const row = document.createElement('div')
    const term = document.createElement('dt')
    const description = document.createElement('dd')
    term.textContent = label
    description.textContent = value
    row.append(term, description)
    elements.detailMeta.append(row)
  })

  elements.detailSynopsis.textContent = item.Synopsis || 'Sinopsis belum tersedia.'
  elements.detailGenres.replaceChildren()
  const genres = itemGenres(item)
  genres.forEach((genre) => {
    const tag = document.createElement('span')
    tag.className = 'genre-tag'
    tag.textContent = genre
    elements.detailGenres.append(tag)
  })
  if (!genres.length) {
    const unavailable = document.createElement('span')
    unavailable.className = 'genre-unavailable'
    unavailable.textContent = 'Genre belum tersedia'
    elements.detailGenres.append(unavailable)
  }

  elements.detailDialog.showModal()
}

function createCard(item) {
  const article = document.createElement('article')
  article.className = 'anime-card'

  const titleText = item.judul || 'Judul tidak tersedia'
  const poster = document.createElement('button')
  poster.type = 'button'
  poster.className = 'card-poster'
  poster.setAttribute('aria-label', `Lihat detail: ${titleText}`)
  poster.addEventListener('click', () => showDetails(item))

  const imageUrl = safeUrl(item.gambar)
  if (imageUrl) {
    const image = document.createElement('img')
    image.src = imageUrl
    image.alt = titleText
    image.loading = 'lazy'
    image.addEventListener('error', () => image.classList.add('is-missing'), { once: true })
    poster.append(image)
  } else {
    const fallback = document.createElement('span')
    fallback.className = 'poster-fallback'
    fallback.textContent = 'A'
    fallback.setAttribute('aria-hidden', 'true')
    poster.append(fallback)
  }

  if (item.status) {
    const badge = document.createElement('span')
    badge.className = 'card-badge'
    badge.textContent = item.status
    poster.append(badge)
  }

  const title = document.createElement('button')
  title.type = 'button'
  title.className = 'card-title card-title-button'
  title.textContent = titleText
  title.addEventListener('click', () => showDetails(item))

  const subtitle = document.createElement('p')
  subtitle.className = 'card-subtitle'
  subtitle.textContent = [item.year, item.Studio].filter(Boolean).join(' / ') || item.rating || ''

  article.append(poster, title, subtitle)
  return article
}

function renderGrid() {
  const filtered = state.items.filter(matchesQuery)
  elements.grid.replaceChildren()
  elements.count.textContent = `${filtered.length} judul`

  if (!filtered.length) {
    elements.grid.append(
      createEmptyState(state.query ? 'Tidak ada judul yang cocok.' : 'Belum ada data untuk ditampilkan.'),
    )
    return
  }

  filtered.forEach((item) => elements.grid.append(createCard(item)))
}

function renderHero() {
  const featured = state.items[0]
  if (!featured) {
    elements.heroTitle.textContent = 'Jelajahi katalog anime'
    return
  }

  elements.heroTitle.textContent = featured.judul || 'Anime pilihan'
  const imageUrl = safeUrl(featured.gambar)
  if (imageUrl) {
    elements.heroImage.src = imageUrl
    elements.heroImage.alt = ''
    elements.heroImage.addEventListener('load', () => elements.heroArt.classList.add('has-image'), { once: true })
    elements.heroImage.addEventListener('error', () => elements.heroArt.classList.remove('has-image'), { once: true })
  }
}

function render() {
  renderHero()
  renderGrid()
}

async function loadData() {
  setStatus('Mengambil data katalog...', false)
  try {
    const response = await fetch('/api/catalog')
    if (!response.ok) {
      throw new Error(`Server mengembalikan status ${response.status}.`)
    }

    const data = await response.json()
    if (!Array.isArray(data)) {
      throw new Error('Format data.json harus berupa array.')
    }

    state.items = data
    render()
    setStatus(data.length ? '' : 'Data katalog masih kosong.', false)
  } catch (error) {
    setStatus(`Gagal memuat data: ${error.message}`, true)
    elements.grid.replaceChildren(createEmptyState('Coba muat ulang halaman beberapa saat lagi.'))
  }
}

elements.form.addEventListener('submit', (event) => {
  event.preventDefault()
  state.query = elements.input.value.trim().toLowerCase()
  renderGrid()
})

elements.input.addEventListener('input', () => {
  state.query = elements.input.value.trim().toLowerCase()
  renderGrid()
})

elements.detailClose.addEventListener('click', () => elements.detailDialog.close())
elements.detailDialog.addEventListener('click', (event) => {
  if (event.target === elements.detailDialog) elements.detailDialog.close()
})

loadData()
