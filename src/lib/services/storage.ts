import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { User, InsuranceProduct, Comparison, AuditLog } from '../types';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directories exist
async function ensureDataDirs() {
  const dirs = ['products', 'users', 'comparisons', 'audit', 'uploads'];
  for (const dir of dirs) {
    await fs.mkdir(path.join(DATA_DIR, dir), { recursive: true });
  }
}

// Generic file operations
async function readJsonFile<T>(filePath: string): Promise<T[]> {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writeJsonFile<T>(filePath: string, data: T[]): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Product storage
export class ProductStorage {
  private filePath = path.join(DATA_DIR, 'products', 'products.json');

  async getAll(): Promise<InsuranceProduct[]> {
    await ensureDataDirs();
    return readJsonFile<InsuranceProduct>(this.filePath);
  }

  async getById(id: string): Promise<InsuranceProduct | null> {
    const products = await this.getAll();
    return products.find(p => p.id === id) || null;
  }

  async getByProductId(productId: string): Promise<InsuranceProduct | null> {
    const products = await this.getAll();
    return products.find(p => p.productId === productId) || null;
  }

  async create(product: Omit<InsuranceProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<InsuranceProduct> {
    const products = await this.getAll();
    const newProduct: InsuranceProduct = {
      ...product,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    products.push(newProduct);
    await writeJsonFile(this.filePath, products);
    return newProduct;
  }

  async update(id: string, updates: Partial<InsuranceProduct>): Promise<InsuranceProduct | null> {
    const products = await this.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    products[index] = { ...products[index], ...updates, updatedAt: new Date() };
    await writeJsonFile(this.filePath, products);
    return products[index];
  }

  async delete(id: string): Promise<boolean> {
    const products = await this.getAll();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length === products.length) return false;
    
    await writeJsonFile(this.filePath, filtered);
    return true;
  }

  async searchByType(type: string): Promise<InsuranceProduct[]> {
    const products = await this.getAll();
    return products.filter(p => p.productType === type && p.isActive);
  }
}

// User storage
export class UserStorage {
  private filePath = path.join(DATA_DIR, 'users', 'users.json');

  async getAll(): Promise<User[]> {
    await ensureDataDirs();
    return readJsonFile<User>(this.filePath);
  }

  async getById(id: string): Promise<User | null> {
    const users = await this.getAll();
    return users.find(u => u.id === id) || null;
  }

  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const users = await this.getAll();
    const newUser: User = {
      ...user,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    users.push(newUser);
    await writeJsonFile(this.filePath, users);
    return newUser;
  }

  async update(id: string, updates: Partial<User>): Promise<User | null> {
    const users = await this.getAll();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...updates, updatedAt: new Date() };
    await writeJsonFile(this.filePath, users);
    return users[index];
  }
}

// Comparison storage
export class ComparisonStorage {
  private filePath = path.join(DATA_DIR, 'comparisons', 'comparisons.json');

  async getAll(): Promise<Comparison[]> {
    await ensureDataDirs();
    return readJsonFile<Comparison>(this.filePath);
  }

  async getById(id: string): Promise<Comparison | null> {
    const comparisons = await this.getAll();
    return comparisons.find(c => c.id === id) || null;
  }

  async getByUserId(userId: string): Promise<Comparison[]> {
    const comparisons = await this.getAll();
    return comparisons.filter(c => c.userId === userId);
  }

  async create(comparison: Omit<Comparison, 'id' | 'createdAt' | 'updatedAt'>): Promise<Comparison> {
    const comparisons = await this.getAll();
    const newComparison: Comparison = {
      ...comparison,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    comparisons.push(newComparison);
    await writeJsonFile(this.filePath, comparisons);
    return newComparison;
  }
}

// Audit log storage
export class AuditStorage {
  private filePath = path.join(DATA_DIR, 'audit', 'audit.json');

  async getAll(): Promise<AuditLog[]> {
    await ensureDataDirs();
    return readJsonFile<AuditLog>(this.filePath);
  }

  async log(action: string, details: any, userId?: string, ipAddress?: string, userAgent?: string): Promise<void> {
    const logs = await this.getAll();
    const newLog: AuditLog = {
      id: uuidv4(),
      userId,
      action,
      details,
      ipAddress,
      userAgent,
      createdAt: new Date(),
    };
    logs.push(newLog);
    await writeJsonFile(this.filePath, logs);
  }
}

// Initialize storage instances
export const productStorage = new ProductStorage();
export const userStorage = new UserStorage();
export const comparisonStorage = new ComparisonStorage();
export const auditStorage = new AuditStorage();
