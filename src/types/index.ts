import { Side, Mesh, Material, Group } from 'three'

export interface ViewerOptions {
  container: HTMLDivElement
  width?: number
  height?: number
  backgroundColor?: string
  enableShadows?: boolean
  enableAxes?: boolean
  isDev?: boolean
  enableMobile?: boolean  // 是否启用移动端优化
}

export interface MaterialParams {
  shininess: number
  specular: string
  emissiveIntensity: number
  opacity: number
  side: Side
}

export interface LightParams {
  ambientIntensity: number
  ambientColor: string
  dirIntensity: number
  dirColor: string
  dirX: number
  dirY: number
  dirZ: number
  backIntensity: number
  backColor: string
}

export interface DataFileInfo {
  mesh: Mesh | Group
  material: Material
  color: number
  opacity: number
  visible: boolean
  /** 初始颜色（十六进制数值） */
  initialColor: number
  /** 初始不透明度（0-1） */
  initialOpacity: number
}

export interface MeshMap {
  [fileName: string]: DataFileInfo
}

// 层级别名配置接口
export interface LayerOptions {
  name: string;                 // 显示名称（英文/键名）
  nameCn?: string;              // 显示名称（中文）
  path: string;                 // 最小层级模型的 URL 路径（必填）
  color: string | number;       // 颜色
  transparency: number;         // 透明度（0-100，以 testData 为准，必填）
  visible: boolean;             // 是否默认显示
  volume?: string;              // 体积（字符串形式，例："476.36ml"）
  surface?: string;             // 表面积（字符串形式，例："366.9cm2"）
}

// 分组逻辑已下放到页面层，SDK 不再提供 DataOptions 分组配置

// 文件分类信息接口
export interface FileClassification {
  file: File;             // 原始文件
  type: string;           // 分类类型
  layerOptions: LayerOptions;      // 层级别名配置
}

// 文件分级结构返回接口
export interface FileHierarchy {
  type: string;           // 文件类型
  layerOptions: LayerOptions;      // 层级别名配置
  files: string[];        // 该类型下的文件名列表
  count: number;          // 文件数量
}

/**
 * 支持的文件格式枚举
 */
export enum FileFormat {
	STL = 'stl',
	OBJ = 'obj',
	PLY = 'ply',
	FBX = 'fbx',
	GLTF = 'gltf',
	GLB = 'glb',
	DAE = 'dae',
	WRL = 'wrl',
	X3D = 'x3d'
}

/**
 * 文件读取方法枚举
 */
export enum ReadMethod {
	ARRAY_BUFFER = 'arrayBuffer',
	TEXT = 'text'
}

/**
 * 控制器事件类型
 */
export type ControlEventType = 'drag' | 'rotate' | 'pan' | 'zoom' | 'change';

/**
 * 控制器事件回调函数类型
 */
export type ControlEventCallback = (event?: any) => void;

/**
 * 控制器配置选项
 */
export interface ControlsOptions {
    /** 是否启用移动端优化 */
    enableMobile?: boolean;
}

/**
 * 调试工具配置选项
 */
export interface DebugOptions {
    /** 是否显示调试面板 */
    enabled?: boolean;
    /** 调试面板的顶部边距 */
    marginTop?: number;
}

/**
 * 光源对象接口
 */
export interface LightObjects {
    /** 环境光 */
    ambientLight: any;
    /** 主平行光 */
    dirLight: any;
    /** 背光 */
    backLight: any;
}

/**
 * 文件格式到加载器的映射类型
 */
export interface IModelLoader<TInput = any> {
    format: FileFormat;
    readMethod: ReadMethod;
    parse: (data: TInput) => Mesh | Group;
}

export type LoaderMap = Map<FileFormat, IModelLoader<any>>;

/**
 * 数据服务构造函数参数
 */
export interface DataServiceParams {
	/** Three.js 场景 */
	scene: any;
	/** 控制器实例 */
	controls: any;
	/** 可选自定义加载器映射 */
	customLoaders?: LoaderMap;
	/** 名称到文件信息的 Map（外部传入以便与主类共享） */
	meshMap: Map<string, DataFileInfo>;
	/** 可选调试信息更新回调 */
	updateDebugInfo?: () => void;
}

/**
 * 类型统计信息接口
 */
export interface TypeInfo {
    /** 文件数量 */
    count: number;
    /** 可见文件数量 */
    visible: number;
    /** 平均透明度 */
    avgOpacity: number;
    /** 颜色值 */
    color: number;
}

/**
 * 相机位置和朝向参数
 */
export interface CameraPoseParams {
    /** 相机位置 - 支持数组格式 [x, y, z] */
    position?: number[] | null;
    /** 观察目标 - 支持数组格式 [x, y, z] */
    lookAt?: number[] | null;
    /** 上方向 - 支持数组格式 [x, y, z] */
    up?: number[] | null;
}

/**
 * 角速度参数
 */
export type HPR = {
  x: number;
  y: number;
  z: number;
}