import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";
import "dotenv/config";

// Correct: Pool with capital P
const { Pool } = pg;

const pgPool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const PgStore = connectPgSimple(session);

const sessionMiddleware = session({
  store: new PgStore({
    pool: pgPool,
    tableName: "sessions",
    createTableIfMissing: true,
  }),

  name: "sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24,
  },
});

export const closeSessionPool = async () => {
  await pgPool.end();
};

export default sessionMiddleware;
