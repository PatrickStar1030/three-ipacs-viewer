# 发布指南

## 📦 发布到 npm

### 1. 准备工作

确保你已经：
- 注册了 npm 账号
- 登录到 npm：`npm login`
- 更新了 `package.json` 中的版本号

### 2. 发布步骤

```bash
# 1. 构建项目
npm run build

# 2. 检查将要发布的文件
npm pack --dry-run

# 3. 发布到 npm
npm publish
```

### 3. 版本管理

```bash
# 补丁版本 (1.0.0 -> 1.0.1)
npm version patch

# 次要版本 (1.0.0 -> 1.1.0)
npm version minor

# 主要版本 (1.0.0 -> 2.0.0)
npm version major
```

## 🔧 配置说明

### package.json 关键字段

- `name`: `d3-polygon-mesh-viewer` - npm 包名
- `main`: UMD 版本，用于 CommonJS 环境
- `module`: ES Module 版本，用于现代打包工具
- `types`: TypeScript 声明文件
- `exports`: 现代模块导出配置
- `files`: 指定发布到 npm 的文件（build 目录）

### 构建配置

- **外部依赖**: `three` 和 `dat.gui` 设置为外部依赖，减小包体积
- **多格式支持**: 同时生成 ES Module 和 UMD 格式
- **类型声明**: 自动生成 TypeScript 声明文件

## 📋 发布检查清单

- [ ] 更新版本号
- [ ] 更新 CHANGELOG.md
- [ ] 运行 `npm run build`
- [ ] 运行 `npm run type-check`
- [ ] 运行 `npm run lint`
- [ ] 测试构建文件
- [ ] 运行 `npm pack --dry-run` 检查发布内容
- [ ] 发布到 npm

## 🚀 用户使用方式

### 安装

```bash
npm install d3-polygon-mesh-viewer
```

### 使用

```typescript
// ES Module
import { Viewer } from 'd3-polygon-mesh-viewer';

// CommonJS
const { Viewer } = require('d3-polygon-mesh-viewer');

// 浏览器 UMD
<script src="https://unpkg.com/d3-polygon-mesh-viewer"></script>
```

## 📝 注意事项

1. **依赖管理**: 用户需要单独安装 `three` 和 `dat.gui`
2. **版本兼容**: 确保与 Three.js 版本的兼容性
3. **文档更新**: 发布前更新 README.md 和文档
4. **测试**: 在不同环境中测试包的可用性
