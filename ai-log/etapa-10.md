# Jurnal AI - Etapa 10: Persistență și CRUD complet (MariaDB)

## Obiective atinse
- MariaDB 11.4 rulează în Docker: `docker-compose.yml` în rădăcină (container `gamevault-db`, volumul `db_data`, `database/schema.sql` montat în `docker-entrypoint-initdb.d`, healthcheck). Parolele stau în `.env`; pe GitHub ajunge doar `.env.example`. `.gitignore` din rădăcină ignoră acum `.env`, `node_modules` și `dist`.
- Schema `database/schema.sql` (începe cu `SET NAMES utf8mb4`): `users`, `genuri`, `jocuri`. Chei străine: `user_id` cu `ON DELETE CASCADE`, `gen_id` cu `ON DELETE SET NULL`. `platforma` este `ENUM('pc', 'playstation', 'xbox')`, `completed` este `BOOLEAN`, plus `dezvoltator` și `an` opționale.
- Date inițiale: 4 genuri (RPG, Survival Horror, Simulare și curse, Acțiune-aventură), utilizatorul demo cu id 1 și aceleași 7 jocuri ca în Etapa 9; Hollow Knight: Silksong rămâne fără gen, ca să se vadă efectul lui LEFT JOIN.
- Backend: `mysql2` și `dotenv`; `src/db.js` cu pool de conexiuni; `server.js` verifică legătura cu `SELECT 1` și se oprește cu mesaj clar dacă baza nu răspunde.
- `routes/jocuri.js` rescris pe baza de date: toate interogările parametrizate cu `?`, `SELECT_JOC` cu `LEFT JOIN genuri`, `mapJoc` pentru `completed`, filtrare pe `user_id` (utilizatorul demo), PATCH cu numele coloanelor luate doar din cheile validate, ordonare: întâi de jucat, apoi cele mai noi.
- `routes/genuri.js` (`GET /genuri`) și tratarea erorii `ER_NO_REFERENCED_ROW_2` ca 400 „Genul nu există” în funcția de erori din `app.js`.
- Frontend: `fetchGenuri`; `GameForm` refolosit pentru adăugare și editare (select de gen, dezvoltator, an, bifa „Terminat” doar la editare); eticheta genului pe card; pagina de detaliu cu modurile afișare / editare, butoanele `detail-edit` și `detail-delete`, revenire la listă după ștergere.
- `tw.json`: `"categories": "genuri"` și `gen_id` în `sample`.
- README: secțiunea Stage 10, pașii de rulare cu Docker și statusul actualizat.

## Asistență AI utilizată
- Adaptarea ghidului (exemplul TaskFlow) la GameVault: `tasks` → `jocuri`, `categorii` → `genuri`, `categorie_id` → `gen_id`, `prioritate` → `platforma`, `gata` → `completed`, `/categorii` → `/genuri`, `TaskForm` → `GameForm`.
- Păstrarea câmpurilor proprii temei (`dezvoltator`, `an`) în schemă, la inserare și în formularul de editare; validarea acceptă acum `null`, ca valorile să poată fi șterse.
- Alegerea genurilor și asocierea lor cu jocurile din datele de test.
- Actualizarea README-ului și a acestui jurnal.

## Verificare manuală
- [x] `docker compose up -d`, apoi `docker compose ps` arată `healthy`.
- [x] Interogarea cu LEFT JOIN din container afișează numele genului, iar Silksong apare cu `NULL`.
- [x] `npm run dev` în `backend/` afișează „Conectat la MariaDB”; cu baza oprită afișează eroarea și se oprește.
- [x] POST cu `gen_id: 99` → 400 „Genul nu există”; titlul `x'); DROP TABLE jocuri; --` → 201, tabela există în continuare.
- [x] `GET /jocuri/1 OR 1=1` → 400.
- [x] Din interfață: adăugare cu gen, bifare, editare (titlu, gen, terminat), ștergere din detaliu.
- [x] Persistență: repornirea serverului și `docker compose down` / `up -d` păstrează datele; `down -v` revine la datele din `schema.sql`.
- [x] `git status` nu arată niciun fișier `.env`.
