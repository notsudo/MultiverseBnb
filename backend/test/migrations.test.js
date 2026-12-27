const { stop, start, models, sequelizeCli } = require("./helpers");
const test = require("node:test");
const assert = require("node:assert/strict");

test.before(start);
test.after(stop);

const indexes = async () => {
  const [rows] = await models.sequelize.query(
    "SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%'"
  );
  return rows.map((row) => row.name);
};

test("the index migration can be undone and re-applied", async () => {
  const expected = [
    "Bookings_spotId_startDate",
    "Bookings_userId",
    "Reviews_spotId",
    "Reviews_userId",
    "SpotImages_spotId",
    "Spots_ownerId",
    "ReviewImages_reviewId",
  ];
  const added = async () =>
    (await indexes()).filter((name) => expected.includes(name)).length;

  assert.equal(await added(), expected.length);
  sequelizeCli("db:migrate:undo", "--name", "20261226000000-add-indexes.js");
  assert.equal(await added(), 0);
  sequelizeCli("db:migrate");
  assert.equal(await added(), expected.length);
});
