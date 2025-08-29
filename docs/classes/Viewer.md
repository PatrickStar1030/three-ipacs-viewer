[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / Viewer

# Class: Viewer

Defined in: render/viewer.ts:28

## Constructors

### Constructor

> **new Viewer**(`options`): `Viewer`

Defined in: render/viewer.ts:195

初始化Three.js场景

#### Parameters

##### options

[`ViewerOptions`](../interfaces/ViewerOptions.md)

配置选项

#### Returns

`Viewer`

## Properties

### dataService

> **dataService**: `null` \| [`DataService`](DataService.md) = `null`

Defined in: render/viewer.ts:83

数据服务

## Methods

### getContainer()

> **getContainer**(): `HTMLDivElement`

Defined in: render/viewer.ts:90

获取容器元素

#### Returns

`HTMLDivElement`

容器元素

***

### getControls()

> **getControls**(): `null` \| [`Controls`](Controls.md)

Defined in: render/viewer.ts:98

获取控制器实例

#### Returns

`null` \| [`Controls`](Controls.md)

控制器实例，如果未初始化则返回 null

***

### getDataService()

> **getDataService**(): `null` \| [`DataService`](DataService.md)

Defined in: render/viewer.ts:106

获取数据服务实例

#### Returns

`null` \| [`DataService`](DataService.md)

数据服务实例，如果未初始化则返回 null

***

### autoFrameToMeshes()

> **autoFrameToMeshes**(): `void`

Defined in: render/viewer.ts:124

自动调整相机视角以适配所有可见的网格

该方法会：
- 计算所有可见网格的包围盒
- 调整相机位置到合适的观察距离
- 更新控制器目标点

#### Returns

`void`

#### Example

```typescript
// 手动调整视角
viewer.autoFrameToMeshes();
```

***

### setGizmosVisible()

> **setGizmosVisible**(`visible`): `void`

Defined in: render/viewer.ts:135

切换调试轨道显示状态

#### Parameters

##### visible

`boolean`

是否显示调试轨道

#### Returns

`void`

***

### setGridVisible()

> **setGridVisible**(`visible`): `void`

Defined in: render/viewer.ts:145

切换网格显示状态

#### Parameters

##### visible

`boolean`

是否显示网格

#### Returns

`void`

***

### setAxesVisible()

> **setAxesVisible**(`visible`): `void`

Defined in: render/viewer.ts:155

切换坐标轴显示状态

#### Parameters

##### visible

`boolean`

是否显示坐标轴

#### Returns

`void`

***

### getScene()

> **getScene**(): `null` \| `Scene`

Defined in: render/viewer.ts:171

获取场景对象

#### Returns

`null` \| `Scene`

Three.js 场景对象，如果未初始化则返回 null

***

### getCamera()

> **getCamera**(): `null` \| `PerspectiveCamera`

Defined in: render/viewer.ts:179

获取相机对象

#### Returns

`null` \| `PerspectiveCamera`

Three.js 透视相机对象，如果未初始化则返回 null

***

### getRenderer()

> **getRenderer**(): `null` \| `WebGLRenderer`

Defined in: render/viewer.ts:187

获取渲染器对象

#### Returns

`null` \| `WebGLRenderer`

Three.js WebGL 渲染器对象，如果未初始化则返回 null

***

### updateDebugInfo()

> **updateDebugInfo**(): `void`

Defined in: render/viewer.ts:333

#### Returns

`void`

***

### fromFiles()

> **fromFiles**(`files`, `options`, `format?`): `Promise`\<`void`\>

Defined in: render/viewer.ts:383

加载本地文件

追加加载本地文件到场景中，不清空现有网格。支持单个或批量加载。

#### Parameters

##### files

要加载的文件，单个 File 或 File 数组

`File` | `File`[]

##### options

[`LayerOptions`](../interfaces/LayerOptions.md)

图层配置选项，用于设置颜色、可见性、透明度等

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选，指定加载器格式

#### Returns

`Promise`\<`void`\>

#### Example

```typescript
// 加载单个文件
await viewer.fromFiles(
  new File(['...'], 'model.stl'), 
  { name: 'model', color: '#ffff00', transparency: 20, visible: true }, 
  FileFormat.STL
);

// 批量加载文件
await viewer.fromFiles(
  [file1, file2], 
  { name: 'batch', color: '#00ffff', transparency: 35, visible: false }, 
  FileFormat.OBJ
);
```

***

### clear()

> **clear**(`target`): `void`

Defined in: render/viewer.ts:420

清除指定图层

根据图层名称或配置对象清除指定的图层。按 LayerOptions.name 作为唯一标识。

#### Parameters

##### target

要清除的图层，支持以下格式：
  - 字符串：图层名称
  - 字符串数组：多个图层名称
  - LayerOptions 对象：图层配置对象
  - LayerOptions 数组：多个图层配置对象

`string` | [`LayerOptions`](../interfaces/LayerOptions.md) | `string`[] | [`LayerOptions`](../interfaces/LayerOptions.md)[]

#### Returns

`void`

#### Example

```typescript
// 清除单个图层（使用名称）
viewer.clear('artery');

// 清除多个图层（使用名称数组）
viewer.clear(['artery', 'vein']);

// 使用图层配置对象
viewer.clear({ 
  name: 'artery', 
  color: '#ff0000', 
  transparency: 20, 
  visible: true, 
  path: '...' 
});
```

***

### clearAll()

> **clearAll**(): `void`

Defined in: render/viewer.ts:436

清空所有图层

清除场景中的所有图层和材质资源。

#### Returns

`void`

***

### rotate()

> **rotate**(`speedDegPerSec?`): `void`

Defined in: render/viewer.ts:448

开始自动旋转

始终绕世界上方向（+Y）水平向右旋转，不受物体姿态影响。

#### Parameters

##### speedDegPerSec?

旋转速度（度/秒），未传时默认 30°/s

`null` | `number`

#### Returns

`void`

***

### stopRotate()

> **stopRotate**(): `void`

Defined in: render/viewer.ts:458

停止自动旋转

停止场景的自动旋转，保持当前姿态。

#### Returns

`void`

***

### setLayerVisibility()

> **setLayerVisibility**(`target`, `visible`): `void`

Defined in: render/viewer.ts:490

设置图层可见性

设置指定图层的显示或隐藏状态。支持单个或批量操作。

#### Parameters

##### target

目标图层，支持以下格式：
  - 字符串：图层名称
  - 字符串数组：多个图层名称
  - LayerOptions 对象：图层配置对象
  - LayerOptions 数组：多个图层配置对象

`string` | [`LayerOptions`](../interfaces/LayerOptions.md) | `string`[] | [`LayerOptions`](../interfaces/LayerOptions.md)[]

##### visible

`boolean`

是否可见

#### Returns

`void`

#### Example

```typescript
// 显示单个图层
viewer.setLayerVisibility('artery', true);

// 隐藏多个图层
viewer.setLayerVisibility(['artery', 'vein'], false);

// 使用图层配置对象
viewer.setLayerVisibility(
  { name: 'artery', color: '#f00', transparency: 20, visible: true, path: '...' }, 
  true
);
```

***

### setLayerOpacity()

> **setLayerOpacity**(`target`, `transparency`): `void`

Defined in: render/viewer.ts:511

设置图层透明度

设置指定图层的透明度。支持单个或批量操作。

#### Parameters

##### target

目标图层，支持以下格式：
  - 字符串：图层名称
  - 字符串数组：多个图层名称
  - LayerOptions 对象：图层配置对象
  - LayerOptions 数组：多个图层配置对象

`string` | [`LayerOptions`](../interfaces/LayerOptions.md) | `string`[] | [`LayerOptions`](../interfaces/LayerOptions.md)[]

##### transparency

`number`

透明度值（0-100）
  - 0: 完全不透明（opacity=1）
  - 100: 完全透明（opacity=0）

#### Returns

`void`

***

### setLayerColor()

> **setLayerColor**(`target`, `color`): `void`

Defined in: render/viewer.ts:532

设置图层颜色

设置指定图层的颜色。支持单个或批量操作。

#### Parameters

##### target

目标图层，支持以下格式：
  - 字符串：图层名称
  - 字符串数组：多个图层名称
  - LayerOptions 对象：图层配置对象
  - LayerOptions 数组：多个图层配置对象

`string` | [`LayerOptions`](../interfaces/LayerOptions.md) | `string`[] | [`LayerOptions`](../interfaces/LayerOptions.md)[]

##### color

颜色值，支持十六进制字符串或数值

`string` | `number`

#### Returns

`void`

***

### fromUrl()

> **fromUrl**(`options`, `format?`): `Promise`\<`void`\>

Defined in: render/viewer.ts:588

从 URL 加载模型

根据 LayerOptions 中的 path 字段从 URL 加载模型，并追加到当前场景。
支持单个或批量加载，不会清空现有内容。

#### Parameters

##### options

图层配置选项，单个或多个 LayerOptions 对象
  - 需包含 path（URL）、color、transparency、visible 等字段

[`LayerOptions`](../interfaces/LayerOptions.md) | [`LayerOptions`](../interfaces/LayerOptions.md)[]

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选，指定加载器格式（如 FileFormat.STL）

#### Returns

`Promise`\<`void`\>

#### Example

```typescript
// 加载单个模型
await viewer.fromUrl({
  name: 'artery', 
  color: '#ff0000', 
  transparency: 20, 
  visible: true,
  path: 'https://example.com/artery.stl'
}, FileFormat.STL);

// 批量加载模型
await viewer.fromUrl([
  { 
    name: 'artery', 
    color: '#ff0000', 
    transparency: 20, 
    visible: true, 
    path: 'https://example.com/artery.stl' 
  },
  { 
    name: 'vein',   
    color: '#0000ff', 
    transparency: 20, 
    visible: true, 
    path: 'https://example.com/vein.stl' 
  }
], FileFormat.STL);
```

***

### update()

> **update**(`params`): `void`

Defined in: render/viewer.ts:636

更新光照参数

动态更新场景中的光照参数，包括强度、颜色和方向。

#### Parameters

##### params

`Partial`\<[`LightParams`](../interfaces/LightParams.md)\>

光照参数对象，所有属性均为可选
  - ambientIntensity: 环境光强度 (0-2)
  - ambientColor: 环境光颜色（十六进制字符串或数值）
  - dirIntensity: 主平行光强度 (0-5)
  - dirColor: 主平行光颜色（十六进制字符串或数值）
  - dirX: 主平行光 X 坐标位置 (-10 到 10)
  - dirY: 主平行光 Y 坐标位置 (-10 到 10)
  - dirZ: 主平行光 Z 坐标位置 (-10 到 10)
  - backIntensity: 背光强度 (0-5)
  - backColor: 背光颜色（十六进制字符串或数值）

#### Returns

`void`

#### Example

```typescript
// 更新环境光
viewer.update({ ambientIntensity: 0.3, ambientColor: '#ffffff' });

// 更新主平行光
viewer.update({ 
  dirIntensity: 1.2, 
  dirColor: '#ffaa00', 
  dirX: 2, 
  dirY: -1, 
  dirZ: 3 
});

// 更新背光
viewer.update({ backIntensity: 0.5, backColor: '#0000ff' });
```

***

### destroy()

> **destroy**(): `void`

Defined in: render/viewer.ts:700

销毁实例

清理所有资源并销毁实例。调用此方法后，实例将无法继续使用。

清理的资源包括：
- GUI 调试面板
- 轨道控制器
- 窗口事件监听器
- 数据服务及其管理的所有网格和材质
- Three.js 场景、渲染器、相机
- 光源和环境贴图
- 坐标轴辅助器

#### Returns

`void`

#### Example

```typescript
// 在组件卸载时调用
viewer.destroy();

// 或者在使用完毕后调用
viewer.loadDataFiles(files, options);
// ... 使用查看器
viewer.destroy(); // 清理资源
```

***

### setBackgroundColor()

> **setBackgroundColor**(`color`): `void`

Defined in: render/viewer.ts:805

设置场景背景颜色

动态更改场景的背景颜色，支持多种颜色格式。

#### Parameters

##### color

背景颜色，支持以下格式：
  - 十六进制字符串：'#ff0000'、'#f00'、'0xff0000'
  - 颜色名称：'red'、'blue'、'white'、'black'
  - 数值：0xff0000

`string` | `number`

#### Returns

`void`

#### Example

```typescript
// 使用十六进制字符串
viewer.setBackgroundColor('#ff0000');  // 红色
viewer.setBackgroundColor('#00ff00');  // 绿色
viewer.setBackgroundColor('#0000ff');  // 蓝色

// 使用颜色名称
viewer.setBackgroundColor('white');    // 白色
viewer.setBackgroundColor('black');    // 黑色
viewer.setBackgroundColor('gray');     // 灰色

// 使用数值
viewer.setBackgroundColor(0xff0000);   // 红色
viewer.setBackgroundColor(0x00ff00);   // 绿色
```

***

### setCameraPose()

> **setCameraPose**(`position?`, `lookAt?`): `void`

Defined in: render/viewer.ts:840

设置相机位置与朝向

精确控制相机的位置和观察目标。两个参数均为可选，
未传入的参数将保持当前值不变。

#### Parameters

##### position?

相机位置，可以是 Vector3 对象或包含 x、y、z 坐标的对象

`Vector3` | \{ `x?`: `number`; `y?`: `number`; `z?`: `number`; \}

##### lookAt?

观察目标位置，可以是 Vector3 对象或包含 x、y、z 坐标的对象

`Vector3` | \{ `x?`: `number`; `y?`: `number`; `z?`: `number`; \}

#### Returns

`void`

#### Example

```typescript
// 只设置相机位置，保持当前观察目标
viewer.setCameraPose({ x: 10, y: 5, z: 10 });

// 只设置观察目标，保持当前相机位置
viewer.setCameraPose(undefined, { x: 0, y: 0, z: 0 });

// 同时设置相机位置和观察目标
viewer.setCameraPose(
  { x: 20, y: 10, z: 20 },
  { x: 0, y: 0, z: 0 }
);

// 使用 Vector3 对象
const position = new Vector3(15, 8, 15);
const target = new Vector3(0, 0, 0);
viewer.setCameraPose(position, target);
```

***

### resetView()

> **resetView**(): `void`

Defined in: render/viewer.ts:860

复位：恢复到加载/框选后的初始视角

#### Returns

`void`

***

### markHomePose()

> **markHomePose**(): `void`

Defined in: render/viewer.ts:885

将当前视角标记为复位时的“初始视角”

#### Returns

`void`
