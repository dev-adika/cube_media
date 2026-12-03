
const API_URL = "https://cube-medias-api.rastizy2007.workers.dev/api/auth";

export async function login(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Échec de connexion");
  }

  localStorage.setItem("cube_token", data.token);
  return data;
}

export function logout() {
  localStorage.removeItem("cube_token");
}

export function getToken() {
  return localStorage.getItem("cube_token");
}
