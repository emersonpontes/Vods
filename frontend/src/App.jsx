
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Film, Tv, LogOut } from "lucide-react";

const API_URL = "http://localhost:4000";
const TMDB_API_KEY = "SUA_CHAVE_TMDB_AQUI";

function Dashboard({ token, logout }) {
  const [tab, setTab] = useState("filmes");
  const [filmes, setFilmes] = useState([]);
  const [series, setSeries] = useState([]);
  const [videoLinks, setVideoLinks] = useState({});

  useEffect(() => {
    if (tab === "filmes") {
      fetch(
        `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=1`
      )
        .then((res) => res.json())
        .then((data) => setFilmes(data.results));
    }
    if (tab === "series") {
      fetch(
        `https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=1`
      )
        .then((res) => res.json())
        .then((data) => setSeries(data.results));
    }
  }, [tab]);

  useEffect(() => {
    fetch(`${API_URL}/videos`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const linksMap = {};
        data.forEach((v) => {
          linksMap[v.id] = v.link;
        });
        setVideoLinks(linksMap);
      });
  }, [token]);

  const handleLinkChange = (id, title, link) => {
    setVideoLinks((prev) => ({ ...prev, [id]: link }));
    fetch(`${API_URL}/videos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id, title, link }),
    });
  };

  return (
    <div className="flex min-h-screen bg-zinc-900 text-white">
      <aside className="w-64 bg-zinc-800 p-4 space-y-4">
        <h2 className="text-xl font-bold mb-4">Painel VOD</h2>
        <nav className="space-y-2">
          <button
            onClick={() => setTab("filmes")}
            className="flex items-center gap-2 hover:text-blue-400"
          >
            <Film size={20} /> Filmes
          </button>
          <button
            onClick={() => setTab("series")}
            className="flex items-center gap-2 hover:text-blue-400"
          >
            <Tv size={20} /> Séries
          </button>
          <button
            onClick={() => {
              logout();
            }}
            className="flex items-center gap-2 hover:text-red-500"
          >
            <LogOut size={20} /> Sair
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-6 space-y-6">
        {tab === "filmes" && (
          <section>
            <h3 className="text-2xl font-semibold mb-4">Filmes Populares</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filmes.map((filme) => (
                <div
                  key={filme.id}
                  className="bg-zinc-800 p-4 rounded-lg shadow"
                >
                  <img
                    src={`https://image.tmdb.org/t/p/w500${filme.poster_path}`}
                    alt={filme.title}
                    className="rounded mb-2"
                  />
                  <h4 className="font-bold text-sm">{filme.title}</h4>
                  <p className="text-xs text-zinc-400 line-clamp-3">
                    {filme.overview}
                  </p>
                  <Input
                    placeholder="Link do vídeo (m3u8, embed...)"
                    value={videoLinks[filme.id] || ""}
                    onChange={(e) =>
                      handleLinkChange(filme.id, filme.title, e.target.value)
                    }
                    className="mt-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "series" && (
          <section>
            <h3 className="text-2xl font-semibold mb-4">Séries Populares</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {series.map((serie) => (
                <div
                  key={serie.id}
                  className="bg-zinc-800 p-4 rounded-lg shadow"
                >
                  <img
                    src={`https://image.tmdb.org/t/p/w500${serie.poster_path}`}
                    alt={serie.name}
                    className="rounded mb-2"
                  />
                  <h4 className="font-bold text-sm">{serie.name}</h4>
                  <p className="text-xs text-zinc-400 line-clamp-3">
                    {serie.overview}
                  </p>
                  <Input
                    placeholder="Link do vídeo (m3u8, embed...)"
                    value={videoLinks[serie.id] || ""}
                    onChange={(e) =>
                      handleLinkChange(serie.id, serie.name, e.target.value)
                    }
                    className="mt-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [error, setError] = useState("");

  const handleLogin = () => {
    fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user, password: pass }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.token) {
          setToken(data.token);
          localStorage.setItem("token", data.token);
          setError("");
        } else {
          setError(data.error || "Erro no login");
        }
      });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  if (token) return <Dashboard token={token} logout={logout} />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-zinc-900 to-zinc-700">
      <Card className="w-full max-w-md p-8 shadow-2xl rounded-2xl">
        <CardContent className="space-y-6">
          <h2 className="text-2xl font-bold text-center text-white">
            Painel VOD Login
          </h2>
          <Input
            placeholder="Usuário"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="bg-zinc-800 text-white border-zinc-600"
          />
          <Input
            type="password"
            placeholder="Senha"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="bg-zinc-800 text-white border-zinc-600"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            Entrar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
