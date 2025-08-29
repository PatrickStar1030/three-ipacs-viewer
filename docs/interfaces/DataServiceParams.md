[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / DataServiceParams

# Interface: DataServiceParams

Defined in: types/index.ts:152

数据服务构造函数参数

## Properties

### scene

> **scene**: `any`

Defined in: types/index.ts:154

Three.js 场景

***

### camera

> **camera**: `any`

Defined in: types/index.ts:156

透视相机

***

### controls

> **controls**: `any`

Defined in: types/index.ts:158

Arcball 控制器

***

### customLoaders?

> `optional` **customLoaders**: [`LoaderMap`](../type-aliases/LoaderMap.md)

Defined in: types/index.ts:160

可选自定义加载器映射

***

### meshMap

> **meshMap**: `Map`\<`string`, [`DataFileInfo`](DataFileInfo.md)\>

Defined in: types/index.ts:162

名称到文件信息的 Map（外部传入以便与主类共享）

***

### updateDebugInfo()?

> `optional` **updateDebugInfo**: () => `void`

Defined in: types/index.ts:164

可选调试信息更新回调

#### Returns

`void`
