# D3PolygonMeshViewer

基于 Three.js 的现代化 3D 多边形网格查看器，支持多种格式（STL、OBJ 等）

## 功能特性

- 🎯 **多格式支持**: 支持 STL、OBJ 等多种 3D 文件格式
- 🔧 **可扩展架构**: 基于 Map 的加载器管理系统，易于扩展新格式
- 📱 **移动端优化**: 内置移动端触摸控制和性能优化
- 🎮 **交互控制**: 基于 ArcballControls 的流畅 3D 交互
- 🛠️ **调试工具**: 集成 dat.GUI 调试界面
- 📦 **模块化设计**: 清晰的模块分离，便于维护和扩展
- 🎨 **类型安全**: 完整的 TypeScript 类型定义

## 技术栈

- **Three.js**: 3D 图形渲染引擎
- **TypeScript**: 类型安全的 JavaScript 超集
- **Vite**: 现代化的构建工具
- **ArcballControls**: 3D 场景交互控制
- **dat.GUI**: 调试界面工具

## 项目结构

```
3D-polygon-mesh-viewer/
├── src/                          # 源代码
│   ├── index.ts                  # 主入口文件
│   ├── render/                   # 渲染相关
│   │   └── viewer.ts            # 主查看器类
│   ├── loaders/                  # 数据加载器
│   │   └── index.ts             # 数据服务类
│   ├── event/                    # 事件处理
│   │   └── controls.ts          # 控制器类
│   ├── devtools/                 # 调试工具
│   │   └── utils.ts             # 调试工具类
│   └── types/                    # 类型定义
│       └── index.ts             # 所有类型定义
├── build/                        # 构建输出（npm 包）
│   ├── d3-polygon-mesh-viewer.es.js
│   └── d3-polygon-mesh-viewer.umd.js
├── examples/                     # 示例和演示
│   ├── esm/                     # ESM 示例
│   └── umd/                     # UMD 示例
├── data/                         # 示例数据
├── index.html                    # 开发环境入口
├── package.json                  # 项目配置
└── README.md                     # 项目文档
```

## 安装

```bash
npm install d3-polygon-mesh-viewer
```

## 基本使用

### 方式一：统一命名空间导入（推荐）

```typescript
// 导入功能类
import { Viewer, DataService, Controls, Utils } from 'd3-polygon-mesh-viewer';

// 导入类型定义
import type { ViewerOptions, FileFormat } from 'd3-polygon-mesh-viewer';

// 创建查看器
const viewer = new Viewer({
  container: document.getElementById('viewer'),
  enableMobile: true,  // 启用移动端优化
  debug: true          // 启用调试模式
});

// 加载 STL 文件
const files = [/* File 对象数组 */];
await viewer.loadDataFiles(files, FileFormat.STL);
```

### 方式二：默认导入

```typescript
import Viewer from 'd3-polygon-mesh-viewer';

const viewer = new Viewer({
  container: document.getElementById('viewer'),
  enableMobile: true
});
```

## 移动端优化配置

当设置 `enableMobile: true` 时，系统会自动应用以下优化：

### 控制器优化
- 启用触摸事件支持
- 调整旋转和缩放灵敏度
- 优化拖拽响应速度

### 渲染器优化
- 启用抗锯齿
- 优化像素比例
- 调整阴影质量

### 使用示例

```typescript
const viewer = new Viewer({
  container: document.getElementById('viewer'),
  enableMobile: true,  // 移动端优化
  debug: false         // 移动端建议关闭调试
});
```

## 文件操作 API

### 加载文件

```typescript
// 加载并替换所有文件
await viewer.loadDataFiles(files, FileFormat.STL);

// 添加文件到现有场景
await viewer.addDataFiles(files, FileFormat.OBJ);

// 添加单个文件
await viewer.addDataFile(file, FileFormat.STL);
```

### 文件管理

```typescript
// 移除文件
viewer.removeDataFile('filename.stl');

// 清空所有文件
viewer.clearMeshes();

// 设置文件可见性
viewer.getDataService().setFileVisibility('filename.stl', false);

// 设置文件透明度
viewer.getDataService().setFileOpacity('filename.stl', 0.5);

// 设置文件颜色
viewer.getDataService().setFileColor('filename.stl', '#ff0000');
```

## 高级访问

通过 getter 方法可以访问内部对象：

```typescript
// 获取容器元素
const container = viewer.getContainer();

// 获取控制器实例
const controls = viewer.getControls();

// 获取数据服务实例
const dataService = viewer.getDataService();

// 获取 Three.js 核心对象
const scene = viewer.getScene();
const camera = viewer.getCamera();
const renderer = viewer.getRenderer();
```

## 扩展新格式支持

### 1. 注册新加载器

```typescript
import { DataService, FileFormat } from 'd3-polygon-mesh-viewer';

const dataService = viewer.getDataService();

// 注册 PLY 格式加载器
dataService.registerLoader(
  FileFormat.PLY,
  new PLYLoader(),
  (data) => {
    // 自定义解析逻辑
    return geometry;
  }
);
```

### 2. 更新枚举

```typescript
// 在 src/types/index.ts 中添加新格式
export enum FileFormat {
  STL = 'stl',
  OBJ = 'obj',
  PLY = 'ply',
  // 添加新格式
  GLTF = 'gltf'
}
```

## 枚举使用指南

### FileFormat 枚举

```typescript
import { FileFormat } from 'd3-polygon-mesh-viewer';

// 支持的格式
FileFormat.STL  // STL 文件
FileFormat.OBJ  // OBJ 文件
FileFormat.PLY  // PLY 文件
```

### ReadMethod 枚举

```typescript
import { ReadMethod } from 'd3-polygon-mesh-viewer';

// 读取方式
ReadMethod.SINGLE  // 单个文件
ReadMethod.BATCH   // 批量文件
ReadMethod.FOLDER  // 文件夹
```

## 开发

### 安装依赖

```bash
npm install
```

### 开发服务器

```bash
npm run dev
```

### 构建

```bash
npm run build
```

### 类型检查

```bash
npm run type-check
```

### 代码检查

```bash
npm run lint
npm run lint:fix
```

## API 文档

生成 API 文档：

```bash
npm run docs
```

启动文档服务器：

```bash
npm run docs:serve
```

## 浏览器直接使用

### ESM 方式

```html
<!DOCTYPE html>
<html>
<head>
    <title>D3PolygonMeshViewer - ESM</title>
</head>
<body>
    <div id="viewer"></div>
    <script type="module">
        import { Viewer } from './examples/esm/d3-polygon-mesh-viewer.es.js';
        
        const viewer = new Viewer({
            container: document.getElementById('viewer'),
            enableMobile: true
        });
    </script>
</body>
</html>
```

### UMD 方式

```html
<!DOCTYPE html>
<html>
<head>
    <title>D3PolygonMeshViewer - UMD</title>
    <script src="https://unpkg.com/three@0.152.0/build/three.min.js"></script>
    <script src="https://unpkg.com/dat.gui@0.7.9/build/dat.gui.min.js"></script>
</head>
<body>
    <div id="viewer"></div>
    <script src="./examples/umd/d3-polygon-mesh-viewer.umd.js"></script>
    <script>
        const viewer = new D3PolygonMeshViewer.Viewer({
            container: document.getElementById('viewer'),
            enableMobile: true
        });
    </script>
</body>
</html>
```

### 直接使用示例文件

你也可以直接使用构建好的示例文件：

- **ESM 示例**: 打开 `examples/esm/index.html`
- **UMD 示例**: 打开 `examples/umd/index.html`

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### 2025-08-25

- 模型中心归一到原点，统一旋转与复位基准
- 自转与复位逻辑稳定化（旋转中禁止复位）
- 一键恢复数据材质（颜色、透明度）到初始状态
- 新增相机姿态获取（position、lookAt、up）与示例按钮
- 修复并完善 UMD/ESM 示例的初始化与加载方式