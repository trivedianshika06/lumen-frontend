/* Backend URL - hosting ke baad isko apne live API URL se badalna */
const API = "https://lumen-backend-8un1.onrender.com/api";

const $ = (id) => document.getElementById(id);
let token = localStorage.getItem("token") || "";
let mode = "login";

/* ---------- API helper ---------- */
async function api(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

/* ---------- modal ---------- */
function openModal(next) {
  mode = next || "login";
  paintMode();
  $("authModal").classList.remove("hidden");
}
function closeModal() {
  $("authModal").classList.add("hidden");
  $("authMsg").textContent = "";
}
function paintMode() {
  const login = mode === "login";
  $("authTitle").textContent = login ? "Welcome back" : "Create your account";
  $("authSub").textContent = login ? "Log in to see your enquiries." : "Sign up to track your project.";
  $("authSubmit").textContent = login ? "Log in" : "Create account";
  $("aName").classList.toggle("hidden", login);
  $("switchText").textContent = login ? "New here?" : "Already have an account?";
  $("switchMode").textContent = login ? "Create an account" : "Log in";
}

$("loginBtn").onclick = () => openModal("login");
$("signupBtn").onclick = () => openModal("register");
$("closeModal").onclick = closeModal;
$("authModal").onclick = (e) => { if (e.target.id === "authModal") closeModal(); };
$("switchMode").onclick = () => { mode = mode === "login" ? "register" : "login"; paintMode(); };

/* ---------- register / login ---------- */
$("authForm").onsubmit = async (e) => {
  e.preventDefault();
  const body = { email: $("aEmail").value.trim(), password: $("aPassword").value };
  if (mode === "register") body.name = $("aName").value.trim();

  const btn = $("authSubmit");
  btn.disabled = true;
  btn.textContent = "Please wait...";

  try {
    const data = await api("/auth/" + mode, { method: "POST", body: JSON.stringify(body) });
    token = data.token;
    localStorage.setItem("token", token);
    closeModal();
    $("authForm").reset();
    setLoggedIn(data.user.name);
  } catch (err) {
    $("authMsg").textContent = err.message;
  } finally {
    btn.disabled = false;
    paintMode();
  }
};

/* ---------- session ---------- */
function setLoggedIn(name) {
  $("loginBtn").classList.add("hidden");
  $("signupBtn").textContent = "Hi, " + name.split(" ")[0];
  $("signupBtn").onclick = logout;
  $("signupBtn").classList.remove("btn-primary");
  $("signupBtn").classList.add("btn-ghost");
}

function logout() {
  token = "";
  localStorage.removeItem("token");
  location.reload();
}

async function restoreSession() {
  if (!token) return;
  try {
    const data = await api("/auth/me");
    setLoggedIn(data.user.name);
  } catch (err) {
    token = "";
    localStorage.removeItem("token");
  }
}

/* ---------- contact form ---------- */
$("contactForm").onsubmit = async (e) => {
  e.preventDefault();
  const body = {
    name: $("cName").value.trim(),
    email: $("cEmail").value.trim(),
    message: $("cMessage").value.trim(),
  };
  try {
    const data = await api("/contact", { method: "POST", body: JSON.stringify(body) });
    $("contactMsg").textContent = data.message;
    $("contactForm").reset();
  } catch (err) {
    $("contactMsg").textContent = err.message;
  }
};

$("year").textContent = new Date().getFullYear();
restoreSession();