
const API_URL = "https://cube-medias-api.rastizy2007.workers.dev/api";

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
