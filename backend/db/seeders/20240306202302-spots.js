"use strict";

let options = {};
if (process.env.NODE_ENV === "production") {
  options.schema = process.env.SCHEMA; // define your schema in options object
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    options.tableName = "Spots";
    await queryInterface.bulkInsert(
      options,
      [
        {
          ownerId: 5,
          address: "123 Park Lane",
          city: "Elmore",
          state: "Cartoon Network",
          country: "United States",
          lat: 37.7694,
          lng: -122.4862,
          name: "Regular Show House",
          description: "The groundskeepers' house at the edge of the park. Your hosts are meant to be raking leaves, so expect arcade games, loud music and at least one cosmic emergency before breakfast.",
          price: 300.0,
        },
        {
          ownerId: 1,
          address: "9809 Margo Street SW",
          city: "Albuquerque",
          state: "New Mexico",
          country: "United States",
          lat: 35.1261,
          lng: -106.5365,
          name: "Breaking Bad House",
          description: "A quiet ranch house with a pool and a two-car garage. Great desert sunsets. Please don't throw pizza on the roof, and don't ask what's in the crawl space.",
          price: 120.0,
        },
        {
          ownerId: 2,
          address: "555 Avengers Avenue",
          city: "New York City",
          state: "New York",
          country: "United States",
          lat: 40.7536,
          lng: -73.9787,
          name: "Stark Tower",
          description: "Penthouse stay above Midtown with a landing pad, a very talkative smart-home system and skyline views from every floor. Repairs are ongoing.",
          price: 590.0,
        },
        {
          ownerId: 6,
          address: "12 Cartoon Lane",
          city: "Elmore",
          state: "Cartoon Network",
          country: "United States",
          lat: 38.1041,
          lng: -122.2566,
          name: "Amazing World of Gumball House",
          description: "A cosy family home on a street where the neighbours include a T. rex and a slice of toast. Three kids, one goldfish, endless noise.",
          price: 599.99,
        },
        {
          ownerId: 3,
          address: "124 Island Dr",
          city: "Tiny Island",
          state: "Hawaii",
          country: "United States",
          lat: 20.7967,
          lng: -156.3319,
          name: "Kame House",
          description: "A little pink house alone on its own island. Morning swims, turtle-shell workouts and no neighbours for a hundred miles. Warriors are made here.",
          price: 189.99,
        },
        {
          ownerId: 3,
          address: "112 Unknown St",
          city: "Gotham",
          state: "New Jersey",
          country: "United States",
          lat: 39.4572,
          lng: -74.7229,
          name: "Bat Cave",
          description: "Sleep underneath the manor. Waterfall entrance, a supercomputer, a turntable for the car and plenty of bats. Best for night owls. The butler does breakfast.",
          price: 20.99,
        },
        {
          ownerId: 7,
          address: "124 Conch Street",
          city: "Bikini Bottom",
          state: "Pacific Ocean",
          country: "United States",
          lat: 11.6065,
          lng: 165.3768,
          name: "The Pineapple",
          description: "A two-storey pineapple under the sea with a porthole in every room. Self check-in, a snail in residence, and bubbles on tap.",
          price: 1.99,
        },
        {
          ownerId: 11,
          address: "742 Evergreen Terrace",
          city: "Springfield",
          state: "Oregon",
          country: "United States",
          lat: 44.0462,
          lng: -123.022,
          name: "The Simpson Family Home",
          description:
            "I wanna rent out my family home, I need a new skateboard. Comes with a famous couch, a treehouse and a neighbour who will say hi a lot.",
          price: 999.99,
        },
        {
          ownerId: 24,
          address: "618 Gopher Road",
          city: "Gravity Falls",
          state: "Oregon",
          country: "United States",
          lat: 44.8429,
          lng: -121.2325,
          name: "The Mystery Shack",
          description:
"Quirky and eccentric, the Mystery Shack is a supernatural emporium located in Gravity Falls, where the weird and mysterious come alive.",
          price: 200.99,
        },
        {
          ownerId: 8,
          address: "120 Conch Street",
          city: "Bikini Bottom",
          state: "Pacific Ocean",
          country: "United States",
          lat: 11.6098,
          lng: 165.3811,
          name: "Rock",
          description:
          "Patrick's rock-shaped home, a simple abode under a large boulder, exudes carefree charm in Bikini Bottom's aquatic neighborhood.",
          price: 130.0,
        },
        {
          ownerId: 23,
          address: "120 Zim Base",
          city: "Devastis",
          state: "Unknown Planet",
          country: "United States",
          lat: 41.5894,
          lng: -88.0578,
          name: "Zim's Base",
          description:
          "Invader Zim's home is a spooky, dark, and mysterious place, filled with a variety of gadgets and devices.",
          price: 90.0,
        },
        {
          ownerId: 21,
          address: "10925 Beach City",
          city: "Delmarva",
          state: "Unknown",
          country: "United States",
          lat: 38.4496,
          lng: -75.0535,
          name: "The Crystal Temple",
          description:
          "A magical haven for Steven and his friends its vibrant design reflects the gem-based characters who reside there.",
          price: 100.0,
        },
        {
          ownerId: 19,
          address: "671 Lincoln Avenue",
          city: "Winnetka",
          state: "Illinois",
          country: "United States",
          lat: 42.1097,
          lng: -87.7337,
          name: "Home Alone House",
          description:
          "The Home Alone house is a charming two-story red-brick residence known for its iconic appearance in the holiday film.",
          price: 100.0,
        },
        {
          ownerId: 22,
          address: "123 Titan Way",
          city: "Jump City",
          state: "California",
          country: "United States",
          lat: 37.8199,
          lng: -122.4186,
          name: "Teen Titans Tower",
          description:
          "A futuristic skyscraper which is the central hub for the superhero team the teen titans.",
          price: 78.0,
        },
        {
          ownerId: 16,
          address: "133 Packer St",
          city: "South Park",
          state: "Colorado",
          country: "United States",
          lat: 39.2247,
          lng: -106.0021,
          name: "South Park Homes",
          description:
          "Home to the south park crew known for its green exterior and distinct appearance.",
          price: 65.0,
        },
        {
          ownerId: 20,
          address: "133 Enchanted Grove",
          city: "Land of Ooo",
          state: "Grasslands",
          country: "Ooo",
          lat: 36.2704,
          lng: -95.8547,
          name: "Finn and Jake's Treehouse",
          description:
          "A whimsical treehouse high above the grasslands of Ooo, packed with treasure, secret ladders and leftover bacon pancakes.",
          price: 28.0,
        },
      ],
      {}
    );
  },
  async down(queryInterface, Sequelize) {
    options.tableName = "Spots";
    const Op = Sequelize.Op;
    await queryInterface.bulkDelete(
      options,
      {
        ownerId: { [Op.in]: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10 , 11, 12,13,14,15,16] },
      },
      {}
    );
  },
};
