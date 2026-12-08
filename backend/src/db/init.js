import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../data/billing.db');
const dataDir = path.dirname(dbPath);
const schemaPath = path.join(__dirname, 'schema.sql');

// Create data directory if it doesn't exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`📁 Created data directory: ${dataDir}`);
}

/**
 * Initialize SQLite database with schema
 * - Creates tables if they don't exist
 * - Enables foreign keys
 * - Creates indexes
 */
export async function initDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('❌ Error opening database:', err);
        reject(err);
        return;
      }
      console.log(`✅ Connected to SQLite database at ${dbPath}`);

      // Enable foreign keys
      db.run('PRAGMA foreign_keys = ON', (err) => {
        if (err) {
          console.error('❌ Error enabling foreign keys:', err);
          reject(err);
          return;
        }

        // Read schema.sql
        fs.readFile(schemaPath, 'utf-8', (err, sql) => {
          if (err) {
            console.error('❌ Error reading schema.sql:', err);
            reject(err);
            return;
          }

          // Remove comments and split by semicolon
          const removeComments = (sqlText) => {
            return sqlText
              .split('\n')
              .map(line => line.replace(/--.*$/, '')) // Remove line comments
              .join('\n')
              .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove block comments
          };

          const cleanSql = removeComments(sql);

          // Use db.exec() to execute multiple statements at once
          db.exec(cleanSql, (err) => {
            if (err) {
              console.error('❌ Error executing schema:', err);
              reject(err);
              return;
            }

            console.log(`✅ Database initialized successfully`);
            db.close((closeErr) => {
              if (closeErr) {
                console.error('❌ Error closing database:', closeErr);
                reject(closeErr);
              } else {
                resolve();
              }
            });
          });
        });
      });
    });

    db.on('error', (err) => {
      console.error('❌ Database error:', err);
      reject(err);
    });
  });
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initDatabase()
    .then(() => {
      console.log('✅ Database initialization complete');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Database initialization failed:', err);
      process.exit(1);
    });
}

export default initDatabase;
