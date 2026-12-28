const { stop, start, models, sequelizeCli, spotBody } = require("./helpers");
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

test("the photo repair only touches the seeded listings", async () => {
  const { Spot, SpotImage } = models;
  const dead = "https://upload.wikimedia.org/wikipedia/en/3/37/Batcave-Batman1.png";
  const batPhoto = "https://static1.cbrimages.com/wordpress/wp-content/uploads/2021/05/Batcave-1.jpg";
  const cave = await Spot.findOne({ where: { name: "Bat Cave" } });
  const other = await Spot.create({ ...spotBody(), ownerId: cave.ownerId });
  await cave.update({ address: "112 Unknown st" });
  await SpotImage.destroy({ where: { spotId: cave.id } });
  for (const spotId of [cave.id, other.id]) {
    await SpotImage.bulkCreate([
      { spotId, url: dead, preview: true },
      { spotId, url: batPhoto, preview: false },
    ]);
  }

  sequelizeCli("db:migrate:undo", "--name", "20261226000000-repair-seeded-listings.js");
  sequelizeCli("db:migrate");

  const photos = async (spotId) =>
    (await SpotImage.findAll({ where: { spotId }, order: [["id", "ASC"]] })).map((i) => [i.url, i.preview]);
  assert.deepEqual(await photos(cave.id), [[batPhoto, true]]);
  assert.deepEqual(await photos(other.id), [[dead, true], [batPhoto, false]]);
});
