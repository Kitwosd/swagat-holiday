
const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");
const path = require("path");

// Load .env from the TravelBackend directory
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// Database configuration
console.log("Database configuration:");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD ?? "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",

    logging:
      process.env.NODE_ENV === "development"
        ? console.log
        : false,

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },

    define: {
      timestamps: true,
      underscored: false,
    },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();

    console.log(
      "MySQL Database connected successfully via Sequelize."
    );
  } catch (error) {
    console.error(
      "Unable to connect to MySQL database:",
      error.message
    );

    throw error;
  }
};

module.exports = {
  sequelize,
  connectDB,
};
