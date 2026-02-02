const express = require("express");
const { Product } = require("../models");
const { auth } = require("../middleware/auth");
const { isAdmin } = require("../middleware/isAdmin");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Mantenedor de productos
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: Listar productos (público)
 *     responses:
 *       200: { description: OK }
 */
router.get("/", async (req, res) => {
  const products = await Product.findAll({ order: [["id", "DESC"]] });
  return res.json({ products });
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Obtener producto por id (público)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       404: { description: No encontrado }
 */
router.get("/:id", async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: "Producto no encontrado." });
  return res.json({ product });
});

/**
 * @swagger
 * /api/products:
 *   post:
 *     tags: [Products]
 *     summary: Crear producto (admin)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price]
 *             properties:
 *               name: { type: string, example: "Polera Titan Games" }
 *               description: { type: string, example: "Polera 100% algodón" }
 *               price: { type: number, example: 9990 }
 *               stock: { type: integer, example: 10 }
 *               image_url: { type: string, example: "https://picsum.photos/200" }
 *     responses:
 *       201: { description: Creado }
 */
router.post("/", auth, isAdmin, async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: "name y price son requeridos." });
    }
    const product = await Product.create({
      name,
      description: description || null,
      price,
      stock: stock ?? 0,
      image_url: image_url || null
    });
    return res.status(201).json({ message: "Producto creado.", product });
  } catch (err) {
    return res.status(500).json({ message: "Error creando producto.", error: err.message });
  }
});

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     tags: [Products]
 *     summary: Actualizar producto (admin)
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
 *               name: { type: string, example: "Producto editado" }
 *               description: { type: string }
 *               price: { type: number }
 *               stock: { type: integer }
 *               image_url: { type: string }
 *     responses:
 *       200: { description: OK }
 *       404: { description: No encontrado }
 */
router.put("/:id", auth, isAdmin, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Producto no encontrado." });

    const { name, description, price, stock, image_url } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (image_url !== undefined) product.image_url = image_url;

    await product.save();
    return res.json({ message: "Producto actualizado.", product });
  } catch (err) {
    return res.status(500).json({ message: "Error actualizando producto.", error: err.message });
  }
});

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     tags: [Products]
 *     summary: Eliminar producto (admin)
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
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Producto no encontrado." });

    await product.destroy();
    return res.json({ message: "Producto eliminado." });
  } catch (err) {
    return res.status(500).json({ message: "Error eliminando producto.", error: err.message });
  }
});

module.exports = router;
