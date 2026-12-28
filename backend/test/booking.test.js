const { start, stop, client, login, createSpot, day, models } = require("./helpers");
const test = require("node:test");
const assert = require("node:assert/strict");

const { Booking } = models;
let owner, guest, other;

test.before(async () => {
  await start();
  owner = await login("demouser");
  guest = await login("Heisenberg");
  other = await login("Ironman");
});
test.after(stop);

const book = (request, spot, from, to) =>
  request("POST", `/api/spots/${spot.id}/bookings`, {
    startDate: from,
    endDate: to,
  });
const edit = (request, id, from, to) =>
  request("PUT", `/api/bookings/${id}`, { startDate: from, endDate: to });
const countFor = (spot) => Booking.count({ where: { spotId: spot.id } });

// All relative to an existing stay from day 10 to day 20
const FREE = {
  before: [1, 4],
  "touching the check-in day": [5, 10],
  "touching the check-out day": [20, 25],
  after: [27, 30],
};
const TAKEN = {
  identical: [10, 20],
  inside: [12, 15],
  surrounding: [8, 22],
  "partial over the start": [7, 12],
  "partial over the end": [18, 23],
};

const assertConflict = (res) => {
  assert.equal(res.status, 403);
  assert.ok(res.body.errors.startDate);
  assert.ok(res.body.errors.endDate);
};

test("overlap rules on create", async (t) => {
  const spot = await createSpot(owner);
  assert.equal((await book(guest, spot, day(10), day(20))).status, 200);

  for (const [name, [from, to]] of Object.entries(TAKEN)) {
    await t.test(`${name} is rejected`, async () => {
      assertConflict(await book(other, spot, day(from), day(to)));
      assert.equal(await countFor(spot), 1);
    });
  }
  for (const [name, [from, to]] of Object.entries(FREE)) {
    await t.test(`${name} is allowed`, async () => {
      const res = await book(other, spot, day(from), day(to));
      assert.equal(res.status, 200);
      assert.equal(res.body.startDate, day(from));
      assert.equal(res.body.endDate, day(to));
    });
  }
});

test("overlap rules on edit", async (t) => {
  const spot = await createSpot(owner);
  await book(guest, spot, day(10), day(20));
  const mine = (await book(other, spot, day(40), day(45))).body;

  for (const [name, [from, to]] of Object.entries(TAKEN)) {
    await t.test(`${name} is rejected`, async () => {
      assertConflict(await edit(other, mine.id, day(from), day(to)));
      const stored = await Booking.findByPk(mine.id);
      assert.equal(new Date(stored.startDate).toISOString().slice(0, 10), day(40));
    });
  }
  for (const [name, [from, to]] of Object.entries(FREE)) {
    await t.test(`${name} is allowed`, async () => {
      const res = await edit(other, mine.id, day(from), day(to));
      assert.equal(res.status, 200);
      assert.equal(res.body.startDate, day(from));
      assert.equal(res.body.endDate, day(to));
    });
  }
  await t.test("a booking does not conflict with itself", async () => {
    assert.equal((await edit(other, mine.id, day(28), day(31))).status, 200);
  });
  await t.test("an edited stay blocks new bookings", async () => {
    assertConflict(await book(guest, spot, day(29), day(30)));
  });
});

test("bad dates are a 400 on create and edit, and nothing is written", async (t) => {
  const spot = await createSpot(owner);
  const mine = (await book(guest, spot, day(10), day(20))).body;
  const before = (await Booking.findByPk(mine.id)).toJSON();

  const cases = [
    ["missing", undefined, undefined, ["startDate", "endDate"]],
    ["garbage", "soon", "later", ["startDate", "endDate"]],
    ["not a real day", "2099-02-30", "2099-03-05", ["startDate"]],
    ["end before start", day(5), day(4), ["endDate"]],
    ["end equal to start", day(5), day(5), ["endDate"]],
  ];
  for (const [name, from, to, fields] of cases) {
    await t.test(name, async () => {
      for (const res of [
        await book(guest, spot, from, to),
        await edit(guest, mine.id, from, to),
      ]) {
        assert.equal(res.status, 400);
        assert.deepEqual(Object.keys(res.body.errors), fields);
      }
    });
  }
  await t.test("past start on create", async () => {
    const res = await book(guest, spot, "2020-01-01", "2020-01-05");
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.startDate);
  });

  assert.equal(await countFor(spot), 1);
  assert.deepEqual((await Booking.findByPk(mine.id)).toJSON(), before);
});

test("simultaneous requests cannot double book", async () => {
  const spot = await createSpot(owner);
  const results = await Promise.all(
    [guest, other, guest, other].map((who) => book(who, spot, day(1), day(5)))
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 403, 403, 403]);
  assert.equal(await countFor(spot), 1);
});

test("booking your own spot is 403, a missing spot is 404", async () => {
  const spot = await createSpot(owner);
  const own = await book(owner, spot, day(1), day(2));
  assert.equal(own.status, 403);
  assert.match(own.body.message, /own spot/);
  assert.equal((await book(owner, { id: 999999 }, day(1), day(2))).status, 404);
});

test("no bookings is an empty list, not an error", async () => {
  const request = await login("Kakarot");
  await Booking.destroy({ where: { userId: 3 } });
  const res = await request("GET", "/api/bookings/current");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { Bookings: [] });
});

test("bookings need a session and belong to their guest", async () => {
  const spot = await createSpot(owner);
  const mine = (await book(guest, spot, day(1), day(5))).body;
  const anon = client();

  assert.equal((await book(anon, spot, day(8), day(9))).status, 401);
  assert.equal((await edit(anon, mine.id, day(8), day(9))).status, 401);
  assert.equal((await anon("DELETE", `/api/bookings/${mine.id}`)).status, 401);
  assert.equal((await anon("GET", "/api/bookings/current")).status, 401);

  assert.equal((await edit(other, mine.id, day(8), day(9))).status, 403);
  assert.equal((await other("DELETE", `/api/bookings/${mine.id}`)).status, 403);
  assert.ok(await Booking.findByPk(mine.id));
});

test("an edit can't move a stay into the past", async () => {
  const host = await login("Ironman");
  const guest = await login("demouser");
  const spot = await createSpot(host);
  const made = await guest("POST", `/api/spots/${spot.id}/bookings`, { startDate: day(0), endDate: day(2) });
  const res = await guest("PUT", `/api/bookings/${made.body.id}`, { startDate: "2020-01-01", endDate: "2020-01-03" });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.startDate);
});
