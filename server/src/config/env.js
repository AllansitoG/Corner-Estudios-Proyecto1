require("dotenv").config();

if (!process.env.PORT) {
  throw new Error("El puerto no está definido");
}

const config = {
  port: Number(process.env.PORT),
  nodeEnv: process.env.NODE_ENV || "development"
};

module.exports = config;