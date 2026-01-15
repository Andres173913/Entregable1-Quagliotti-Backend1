import fs from 'fs';
import path from 'path';
import { ProductManager } from './ProductManager.js';

export class CartManager {
  constructor(filePath, productsFilePath = './src/data/products.json') {
    this.filePath = filePath;
    this.carts = [];
    this.nextId = 1;
    this.productManager = new ProductManager(productsFilePath);
    this.loadCarts();
  }

  loadCarts() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf-8');
        if (data.trim()) {
          this.carts = JSON.parse(data);
          if (this.carts.length > 0) {
            this.nextId = Math.max(...this.carts.map(c => c.id)) + 1;
          }
        }
      }
    } catch (error) {
      console.error('Error al cargar carritos:', error);
      this.carts = [];
    }
  }

  saveCarts() {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.carts, null, 2));
    } catch (error) {
      console.error('Error al guardar carritos:', error);
    }
  }

  createCart() {
    const newCart = {
      id: this.nextId++,
      products: []
    };

    this.carts.push(newCart);
    this.saveCarts();
    return newCart;
  }

  getCartById(cid) {
    return this.carts.find(c => c.id === Number(cid));
  }

  addProductToCart(cid, pid, quantity = 1) {
    this.loadCarts(); // Recargar para obtener datos actualizados
    const cart = this.getCartById(cid);
    if (!cart) {
      throw new Error('Carrito no encontrado');
    }

    // Obtener el producto desde products.json
    const product = this.productManager.getProductById(pid);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    // Buscar si el producto ya existe en el carrito
    const existingProduct = cart.products.find(p => p.id === Number(pid));
    
    if (existingProduct) {
      // Si existe, solo incrementar la cantidad
      existingProduct.quantity += quantity;
    } else {
      // Si no existe, agregar el producto completo con cantidad
      cart.products.push({
        ...product,
        quantity
      });
    }

    this.saveCarts();
    return cart;
  }

  getCartProducts(cid) {
    this.loadCarts(); // Recargar para obtener datos actualizados
    const cart = this.getCartById(cid);
    if (!cart) {
      throw new Error('Carrito no encontrado');
    }
    return cart.products;
  }

  removeProductFromCart(cid, pid) {
    this.loadCarts(); // Recargar para obtener datos actualizados
    const cart = this.getCartById(cid);
    if (!cart) {
      throw new Error('Carrito no encontrado');
    }

    const productIndex = cart.products.findIndex(p => p.id === Number(pid));
    if (productIndex === -1) {
      throw new Error('Producto no encontrado en el carrito');
    }

    cart.products.splice(productIndex, 1);
    this.saveCarts();
    return cart;
  }

  getAllCarts() {
    this.loadCarts(); // Recargar para obtener datos actualizados
    return this.carts;
  }
}
