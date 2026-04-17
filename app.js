// app.js - 应用入口（对应小程序 app.js）

document.addEventListener('DOMContentLoaded', function () {
  // 初始化数据（对应 App.onLaunch）
  initSampleData();

  // 检查 URL 参数（支持分享链接直跳）
  const params = new URLSearchParams(location.search);
  const productId = params.get('product');

  if (productId) {
    router.go('fee', productId);
  } else {
    // 默认首页
    indexPage.onShow();
  }
});
