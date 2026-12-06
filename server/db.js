import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const folder = fileURLToPath(new URL('./data/', import.meta.url))
mkdirSync(folder, { recursive: true })

export const db = new DatabaseSync(`${folder}morphiq.db`)

// "client" is a random id made by each browser. It is not a login.
db.exec(`
  CREATE TABLE IF NOT EXISTS history (
    client TEXT NOT NULL, position INTEGER NOT NULL, text TEXT NOT NULL,
    PRIMARY KEY (client, position)
  );
  CREATE TABLE IF NOT EXISTS layouts (
    client TEXT NOT NULL, intent TEXT NOT NULL, components TEXT NOT NULL,
    PRIMARY KEY (client, intent)
  );
  CREATE TABLE IF NOT EXISTS feedback (
    client TEXT NOT NULL, intent TEXT NOT NULL, vote TEXT NOT NULL,
    PRIMARY KEY (client, intent)
  );
`)