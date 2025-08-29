[**D3PolygonMeshViewer API Documentation v1.0.0**](../README.md)

***

[D3PolygonMeshViewer API Documentation](../globals.md) / IModelLoader

# Interface: IModelLoader\<TInput\>

Defined in: types/index.ts:141

文件格式到加载器的映射类型

## Type Parameters

### TInput

`TInput` = `any`

## Properties

### format

> **format**: [`FileFormat`](../enumerations/FileFormat.md)

Defined in: types/index.ts:142

***

### readMethod

> **readMethod**: [`ReadMethod`](../enumerations/ReadMethod.md)

Defined in: types/index.ts:143

***

### parse()

> **parse**: (`data`) => `Mesh`\<`BufferGeometry`\<`NormalBufferAttributes`\>, `Material` \| `Material`[]\> \| `Group`

Defined in: types/index.ts:144

#### Parameters

##### data

`TInput`

#### Returns

`Mesh`\<`BufferGeometry`\<`NormalBufferAttributes`\>, `Material` \| `Material`[]\> \| `Group`
