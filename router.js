// router.js - 路由系统（对应小程序 wx.navigateTo / wx.switchTab）

const router = {
  stack: [],
  currentPage: 'index',

  // 切换页面（tabBar 页面用 switchTab 效果，直接跳转）
  go(page, params) {
    this.stack.push(this.currentPage);
    this._show(page, params);
  },

  // 返回上一页（对应 wx.navigateBack）
  back() {
    const prev = this.stack.pop() || 'index';
    this._show(prev);
  },

  _show(page, params) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const el = document.getElementById('page-' + page);
    if (el) el.classList.add('active');
    this.currentPage = page;
    // 触发页面 onShow
    const handler = window[page + 'Page'];
    if (handler && handler.onShow) handler.onShow(params);
    // 滚动到顶部
    window.scrollTo(0, 0);
  }
};
