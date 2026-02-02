const { Sequelize } = require("sequelize");

const {
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASS
} = process.env;

const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
  host: DB_HOST,
  port: Number(DB_PORT || 3307),
  dialect: "mysql",
  logging: false,
  define: {
    underscored: true
  }
});

module.exports = { sequelize };
