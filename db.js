// db.js - 数据层（对应微信云开发数据库，使用 localStorage 替代）

const ZONES_DEFAULT = [
  { _id: 'zone1', name: '一区', zoneKey: 'zone1', cities: '山东、江苏、天津、上海', level: 1 },
  { _id: 'zone2', name: '二区', zoneKey: 'zone2', cities: '浙江、安徽、山西、河南、湖北、河北、江西', level: 2 },
  { _id: 'zone3', name: '三区', zoneKey: 'zone3', cities: '广东、辽宁、黑龙江、吉林、湖南、福建、重庆、四川、广西、北京', level: 3 },
  { _id: 'zone4', name: '偏远地区', zoneKey: 'zone4', cities: '宁夏、青海、贵州、云南、甘肃、海南、内蒙古', level: 4 }
];

const DEFAULT_FEE_MATRIX = {
  '5': { zone1: 0, zone2: 0, zone3: 0, zone4: 6 },
  '4': { zone1: 3, zone2: 4, zone3: 5, zone4: 7 },
  '3': { zone1: 4, zone2: 6, zone3: 7, zone4: 10 },
  '2': { zone1: 6, zone2: 9, zone3: 14, zone4: 20 },
  '1': { zone1: 20, zone2: 32, zone3: 40, zone4: 50 }
};

// 全局 app 状态（对应小程序 App.globalData）
const globalData = {
  userInfo: null,
  isAdmin: false,
  openid: ''
};

// ===== localStorage 操作封装 =====
const storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem('fh_' + key)); } catch(e) { return null; }
  },
  set(key, val) {
    localStorage.setItem('fh_' + key, JSON.stringify(val));
  },
  remove(key) {
    localStorage.removeItem('fh_' + key);
  }
};

// ===== 对应 wx.getStorageSync / wx.setStorageSync =====
function getStorageSync(key) { return storage.get(key); }
function setStorageSync(key, val) { storage.set(key, val); }
function removeStorageSync(key) { storage.remove(key); }

// ===== 初始化示例数据 =====
function initSampleData() {
  if (!storage.get('zones')) storage.set('zones', ZONES_DEFAULT);
  if (!storage.get('products')) storage.set('products', []);
  if (!storage.get('shippingFees')) storage.set('shippingFees', {});
  if (!storage.get('admins')) storage.set('admins', [{ username: 'admin', password: 'admin123' }]);
  if (!storage.get('favorites')) storage.set('favorites', []);
  // 恢复登录状态
  const userInfo = storage.get('userInfo');
  if (userInfo) {
    globalData.userInfo = userInfo;
    globalData.isAdmin = userInfo.isAdmin || false;
  }
}

// ===== 产品 CRUD（对应 util.js products） =====
const products = {
  getAll() {
    return Promise.resolve({ data: (storage.get('products') || []).filter(p => p.status !== 0) });
  },
  getByCategory(category) {
    const list = (storage.get('products') || []).filter(p => p.status !== 0 && p.category === category);
    return Promise.resolve({ data: list });
  },
  search(keyword) {
    const kw = keyword.toLowerCase();
    const list = (storage.get('products') || []).filter(p =>
      p.status !== 0 && (p.name.toLowerCase().includes(kw) || (p.category || '').toLowerCase().includes(kw))
    );
    return Promise.resolve({ data: list });
  },
  getById(id) {
    const p = (storage.get('products') || []).find(p => p._id === id) || null;
    return Promise.resolve({ data: p });
  },
  add(data) {
    const list = storage.get('products') || [];
    const item = { ...data, _id: 'p' + Date.now(), status: 1 };
    list.push(item);
    storage.set('products', list);
    // 初始化运费
    const fees = storage.get('shippingFees') || {};
    if (!fees[item._id]) { fees[item._id] = JSON.parse(JSON.stringify(DEFAULT_FEE_MATRIX)); storage.set('shippingFees', fees); }
    return Promise.resolve({ _id: item._id });
  },
  update(id, data) {
    const list = storage.get('products') || [];
    const idx = list.findIndex(p => p._id === id);
    if (idx !== -1) { list[idx] = { ...list[idx], ...data }; storage.set('products', list); }
    return Promise.resolve({});
  },
  delete(id) {
    const list = storage.get('products') || [];
    const idx = list.findIndex(p => p._id === id);
    if (idx !== -1) { list[idx].status = 0; storage.set('products', list); }
    const fees = storage.get('shippingFees') || {};
    delete fees[id]; storage.set('shippingFees', fees);
    return Promise.resolve({});
  }
};

// ===== 地区（对应 util.js zones） =====
const zones = {
  getAll() {
    return Promise.resolve({ data: storage.get('zones') || ZONES_DEFAULT });
  }
};

// ===== 运费（对应 util.js shippingFees） =====
const shippingFees = {
  getByProductId(productId) {
    const fees = storage.get('shippingFees') || {};
    const feeMatrix = fees[productId] || JSON.parse(JSON.stringify(DEFAULT_FEE_MATRIX));
    return Promise.resolve({ data: [{ feeMatrix }] });
  },
  save(productId, feeMatrix) {
    const fees = storage.get('shippingFees') || {};
    fees[productId] = feeMatrix;
    storage.set('shippingFees', fees);
    return Promise.resolve({});
  }
};

// ===== 管理员登录（对应云函数 adminLogin） =====
function adminLogin(username, password) {
  const admins = storage.get('admins') || [];
  const found = admins.find(a => a.username === username && a.password === password);
  return Promise.resolve(found ? { success: true } : { success: false, error: '用户名或密码错误' });
}

// ===== 收藏（对应 wx.getStorageSync('favorites')） =====
const favorites = {
  getAll() { return storage.get('favorites') || []; },
  toggle(product) {
    const list = this.getAll();
    const idx = list.findIndex(f => f._id === product._id);
    if (idx !== -1) {
      list.splice(idx, 1);
      storage.set('favorites', list);
      return false; // removed
    } else {
      list.push(product);
      storage.set('favorites', list);
      return true; // added
    }
  },
  isFav(id) { return (this.getAll()).some(f => f._id === id); },
  clear() { storage.set('favorites', []); }
};

// ===== 统计 =====
function getStats() {
  const ps = (storage.get('products') || []).filter(p => p.status !== 0);
  const zs = storage.get('zones') || ZONES_DEFAULT;
  const fees = storage.get('shippingFees') || {};
  return { productCount: ps.length, zoneCount: zs.length, feeCount: Object.keys(fees).length };
}

// ===== 数据导出 =====
function exportData() {
  const data = {
    products: storage.get('products'),
    zones: storage.get('zones'),
    shippingFees: storage.get('shippingFees'),
    exportTime: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'freight_data_' + Date.now() + '.json'; a.click();
  URL.revokeObjectURL(url);
  showToast('数据已导出');
}

// ===== 地区（对应 util.js zones，兼容 4区/5区 格式）=====
// JSON导入文件用 remote/extra；H5内部统一用 zone4（偏远）/zone5（超偏远）
const zones = {
  getAll() {
    return Promise.resolve({ data: storage.get('zones') || ZONES_DEFAULT });
  }
};

// ===== 数据导入（增强版，支持 JSON 和 Excel）=====
function doImportData(jsonData, mode) {
  // 标准化 zones：remote→zone4, extra→zone5，兼容旧格式
  if (jsonData.zones) {
    const normalizedZones = jsonData.zones.map(z => {
      if (z.zoneKey === 'remote') return { ...z, _id: 'zone4', zoneKey: 'zone4', name: z.name || '偏远地区', level: 4 };
      if (z.zoneKey === 'extra') return { ...z, _id: 'zone5', zoneKey: 'zone5', name: z.name || '超偏远地区', level: 5 };
      if (!z._id) return { ...z, _id: z.zoneKey };
      return z;
    });
    if (mode === 'replace') {
      storage.set('zones', normalizedZones);
    } else {
      const existing = storage.get('zones') || ZONES_DEFAULT;
      normalizedZones.forEach(nz => {
        if (!existing.find(e => e.zoneKey === nz.zoneKey)) existing.push(nz);
        else {
          const idx = existing.findIndex(e => e.zoneKey === nz.zoneKey);
          existing[idx] = nz;
        }
      });
      storage.set('zones', existing);
    }
  }

  // 标准化 shippingFees：productName→productId（name-based to id-based）
  let importFees = jsonData.shippingFees;
  if (importFees && Array.isArray(importFees)) {
    // 从 productName 转为 productId（使用 name 字段映射 _id）
    let importProducts = jsonData.products || [];
    const nameToId = {};
    importProducts.forEach(p => { if (p._id) nameToId[p.name] = p._id; });

    const feesObj = {};
    importFees.forEach(feeEntry => {
      const productName = feeEntry.productName;
      const productId = nameToId[productName];
      if (productId) {
        feesObj[productId] = {};
        ['zone1','zone2','zone3','zone4','zone5'].forEach(zk => {
          if (feeEntry[zk]) {
            feesObj[productId][zk] = { ...feeEntry[zk] };
          }
        });
        // 兼容 remote/extra
        if (feeEntry.remote) feesObj[productId]['zone4'] = { ...feeEntry.remote };
        if (feeEntry.extra) feesObj[productId]['zone5'] = { ...feeEntry.extra };
      }
    });
    importFees = feesObj;
  }

  // 标准化 products：补全 _id（如果没有的话）
  if (jsonData.products) {
    const normalizedProducts = jsonData.products.map((p, idx) => {
      if (!p._id) return { ...p, _id: 'p' + Date.now() + '_' + idx, status: 1 };
      return { ...p, status: p.status !== 0 ? 1 : 0 };
    });
    if (mode === 'replace') {
      storage.set('products', normalizedProducts);
    } else {
      const existing = storage.get('products') || [];
      normalizedProducts.forEach(np => {
        const existIdx = existing.findIndex(e => e.name === np.name);
        if (existIdx !== -1) existing[existIdx] = np;
        else existing.push(np);
      });
      storage.set('products', existing);
    }
  }

  if (importFees) {
    if (mode === 'replace') {
      storage.set('shippingFees', importFees);
    } else {
      const existingFees = storage.get('shippingFees') || {};
      Object.assign(existingFees, importFees);
      storage.set('shippingFees', existingFees);
    }
  }
}

// ===== Excel 导入（使用 SheetJS）=====
// 调用示例：importExcelFile(file).then(data => doImportData(data, 'replace')).catch(...)
function importExcelFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) { reject('未选择文件'); return; }
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const result = { products: [], zones: null, shippingFees: [] };

        // zone映射
        const zoneMap = {
          '一区': 'zone1', '二区': 'zone2', '三区': 'zone3',
          '偏远地区': 'zone4', '超偏远地区': 'zone5',
          'zone1': 'zone1', 'zone2': 'zone2', 'zone3': 'zone3',
          'remote': 'zone4', 'extra': 'zone5'
        };
        const quantityMap = {
          '5件及以上': '5', '4件': '4', '3件': '3', '2件': '2', '1件': '1',
          '5': '5', '4': '4', '3': '3', '2': '2', '1': '1'
        };
        const zoneCities = {
          zone1: '山东 江苏 天津 上海',
          zone2: '浙江 安徽 山西 河南 湖北 河北 江西',
          zone3: '广东 辽宁 黑龙江 吉林 湖南 福建 重庆 四川 广西 北京',
          zone4: '宁夏 青海 贵州 云南 甘肃 海南 内蒙古',
          zone5: '新疆 西藏'
        };
        const zoneNames = {
          zone1: '一区', zone2: '二区', zone3: '三区',
          zone4: '偏远地区', zone5: '超偏远地区'
        };

        workbook.SheetNames.forEach(sheetName => {
          // 跳过说明sheet
          if (['说明', 'README', 'Notes', 'Sheet1'].includes(sheetName)) return;
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          if (!rows || rows.length < 2) return;

          const productName = sheetName.trim();
          const product = {
            name: productName,
            category: '食品',
            icon: '🍪',
            tips: '5件包邮，偏远地区需补邮费差'
          };
          result.products.push(product);

          const feeEntry = { productName: productName };
          const zoneFeess = {};

          rows.forEach((row, rowIdx) => {
            if (!row || row.length === 0) return;
            const firstCell = String(row[0] || '').trim();
            // 跳过标题行
            if (firstCell === '' || firstCell.includes('★') || firstCell.includes('数量') || firstCell.includes('区') || firstCell.includes('件')) return;
            const qty = quantityMap[firstCell];
            if (!qty) return;

            // 从第1列开始，每列一个zone
            const zoneKeys = ['zone1', 'zone2', 'zone3', 'zone4', 'zone5'];
            zoneKeys.forEach((zk, colIdx) => {
              const cell = row[colIdx + 1];
              if (cell === undefined || cell === null || cell === '') return;
              const cellStr = String(cell).trim();
              if (cellStr.includes('咨询') || cellStr.includes('不发货')) return;
              let fee = null;
              if (cellStr.includes('包邮')) fee = 0;
              else {
                const match = cellStr.match(/(\d+)/);
                if (match) fee = parseInt(match[1]);
              }
              if (fee !== null) {
                if (!feeEntry[zk]) feeEntry[zk] = {};
                feeEntry[zk][qty] = fee;
              }
            });
          });

          if (Object.keys(feeEntry).length > 1) result.shippingFees.push(feeEntry);
        });

        // 补全 zones
        result.zones = Object.keys(zoneCities).map((zk, i) => ({
          _id: zk, zoneKey: zk, name: zoneNames[zk], cities: zoneCities[zk], level: i + 1
        }));

        resolve(result);
      } catch(err) {
        reject('Excel解析失败：' + err.message);
      }
    };
    reader.onerror = () => reject('文件读取失败');
    reader.readAsArrayBuffer(file);
  });
}
function doImportData(jsonData, mode) {
  if (mode === 'replace') {
    if (jsonData.products) storage.set('products', jsonData.products);
    if (jsonData.zones) storage.set('zones', jsonData.zones);
    if (jsonData.shippingFees) storage.set('shippingFees', jsonData.shippingFees);
  } else {
    // 合并模式
    if (jsonData.products) {
      const existing = storage.get('products') || [];
      const merged = [...existing];
      jsonData.products.forEach(p => {
        if (!merged.find(e => e._id === p._id)) merged.push(p);
      });
      storage.set('products', merged);
    }
    if (jsonData.zones) storage.set('zones', jsonData.zones);
    if (jsonData.shippingFees) {
      const existingFees = storage.get('shippingFees') || {};
      Object.assign(existingFees, jsonData.shippingFees);
      storage.set('shippingFees', existingFees);
    }
  }
}

// ===== Toast 工具 =====
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2000);
}

// ===== 产品列表 HTML 片段 =====
function renderProductItem(product, onclick) {
  return `<div class="product-item" onclick="${onclick}">
    <div class="product-img">${product.icon || '📦'}</div>
    <div class="product-info">
      <div class="product-name">${product.name}</div>
      <div class="product-desc">${product.category || ''}</div>
    </div>
    <div class="product-arrow">›</div>
  </div>`;
}
