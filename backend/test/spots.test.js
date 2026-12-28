const { start, stop, client, login, spotBody, createSpot, models } = require("./helpers");
const test = require("node:test");
const assert = require("node:assert/strict");

const { Spot, SpotImage, Review, ReviewImage } = models;
let owner, guest, other, third;

test.before(async () => {
  await start();
  owner = await login("demouser");
  guest = await login("Heisenberg");
  other = await login("Ironman");
  third = await login("Kakarot");
});
test.after(stop);

const review = (request, spot, stars, text = "Nice place to stay") =>
  request("POST", `/api/spots/${spot.id}/reviews`, { review: text, stars });
const image = (request, spot, url, preview = false) =>
  request("POST", `/api/spots/${spot.id}/images`, { url, preview });

test("invalid spots are rejected and nothing is written", async (t) => {
  const spot = await createSpot(owner, { name: "Untouched" });
  const count = await Spot.count();
  const cases = {
    address: [{ address: "" }, { address: "a".repeat(256) }],
    name: [{ name: "" }, { name: "   " }, { name: undefined }, { name: "n".repeat(51) }],
    description: [{ description: "" }, { description: "d".repeat(256) }],
    lat: [{ lat: 91 }, { lat: -91 }, { lat: "north" }],
    lng: [{ lng: 181 }, { lng: -181 }],
    price: [{ price: 0 }, { price: -5 }, { price: "free" }, { price: undefined }],
  };
  for (const [field, bodies] of Object.entries(cases)) {
    await t.test(field, async () => {
      for (const body of bodies) {
        for (const res of [
          await owner("POST", "/api/spots", spotBody(body)),
          await owner("PUT", `/api/spots/${spot.id}`, spotBody(body)),
        ]) {
          assert.equal(res.status, 400, JSON.stringify(body));
          assert.ok(res.body.errors[field], JSON.stringify(body));
        }
      }
    });
  }
  assert.equal(await Spot.count(), count);
  assert.equal((await Spot.findByPk(spot.id)).name, "Untouched");
});

test("auth is checked before validation", async () => {
  const res = await client()("POST", "/api/spots", {});
  assert.equal(res.status, 401);
});

test("image urls must be http(s) or under /images/", async () => {
  const spot = await createSpot(owner);
  const created = (await review(guest, spot, 5)).body;
  const reviewImage = (url) =>
    guest("POST", `/api/reviews/${created.id}/images`, { url });

  for (const url of [undefined, "", "a.png", "javascript:alert(1)", "//evil.test/a.png", "/etc/a.png"]) {
    for (const res of [await image(owner, spot, url), await reviewImage(url)]) {
      assert.equal(res.status, 400, String(url));
      assert.ok(res.body.errors.url);
    }
  }
  assert.equal(await SpotImage.count({ where: { spotId: spot.id } }), 0);
  assert.equal(await ReviewImage.count({ where: { reviewId: created.id } }), 0);

  for (const url of ["/images/a.jpg", "https://example.test/a.jpg"]) {
    assert.equal((await image(owner, spot, url)).status, 200);
    assert.equal((await reviewImage(url)).status, 200);
  }
});

test("min and max filters apply together, in id order", async () => {
  const spots = [];
  for (const [lat, lng, price] of [
    [80, 170, 4000],
    [81, 171, 5500],
    [82, 172, 7000],
  ]) {
    spots.push(await createSpot(owner, { lat, lng, price }));
  }
  const ids = async (query) =>
    (await client()("GET", `/api/spots?${query}`)).body.Spots.map((s) => s.id);
  const [low, mid, high] = spots.map((s) => s.id);

  assert.deepEqual(await ids("minPrice=5000&maxPrice=6000"), [mid]);
  assert.deepEqual(await ids("minLat=80.5&maxLat=81.5"), [mid]);
  assert.deepEqual(await ids("minLng=170.5&maxLng=171.5"), [mid]);
  assert.deepEqual(await ids("minPrice=3999"), [low, mid, high]);
  assert.deepEqual(await ids("minLat=79&size=2&page=2"), [high]);

  for (const query of ["minPrice=-1", "maxPrice=-1", "minLat=x", "size=21", "page=0"]) {
    assert.equal((await client()("GET", `/api/spots?${query}`)).status, 400, query);
  }
});

test("averages and preview images in both list endpoints", async () => {
  const rated = await createSpot(owner, { price: 90001 });
  const unrated = await createSpot(owner, { price: 90002 });
  await image(owner, rated, "/images/other.jpg");
  await image(owner, rated, "/images/preview.jpg", true);
  await review(guest, rated, 5);
  await review(other, rated, 4);
  await review(third, rated, 2);

  const all = (await client()("GET", "/api/spots?minPrice=90001&maxPrice=90002")).body;
  const mine = (await owner("GET", "/api/spots/current")).body;

  for (const { Spots } of [all, mine]) {
    const found = Spots.filter((s) => s.id === rated.id);
    assert.equal(found.length, 1);
    assert.ok(Math.abs(found[0].avgRating - 11 / 3) < 1e-9);
    assert.equal(typeof found[0].avgRating, "number");
    assert.equal(found[0].previewImage, "/images/preview.jpg");
    assert.equal(Spots.find((s) => s.id === unrated.id).avgRating, 0);
  }
  assert.equal(all.page, 1);
  assert.equal(all.size, 20);
  assert.equal(mine.Spots.find((s) => s.id === unrated.id).previewImage, null);
});

test("review text is validated and editing returns 200", async () => {
  const spot = await createSpot(owner);
  for (const text of [undefined, "", "r".repeat(256)]) {
    const res = await guest("POST", `/api/spots/${spot.id}/reviews`, { review: text, stars: 3 });
    assert.equal(res.status, 400);
    assert.match(res.body.errors.review, /255/);
  }
  assert.equal(await Review.count({ where: { spotId: spot.id } }), 0);

  const created = (await review(guest, spot, 3, "r".repeat(255))).body;
  const put = (text) =>
    guest("PUT", `/api/reviews/${created.id}`, { review: text, stars: 4 });
  assert.equal((await put("r".repeat(256))).status, 400);
  const res = await put("Better than I remembered");
  assert.equal(res.status, 200);
  assert.equal(res.body.review, "Better than I remembered");
});

test("failed deletes are reported as 500, not success", async (t) => {
  const spot = await createSpot(owner);
  const created = (await review(guest, spot, 3)).body;
  const added = (
    await guest("POST", `/api/reviews/${created.id}/images`, { url: "/images/a.jpg" })
  ).body;

  for (const [model, url] of [
    [ReviewImage, `/api/review-images/${added.id}`],
    [Review, `/api/reviews/${created.id}`],
  ]) {
    const mock = t.mock.method(model.prototype, "destroy", async () => {
      throw new Error("database is down");
    });
    assert.equal((await guest("DELETE", url)).status, 500);
    mock.mock.restore();
  }

  assert.equal((await guest("DELETE", `/api/reviews/${created.id}`)).status, 200);
  assert.equal(await Review.findByPk(created.id), null);
  assert.equal(await ReviewImage.findByPk(added.id), null);
});

test("you cannot change what belongs to someone else", async () => {
  const spot = await createSpot(owner, { name: "Mine" });
  const spotImage = (await image(owner, spot, "/images/a.jpg")).body;
  const created = (await review(guest, spot, 5, "My honest review")).body;
  const added = (
    await guest("POST", `/api/reviews/${created.id}/images`, { url: "/images/a.jpg" })
  ).body;

  const attempts = [
    ["PUT", `/api/spots/${spot.id}`, spotBody({ name: "Stolen" }), 403],
    ["DELETE", `/api/spots/${spot.id}`, undefined, 403],
    ["POST", `/api/spots/${spot.id}/images`, { url: "/images/b.jpg", preview: true }, 404],
    ["DELETE", `/api/spot-images/${spotImage.id}`, undefined, 403],
    ["PUT", `/api/reviews/${created.id}`, { review: "Stolen", stars: 1 }, 403],
    ["DELETE", `/api/reviews/${created.id}`, undefined, 403],
    ["POST", `/api/reviews/${created.id}/images`, { url: "/images/b.jpg" }, 403],
    ["DELETE", `/api/review-images/${added.id}`, undefined, 403],
  ];
  const anon = client();
  for (const [method, url, body, status] of attempts) {
    assert.equal((await other(method, url, body)).status, status, `${method} ${url}`);
    assert.equal((await anon(method, url, body)).status, 401, `${method} ${url}`);
  }

  assert.equal((await Spot.findByPk(spot.id)).name, "Mine");
  assert.equal((await Review.findByPk(created.id)).review, "My honest review");
  assert.equal(await SpotImage.count({ where: { spotId: spot.id } }), 1);
  assert.equal(await ReviewImage.count({ where: { reviewId: created.id } }), 1);
});

test("a second listing at the same address is a 400 on the address field", async () => {
  const host = await login("Ironman");
  const spot = await createSpot(host);
  const res = await host("POST", "/api/spots", spotBody({ address: spot.address }));
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.address);
});

test("a listing and its photos are saved together or not at all", async () => {
  const host = await login("Ironman");
  const urls = ["https://example.com/a.png", "https://example.com/b.png"];
  const good = await host("POST", "/api/spots", spotBody({ imageUrls: urls }));
  assert.equal(good.status, 201);
  const { body } = await host("GET", `/api/spots/${good.body.id}`);
  assert.deepEqual(body.SpotImages.map((i) => [i.url, i.preview]), [[urls[0], true], [urls[1], false]]);

  const before = await Spot.count();
  const bad = await host("POST", "/api/spots", spotBody({ imageUrls: [urls[0], "nope"] }));
  assert.equal(bad.status, 400);

  const address = spotBody().address;
  const original = SpotImage.bulkCreate;
  SpotImage.bulkCreate = async () => { throw new Error("photo failed"); };
  const failed = await host("POST", "/api/spots", spotBody({ address, imageUrls: urls })).finally(() => {
    SpotImage.bulkCreate = original;
  });
  assert.equal(failed.status, 500);
  assert.equal(await Spot.count(), before);
});
