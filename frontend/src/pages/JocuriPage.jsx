import { useEffect, useState } from "react";
import GameList from "../components/GameList.jsx";
import GameForm from "../components/GameForm.jsx";
import { createJoc, deleteJoc, fetchGenuri, fetchJocuri, updateJoc } from "../api.js";
import styles from "./JocuriPage.module.css";

// Pagina principală: formularul și lista
export default function JocuriPage() {
  // Datele vin de la server (MariaDB prin API-ul Express), deci lista pornește goală
  const [jocuri, setJocuri] = useState([]);
  const [genuri, setGenuri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Rulează o singură dată, după prima randare
  useEffect(() => {
    let ignore = false; // nu se setează state dacă pagina a dispărut între timp

    async function load() {
      try {
        // cele două cereri pleacă în paralel
        const [dateJocuri, dateGenuri] = await Promise.all([fetchJocuri(), fetchGenuri()]);
        if (!ignore) {
          setJocuri(dateJocuri);
          setGenuri(dateGenuri);
        }
      } catch (err) {
        if (!ignore) {
          setError(`Nu am putut încărca jocurile: ${err.message}. Rulează backendul și baza de date?`);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  // Întâi serverul, apoi state-ul: pe ecran ajunge doar ce s-a salvat.
  // Fără try: eroarea ajunge înapoi în formular, care o afișează.
  async function handleAdd(joc) {
    const creat = await createJoc(joc); // serverul întoarce jocul cu id și gen_nume
    setJocuri((prev) => [creat, ...prev]); // cele mai noi primele, ca la server
  }

  async function handleToggleCompleted(id) {
    const joc = jocuri.find((j) => j.id === id);
    try {
      const actualizat = await updateJoc(id, { completed: !joc.completed });
      setError(null);
      setJocuri((prev) => prev.map((j) => (j.id === id ? actualizat : j)));
    } catch (err) {
      setError(`Nu am putut actualiza jocul: ${err.message}`);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteJoc(id);
      setError(null);
      setJocuri((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      setError(`Nu am putut șterge jocul: ${err.message}`);
    }
  }

  // Valoare derivată: se recalculează la fiecare randare
  const deJucat = jocuri.filter((j) => !j.completed).length;

  return (
    <div className={styles.grid}>
      <section className="panel">
        <h2>Adaugă un joc</h2>
        <GameForm genuri={genuri} onSubmit={handleAdd} />
      </section>

      <section className="panel">
        <h2>Jocurile mele</h2>
        <p className={styles.summary}>
          {jocuri.length} jocuri în colecție, dintre care {deJucat} de jucat
        </p>

        {loading && (
          <p className="info" data-testid="loading">
            Se încarcă colecția...
          </p>
        )}
        {error && (
          <p className="error" role="alert" data-testid="error">
            {error}
          </p>
        )}
        {!loading && (
          <GameList jocuri={jocuri} onToggle={handleToggleCompleted} onDelete={handleDelete} />
        )}
      </section>
    </div>
  );
}
