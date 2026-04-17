// 数据层 - 使用 localStorage 模拟数据库

const ZONES = [
  { _id: 'zone1', name: '一线城市', zoneKey: 'zone1', cities: '北京、上海、广州、深圳', level: 1 },
  { _id: 'zone2', name: '二线城市', zoneKey: 'zone2', cities: '成都、杭州、武汉、南京、天津、苏州、西安、长沙、沈阳、青岛、济南、大连、哈尔滨、长春、福州、厦门、郑州、合肥、南昌、昆明', level: 2 },
  { _id: 'zone3', name: '三线城市', zoneKey: 'zone3', cities: '其他省会及发达地级市', level: 3 },
  { _id: 'zone4', name: '偏远地区', zoneKey: 'zone4', cities: '新疆、西藏、青海、宁夏、内蒙古、甘肃、云南、贵州偏远地区及港澳台海外', level: 4 }
];

// 默认运费矩阵
const DEFAULT_FEE_MATRIX = {
  '5': { zone1: 0, zone2: 0, zone3: 0, zone4: 6 },
  '4': { zone1: 3, zone2: 4, zone3: 5, zone4: 7 },
  '3': { zone1: 4, zone2: 6, zone3: 7, zone4: 10 },
  '2': { zone1: 6, zone2: 9, zone3: 14, zone4: 20 },
  '1': { zone1: 20, zone2: 32, zone3: 40, zone4: 50 }
};

// 示例产品数据
const SAMPLE_PRODUCTS = [
  { _id: 'p1', name: 'T恤', category: '服装', icon: '👕', tips: '轻薄款，夏季首选' },
  { _id: 'p2', name: '牛仔裤', category: '服装', icon: '👖', tips: '经典版型' },
  { _id: 'p3', name: '卫衣', category: '服装', icon: '🧥', tips: '连帽设计' },
  { _id: 'p4', name: '连衣裙', category: '服装', icon: '👗', tips: '修身显瘦' },
  { _id: 'p5', name: '外套', category: '服装', icon: '🧥', tips: '春秋必备' },
  { _id: 'p6', name: '运动鞋', category: '鞋类', icon: '👟', tips: '跑步专用' },
  { _id: 'p7', name: '背包', category: '箱包', icon: '🎒', tips: '大容量' },
  { _id: 'p8', name: '帽子', category: '配饰', icon: '🧢', tips: '防晒透气' },
  { _id: 'p9', name: '围巾', category: '配饰', icon: '🧣', tips: '保暖时尚' },
  { _id: 'p10', name: '手表', category: '配饰', icon: '⌚', tips: '智能手表' }
];

// 数据库管理
const DB = {
  // 获取数据
  get(key) {
    const data = localStorage.getItem('freight_' + key);
    return data ? JSON.parse(data) : null;
  },

  // 设置数据
  set(key, value) {
    localStorage.setItem('freight_' + key, JSON.stringify(value));
  },

  // 初始化示例数据
  initSampleData() {
    // 检查是否已有产品数据
    let products = this.get('products');
    if (!products || products.length === 0) {
      products = SAMPLE_PRODUCTS;
      this.set('products', products);

      // 为每个产品创建运费规则
      const shippingFees = {};
      products.forEach(p => {
        shippingFees[p._id] = DEFAULT_FEE_MATRIX;
      });
      this.set('shippingFees', shippingFees);
    }

    // 初始化地区
    if (!this.get('zones')) {
      this.set('zones', ZONES);
    }
  },

  // 产品操作
  products: {
    getAll() {
      const products = DB.get('products') || [];
      return { data: products };
    },

    getById(id) {
      const products = DB.get('products') || [];
      const product = products.find(p => p._id === id);
      return { data: product || null };
    },

    search(keyword) {
      const products = DB.get('products') || [];
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.category.toLowerCase().includes(keyword.toLowerCase())
      );
      return { data: filtered };
    },

    add(product) {
      const products = DB.get('products') || [];
      const newProduct = {
        ...product,
        _id: 'p' + Date.now()
      };
      products.push(newProduct);
      DB.set('products', products);
      
      // 创建默认运费
      const shippingFees = DB.get('shippingFees') || {};
      shippingFees[newProduct._id] = { ...DEFAULT_FEE_MATRIX };
      DB.set('shippingFees', shippingFees);
      
      return newProduct;
    },

    update(id, data) {
      const products = DB.get('products') || [];
      const index = products.findIndex(p => p._id === id);
      if (index !== -1) {
        products[index] = { ...products[index], ...data };
        DB.set('products', products);
      }
    },

    delete(id) {
      let products = DB.get('products') || [];
      products = products.filter(p => p._id !== id);
      DB.set('products', products);
      
      // 删除运费
      const shippingFees = DB.get('shippingFees') || {};
      delete shippingFees[id];
      DB.set('shippingFees', shippingFees);
    }
  },

  // 地区操作
  zones: {
    getAll() {
      const zones = DB.get('zones') || ZONES;
      return { data: zones };
    }
  },

  // 运费操作
  shippingFees: {
    getByProductId(productId) {
      const shippingFees = DB.get('shippingFees') || {};
      const feeMatrix = shippingFees[productId] || DEFAULT_FEE_MATRIX;
      return { data: [{ feeMatrix }] };
    },

    save(productId, feeMatrix) {
      const shippingFees = DB.get('shippingFees') || {};
      shippingFees[productId] = feeMatrix;
      DB.set('shippingFees', shippingFees);
    }
  },

  // 收藏
  favorites: {
    getAll() {
      return DB.get('favorites') || [];
    },

    add(product) {
      const favorites = this.getAll();
      if (!favorites.find(f => f._id === product._id)) {
        favorites.push(product);
        DB.set('favorites', favorites);
      }
    },

    remove(productId) {
      let favorites = this.getAll();
      favorites = favorites.filter(f => f._id !== productId);
      DB.set('favorites', favorites);
    },

    isFavorite(productId) {
      const favorites = this.getAll();
      return !!favorites.find(f => f._id === productId);
    }
  }
};

// 导出数据
function exportData() {
  const data = {
    products: DB.get('products'),
    zones: DB.get('zones'),
    shippingFees: DB.get('shippingFees'),
    exportTime: new Date().toISOString()
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'freight_data_' + Date.now() + '.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('数据已导出');
}

// 导入数据
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.products) DB.set('products', data.products);
      if (data.zones) DB.set('zones', data.zones);
      if (data.shippingFees) DB.set('shippingFees', data.shippingFees);
      showToast('导入成功');
      goToPage('home');
      loadProducts();
    } catch (err) {
      showToast('导入失败：文件格式错误');
    }
  };
  reader.readAsText(file);
}
