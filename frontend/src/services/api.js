
const API_URL = "http://localhost:5000/api";

async function request(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur de connexion au serveur");
  }

  return data;
}

export const getPrograms = () => request("/programs");
export const getArticles = () => request("/articles");
export const getProjects = () => request("/projects");
