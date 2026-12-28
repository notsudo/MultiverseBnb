"use strict";

const { Op } = require("sequelize");

const table = (tableName) => ({
  tableName,
  ...(process.env.NODE_ENV === "production" && { schema: process.env.SCHEMA }),
});

// Seeded photos whose hosts deleted them or block hotlinking.
const deadImages = [
  "https://upload.wikimedia.org/wikipedia/en/3/37/Batcave-Batman1.png",
  "https://na.rdcpix.com/625946635/a545dc497c1d4e1385851ca5e12f5a14w-c0rd-w832_h468_r4_q80.jpg",
  "https://e0.pxfuel.com/wallpapers/390/958/desktop-wallpaper-artstation-stark-tower-the-avengers-fan-art-binh-le.jpg",
  "https://pm1.aminoapps.com/7773/cedf7f2e71046c56843a6c15e2293e7d6394137br1-2048-852v2_hq.jpg",
  "https://m.media-amazon.com/images/M/MV5BNjk3YWQzZTAtYTkxZi00Y2VhLWI2NmYtNTE0YjQzZTMyMmZlXkEyXkFqcGdeQXVyMTM5NjAwNjYz._V1_.jpg",
  "https://www.ggrecon.com/media/ytidezbo/fortnite-a-familiar-training-location-how-to-visit.jpg"
];

const newBatCavePreview =
  "https://static1.cbrimages.com/wordpress/wp-content/uploads/2021/05/Batcave-1.jpg";

// Seeded listings with impossible coordinates, typos or cut-off descriptions.
const listings = [
  {
    "address": "123 Park Lane",
    "from": {
      "lat": 37.7749,
      "lng": -118.2437,
      "state": "CartoonNetwork",
      "description": "The Regular Show"
    },
    "to": {
      "lat": 37.7694,
      "lng": -122.4862,
      "state": "Cartoon Network",
      "description": "The groundskeepers' house at the edge of the park. Your hosts are meant to be raking leaves, so expect arcade games, loud music and at least one cosmic emergency before breakfast."
    }
  },
  {
    "address": "9809 Margo Street SW",
    "from": {
      "city": " Albuquerque",
      "lat": 48.7989,
      "lng": -169.2697,
      "description": "i am the danger"
    },
    "to": {
      "city": "Albuquerque",
      "lat": 35.1261,
      "lng": -106.5365,
      "description": "A quiet ranch house with a pool and a two-car garage. Great desert sunsets. Please don't throw pizza on the roof, and don't ask what's in the crawl space."
    }
  },
  {
    "address": "555 Avengers Avenue",
    "from": {
      "lat": 34.0522,
      "lng": -118.2437,
      "state": "NewYork",
      "description": "Stark Tower is a famous bu ."
    },
    "to": {
      "lat": 40.7536,
      "lng": -73.9787,
      "state": "New York",
      "description": "Penthouse stay above Midtown with a landing pad, a very talkative smart-home system and skyline views from every floor. Repairs are ongoing."
    }
  },
  {
    "address": "12 Cartoon Lane",
    "from": {
      "lat": 35.679,
      "lng": 70.3459,
      "state": "CartoonNetwork",
      "description": "The Amazing World of Gumball house is a ."
    },
    "to": {
      "lat": 38.1041,
      "lng": -122.2566,
      "state": "Cartoon Network",
      "description": "A cosy family home on a street where the neighbours include a T. rex and a slice of toast. Three kids, one goldfish, endless noise."
    }
  },
  {
    "address": "124 Island Dr",
    "from": {
      "lat": 88.9832,
      "lng": 46.3455,
      "city": "Dragonball",
      "description": "Warriors are made here!"
    },
    "to": {
      "lat": 20.7967,
      "lng": -156.3319,
      "city": "Tiny Island",
      "description": "A little pink house alone on its own island. Morning swims, turtle-shell workouts and no neighbours for a hundred miles. Warriors are made here."
    }
  },
  {
    "address": "112 Unknown st",
    "from": {
      "lat": 30.13545,
      "lng": 45.78989,
      "address": "112 Unknown st",
      "description": "The Bat Cave is Batmans."
    },
    "to": {
      "lat": 39.4572,
      "lng": -74.7229,
      "address": "112 Unknown St",
      "description": "Sleep underneath the manor. Waterfall entrance, a supercomputer, a turntable for the car and plenty of bats. Best for night owls. The butler does breakfast."
    }
  },
  {
    "address": "124 Conch Street",
    "from": {
      "lat": 39.13545,
      "lng": 48.78989,
      "description": "The Pineapple is Spongebobs."
    },
    "to": {
      "lat": 11.6065,
      "lng": 165.3768,
      "description": "A two-storey pineapple under the sea with a porthole in every room. Self check-in, a snail in residence, and bubbles on tap."
    }
  },
  {
    "address": "742 Evergreen Terrace",
    "from": {
      "lat": 22.13545,
      "lng": 16.78989,
      "state": "Oregonia",
      "description": "I wanna rent out my family home I need a new Skateboard."
    },
    "to": {
      "lat": 44.0462,
      "lng": -123.022,
      "state": "Oregon",
      "description": "I wanna rent out my family home, I need a new skateboard. Comes with a famous couch, a treehouse and a neighbour who will say hi a lot."
    }
  },
  {
    "address": "618 Gopher Road",
    "from": {
      "lat": 78.13545,
      "lng": 16.78989
    },
    "to": {
      "lat": 44.8429,
      "lng": -121.2325
    }
  },
  {
    "address": "120 Conch Street",
    "from": {
      "lat": 56.13545,
      "lng": 19.78989
    },
    "to": {
      "lat": 11.6098,
      "lng": 165.3811
    }
  },
  {
    "address": "120 Zim Base",
    "from": {
      "lat": 23.13545,
      "lng": 81.78989
    },
    "to": {
      "lat": 41.5894,
      "lng": -88.0578
    }
  },
  {
    "address": "10925 Beach City",
    "from": {
      "lat": 43.13545,
      "lng": 22.78989
    },
    "to": {
      "lat": 38.4496,
      "lng": -75.0535
    }
  },
  {
    "address": "671 Lincoln Avenue",
    "from": {
      "lat": 92.13545,
      "lng": 72.78989,
      "name": "Home alone House"
    },
    "to": {
      "lat": 42.1097,
      "lng": -87.7337,
      "name": "Home Alone House"
    }
  },
  {
    "address": "123 Titan Way",
    "from": {
      "lat": 45.13545,
      "lng": 72.78989,
      "state": "Illinois"
    },
    "to": {
      "lat": 37.8199,
      "lng": -122.4186,
      "state": "California"
    }
  },
  {
    "address": "133 Packer st",
    "from": {
      "lat": 36.13545,
      "lng": 43.78989,
      "address": "133 Packer st"
    },
    "to": {
      "lat": 39.2247,
      "lng": -106.0021,
      "address": "133 Packer St"
    }
  },
  {
    "address": "133 Enchanted Grove",
    "from": {
      "lat": 36.13545,
      "lng": 43.78989,
      "city": "Land of ooo",
      "state": "Tree",
      "country": "Earth AdventureTime",
      "name": " Fin and Jack's Treehouse",
      "description": "A whimsical haven perched in a tree the land of Ooo is filled with charm and wonde."
    },
    "to": {
      "lat": 36.2704,
      "lng": -95.8547,
      "city": "Land of Ooo",
      "state": "Grasslands",
      "country": "Ooo",
      "name": "Finn and Jake's Treehouse",
      "description": "A whimsical treehouse high above the grasslands of Ooo, packed with treasure, secret ladders and leftover bacon pancakes."
    }
  }
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Data repair for databases seeded before this date. A fresh database is empty
  // here and gets the corrected seeds instead.
  async up(queryInterface) {
    // Only the seeded listings: other hosts may use the same public links.
    const seeded = await queryInterface.select(null, table("Spots"), {
      where: { address: { [Op.in]: listings.map(({ address }) => address) } },
    });
    const batCave = seeded.filter(({ address }) => address === "112 Unknown st");
    await queryInterface.bulkDelete(table("SpotImages"), {
      url: { [Op.in]: deadImages },
      spotId: { [Op.in]: seeded.map(({ id }) => id) },
    });
    await queryInterface.bulkUpdate(
      table("SpotImages"),
      { preview: true },
      { url: newBatCavePreview, spotId: { [Op.in]: batCave.map(({ id }) => id) } }
    );
    for (const { address, from, to } of listings) {
      // Match each old value so anything an owner has edited is left alone.
      // address identifies the row, so it changes last.
      const columns = Object.keys(to).sort((a) => (a === "address" ? 1 : -1));
      for (const column of columns) {
        await queryInterface.bulkUpdate(
          table("Spots"),
          { [column]: to[column] },
          { address, [column]: from[column] }
        );
      }
    }
  },

  // The removed links are dead, so there is nothing worth restoring.
  async down() {},
};
