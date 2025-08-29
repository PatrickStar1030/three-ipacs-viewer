[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / Controls

# Class: Controls

Defined in: event/controls.ts:9

控制器管理类
负责 ArcballControls 的初始化、配置和管理

## Constructors

### Constructor

> **new Controls**(`camera`, `renderer`, `scene`, `options`): `Controls`

Defined in: event/controls.ts:32

创建控制器实例

#### Parameters

##### camera

`PerspectiveCamera`

相机对象

##### renderer

`WebGLRenderer`

渲染器对象

##### scene

`Scene`

场景对象

##### options

[`ControlsOptions`](../interfaces/ControlsOptions.md) = `{}`

控制器配置选项

#### Returns

`Controls`

## Methods

### bindEvent()

> **bindEvent**(`eventType`, `callback`): `void`

Defined in: event/controls.ts:151

绑定事件回调函数

#### Parameters

##### eventType

[`ControlEventType`](../type-aliases/ControlEventType.md)

事件类型

##### callback

[`ControlEventCallback`](../type-aliases/ControlEventCallback.md)

回调函数

#### Returns

`void`

#### Example

```typescript
// 绑定拖拽事件
controls.bindEvent('drag', (event) => {
  console.log('拖拽事件触发:', event);
});

// 绑定旋转事件
controls.bindEvent('rotate', (event) => {
  console.log('旋转事件触发:', event);
});

// 绑定缩放事件
controls.bindEvent('zoom', (event) => {
  console.log('缩放事件触发:', event);
});
```

***

### unbindEvent()

> **unbindEvent**(`eventType`): `void`

Defined in: event/controls.ts:167

解绑指定事件类型的所有回调函数

#### Parameters

##### eventType

[`ControlEventType`](../type-aliases/ControlEventType.md)

事件类型

#### Returns

`void`

#### Example

```typescript
// 解绑所有拖拽事件
controls.unbindEvent('drag');
```

***

### unbindEventCallback()

> **unbindEventCallback**(`eventType`, `callback`): `void`

Defined in: event/controls.ts:183

解绑指定事件类型的特定回调函数

#### Parameters

##### eventType

[`ControlEventType`](../type-aliases/ControlEventType.md)

事件类型

##### callback

[`ControlEventCallback`](../type-aliases/ControlEventCallback.md)

要解绑的回调函数

#### Returns

`void`

#### Example

```typescript
const myCallback = (event) => console.log('事件触发:', event);
controls.bindEvent('drag', myCallback);
// ... 使用后解绑
controls.unbindEventCallback('drag', myCallback);
```

***

### getControls()

> **getControls**(): `null` \| `ArcballControls`

Defined in: event/controls.ts:200

获取 ArcballControls 实例

#### Returns

`null` \| `ArcballControls`

ArcballControls 实例

***

### getEventStats()

> **getEventStats**(): `object`

Defined in: event/controls.ts:214

获取事件统计信息

#### Returns

`object`

事件统计对象

##### drag

> **drag**: `number`

##### rotate

> **rotate**: `number`

##### pan

> **pan**: `number`

##### zoom

> **zoom**: `number`

##### change

> **change**: `number`

#### Example

```typescript
const stats = controls.getEventStats();
console.log('拖拽事件监听器数量:', stats.drag);
console.log('旋转事件监听器数量:', stats.rotate);
```

***

### update()

> **update**(): `void`

Defined in: event/controls.ts:233

更新控制器

#### Returns

`void`

***

### setTarget()

> **setTarget**(`target`): `void`

Defined in: event/controls.ts:251

设置控制器目标点

#### Parameters

##### target

`Vector3`

目标点坐标

#### Returns

`void`

***

### getTarget()

> **getTarget**(): `Vector3`

Defined in: event/controls.ts:262

获取当前目标点

#### Returns

`Vector3`

当前目标点坐标

***

### setGizmosVisible()

> **setGizmosVisible**(`visible`): `void`

Defined in: event/controls.ts:273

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

Defined in: event/controls.ts:283

切换网格显示状态

#### Parameters

##### visible

`boolean`

是否显示网格

#### Returns

`void`

***

### startAutoRotate()

> **startAutoRotate**(`speedDegPerSec?`): `void`

Defined in: event/controls.ts:295

开始/更新自动旋转

始终绕世界上方向（+Y）进行水平向右旋转，不受物体姿态影响。

#### Parameters

##### speedDegPerSec?

`number`

水平角速度（度/秒），未提供时默认 30°/s

#### Returns

`void`

***

### stopAutoRotate()

> **stopAutoRotate**(): `void`

Defined in: event/controls.ts:303

停止自动旋转

#### Returns

`void`

***

### dispose()

> **dispose**(): `void`

Defined in: event/controls.ts:342

销毁控制器

#### Returns

`void`
