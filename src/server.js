require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJSDoc = require("swagger-jsdoc");

// Importamos sequelize y modelos
const { sequelize, User } = require("./models");
const bcrypt = require("bcryptjs");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const productsRoutes = require("./routes/products.routes");
const cartRoutes = require("./routes/cart.routes");

const app = express();

// Configuración CORS (Acepta todo para desarrollo)
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*"
}));
app.use(express.json());

// Swagger setup
const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Backend PlantLife",
    version: "1.0.0",
    description: "API para PlantLife Hub"
  },
  servers: [
    { url: "http://localhost:" + (process.env.PORT || 4001) }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  }
};

const swaggerOptions = {
  swaggerDefinition,
  apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backend funcionando correctamente." });
});

// Rutas
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/cart", cartRoutes);

// Error fallback
app.use((req, res) => {
  res.status(404).json({ message: "Ruta no encontrada." });
});

// --- FUNCIONES DE SEEDING (SEMILLAS) ---

async function seedAdminIfEnabled() {
  const enabled = String(process.env.SEED_ADMIN || "false").toLowerCase() === "true";
  if (!enabled) return;

  const email = process.env.ADMIN_EMAIL || "admin@demo.cl";
  const name = process.env.ADMIN_NAME || "Admin";
  const password = process.env.ADMIN_PASSWORD || "Admin123!";
  
  const exists = await User.findOne({ where: { email } });
  if (exists) return;

  const password_hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password_hash, role: "admin" });
  console.log(`[SEED] Admin creado: ${email}`);
}

// ESTA ES LA FUNCIÓN QUE CAMBIA PARA COINCIDIR CON TU FRONTEND
async function seedProductsIfEmpty() {
  try {
    const count = await sequelize.models.Product.count();
    if (count > 0) return; 

    console.log("[SEED] Creando productos para coincidir con el Frontend...");
    
    // Lista exacta de 'FeaturedPlants.tsx'
    // Nota: Usamos URLs de ejemplo para las imágenes en el backend. 
    // En el frontend se ven las locales, pero en el carrito se verán estas.
    await sequelize.models.Product.bulkCreate([
      { 
        // ID: 1
        name: "Monstera Deliciosa", 
        price: 89000, 
        stock: 50,
        description: "Monstera deliciosa - La más vendida. Fácil de cuidar.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800" 
      },
      { 
        // ID: 2
        name: "Ficus Lyrata", 
        price: 125000, 
        stock: 30,
        description: "Ficus lyrata - Dificultad Media. Un toque elegante.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800"
      },
      { 
        // ID: 3
        name: "Lengua de Suegra", 
        price: 45000, 
        stock: 100,
        description: "Sansevieria trifasciata - Ideal principiantes. Indestructible.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800"
      },
      { 
        // ID: 4
        name: "Pothos Dorado", 
        price: 35000, 
        stock: 80,
        description: "Epipremnum aureum - Fácil cuidado. Planta colgante.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800"
      },
      { 
        // ID: 5
        name: "Arreglo Suculentas", 
        price: 55000, 
        stock: 40,
        description: "Crassulaceae mix - Nuevo. Requiere poca agua.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800"
      },
      { 
        // ID: 6
        name: "Lirio de la Paz", 
        price: 65000, 
        stock: 60,
        description: "Spathiphyllum wallisii - Dificultad Media. Flores blancas.",
        image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=800"
      }
    ]);
    
    console.log("[SEED] ¡Productos sincronizados con FeaturedPlants!");
  } catch (error) {
    console.error("[SEED Error]", error.message);
  }
}

// --- INICIO DEL SERVIDOR ---

async function start() {
  try {
    await sequelize.authenticate();
    console.log("DB conectada OK.");

    // IMPORTANTE: force: true borra las tablas y las crea de nuevo. 
    // Úsalo una vez para reiniciar los productos y luego cámbialo a alter: true
    await sequelize.sync({ force: true }); 

    await seedAdminIfEnabled();
    await seedProductsIfEmpty();

    const port = Number(process.env.PORT || 4001); // Asegurando puerto 4001
    app.listen(port, () => {
      console.log(`Servidor escuchando en http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Error fatal:", err.message);
    process.exit(1);
  }
}

start();