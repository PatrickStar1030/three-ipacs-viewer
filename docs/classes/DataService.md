[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / DataService

# Class: DataService

Defined in: loaders/index.ts:23

3D 数据服务
- 支持多种 3D 格式的单个/批量加载
- 提供文件级 CRUD（新增、查询、更新、删除）
- 负责将网格加入指定 `scene`，并使用共享材质按"类型"复用
- 自动识别文件格式并使用对应的加载器
- 使用 Map 统一管理所有格式的加载器，便于扩展

## Constructors

### Constructor

> **new DataService**(`params`): `DataService`

Defined in: loaders/index.ts:47

构造函数

#### Parameters

##### params

[`DataServiceParams`](../interfaces/DataServiceParams.md)

#### Returns

`DataService`

## Methods

### registerLoader()

> **registerLoader**(`loader`): `void`

Defined in: loaders/index.ts:95

注册新的文件格式加载器

该方法允许扩展支持的文件格式。注册后，系统将能够自动识别和加载该格式的文件。

#### Parameters

##### loader

[`IModelLoader`](../interfaces/IModelLoader.md)\<`any`\>

加载器实例，通常是 Three.js 的加载器对象

#### Returns

`void`

#### Example

```typescript
import { PLYLoader } from 'three/addons/loaders/PLYLoader.js';
import { FileFormat, ReadMethod } from '@/types/index.js';

const plyLoader = new PLYLoader();
dataService.registerLoader(
  FileFormat.PLY,
  plyLoader,
  (data: ArrayBuffer) => {
    const geometry = plyLoader.parse(data);
    return new Mesh(geometry, new MeshPhongMaterial());
  },
  ReadMethod.ARRAY_BUFFER
);
```

***

### unregisterLoader()

> **unregisterLoader**(`format`): `void`

Defined in: loaders/index.ts:99

#### Parameters

##### format

[`FileFormat`](../enumerations/FileFormat.md)

#### Returns

`void`

***

### getSupportedFormats()

> **getSupportedFormats**(): [`FileFormat`](../enumerations/FileFormat.md)[]

Defined in: loaders/index.ts:113

获取支持的文件格式列表

#### Returns

[`FileFormat`](../enumerations/FileFormat.md)[]

支持的文件格式枚举数组

#### Example

```typescript
const formats = dataService.getSupportedFormats();
console.log('支持的文件格式:', formats);
// 输出: [FileFormat.STL, FileFormat.OBJ]
```

***

### getSupportedFormatStrings()

> **getSupportedFormatStrings**(): `string`[]

Defined in: loaders/index.ts:127

获取支持的文件格式字符串列表

#### Returns

`string`[]

支持的文件格式字符串数组

#### Example

```typescript
const formatStrings = dataService.getSupportedFormatStrings();
console.log('支持的文件格式字符串:', formatStrings);
// 输出: ['stl', 'obj']
```

***

### isFormatSupported()

> **isFormatSupported**(`format`): `boolean`

Defined in: loaders/index.ts:144

检查文件格式是否被支持

#### Parameters

##### format

`string`

文件格式字符串（如 'stl', 'obj'）

#### Returns

`boolean`

是否支持该格式

#### Example

```typescript
const isStlSupported = dataService.isFormatSupported('stl');
console.log('STL 格式是否支持:', isStlSupported); // true

const isFbxSupported = dataService.isFormatSupported('fbx');
console.log('FBX 格式是否支持:', isFbxSupported); // false
```

***

### getFormatFromExtension()

> **getFormatFromExtension**(`extension`): `null` \| [`FileFormat`](../enumerations/FileFormat.md)

Defined in: loaders/index.ts:162

根据文件扩展名获取文件格式枚举

#### Parameters

##### extension

`string`

文件扩展名（不包含点，如 'stl', 'obj'）

#### Returns

`null` \| [`FileFormat`](../enumerations/FileFormat.md)

文件格式枚举或 null（如果格式不支持）

#### Example

```typescript
const stlFormat = dataService.getFormatFromExtension('stl');
console.log('STL 格式枚举:', stlFormat); // FileFormat.STL

const unknownFormat = dataService.getFormatFromExtension('xyz');
console.log('未知格式:', unknownFormat); // null
```

***

### addFiles()

> **addFiles**(`files`, `options`, `format?`): `Promise`\<`void`\>

Defined in: loaders/index.ts:194

批量追加加载 3D 文件（不清空现有网格）

该方法会在现有网格的基础上追加新的文件，不会清空当前场景。

#### Parameters

##### files

`File`[]

3D 文件列表

##### options

[`LayerOptions`](../interfaces/LayerOptions.md)

类型到显示别名/样式配置

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选的文件格式枚举，用于强制指定加载器类型

#### Returns

`Promise`\<`void`\>

#### Throws

当文件格式不支持或文件解析失败时抛出错误

#### Example

```typescript
const additionalFiles = [file4, file5];
const options = {
  'vein': { name: '静脉', color: '#0000ff', opacity: 0.9, visible: true }
};

// 自动检测格式
await dataService.addMany(additionalFiles, options);

// 强制使用 OBJ 格式
await dataService.addMany(additionalFiles, options, FileFormat.OBJ);
```

***

### addUrls()

> **addUrls**(`urls`, `options`, `format?`): `Promise`\<`void`\>

Defined in: loaders/index.ts:205

批量追加加载 3D 文件（URL 形式）

#### Parameters

##### urls

`string`[]

3D 文件 URL 列表

##### options

[`LayerOptions`](../interfaces/LayerOptions.md)

类型到显示别名/样式配置

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选的文件格式枚举，用于强制指定加载器类型

#### Returns

`Promise`\<`void`\>

***

### addOne()

> **addOne**(`file`, `options`, `format?`): `Promise`\<`void`\>

Defined in: loaders/index.ts:235

追加单个 3D 文件（不清空现有网格）

该方法会在现有网格的基础上追加单个文件，不会清空当前场景。

#### Parameters

##### file

`File`

单个 3D 文件

##### options

[`LayerOptions`](../interfaces/LayerOptions.md)

类型到显示别名/样式配置

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选的文件格式枚举，用于强制指定加载器类型

#### Returns

`Promise`\<`void`\>

#### Throws

当文件格式不支持或文件解析失败时抛出错误

#### Example

```typescript
const singleFile = new File(['...'], 'model.stl');
const options = {
  'model': { name: '模型', color: '#ffff00', opacity: 1.0, visible: true }
};

// 自动检测格式
await dataService.addOne(singleFile, options);

// 强制使用 STL 格式
await dataService.addOne(singleFile, options, FileFormat.STL);
```

***

### addOneFromUrl()

> **addOneFromUrl**(`url`, `options`, `format?`): `Promise`\<`void`\>

Defined in: loaders/index.ts:247

追加单个 3D 文件（URL 形式）

#### Parameters

##### url

`string`

单个 3D 文件 URL

##### options

[`LayerOptions`](../interfaces/LayerOptions.md)

类型到显示别名/样式配置

##### format?

[`FileFormat`](../enumerations/FileFormat.md)

可选的文件格式枚举，用于强制指定加载器类型

#### Returns

`Promise`\<`void`\>

***

### getFileInfo()

> **getFileInfo**(`key`): `null` \| [`DataFileInfo`](../interfaces/DataFileInfo.md)

Defined in: loaders/index.ts:268

获取已加载文件的信息

#### Parameters

##### key

`string`

#### Returns

`null` \| [`DataFileInfo`](../interfaces/DataFileInfo.md)

对应文件信息或 null（如果文件不存在）

#### Example

```typescript
const fileInfo = dataService.getFileInfo('lung_nodule_1.stl');
if (fileInfo) {
  console.log('文件类型:', fileInfo.type);
  console.log('是否可见:', fileInfo.visible);
  console.log('透明度:', fileInfo.opacity);
  console.log('颜色:', fileInfo.color);
}
```

***

### getMeshMap()

> **getMeshMap**(): `Map`\<`string`, [`DataFileInfo`](../interfaces/DataFileInfo.md)\>

Defined in: loaders/index.ts:276

获取网格映射表

#### Returns

`Map`\<`string`, [`DataFileInfo`](../interfaces/DataFileInfo.md)\>

网格映射表

***

### setFileVisibility()

> **setFileVisibility**(`key`, `visible`): `void`

Defined in: loaders/index.ts:293

设置单个文件的可见性

#### Parameters

##### key

`string`

##### visible

`boolean`

是否可见

#### Returns

`void`

#### Example

```typescript
// 隐藏特定文件
dataService.setFileVisibility('lung_nodule_1.stl', false);

// 显示特定文件
dataService.setFileVisibility('artery.stl', true);
```

***

### setFileOpacity()

> **setFileOpacity**(`key`, `opacity`): `void`

Defined in: loaders/index.ts:321

设置单个文件的透明度

注意：为避免影响同类型的其它文件，该方法会克隆材质并仅作用于当前文件。
这意味着即使多个文件属于同一类型，修改其中一个文件的透明度不会影响其他文件。

#### Parameters

##### key

`string`

##### opacity

`number`

透明度（0-1，0 为完全透明，1 为完全不透明）

#### Returns

`void`

#### Example

```typescript
// 设置为半透明
dataService.setFileOpacity('lung_nodule_1.stl', 0.5);

// 设置为完全不透明
dataService.setFileOpacity('artery.stl', 1.0);

// 设置为完全透明
dataService.setFileOpacity('vein.stl', 0.0);
```

***

### setFileColor()

> **setFileColor**(`key`, `color`): `void`

Defined in: loaders/index.ts:374

设置单个文件的颜色

注意：为避免影响同类型的其它文件，该方法会克隆材质并仅作用于当前文件。
这意味着即使多个文件属于同一类型，修改其中一个文件的颜色不会影响其他文件。

#### Parameters

##### key

`string`

##### color

颜色值（十六进制字符串或数值）

`string` | `number`

#### Returns

`void`

#### Example

```typescript
// 使用十六进制字符串
dataService.setFileColor('lung_nodule_1.stl', '#ff0000');

// 使用数值
dataService.setFileColor('artery.stl', 0x00ff00);

// 使用 CSS 颜色名称
dataService.setFileColor('vein.stl', 'blue');
```

***

### removeFile()

> **removeFile**(`key`): `void`

Defined in: loaders/index.ts:428

删除单个已加载文件

该方法会：
- 从场景移除网格并释放几何体
- 若该类型无其它网格在使用共享材质，则一并释放该材质
- 更新调试信息

#### Parameters

##### key

`string`

#### Returns

`void`

#### Example

```typescript
// 删除特定文件
dataService.removeFile('lung_nodule_1.stl');

// 删除后检查是否还存在
const fileInfo = dataService.getFileInfo('lung_nodule_1.stl');
console.log('文件是否还存在:', fileInfo !== null); // false
```

***

### clearAll()

> **clearAll**(): `void`

Defined in: loaders/index.ts:471

清空所有已加载的网格与材质，并触发调试信息更新

该方法会：
- 从场景移除所有网格
- 释放所有几何体
- 释放所有材质
- 清空内部映射表
- 更新调试信息

#### Returns

`void`

#### Example

```typescript
// 清空所有内容
dataService.clearAll();

// 清空后检查是否还有文件
const groups = dataService.getHierarchy({});
console.log('剩余文件组数:', groups.length); // 0
```

***

### frameToAllMeshes()

> **frameToAllMeshes**(): `void`

Defined in: loaders/index.ts:507

计算所有网格的包围盒，居中平移并调整相机与控制器到合适的观察距离

该方法会：
- 计算所有已加载网格的包围盒
- 将所有网格平移到场景中心
- 调整相机位置到合适的观察距离
- 更新控制器目标点

#### Returns

`void`

#### Example

```typescript
// 加载文件后自动框选
await dataService.addMany(files, options);
dataService.frameToAllMeshes();

// 或者手动调用以重新框选
dataService.frameToAllMeshes();
```

***

### autoFrameToAllMeshes()

> **autoFrameToAllMeshes**(): `void`

Defined in: loaders/index.ts:540

自动调整相机和控制器以适配所有可见的网格

该方法会：
- 计算所有可见网格的包围盒
- 调整相机位置到合适的观察距离
- 更新控制器目标点
- 不移动网格位置，只调整视角

#### Returns

`void`

#### Example

```typescript
// 加载文件后自动调整视角
await dataService.addOneFromUrl(url, options);
// 会自动调用 autoFrameToAllMeshes()
```
