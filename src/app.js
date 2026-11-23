/**
 * Recipe Manager - Main Application Controller
 * Master Ver.6 Compliant Single Source of Truth & Reactive UI State
 */

import { db } from './db/database.js';
import { renderHeader } from './components/Header.js';
import { renderSidebar } from './components/Sidebar.js';
import { renderMobileBottomNav } from './components/MobileBottomNav.js';
import { renderGlobalTimerBar } from './components/GlobalTimerBar.js';
import { showToast } from './components/Toast.js';

import { renderHomeView } from './components/HomeView.js';
import { renderRecipeListView } from './components/RecipeListView.js';
import { renderRecipeDetailView } from './components/RecipeDetailView.js';
import { renderCookingModeModal } from './components/CookingModeModal.js';
import { renderRecipeFormModal } from './components/RecipeFormModal.js';
import { renderShoppingView } from './components/ShoppingView.js';
import { renderInventoryView } from './components/InventoryView.js';
import { renderPriceCompareView } from './components/PriceCompareView.js';
import { renderSettingsModal } from './components/SettingsModal.js';

class App {
  constructor() {
    this.state = {
      recipes: [],
      inventory: [],
      shopping: [],
      stores: [],
      prices: [],

      // Navigation & Views
      currentTab: 'home', // 'home' | 'recipes' | 'shopping' | 'inventory' | 'prices'
      selectedRecipeId: null,

      // Search & Filters
      searchQuery: '',
      currentCategory: 'all',
      currentTag: 'all',
      currentDifficulty: 'all',
      onlyFavorites: false,
      sortBy: 'recent',
      viewMode: 'grid',

      // Recipe View States
      servingsMap: {}, // recipeId -> number

      // Inventory view state
      activeInvLocation: 'all',

      // Theme
      isDark: false,

      // Modal triggers
      isRecipeFormOpen: false,
      editingRecipe: null,
      isCookingModeOpen: false,
      cookingRecipe: null,
      cookingServings: 2,
      isSettingsOpen: false
    };

    this.containers = {};
  }

  async init() {
    // 1. Setup Theme
    const savedTheme = localStorage.getItem('recipe_app_theme');
    this.state.isDark = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    this.applyTheme();

    // 2. Cache DOM Containers
    this.containers = {
      header: document.getElementById('app-header'),
      sidebar: document.getElementById('app-sidebar'),
      mobileNav: document.getElementById('app-mobile-nav'),
      mainView: document.getElementById('app-main-view'),
      timerBar: document.getElementById('app-timer-bar'),
      modalContainer: document.getElementById('app-modal-container')
    };

    // 3. Initialize Persistent Timers
    renderGlobalTimerBar(this.containers.timerBar);

    // 4. Load Data from IndexedDB
    await this.loadAllData();

    // 5. Initial Render
    this.render();
  }

  applyTheme() {
    if (this.state.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  toggleTheme() {
    this.state.isDark = !this.state.isDark;
    localStorage.setItem('recipe_app_theme', this.state.isDark ? 'dark' : 'light');
    this.applyTheme();
    this.render();
  }

  async loadAllData() {
    const [recipes, inventory, shopping, stores, prices] = await Promise.all([
      db.getAll('recipes'),
      db.getAll('inventory'),
      db.getAll('shopping'),
      db.getAll('stores'),
      db.getAll('prices')
    ]);

    this.state.recipes = recipes || [];
    this.state.inventory = inventory || [];
    this.state.shopping = shopping || [];
    this.state.stores = stores || [];
    this.state.prices = prices || [];
  }

  // --- ACTIONS & MUTATIONS ---

  async saveRecipe(recipeData) {
    const isNew = !this.state.recipes.some(r => r.id === recipeData.id);
    const updated = {
      ...recipeData,
      updatedAt: new Date().toISOString(),
      createdAt: recipeData.createdAt || new Date().toISOString()
    };

    await db.put('recipes', updated);
    await this.loadAllData();

    showToast(isNew ? `「${updated.title}」を登録しました` : `「${updated.title}」を更新しました`, 'success');
    this.state.selectedRecipeId = updated.id;
    this.render();
  }

  async deleteRecipe(recipeId) {
    const target = this.state.recipes.find(r => r.id === recipeId);
    if (!target) return;

    await db.delete('recipes', recipeId);
    await this.loadAllData();
    this.state.selectedRecipeId = null;

    showToast(`「${target.title}」を削除しました`, 'info', {
      undoAction: async () => {
        await db.put('recipes', target);
        await this.loadAllData();
        this.render();
      }
    });

    this.render();
  }

  async toggleFavorite(recipeId) {
    const recipe = this.state.recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    recipe.isFavorite = !recipe.isFavorite;
    await db.put('recipes', recipe);
    showToast(recipe.isFavorite ? `「${recipe.title}」をお気に入りに追加` : `「${recipe.title}」のお気に入りを解除`, 'info', { duration: 1500 });
    this.render();
  }

  async recordRecipeView(recipeId) {
    const recipe = this.state.recipes.find(r => r.id === recipeId);
    if (recipe) {
      recipe.viewCount = (recipe.viewCount || 0) + 1;
      recipe.lastViewedAt = new Date().toISOString();
      await db.put('recipes', recipe);
    }
  }

  async addShoppingItems(items) {
    for (const it of items) {
      const newItem = {
        id: 'shop_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        ...it,
        isChecked: false,
        createdAt: new Date().toISOString()
      };
      await db.put('shopping', newItem);
    }
    await this.loadAllData();
    showToast(`${items.length}件の材料を買い物リストに追加しました`, 'success');
    this.render();
  }

  async toggleShoppingCheck(id) {
    const item = this.state.shopping.find(i => i.id === id);
    if (item) {
      item.isChecked = !item.isChecked;
      await db.put('shopping', item);
      this.render();
    }
  }

  async deleteShoppingItem(id) {
    const item = this.state.shopping.find(i => i.id === id);
    await db.delete('shopping', id);
    await this.loadAllData();
    if (item) {
      showToast(`「${item.name}」を削除しました`, 'info', {
        undoAction: async () => {
          await db.put('shopping', item);
          await this.loadAllData();
          this.render();
        }
      });
    }
    this.render();
  }

  async clearCheckedShopping() {
    const checked = this.state.shopping.filter(i => i.isChecked);
    for (const it of checked) {
      await db.delete('shopping', it.id);
    }
    await this.loadAllData();
    showToast(`${checked.length}件の購入済み商品を削除しました`, 'info', {
      undoAction: async () => {
        for (const it of checked) {
          await db.put('shopping', it);
        }
        await this.loadAllData();
        this.render();
      }
    });
    this.render();
  }

  async addInventoryItem(item) {
    const newItem = {
      id: 'inv_' + Date.now(),
      ...item,
      createdAt: new Date().toISOString()
    };
    await db.put('inventory', newItem);
    await this.loadAllData();
    this.render();
  }

  async updateInventoryQuantity(id, qty) {
    const item = this.state.inventory.find(i => i.id === id);
    if (item) {
      item.quantity = qty;
      await db.put('inventory', item);
      this.render();
    }
  }

  async deleteInventoryItem(id) {
    const item = this.state.inventory.find(i => i.id === id);
    await db.delete('inventory', id);
    await this.loadAllData();
    if (item) {
      showToast(`「${item.name}」を在庫から削除しました`, 'info', {
        undoAction: async () => {
          await db.put('inventory', item);
          await this.loadAllData();
          this.render();
        }
      });
    }
    this.render();
  }

  async addStore(store) {
    await db.put('stores', store);
    await this.loadAllData();
    this.render();
  }

  async addPriceRecord({ productName, storePrice }) {
    let existing = this.state.prices.find(p => p.productName === productName);
    if (!existing) {
      existing = {
        id: 'pp_' + Date.now(),
        productName,
        baseAmount: storePrice.capacity,
        baseUnit: storePrice.unit,
        storePrices: []
      };
    }

    // Update or append storePrice
    const otherPrices = (existing.storePrices || []).filter(sp => sp.storeId !== storePrice.storeId);
    existing.storePrices = [...otherPrices, storePrice];

    await db.put('prices', existing);
    await this.loadAllData();
    this.render();
  }

  // --- RENDER MAIN UI PIPELINE ---

  render() {
    // 1. Calculate Badges
    const uncheckedShoppingCount = this.state.shopping.filter(i => !i.isChecked).length;
    const expiringCount = this.state.inventory.filter(i => {
      const exp = new Date(i.expireDate);
      const diff = (exp - new Date()) / (1000 * 60 * 60 * 24);
      return diff <= 3;
    }).length;

    const counts = {
      shoppingCount: uncheckedShoppingCount,
      expiringCount: expiringCount
    };

    // 2. Render Header
    renderHeader(this.containers.header, {
      isDark: this.state.isDark,
      onToggleTheme: () => this.toggleTheme(),
      onOpenSettings: () => {
        this.state.isSettingsOpen = true;
        this.renderModals();
      },
      onOpenRecipeForm: () => {
        this.state.editingRecipe = null;
        this.state.isRecipeFormOpen = true;
        this.renderModals();
      },
      onGlobalSearch: (query) => {
        this.state.searchQuery = query;
        this.state.currentTab = 'recipes';
        this.state.selectedRecipeId = null;
        this.render();
      }
    });

    // 3. Render Desktop Sidebar
    renderSidebar(this.containers.sidebar, {
      currentTab: this.state.currentTab,
      counts,
      onSelectTab: (tabId) => {
        this.state.currentTab = tabId;
        this.state.selectedRecipeId = null;
        this.render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    // 4. Render Mobile Bottom Nav
    renderMobileBottomNav(this.containers.mobileNav, {
      currentTab: this.state.currentTab,
      counts,
      onSelectTab: (tabId) => {
        this.state.currentTab = tabId;
        this.state.selectedRecipeId = null;
        this.render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    // 5. Render Main Content View
    this.renderMainContent();

    // 6. Render Active Modals
    this.renderModals();
  }

  renderMainContent() {
    const container = this.containers.mainView;
    container.innerHTML = '';

    // If a recipe is selected, show detail view
    if (this.state.selectedRecipeId) {
      const recipe = this.state.recipes.find(r => r.id === this.state.selectedRecipeId);
      if (recipe) {
        this.recordRecipeView(recipe.id);
        const curServings = this.state.servingsMap[recipe.id] || recipe.servings || 2;

        renderRecipeDetailView(container, {
          recipe,
          inventory: this.state.inventory,
          servings: curServings,
          onServingsChange: (newServ) => {
            this.state.servingsMap[recipe.id] = newServ;
            this.renderMainContent();
          },
          onBack: () => {
            this.state.selectedRecipeId = null;
            this.render();
          },
          onStartCooking: (rec, serv) => {
            this.state.cookingRecipe = rec;
            this.state.cookingServings = serv;
            this.state.isCookingModeOpen = true;
            this.renderModals();
          },
          onToggleFavorite: (id) => this.toggleFavorite(id),
          onAddToShopping: (items) => this.addShoppingItems(items),
          onEditRecipe: (rec) => {
            this.state.editingRecipe = rec;
            this.state.isRecipeFormOpen = true;
            this.renderModals();
          },
          onDeleteRecipe: (id) => this.deleteRecipe(id)
        });
        return;
      }
    }

    // Otherwise render tab view
    switch (this.state.currentTab) {
      case 'home':
        renderHomeView(container, {
          recipes: this.state.recipes,
          inventory: this.state.inventory,
          shopping: this.state.shopping,
          onSelectRecipe: (id) => {
            this.state.selectedRecipeId = id;
            this.render();
          },
          onSelectTab: (tabId) => {
            this.state.currentTab = tabId;
            this.state.selectedRecipeId = null;
            this.render();
          },
          onStartCooking: (rec) => {
            this.state.cookingRecipe = rec;
            this.state.cookingServings = rec.servings || 2;
            this.state.isCookingModeOpen = true;
            this.renderModals();
          }
        });
        break;

      case 'recipes':
        renderRecipeListView(container, {
          recipes: this.state.recipes,
          inventory: this.state.inventory,
          searchQuery: this.state.searchQuery,
          currentCategory: this.state.currentCategory,
          currentTag: this.state.currentTag,
          currentDifficulty: this.state.currentDifficulty,
          onlyFavorites: this.state.onlyFavorites,
          sortBy: this.state.sortBy,
          viewMode: this.state.viewMode,
          onSearchChange: (q) => {
            this.state.searchQuery = q;
            this.renderMainContent();
          },
          onCategoryChange: (cat) => {
            this.state.currentCategory = cat;
            this.renderMainContent();
          },
          onTagChange: (tag) => {
            this.state.currentTag = tag;
            this.renderMainContent();
          },
          onDifficultyChange: (diff) => {
            this.state.currentDifficulty = diff;
            this.renderMainContent();
          },
          onToggleFavorites: () => {
            this.state.onlyFavorites = !this.state.onlyFavorites;
            this.renderMainContent();
          },
          onSortChange: (sort) => {
            this.state.sortBy = sort;
            this.renderMainContent();
          },
          onToggleViewMode: () => {
            this.state.viewMode = this.state.viewMode === 'grid' ? 'list' : 'grid';
            this.renderMainContent();
          },
          onSelectRecipe: (id) => {
            this.state.selectedRecipeId = id;
            this.render();
          },
          onToggleFavorite: (id) => this.toggleFavorite(id),
          onOpenNewRecipe: () => {
            this.state.editingRecipe = null;
            this.state.isRecipeFormOpen = true;
            this.renderModals();
          }
        });
        break;

      case 'shopping':
        renderShoppingView(container, {
          shoppingItems: this.state.shopping,
          stores: this.state.stores,
          onToggleCheck: (id) => this.toggleShoppingCheck(id),
          onDeleteItem: (id) => this.deleteShoppingItem(id),
          onAddItem: (it) => this.addShoppingItems([it]),
          onClearChecked: () => this.clearCheckedShopping(),
          onSelectRecipe: (id) => {
            this.state.selectedRecipeId = id;
            this.render();
          }
        });
        break;

      case 'inventory':
        renderInventoryView(container, {
          inventory: this.state.inventory,
          activeLocation: this.state.activeInvLocation,
          onLocationChange: (loc) => {
            this.state.activeInvLocation = loc;
            this.renderMainContent();
          },
          onUpdateQuantity: (id, qty) => this.updateInventoryQuantity(id, qty),
          onDeleteItem: (id) => this.deleteInventoryItem(id),
          onAddItem: (item) => this.addInventoryItem(item),
          onSearchRecipeWithIngredient: (name) => {
            this.state.searchQuery = name;
            this.state.currentTab = 'recipes';
            this.state.selectedRecipeId = null;
            this.render();
          }
        });
        break;

      case 'prices':
        renderPriceCompareView(container, {
          prices: this.state.prices,
          stores: this.state.stores,
          onAddPriceRecord: (rec) => this.addPriceRecord(rec),
          onAddStore: (st) => this.addStore(st)
        });
        break;
    }
  }

  renderModals() {
    const container = this.containers.modalContainer;
    container.innerHTML = '';

    if (this.state.isRecipeFormOpen) {
      const modalEl = document.createElement('div');
      container.appendChild(modalEl);
      renderRecipeFormModal(modalEl, {
        initialData: this.state.editingRecipe,
        existingRecipes: this.state.recipes,
        onSave: (data) => this.saveRecipe(data),
        onClose: () => {
          this.state.isRecipeFormOpen = false;
          this.state.editingRecipe = null;
          this.renderModals();
        }
      });
    }

    if (this.state.isCookingModeOpen && this.state.cookingRecipe) {
      const modalEl = document.createElement('div');
      container.appendChild(modalEl);
      renderCookingModeModal(modalEl, {
        recipe: this.state.cookingRecipe,
        servings: this.state.cookingServings,
        onClose: () => {
          this.state.isCookingModeOpen = false;
          this.state.cookingRecipe = null;
          this.renderModals();
        },
        onCompleteCooking: (rec) => {
          showToast(`🎉 「${rec.title}」の調理を完了しました！`, 'success', { duration: 6000 });
        }
      });
    }

    if (this.state.isSettingsOpen) {
      const modalEl = document.createElement('div');
      container.appendChild(modalEl);
      renderSettingsModal(modalEl, {
        isDark: this.state.isDark,
        onToggleTheme: () => this.toggleTheme(),
        onDataReload: async () => {
          await this.loadAllData();
          this.render();
        },
        onClose: () => {
          this.state.isSettingsOpen = false;
          this.renderModals();
        }
      });
    }
  }
}

// Instantiate and start app on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
