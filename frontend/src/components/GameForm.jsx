import { useState } from "react";
import { PLATFORME } from "../constants.js";
import styles from "./GameForm.module.css";

const TITLU_MAX = 100;
const DEZVOLTATOR_MAX = 100;
const AN_MIN = 1950;
const AN_MAX = 2100;
const GOL = {
  titlu: "",
  platforma: "pc",
  gen_id: null,
  completed: false,
  dezvoltator: null,
  an: null,
};

// Folosit și la adăugare (pagina cu lista), și la editare (pagina de detaliu).
// Formular controlat: state-ul React este sursa de adevăr pentru câmpuri.
export default function GameForm({
  genuri = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă jocul",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [platforma, setPlatforma] = useState(initial.platforma);
  const [genId, setGenId] = useState(initial.gen_id ?? null);
  const [completed, setCompleted] = useState(initial.completed);
  // câmpurile text țin șiruri; null din baza de date devine ""
  const [dezvoltator, setDezvoltator] = useState(initial.dezvoltator ?? "");
  const [an, setAn] = useState(initial.an == null ? "" : String(initial.an));
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul jocului este obligatoriu.";
    if (t.length > TITLU_MAX) return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    if (!PLATFORME.some((p) => p.value === platforma)) return "Alege o platformă din listă.";
    if (dezvoltator.trim().length > DEZVOLTATOR_MAX) {
      return `Dezvoltatorul are maximum ${DEZVOLTATOR_MAX} de caractere.`;
    }
    if (an.trim() !== "") {
      const n = Number(an);
      if (!Number.isInteger(n) || n < AN_MIN || n > AN_MAX) {
        return `Anul trebuie să fie un număr întreg între ${AN_MIN} și ${AN_MAX}.`;
      }
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault(); // oprește reîncărcarea paginii
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({
        titlu: titlu.trim(),
        platforma,
        gen_id: genId,
        completed,
        dezvoltator: dezvoltator.trim() === "" ? null : dezvoltator.trim(),
        an: an.trim() === "" ? null : Number(an),
      });
      // golirea doar după o salvare reușită
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setPlatforma(GOL.platforma);
        setGenId(GOL.gen_id);
        setCompleted(GOL.completed);
        setDezvoltator("");
        setAn("");
      }
    } catch (err) {
      setEroare(`Nu am putut salva jocul: ${err.message}`);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Hollow Knight: Silksong"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>
      <label>
        Platformă
        <select
          value={platforma}
          onChange={(e) => setPlatforma(e.target.value)}
          data-testid="form-platforma"
        >
          {PLATFORME.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Gen
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={genId ?? ""}
          onChange={(e) => setGenId(e.target.value === "" ? null : Number(e.target.value))}
          data-testid="form-gen_id"
        >
          <option value="">Fără gen</option>
          {genuri.map((g) => (
            <option key={g.id} value={g.id}>
              {g.nume}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.row}>
        <label>
          Dezvoltator
          <input
            type="text"
            value={dezvoltator}
            onChange={(e) => setDezvoltator(e.target.value)}
            placeholder="opțional"
            maxLength={DEZVOLTATOR_MAX}
            data-testid="form-dezvoltator"
          />
        </label>
        <label>
          An apariție
          <input
            type="number"
            value={an}
            onChange={(e) => setAn(e.target.value)}
            placeholder="opțional"
            min={AN_MIN}
            max={AN_MAX}
            data-testid="form-an"
          />
        </label>
      </div>
      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) => setCompleted(e.target.checked)}
            data-testid="form-completed"
          />
          Terminat
        </label>
      )}
      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}
      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
