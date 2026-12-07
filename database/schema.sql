-- Schema GameVault, Etapa 10
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)
-- Adaptare față de ghid: tasks -> jocuri, categorii -> genuri,
-- prioritate -> platforma (ENUM), gata -> completed (BOOLEAN)

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS gamevault
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gamevault;

DROP TABLE IF EXISTS jocuri;
DROP TABLE IF EXISTS genuri;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE genuri (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE jocuri (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  gen_id      INT UNSIGNED NULL,
  titlu       VARCHAR(100) NOT NULL,
  completed   BOOLEAN NOT NULL DEFAULT FALSE,
  platforma   ENUM('pc', 'playstation', 'xbox') NOT NULL DEFAULT 'pc',
  dezvoltator VARCHAR(100) NULL,
  an          SMALLINT UNSIGNED NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jocuri_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_jocuri_gen
    FOREIGN KEY (gen_id) REFERENCES genuri (id) ON DELETE SET NULL,
  INDEX idx_jocuri_user (user_id)
);

-- Date inițiale
INSERT INTO genuri (nume) VALUES
  ('RPG'),
  ('Survival Horror'),
  ('Simulare și curse'),
  ('Acțiune-aventură');

-- Etapa 10: utilizator demo; autentificarea vine în Etapa 11 (parola nu este folosită încă)
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Utilizator Demo', 'demo@gamevault.local', 'not-set-until-s11');

-- Aceleași 7 jocuri ca în Etapa 9; Silksong rămâne fără gen, pentru LEFT JOIN
INSERT INTO jocuri (user_id, gen_id, titlu, completed, platforma, dezvoltator, an) VALUES
  (1, 1,    'Elden Ring',                 FALSE, 'pc',          'FromSoftware',             2022),
  (1, 2,    'Resident Evil Requiem',      TRUE,  'xbox',        'Capcom',                   2026),
  (1, 3,    'Assetto Corsa Competizione', FALSE, 'pc',          'Kunos Simulazioni',        2019),
  (1, 4,    'Ghost of Yotei',             FALSE, 'playstation', 'Sucker Punch Productions', 2025),
  (1, 3,    'Forza Horizon 5',            TRUE,  'xbox',        'Playground Games',         2021),
  (1, 4,    'God of War Ragnarök',        TRUE,  'playstation', 'Santa Monica Studio',      2022),
  (1, NULL, 'Hollow Knight: Silksong',    FALSE, 'xbox',        'Team Cherry',              2025);
