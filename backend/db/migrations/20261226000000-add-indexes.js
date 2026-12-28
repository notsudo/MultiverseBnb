"use strict";

/** @type {import('sequelize-cli').Migration} */

let options = {};
if (process.env.NODE_ENV === "production") {
  options.schema = process.env.SCHEMA; // define your schema in options object
}

const indexes = [
  ["Bookings", ["spotId", "startDate"]],
  ["Bookings", ["userId"]],
  ["Reviews", ["spotId"]],
  ["Reviews", ["userId"]],
  ["SpotImages", ["spotId"]],
  ["Spots", ["ownerId"]],
  ["ReviewImages", ["reviewId"]],
];

const table = (tableName) => ({ tableName, ...options });
const indexName = (tableName, fields) => `${tableName}_${fields.join("_")}`;

module.exports = {
  async up(queryInterface) {
    for (const [tableName, fields] of indexes) {
      await queryInterface.addIndex(table(tableName), fields, {
        name: indexName(tableName, fields),
      });
    }
  },

  async down(queryInterface) {
    for (const [tableName, fields] of indexes) {
      const name = indexName(tableName, fields);
      // DROP INDEX ignores the table, so the schema has to be part of the name
      await queryInterface.removeIndex(
        table(tableName),
        options.schema ? `${options.schema}.${name}` : name
      );
    }
  },
};
