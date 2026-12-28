// Boots the real app on a throwaway SQLite file. Require this before anything
// that loads the app or the models: the env has to be set first.
const { execFileSync } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "multiversebnb-"));
Object.assign(process.env, {
  NODE_ENV: "test",
  DB_FILE: path.join(dir, "test.db"),
  JWT_SECRET: "test-secret",
  JWT_EXPIRES_IN: "3600",
});

const sequelizeCli = (...args) =>
  execFileSync(
    process.execPath,
    [require.resolve("sequelize-cli/lib/sequelize"), ...args],
    { cwd: path.join(__dirname, ".."), env: process.env, stdio: "pipe" }
  );

sequelizeCli("db:migrate");
sequelizeCli("db:seed:all");

const app = require("../app");
const models = require("../db/models");

let server;
let base;

const start = async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = `http://127.0.0.1:${server.address().port}`;
};

const stop = async () => {
  server.closeAllConnections();
  server.close();
  await models.sequelize.close();
  fs.rmSync(dir, { recursive: true, force: true });
};

// A browser-like client with its own cookie jar and CSRF token
const client = () => {
  const jar = new Map();

  const request = async (method, url, body) => {
    if (method !== "GET" && !jar.has("XSRF-TOKEN")) {
      await request("GET", "/api/csrf/restore");
    }
    const res = await fetch(base + url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "XSRF-Token": jar.get("XSRF-TOKEN") ?? "",
        Cookie: [...jar].map(([name, value]) => `${name}=${value}`).join("; "),
      },
      body: body && JSON.stringify(body),
    });
    for (const cookie of res.headers.getSetCookie()) {
      const [pair] = cookie.split(";");
      const split = pair.indexOf("=");
      jar.set(pair.slice(0, split), pair.slice(split + 1));
    }
    const text = await res.text();
    return {
      status: res.status,
      headers: res.headers,
      body: text.startsWith("{") ? JSON.parse(text) : text,
    };
  };

  return request;
};

// Seeded accounts, see db/seeders/*demo-user.js
const PASSWORDS = {
  demouser: "password123",
  Heisenberg: "password1",
  Ironman: "password2",
  Kakarot: "password3",
};

const login = async (username) => {
  const request = client();
  const res = await request("POST", "/api/session", {
    credential: username,
    password: PASSWORDS[username],
  });
  if (res.status !== 200) throw new Error(`login failed for ${username}`);
  return request;
};

let spotNumber = 0;
const spotBody = (overrides) => ({
  address: `${++spotNumber} Test Lane`,
  city: "Testville",
  state: "TS",
  country: "Testland",
  lat: 10,
  lng: 20,
  name: "Test spot",
  description: "A spot made by the tests",
  price: 100,
  ...overrides,
});

const createSpot = async (request, overrides) => {
  const res = await request("POST", "/api/spots", spotBody(overrides));
  if (res.status !== 201) throw new Error(JSON.stringify(res.body));
  return res.body;
};

// "YYYY-MM-DD", n days after a date a month from now
const day = (n) =>
  new Date(Date.now() + (n + 30) * 86400000).toISOString().slice(0, 10);

module.exports = {
  start,
  stop,
  client,
  login,
  spotBody,
  createSpot,
  day,
  models,
  sequelizeCli,
};
