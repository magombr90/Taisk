import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_ROOT_PASSWORD,
  DB_NAME,
} = process.env;

// Pool principal para uso nas rotas
export const pool = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PORT) || 3306,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Cria o banco de dados e as tabelas caso não existam
export async function initializeDatabase() {
  // Conexão com root para criar o banco
  const rootConn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT) || 3306,
    user: 'root',
    password: DB_ROOT_PASSWORD,
  });

  try {
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await rootConn.query(
      `GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'%'`
    );
    await rootConn.query('FLUSH PRIVILEGES');
    console.log(`[DB] Banco "${DB_NAME}" verificado/criado com sucesso`);
  } finally {
    await rootConn.end();
  }

  // Criação das tabelas usando o pool do usuário (já aponta para o banco)
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id         VARCHAR(36)  NOT NULL PRIMARY KEY,
        name       VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS sectors (
        id         VARCHAR(36)  NOT NULL PRIMARY KEY,
        company_id VARCHAR(36)  NOT NULL,
        name       VARCHAR(255) NOT NULL,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id         VARCHAR(36)  NOT NULL PRIMARY KEY,
        company_id VARCHAR(36)  NOT NULL,
        sector_id  VARCHAR(36)  NOT NULL,
        name       VARCHAR(255) NOT NULL,
        email      VARCHAR(255) NOT NULL UNIQUE,
        role       ENUM('admin','master','user') NOT NULL DEFAULT 'user',
        avatar     VARCHAR(500) DEFAULT NULL,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
        FOREIGN KEY (sector_id)  REFERENCES sectors(id)  ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id          VARCHAR(36)   NOT NULL PRIMARY KEY,
        company_id  VARCHAR(36)   NOT NULL,
        sector_id   VARCHAR(36)   NOT NULL,
        title       VARCHAR(500)  NOT NULL,
        description TEXT          NOT NULL DEFAULT '',
        status      VARCHAR(100)  NOT NULL DEFAULT 'backlog',
        priority    ENUM('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
        due_date    DATE          NOT NULL,
        created_by  VARCHAR(36)   NOT NULL,
        assigned_to VARCHAR(36)   NOT NULL,
        created_at  DATE          NOT NULL,
        updated_at  DATE          NOT NULL,
        FOREIGN KEY (company_id)  REFERENCES companies(id) ON DELETE CASCADE,
        FOREIGN KEY (sector_id)   REFERENCES sectors(id)   ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Migra tasks.status de ENUM para VARCHAR se necessário
    const [statusCols] = await conn.query(`SHOW COLUMNS FROM tasks LIKE 'status'`);
    if (statusCols.length > 0 && statusCols[0].Type.toLowerCase().startsWith('enum')) {
      await conn.query(`ALTER TABLE tasks MODIFY COLUMN status VARCHAR(100) NOT NULL DEFAULT 'backlog'`);
      console.log('[DB] Migrado tasks.status de ENUM para VARCHAR');
    }

    await conn.query(`
      CREATE TABLE IF NOT EXISTS kanban_columns (
        id        VARCHAR(36)  NOT NULL PRIMARY KEY,
        key_name  VARCHAR(100) NOT NULL UNIQUE,
        label     VARCHAR(255) NOT NULL,
        color     VARCHAR(50)  NOT NULL DEFAULT '#94a3b8',
        position  INT          NOT NULL DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('[DB] Tabelas verificadas/criadas com sucesso');
  } finally {
    conn.release();
  }
}
