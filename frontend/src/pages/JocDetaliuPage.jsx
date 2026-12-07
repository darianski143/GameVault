import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import GameForm from "../components/GameForm.jsx";
import { deleteJoc, fetchGenuri, fetchJoc, updateJoc } from "../api.js";
import { ETICHETE_PLATFORMA } from "../constants.js";
import styles from "./JocDetaliuPage.module.css";

export default function JocDetaliuPage() {
  const { id } = useParams(); // text din URL, de exemplu "3"
  const navigate = useNavigate();
  const [joc, setJoc] = useState(null);
  const [genuri, setGenuri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  // Se reîncarcă dacă se schimbă id-ul din adresă
  useEffect(() => {
    let ignore = false;

    Promise.all([fetchJoc(id), fetchGenuri()])
      .then(([dateJoc, dateGenuri]) => {
        if (!ignore) {
          setJoc(dateJoc);
          setGenuri(dateGenuri);
          setError(null); // o eroare de la un id anterior nu mai este valabilă
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD; eroarea ajunge înapoi în formular
  async function handleSave(modificari) {
    const actualizat = await updateJoc(joc.id, modificari);
    setJoc(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${joc.titlu}”?`)) return;
    try {
      await deleteJoc(joc.id);
      navigate("/"); // înapoi la colecție după ștergere
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă jocul...
      </p>
    );
  }

  if (error && !joc) {
    return (
      <section className="panel">
        <p className="error" role="alert" data-testid="error">
          Jocul nu a putut fi încărcat: {error}
        </p>
        <Link to="/">Înapoi la colecție</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Înapoi la colecție
      </Link>

      {editare ? (
        <>
          <h2>Editează jocul</h2>
          <GameForm
            genuri={genuri}
            initial={joc}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button className={styles.cancel} onClick={() => setEditare(false)}>
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2 className={joc.completed ? styles.done : undefined} data-testid="detail-title">
            {joc.titlu}
          </h2>
          <dl className={styles.fields}>
            <dt>Platformă</dt>
            <dd>
              <span className={`badge badge-${joc.platforma}`}>
                {ETICHETE_PLATFORMA[joc.platforma] || joc.platforma}
              </span>
            </dd>
            <dt>Gen</dt>
            <dd>{joc.gen_nume ?? "Fără gen"}</dd>
            <dt>Status</dt>
            <dd>{joc.completed ? "Terminat" : "De jucat"}</dd>
            <dt>Dezvoltator</dt>
            <dd>{joc.dezvoltator || "—"}</dd>
            <dt>An apariție</dt>
            <dd>{joc.an || "—"}</dd>
            <dt>Adăugat la</dt>
            <dd>{new Date(joc.created_at).toLocaleString("ro-RO")}</dd>
          </dl>

          {error && (
            <p className="error" role="alert" data-testid="error">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button className="btn" onClick={() => setEditare(true)} data-testid="detail-edit">
              Editează
            </button>
            <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}
