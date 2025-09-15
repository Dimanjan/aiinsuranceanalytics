import { productStorage } from '../services/storage';
import sampleProducts from '../../../data/products/sample-products.json';

export async function initializeSampleData() {
  try {
    // Check if we already have products
    const existingProducts = await productStorage.getAll();
    if (existingProducts.length > 0) {
      console.log('Sample data already exists');
      return;
    }

    // Load sample products
    for (const product of sampleProducts) {
      await productStorage.create({
        ...product,
        createdAt: new Date(product.createdAt),
        updatedAt: new Date(product.updatedAt),
        lastUpdated: new Date(product.lastUpdated)
      });
    }

    console.log(`Loaded ${sampleProducts.length} sample products`);
  } catch (error) {
    console.error('Error initializing sample data:', error);
  }
}
