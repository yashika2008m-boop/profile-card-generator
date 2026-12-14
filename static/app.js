// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Profile Card Generator page.
const form = document.getElementById("profile-form");
const fields = ["name", "bio", "image_url"];
const cardArea = document.getElementById("card-area");
const message = document.getElementById("message");
const bio = document.getElementById("bio");

bio.addEventListener("input", () => {
  document.getElementById("bio-count").textContent = `${bio.value.length} / 280`;
});

function clearErrors() {
  for (const f of fields) {
    document.getElementById(`${f}-error`).textContent = "";
    document.getElementById(f).removeAttribute("aria-invalid");
  }
  message.textContent = "";
  message.className = "";
}

function showErrors(errors) {
  // errors looks like {"name": "Name is required.", "image_url": "..."}; "form" is for the whole form
  for (const [field, text] of Object.entries(errors || {})) {
    const target = document.getElementById(`${field}-error`) || message;
    target.textContent = text;
    target.className = "error";
    if (fields.includes(field)) document.getElementById(field).setAttribute("aria-invalid", "true");
  }
}

// User text is only ever set with textContent, so tags show as typed and never run.
function buildCard(profile) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.alt = profile.name;
  img.addEventListener("error", () => {
    const placeholder = document.createElement("div");
    placeholder.className = "placeholder";
    placeholder.textContent = "Image not available";
    img.replaceWith(placeholder);
  });
  if (profile.image_url.startsWith("https://")) img.src = profile.image_url;

  const name = document.createElement("h2");
  name.textContent = profile.name;
  const about = document.createElement("p");
  about.textContent = profile.bio;

  card.append(img, name, about);
  return card;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearErrors();
  const body = Object.fromEntries(fields.map((f) => [f, document.getElementById(f).value]));
  const button = document.getElementById("create");
  button.disabled = true;
  const result = await api("POST", "/profile", body);
  button.disabled = false;

  if (result.ok && result.data) {
    cardArea.replaceChildren(buildCard(result.data));
  } else if (result.status === 400 && result.data && result.data.errors) {
    showErrors(result.data.errors);
  } else {
    message.textContent = errorText(result.data);
    message.className = "error";
  }
});
