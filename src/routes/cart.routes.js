const express = require("express");
const { CartItem, Product } = require("../models");
const { auth } = require("../middleware/auth");
const router = express.Router();

// 1. Añadir al carrito
router.post("/", auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user.id; // Asegúrate de que tu middleware auth agregue el user al req

    // Busca si ya existe el producto en el carrito de este usuario
    let item = await CartItem.findOne({ where: { userId, productId } });

    if (item) {
      item.quantity += quantity;
      await item.save();
    } else {
      item = await CartItem.create({ userId, productId, quantity });
    }

    // Incluimos el Producto para devolver la info completa al frontend
    const itemWithProduct = await CartItem.findOne({
      where: { id: item.id },
      include: [{ model: Product }]
    });

    res.status(201).json({ message: "Añadido", item: itemWithProduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al añadir", error: err.message });
    
  }
});

// 2. Ver carrito
router.get("/", auth, async (req, res) => {
  try {
    const items = await CartItem.findAll({
      where: { userId: req.user.id },
      include: [{ model: Product }]
    });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Eliminar del carrito
router.delete("/:itemId", auth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const item = await CartItem.findOne({ where: { id: itemId, userId } });

    if (!item) {
      return res.status(404).json({ message: "Producto no encontrado en tu carrito" });
    }

    await item.destroy();
    res.json({ message: "Eliminado correctamente" });
  } catch (err) {
    res.status(500).json({ message: "Error al eliminar", error: err.message });
  }
});

module.exports = router;