import fs from 'fs';
import path from 'path';

export class ProductManager {
  constructor(filePath) {
    this.filePath = filePath;
    this.products = [];
    this.nextId = 1;
    this.loadProducts();
  }

  loadProducts() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf-8');
        if (data.trim()) {
          this.products = JSON.parse(data);
          if (this.products.length > 0) {
            this.nextId = Math.max(...this.products.map(p => p.id)) + 1;
          }
        }
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
      this.products = [];
    }
  }

  saveProducts() {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.products, null, 2));
    } catch (error) {
      console.error('Error al guardar productos:', error);
    }
  }

  addProduct(productData) {
    const { title, description, code, price, status, stock, category, thumbnails = [] } = productData;

    if (!title || !description || !code || price === undefined || status === undefined || stock === undefined || !category) {
      throw new Error('Faltan campos requeridos');
    }

    const newProduct = {
      id: this.nextId++,
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails
    };

    this.products.push(newProduct);
    this.saveProducts();
    return newProduct;
  }

  getProducts() {
    return this.products;
  }

  getProductById(id) {
    return this.products.find(p => p.id === Number(id));
  }

  updateProduct(id, updates) {
    const product = this.getProductById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const { id: _, ...allowedUpdates } = updates;
    
    Object.assign(product, allowedUpdates);
    this.saveProducts();
    return product;
  }

  deleteProduct(id) {
    const index = this.products.findIndex(p => p.id === Number(id));
    if (index === -1) {
      throw new Error('Producto no encontrado');
    }

    this.products.splice(index, 1);
    this.saveProducts();
    return true;
  }
}
