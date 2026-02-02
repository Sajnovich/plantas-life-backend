const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

// RUTA: POST /api/auth/register
// Nota: Aquí solo ponemos "/register" porque "/api/auth" ya está en server.js
router.post("/register", async (req, res) => {
  try {
    console.log("Intento de registro:", req.body); // Verás los datos en la terminal

    const { name, email, password } = req.body;

    // Validación básica
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Faltan datos." });
    }

    // Verificar si existe
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: "El email ya está registrado." });
    }

    // Crear usuario
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash,
      role: "user"
    });

    // Crear token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secreto",
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Usuario registrado con éxito",
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });

  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ message: "Error interno del servidor." });
  }
});

// RUTA: POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secreto",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login exitoso",
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });

  } catch (error) {
    res.status(500).json({ message: "Error en login." });
  }
});

module.exports = router;