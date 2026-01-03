// =======================
// ELEMENT
// =======================
const loginBox = document.getElementById("login")
const dashboard = document.getElementById("dashboard")
const loginBtn = document.getElementById("loginBtn")
const logoutBtn = document.getElementById("logoutBtn")
const passwordInput = document.getElementById("password")
const curhatList = document.getElementById("curhatList")
const searchInput = document.getElementById("searchInput")
const refreshBtn = document.getElementById("refreshBtn")
const counter = document.getElementById("counter")

let cachedCurhat = []

// =======================
// API URL
// =======================
const LOGIN_URL  = "https://fwhdjqvtjzesbdcqorsn.functions.supabase.co/admin-login"
const GET_URL    = "https://fwhdjqvtjzesbdcqorsn.functions.supabase.co/admin-get-curhat"
const DELETE_URL = "https://fwhdjqvtjzesbdcqorsn.functions.supabase.co/admin-delete-curhat"

// =======================
// ENTER = LOGIN (WAJIB DI LUAR)
// =======================
passwordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    loginBtn.click()
  }
})

// =======================
// LOGIN
// =======================
loginBtn.onclick = async () => {
  const password = passwordInput.value.trim()
  if (!password) {
    alert("Password kosong")
    return
  }

  loginBtn.disabled = true

  try {
    const res = await fetch(LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    })

    if (!res.ok) {
      alert("Password salah")
      loginBtn.disabled = false
      return
    }

    localStorage.setItem("admin_password", password)
    showDashboard()
    await loadCurhat()
  } catch (err) {
    alert("Server error")
  }

  loginBtn.disabled = false
}

// =======================
// LOGOUT
// =======================
logoutBtn.onclick = () => {
  localStorage.removeItem("admin_password")
  passwordInput.value = ""
  cachedCurhat = []
  showLogin()
}

// =======================
// VIEW SWITCH
// =======================
function showDashboard() {
  loginBox.style.display = "none"
  dashboard.style.display = "block"
}

function showLogin() {
  loginBox.style.display = "block"
  dashboard.style.display = "none"
  passwordInput.focus()
}

// =======================
// AUTO LOGIN CHECK
// =======================
if (localStorage.getItem("admin_password")) {
  showDashboard()
  loadCurhat()
} else {
  showLogin()
}

// =======================
// FETCH CURHAT
// =======================
async function loadCurhat() {
  const password = localStorage.getItem("admin_password")
  if (!password) return

  const res = await fetch(GET_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password })
  })

  if (!res.ok) {
    alert("Gagal ambil data")
    return
  }

  cachedCurhat = await res.json()
  updateCounter()
  renderCurhat(cachedCurhat)
}

// =======================
// COUNTER
// =======================
function updateCounter() {
  counter.textContent = `${cachedCurhat.length} curhat`
}

// =======================
// SEARCH REALTIME
// =======================
searchInput.addEventListener("input", () => {
  const q = searchInput.value.toLowerCase()
  const filtered = cachedCurhat.filter(item =>
    item.text.toLowerCase().includes(q)
  )
  renderCurhat(filtered)
})

// =======================
// REFRESH
// =======================
refreshBtn.onclick = () => {
  loadCurhat()
}

// =======================
// RENDER LIST
// =======================
function renderCurhat(list) {
  curhatList.innerHTML = ""

  if (list.length === 0) {
    curhatList.innerHTML = "<p>Tidak ada curhat.</p>"
    return
  }

  list.forEach(item => {
    const div = document.createElement("div")
    div.className = "curhat-item"

    div.innerHTML = `
      <p>${item.text}</p>
      <small>${new Date(item.created_at).toLocaleString()}</small>
      <button>Hapus</button>
    `

    div.querySelector("button").onclick = () => {
      deleteCurhat(item.id, div)
    }

    curhatList.appendChild(div)
  })
}

// =======================
// DELETE CURHAT
// =======================
async function deleteCurhat(id, el) {
  const password = localStorage.getItem("admin_password")
  if (!password) return

  if (!confirm("Yakin hapus curhat ini?")) return

  const res = await fetch(DELETE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, id })
  })

  if (!res.ok) {
    alert("Gagal hapus")
    return
  }

  // update local cache
  cachedCurhat = cachedCurhat.filter(item => item.id !== id)
  updateCounter()
  el.remove()
}
