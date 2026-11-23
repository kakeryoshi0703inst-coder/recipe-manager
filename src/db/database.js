/**
 * IndexedDB Database Layer for Recipe Manager (Master Ver.6)
 * Native IndexedDB with Promise-based API and automatic seed initialization.
 */

import { initialRecipes, initialInventory, initialShoppingItems, initialStores, initialProductPrices } from './seedData.js';

const DB_NAME = 'RecipeManagerDB';
const DB_VERSION = 1;

class Database {
  constructor() {
    this.db = null;
    this.initPromise = null;
  }

  async getDB() {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('recipes')) {
          const s = db.createObjectStore('recipes', { keyPath: 'id' });
          s.createIndex('category', 'category', { unique: false });
          s.createIndex('isFavorite', 'isFavorite', { unique: false });
          s.createIndex('lastViewedAt', 'lastViewedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains('inventory')) {
          const s = db.createObjectStore('inventory', { keyPath: 'id' });
          s.createIndex('expireDate', 'expireDate', { unique: false });
          s.createIndex('location', 'location', { unique: false });
        }
        if (!db.objectStoreNames.contains('shopping')) {
          const s = db.createObjectStore('shopping', { keyPath: 'id' });
          s.createIndex('isChecked', 'isChecked', { unique: false });
        }
        if (!db.objectStoreNames.contains('stores')) {
          db.createObjectStore('stores', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('prices')) {
          db.createObjectStore('prices', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = async (event) => {
        this.db = event.target.result;
        await this.checkAndSeed();
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error('IndexedDB open error:', event.target.error);
        reject(event.target.error);
      };
    });

    return this.initPromise;
  }

  async checkAndSeed() {
    const recipesCount = await this.count('recipes');
    if (recipesCount === 0) {
      console.log('Seeding initial data...');
      await this.bulkPut('recipes', initialRecipes);
      await this.bulkPut('inventory', initialInventory);
      await this.bulkPut('shopping', initialShoppingItems);
      await this.bulkPut('stores', initialStores);
      await this.bulkPut('prices', initialProductPrices);
    }
  }

  async count(storeName) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async getAll(storeName) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async get(storeName, key) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async put(storeName, item) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(item);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async bulkPut(storeName, items) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach(item => store.put(item));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async delete(storeName, key) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async clear(storeName) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async exportAllData() {
    const [recipes, inventory, shopping, stores, prices] = await Promise.all([
      this.getAll('recipes'),
      this.getAll('inventory'),
      this.getAll('shopping'),
      this.getAll('stores'),
      this.getAll('prices')
    ]);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        recipes,
        inventory,
        shopping,
        stores,
        prices
      }
    };
  }

  async importAllData(payload) {
    if (!payload || !payload.data) throw new Error('無効なバックアップデータ形式です');
    const { recipes, inventory, shopping, stores, prices } = payload.data;

    await Promise.all([
      recipes && this.bulkPut('recipes', recipes),
      inventory && this.bulkPut('inventory', inventory),
      shopping && this.bulkPut('shopping', shopping),
      stores && this.bulkPut('stores', stores),
      prices && this.bulkPut('prices', prices)
    ]);
    return true;
  }

  async resetToSeed() {
    await Promise.all([
      this.clear('recipes'),
      this.clear('inventory'),
      this.clear('shopping'),
      this.clear('stores'),
      this.clear('prices')
    ]);
    await this.bulkPut('recipes', initialRecipes);
    await this.bulkPut('inventory', initialInventory);
    await this.bulkPut('shopping', initialShoppingItems);
    await this.bulkPut('stores', initialStores);
    await this.bulkPut('prices', initialProductPrices);
    return true;
  }
}

export const db = new Database();
