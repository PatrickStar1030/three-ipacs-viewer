# Examples 目录

本目录包含 D3PolygonMeshViewer 的使用示例和可直接引用的构建文件。

## 📁 目录结构

```
examples/
├── README.md                           # 本说明文件
├── index.d.ts                          # TypeScript 声明文件
├── esm/                                # ES Module 版本（包含依赖）
│   └── d3-polygon-mesh-viewer.es.js    # 可直接在浏览器中使用的 ES Module 版本
└── umd/                                # UMD 版本（包含依赖）
    └── d3-polygon-mesh-viewer.umd.js   # 可直接在浏览器中使用的 UMD 版本
```

## 🚀 使用方法

### 在浏览器中使用 ES Module 版本

```html
<!DOCTYPE html>
<html>
<head>
    <title>D3PolygonMeshViewer ESM Demo</title>
</head>
<body>
    <div id="viewer"></div>
    
    <script type="module">
        // 导入 ES Module 版本（包含所有依赖）
        import { Viewer } from './esm/d3-polygon-mesh-viewer.es.js';
        
        const viewer = new Viewer({
            container: document.getElementById('viewer'),
            enableMobile: true
        });
    </script>
</body>
</html>
```

### 在浏览器中使用 UMD 版本

```html
<!DOCTYPE html>
<html>
<head>
    <title>D3PolygonMeshViewer UMD Demo</title>
</head>
<body>
    <div id="viewer"></div>
    
    <!-- 引入 UMD 版本（包含所有依赖） -->
    <script src="./umd/d3-polygon-mesh-viewer.umd.js"></script>
    <script>
        // 使用全局对象
        const viewer = new D3PolygonMeshViewer.Viewer({
            container: document.getElementById('viewer'),
            enableMobile: true
        });
    </script>
</body>
</html>
```

### 在 Node.js 项目中使用

```javascript
// 使用 ES Module
import { Viewer } from 'd3-polygon-mesh-viewer';

// 使用 CommonJS
const { Viewer } = require('d3-polygon-mesh-viewer');
```

## 📦 版本说明

### npm 版本（build/ 目录）
- **用途**: 发布到 npm 的版本
- **特点**: 外部依赖，需要用户单独安装 `three` 和 `dat.gui`
- **文件大小**: 较小（约 158KB）
- **适用场景**: Node.js 项目、现代打包工具

### 可直接引用版本（examples/ 目录）
- **用途**: 直接在浏览器中使用
- **特点**: 包含所有依赖，无需额外安装
- **文件大小**: 较大（约 1MB+）
- **适用场景**: 静态网站、CDN 引用、快速原型

## 🔄 自动更新

每次运行 `npm run build` 时，所有版本都会自动重新构建并更新到相应目录。

## 📝 注意事项

- 可直接引用版本包含完整的依赖，文件较大但使用方便
- npm 版本需要用户安装依赖，文件较小但需要配置
- 建议根据使用场景选择合适的版本
