
import { useCallback, useEffect, useState } from "react";
import { login, logout, getToken } from "./services/auth";
import "./Admin.css";

const API_URL = "https://cube-medias-api.rastizy2007.workers.dev/api";

const sections = {
  programs: {
    label: "Émissions",
    endpoint: "programs",
    fields: [
      { name: "title", label: "Nom de l'émission", required: true },
      { name: "description", label: "Présentation", type: "textarea" },
      {
        name: "type",
        label: "Univers",
        type: "select",
        options: ["TV", "RADIO"],
        required: true,
      },
      { name: "coverUrl", label: "Image de couverture" },
      {
        name: "isActive",
        label: "Émission active",
        type: "checkbox",
      },
    ],
  },
  episodes: {
    label: "Épisodes",
    endpoint: "episodes",
    fields: [
      { name: "title", label: "Titre de l'épisode", required: true },
      { name: "programId", label: "Émission", type: "program-select", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "videoUrl", label: "Lien vidéo" },
      { name: "audioUrl", label: "Lien audio" },
      { name: "thumbnail", label: "Image miniature" },
      {
        name: "publishedAt",
        label: "Date de publication",
        type: "datetime",
      },
    ],
  },
  articles: {
    label: "Articles",
    endpoint: "articles",
    fields: [
      { name: "title", label: "Titre", required: true },
      { name: "slug", label: "Identifiant URL", required: true },
      { name: "excerpt", label: "Résumé", type: "textarea" },
      { name: "content", label: "Contenu", type: "textarea", required: true },
      { name: "imageUrl", label: "Image" },
      { name: "category", label: "Catégorie", required: true },
      { name: "isPublished", label: "Publier", type: "checkbox" },
    ],
  },
  projects: {
    label: "Projets",
    endpoint: "projects",
    fields: [
      { name: "title", label: "Titre", required: true },
      { name: "slug", label: "Identifiant URL", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "category", label: "Catégorie", required: true },
      { name: "imageUrl", label: "Image" },
      {
        name: "status",
        label: "Statut",
        type: "select",
        options: ["DRAFT", "PUBLISHED"],
      },
    ],
  },
};

function emptyForm(section) {
  const values = {};
  sections[section].fields.forEach((field) => {
    values[field.name] = field.type === "checkbox" ? false : "";
  });

  if (section === "programs") {
    values.type = "TV";
    values.isActive = true;
  }
  if (section === "projects") values.status = "DRAFT";

  return values;
}

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(Boolean(getToken()));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [section, setSection] = useState("programs");
  const [items, setItems] = useState([]);
  const [itemsLoading, setItemsLoading] = useState(() => Boolean(getToken()));
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(emptyForm("programs"));
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const current = sections[section];

  const apiRequest = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const requestError = new Error(
        data.message || "Une erreur est survenue."
      );
      requestError.status = response.status;
      throw requestError;
    }

    return data;
  }, []);

  const handleApiError = useCallback((err) => {
    if (err.status === 401 || err.status === 403) {
      logout();
      setAuthenticated(false);
    }
    setError(err.message);
  }, []);

  const loadItems = useCallback(async () => {
    const data = await apiRequest(`/${current.endpoint}/admin`);
    return Array.isArray(data) ? data : data.items || data.data || [];
  }, [apiRequest, current.endpoint]);

  const loadPrograms = useCallback(async () => {
    const data = await apiRequest("/programs/admin");
    return Array.isArray(data) ? data : [];
  }, [apiRequest]);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    loadItems()
      .then((data) => {
        if (!active) return;
        setError("");
        setItems(data);
      })
      .catch((err) => {
        if (active) handleApiError(err);
      })
      .finally(() => {
        if (active) setItemsLoading(false);
      });

    if (section === "episodes") {
      loadPrograms()
        .then((data) => {
          if (active) setPrograms(data);
        })
        .catch((err) => {
          if (active) handleApiError(err);
        });
    }

    return () => {
      active = false;
    };
  }, [authenticated, section, loadItems, loadPrograms, handleApiError]);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      setItemsLoading(true);
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function startEdit(item) {
    const values = emptyForm(section);
    current.fields.forEach((field) => {
      let value = item[field.name] ?? values[field.name];
      if (field.type === "datetime") value = toDateTimeLocal(value);
      values[field.name] = value;
    });
    setForm(values);
    setEditingId(item.id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm(section));
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = { ...form };

      if (section === "episodes") {
        payload.programId = Number(payload.programId);
        payload.publishedAt = payload.publishedAt
          ? new Date(payload.publishedAt).toISOString()
          : null;
      }

      const path = `/${current.endpoint}${editingId ? `/${editingId}` : ""}`;

      await apiRequest(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setMessage(editingId ? "Modification enregistrée !" : "Émission créée avec succès.");
      resetForm();
      setItems(await loadItems());
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Confirmer la suppression de ce contenu ?")) return;

    setLoading(true);
    setError("");
    setMessage("");
    try {
      await apiRequest(`/${current.endpoint}/${id}`, { method: "DELETE" });
      setMessage("Contenu supprimé.");
      if (editingId === id) resetForm();
      setItems(await loadItems());
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  }

  function changeSection(key) {
    setItemsLoading(true);
    setSection(key);
    setForm(emptyForm(key));
    setEditingId(null);
    setMessage("");
    setError("");
  }

  if (!authenticated) {
    return (
      <main className="admin-page">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="admin-brand">CUBE<span>.</span> MÉDIAS</div>
          <p className="admin-eyebrow">ESPACE PRIVÉ</p>
          <h1>Administration</h1>
          <p>Connecte-toi pour gérer les contenus de CUBE MÉDIAS.</p>
          {error && <div className="admin-error">{error}</div>}
          <label htmlFor="admin-email">Adresse e-mail</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="administrateur@exemple.com"
            required
          />
          <label htmlFor="admin-password">Mot de passe</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ton mot de passe"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
          <a className="admin-back-link" href="/">← Retour au site</a>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/">CUBE<span>.</span> MÉDIAS</a>
        <p className="admin-eyebrow">ESPACE DE GESTION</p>
        <nav className="admin-navigation">
          {Object.entries(sections).map(([key, value]) => (
            <button
              key={key}
              type="button"
              className={section === key ? "active" : ""}
              onClick={() => changeSection(key)}
            >
              {value.label}
            </button>
          ))}
        </nav>
        <button
          className="admin-logout"
          type="button"
          onClick={() => {
            logout();
            setAuthenticated(false);
            setItems([]);
          }}
        >
          Déconnexion ↗
        </button>
      </aside>

      <section className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">TABLEAU DE BORD / CUBE MÉDIAS</p>
            <h1>Gestion des {current.label.toLowerCase()}</h1>
          </div>
          <a href="/" target="_blank" rel="noreferrer">Voir le site ↗</a>
        </header>

        {error && <div className="admin-error">{error}</div>}
        {message && <div className="admin-success">{message}</div>}

        {section === "programs" && (
          <div className="admin-stats">
            <div className="admin-panel">
              <span>Total des émissions</span>
              <strong>{items.length}</strong>
            </div>
            <div className="admin-panel">
              <span>CUBE TV</span>
              <strong>{items.filter((item) => item.type === "TV").length}</strong>
            </div>
            <div className="admin-panel">
              <span>CUBE RADIO</span>
              <strong>{items.filter((item) => item.type === "RADIO").length}</strong>
            </div>
          </div>
        )}

        <section className="admin-panel">
          <h2>{editingId ? "Modifier le contenu" : `Ajouter ${section === "programs" ? "une émission" : "un contenu"}`}</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            {current.fields.map((field) => (
              <div className="admin-field" key={field.name}>
                {field.type === "checkbox" ? (
                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      name={field.name}
                      checked={Boolean(form[field.name])}
                      onChange={handleChange}
                    />
                    {field.label}
                  </label>
                ) : (
                  <>
                    <label htmlFor={field.name}>{field.label}</label>
                    {field.type === "textarea" ? (
                      <textarea
                        id={field.name}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                        rows={5}
                      />
                    ) : field.type === "select" ? (
                      <select
                        id={field.name}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                      >
                        {field.options.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : field.type === "program-select" ? (
                      <select
                        id={field.name}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                      >
                        <option value="">Choisir une émission</option>
                        {programs.map((program) => (
                          <option key={program.id} value={program.id}>
                            {program.title} ({program.type})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type === "datetime" ? "datetime-local" : "text"}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                      />
                    )}
                  </>
                )}
              </div>
            ))}

            {section === "episodes" && programs.length === 0 && (
              <p className="admin-empty">
                Crée d'abord une émission dans la rubrique Émissions.
              </p>
            )}

            <div className="admin-form-actions">
              <button
                type="submit"
                disabled={loading || (section === "episodes" && programs.length === 0)}
              >
                {loading ? "Enregistrement..." : editingId ? "Enregistrer les modifications" : "Créer"}
              </button>
              {editingId && (
                <button type="button" className="admin-cancel" onClick={resetForm}>
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="admin-panel">
          <div className="admin-list-heading">
            <h2>{section === "programs" ? "Toutes les émissions" : "Contenus enregistrés"}</h2>
            <span>{items.length} élément(s)</span>
          </div>

          {(loading || itemsLoading) && <p>Chargement...</p>}
          {!loading && !itemsLoading && items.length === 0 && (
            <p className="admin-empty">Aucun contenu pour le moment.</p>
          )}

          <div className="admin-items">
            {items.map((item) => (
              <article className="admin-item" key={item.id}>
                <div>
                  <h3>{item.title}</h3>
                  <p>
                    {section === "episodes"
                      ? `${item.program?.title || "Émission inconnue"} · ${item.publishedAt ? "Publié" : "Brouillon"}`
                      : section === "programs"
                        ? `${item.type === "TV" ? "CUBE TV" : "CUBE RADIO"} · ${item.isActive ? "Active" : "Désactivée"}`
                        : item.category || item.status || "Contenu"}
                  </p>
                </div>
                <div className="admin-item-actions">
                  <button type="button" onClick={() => startEdit(item)}>Modifier</button>
                  <button
                    type="button"
                    className="admin-delete"
                    onClick={() => handleDelete(item.id)}
                  >
                    Supprimer
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
