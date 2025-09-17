require("dotenv").config();
const express = require("express");
const { sequelize } = require("./models");

const routes = require("./routes");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());
// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

//  Define your routes here
app.use("/api", routes);

// error handling middleware here
app.use(notFoundHandler);
app.use(errorHandler);

const bootstrap = async () => {
  await sequelize.authenticate();
  console.log("Database connected");

  //   await sequelize.sync({ alter: true }); // Uncomment to sync models with DB (DONT USE IN PRODUCTION)

  app.listen(process.env.PORT, () => {
    console.log(`Server started on http://localhost:${process.env.PORT}`);
  });
};

bootstrap();
