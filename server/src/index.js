const express = require("express");
const cors = require("cors");
const config = require("./config/env");
const taskRoutes = require("./routes/task.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", env: config.nodeEnv });
});

app.use("/api/v1/tasks", taskRoutes);

app.use((err, req, res, next) => {
  if (err.message === "NOT_FOUND") {
    return res.status(404).json({ error: "Tarea no encontrada." });
  }

  console.error("Error no controlado:", err);
  return res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(config.port, () => {
  console.log(`Servidor TaskFlow escuchando en http://localhost:${config.port}`);
});