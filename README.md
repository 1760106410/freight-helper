# 运费帮手 H5 网页版

无需备案，直接部署到免费服务器！

## 部署到 Vercel（推荐，最简单）

### 方法一：图形界面部署（无需命令行）

1. **注册 Vercel 账号**
   - 访问 https://vercel.com
   - 用 GitHub 账号登录（最简单）

2. **上传项目**
   - 在 Vercel 页面点击 "Add New Project"
   - 选择 "Import Third-Party Git Repository"
   - 或者直接拖拽 `h5` 文件夹到页面

3. **配置项目**
   - Framework Preset: 选择 "Other"
   - 点击 "Deploy"

4. **完成！**
   - 获得一个免费域名，如 `your-app.vercel.app`
   - 用户直接浏览器打开即可使用

### 方法二：使用 Vercel CLI

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 进入项目目录
cd C:\Users\Administrator\WorkBuddy\20260415095001\h5

# 3. 部署
vercel

# 4. 按提示操作
# - Set up and deploy? Y
# - Which scope? 选择你的账号
# - Link to existing project? N
# - Project name? freight-helper
# - Directory? ./
# - Override settings? N

# 5. 获得网址！
```

---

## 部署到 Netlify

1. **注册 Netlify**
   - 访问 https://netlify.com
   - 用 GitHub 账号登录

2. **拖拽部署**
   - 直接把 `h5` 文件夹拖到 Netlify 页面
   - 等待部署完成
   - 获得网址！

---

## 功能说明

- ✅ 产品列表展示
- ✅ 运费查询计算表
- ✅ 产品搜索
- ✅ 收藏功能
- ✅ 管理员后台（添加/编辑/删除产品）
- ✅ 运费规则管理
- ✅ 数据导入/导出
- ✅ 本地存储，刷新不丢失

## 数据存储

所有数据存储在浏览器本地（localStorage），换浏览器或清缓存会丢失。

**重要：请定期使用「导出数据」功能备份！**

## 管理员密码

默认密码：`admin123`

---

## 本地测试

直接用浏览器打开 `index.html` 即可：

```bash
# Windows
start index.html

# 或者双击文件打开
```
