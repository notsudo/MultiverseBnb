const { start, stop, client, models } = require("./helpers");
const test = require("node:test");
const assert = require("node:assert/strict");

test.before(start);
test.after(stop);

const newUser = (overrides) => ({
  firstName: "New",
  lastName: "User",
  email: "new@example.test",
  username: "newuser",
  password: "secret123",
  ...overrides,
});

test("health check, security headers and removed routes", async () => {
  const request = client();
  const res = await request("GET", "/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });

  const csp = res.headers.get("content-security-policy");
  assert.match(csp, /script-src 'self';/);
  assert.match(csp, /frame-src https:\/\/www\.openstreetmap\.org/);
  assert.doesNotMatch(csp, /google/);
  assert.equal(res.headers.get("cross-origin-resource-policy"), "cross-origin");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");

  assert.equal((await request("POST", "/api/test", {})).status, 404);
  assert.equal((await request("POST", "/api/map/key", {})).status, 404);
});

// Signup and login limits are separate; signup counts every attempt
test("duplicate signup is a 400 with field errors, then signup is limited", async () => {
  const request = client();
  assert.equal((await request("POST", "/api/users", newUser())).status, 200);

  const name = await request("POST", "/api/users", newUser({ email: "x@example.test" }));
  assert.equal(name.status, 400);
  assert.ok(name.body.errors.username);

  const email = await request("POST", "/api/users", newUser({ username: "another" }));
  assert.equal(email.status, 400);
  assert.ok(email.body.errors.email);

  for (let attempt = 4; attempt <= 20; attempt++) {
    assert.equal((await request("POST", "/api/users", {})).status, 400);
  }
  const limited = await request(
    "POST",
    "/api/users",
    newUser({ username: "late", email: "late@example.test" })
  );
  assert.equal(limited.status, 429);
  assert.equal(await models.User.count({ where: { username: "late" } }), 0);
});

test("only failed logins count towards the limit", async () => {
  const request = client();
  const login = (password, credential = "demouser") =>
    request("POST", "/api/session", { credential, password });

  for (let attempt = 0; attempt < 25; attempt++) {
    assert.equal((await login("password123")).status, 200);
  }

  const wrongPassword = await login("nope");
  const unknownUser = await login("nope", "nobody");
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownUser.status, 401);
  assert.deepEqual(wrongPassword.body.errors, unknownUser.body.errors);

  for (let attempt = 3; attempt <= 20; attempt++) {
    assert.equal((await login("nope")).status, 401);
  }
  const limited = await login("password123");
  assert.equal(limited.status, 429);
  assert.ok(limited.body.errors.credential);
});
