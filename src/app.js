import express from 'express';
import { ProductManager } from './managers/ProductManager.js';
import { CartManager } from './managers/CartManager.js';

const app = express();
const PORT = 8080;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Instanciar managers
const productManager = new ProductManager('./src/data/products.json');
const cartManager = new CartManager('./src/data/carts.json', './src/data/products.json');

// ===================== PRODUCTOS =====================

// GET /api/products - Listar todos los productos
app.get('/api/products', (req, res) => {
  try {
    const products = productManager.getProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/products/:pid - Obtener producto por ID
app.get('/api/products/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    const product = productManager.getProductById(pid);
    
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/products - Crear nuevo producto
app.post('/api/products', (req, res) => {
  try {
    const productData = req.body;
    const newProduct = productManager.addProduct(productData);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/products/:pid - Actualizar producto
app.put('/api/products/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    const updates = req.body;
    const updatedProduct = productManager.updateProduct(pid, updates);
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/products/:pid - Eliminar producto
app.delete('/api/products/:pid', (req, res) => {
  try {
    const { pid } = req.params;
    productManager.deleteProduct(pid);
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ===================== CARRITOS =====================

// POST /api/carts - Crear nuevo carrito
app.post('/api/carts', (req, res) => {
  try {
    const newCart = cartManager.createCart();
    res.status(201).json(newCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/carts - Obtener todos los carritos con todos sus productos
app.get('/api/carts', (req, res) => {
  try {
    const allCarts = cartManager.getAllCarts();
    res.json(allCarts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/carts/:cid - Obtener productos del carrito
app.get('/api/carts/:cid', (req, res) => {
  try {
    const { cid } = req.params;
    const cart = cartManager.getCartById(cid);
    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }
    res.json(cart);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// POST /api/carts/:cid/product/:pid - Agregar producto al carrito
app.post('/api/carts/:cid/product/:pid', (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity = 1 } = req.body;
    
    const updatedCart = cartManager.addProductToCart(cid, pid, quantity);
    res.json(updatedCart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/carts/:cid/product/:pid - Eliminar producto del carrito
app.delete('/api/carts/:cid/product/:pid', (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = cartManager.removeProductFromCart(cid, pid);
    res.json(updatedCart);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({ message: 'Servidor de tienda en línea - API' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el Puerto http://localhost:${PORT}`);
});