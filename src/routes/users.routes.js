const express = require("express");
const bcrypt = require("bcryptjs");
const { User } = require("../models");
const { auth } = require("../middleware/auth");
const { isAdmin } = require("../middleware/isAdmin");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Mantenedor de usuarios (solo admin)
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Users]
 *     summary: Listar usuarios
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get("/", auth, isAdmin, async (req, res) => {
  const users = await User.findAll({
    attributes: ["id", "name", "email", "role", "createdAt", "updatedAt"],
    order: [["id", "DESC"]]
  });
  return res.json({ users });
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Obtener usuario por id
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       404: { description: No encontrado }
 */
router.get("/:id", auth, isAdmin, async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: ["id", "name", "email", "role", "createdAt", "updatedAt"]
  });
  if (!user) return res.status(404).json({ message: "Usuario no encontrado." });
  return res.json({ user });
});

/**
 * @swagger
 * /api/users:
 *   post:
 *     tags: [Users]
 *     summary: Crear usuario (admin)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name: { type: string, example: "Nuevo Usuario" }
 *               email: { type: string, example: "nuevo@demo.cl" }
 *               password: { type: string, example: "Password123!" }
 *               role: { type: string, enum: [user, admin], example: "user" }
 *     responses:
 *       201: { description: Creado }
 *       409: { description: Email ya existe }
 */
router.post("/", auth, isAdmin, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "name, email, password y role son requeridos." });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: "Email ya registrado." });

    const password_hash = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password_hash, role });
    return res.status(201).json({
      message: "Usuario creado.",
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    return res.status(500).json({ message: "Error creando usuario.", error: err.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags: [Users]
 *     summary: Actualizar usuario (admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, example: "Nombre Editado" }
 *               email: { type: string, example: "editado@demo.cl" }
 *               password: { type: string, example: "NuevoPass123!" }
 *               role: { type: string, enum: [user, admin], example: "admin" }
 *     responses:
 *       200: { description: OK }
 *       404: { description: No encontrado }
 */
router.put("/:id", auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado." });

    const { name, email, password, role } = req.body;

    if (email && email !== user.email) {
      const exists = await User.findOne({ where: { email } });
      if (exists) return res.status(409).json({ message: "Email ya registrado por otro usuario." });
    }

    if (typeof name === "string") user.name = name;
    if (typeof email === "string") user.email = email;
    if (typeof role === "string") user.role = role;

    if (typeof password === "string" && password.trim().length > 0) {
      user.password_hash = await bcrypt.hash(password, 10);
    }

    await user.save();

    return res.json({
      message: "Usuario actualizado.",
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    return res.status(500).json({ message: "Error actualizando usuario.", error: err.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Eliminar usuario (admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       404: { description: No encontrado }
 */
router.delete("/:id", auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado." });

    // Evitar que el admin se borre a sí mismo (didáctico)
    if (Number(req.user.id) === Number(user.id)) {
      return res.status(400).json({ message: "No puedes eliminar tu propia cuenta." });
    }

    await user.destroy();
    return res.json({ message: "Usuario eliminado." });
  } catch (err) {
    return res.status(500).json({ message: "Error eliminando usuario.", error: err.message });
  }
});

module.exports = router;
