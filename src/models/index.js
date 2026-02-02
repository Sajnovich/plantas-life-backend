const { Sequelize } = require("sequelize");
// Importamos la conexión
const { sequelize } = require("../config/db");

// Importamos las definiciones (que son funciones)
const UserDef = require("./User");
const ProductDef = require("./Product");
const CartItemDef = require("./CartItem");

// Inicializamos los modelos ejecutando las funciones
const User = UserDef(sequelize);
const Product = ProductDef(sequelize);
const CartItem = CartItemDef(sequelize);

// Guardamos todo en un objeto
const models = {
  User,
  Product,
  CartItem
};

// -----------------------------------------------------------------------------
// DEFINIR RELACIONES
// -----------------------------------------------------------------------------

// 1. Relación Usuario <-> Carrito
// "Un usuario tiene muchos items en su carrito"
models.User.hasMany(models.CartItem, { foreignKey: "userId" });
// "Un item del carrito pertenece a un usuario"
models.CartItem.belongsTo(models.User, { foreignKey: "userId" });

// 2. Relación Producto <-> Carrito
// "Un producto puede estar en muchos carritos (items)"
models.Product.hasMany(models.CartItem, { foreignKey: "productId" });
// "Un item del carrito pertenece a un producto específico"
models.CartItem.belongsTo(models.Product, { foreignKey: "productId" });

// -----------------------------------------------------------------------------

module.exports = {
  sequelize,
  ...models,
};