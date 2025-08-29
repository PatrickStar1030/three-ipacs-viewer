[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / Utils

# Class: Utils

Defined in: devtools/utils.ts:8

调试工具类
负责 dat.GUI 调试面板的初始化、配置和管理

## Constructors

### Constructor

> **new Utils**(`options`): `Utils`

Defined in: devtools/utils.ts:20

创建调试工具实例

#### Parameters

##### options

[`DebugOptions`](../interfaces/DebugOptions.md) = `{}`

调试工具配置选项

#### Returns

`Utils`

## Methods

### initGUI()

> **initGUI**(`lights`, `_scene`, `enableAxes`, `onAxesChange?`): `void`

Defined in: devtools/utils.ts:32

初始化 dat.GUI 调试面板

#### Parameters

##### lights

[`LightObjects`](../interfaces/LightObjects.md)

光源对象

##### \_scene

`any`

##### enableAxes

`boolean`

是否显示坐标轴

##### onAxesChange?

(`visible`) => `void`

坐标轴显示状态改变的回调

#### Returns

`void`

***

### updateDebugInfo()

> **updateDebugInfo**(`meshMap`, `materialMap`): `void`

Defined in: devtools/utils.ts:126

更新调试信息

#### Parameters

##### meshMap

`Map`\<`string`, `any`\>

网格映射

##### materialMap

`Map`\<`string`, `any`\>

材质映射

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: devtools/utils.ts:172

销毁调试面板

#### Returns

`void`

***

### getGUI()

> **getGUI**(): `null` \| `GUI`

Defined in: devtools/utils.ts:183

获取 dat.GUI 实例

#### Returns

`null` \| `GUI`

dat.GUI 实例
