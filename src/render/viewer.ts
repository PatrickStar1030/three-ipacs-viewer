import {
    Scene,
    WebGLRenderer,
    PerspectiveCamera,
    PMREMGenerator,
    AmbientLight,
    DirectionalLight,
    AxesHelper,
    Color
} from 'three';
import {
    ViewerOptions,
    LightParams,
    DataFileInfo,
    LayerOptions,
    FileFormat,
    CameraPoseParams
} from '@/types';
import { Vector3 } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import DataService from '@/loaders';
import Controls from '@/controls';
import Utils from '@/devtools/utils';

const defined = (value: any) => {
    return value !== undefined && value !== null;
}

export default class Viewer {
    /** 容器元素（用于渲染Three.js画布） */
    private container: HTMLDivElement;
    /** 渲染区域宽度 */
    private width: number = 0;
    /** 渲染区域高度 */
    private height: number = 0;
    /** 背景颜色（十六进制字符串） */
    private backgroundColor: string = '#000000';
    /** 是否启用阴影效果 */
    private enableShadows: boolean = false;
    /** 是否显示坐标轴辅助线 */
    private enableAxes: boolean = false;
    /** 是否为开发模式（显示调试面板等） */
    private isDev: boolean = false;
    /** 是否启用移动端优化 */
    private enableMobile: boolean = false;
    /** Three.js 场景对象 */
    private scene: Scene | null = null;
    /** Three.js 透视相机 */
    private camera: PerspectiveCamera | null = null;
    /** Three.js 渲染器 */
    private renderer: WebGLRenderer | null = null;
    /** 控制器管理实例 */
    private controls: Controls | null = null;
    /** 房间环境光（用于PBR环境贴图） */
    private roomEnvironment: RoomEnvironment | null = null;
    /** 环境光源 */
    private ambientLight!: AmbientLight;
    /** 主方向光源 */
    private dirLight!: DirectionalLight;
    /** 背面补光源 */
    private backLight!: DirectionalLight;
    /** ResizeObserver用于监听容器尺寸变化 */
    private resizeObserver?: ResizeObserver;
    /** 绑定后的窗口尺寸变更处理函数 */
    private boundOnResize?: () => void;

    /** 是否已保存“初始视角” */


    /** 存储所有数据文件信息的Map（key为唯一标识） */
    private meshMap: Map<string, DataFileInfo> = new Map();
    /** 坐标轴辅助对象 */
    private axesHelper: AxesHelper | null = null;
    // 已移除：业务性的加载配置缓存由使用者自行管理
    /** 调试工具实例 */
    private debugUtils: Utils | null = null;
    	/** 数据服务 */
	public dataService: DataService | null = null;


    /**
     * 获取容器元素
     * @returns 容器元素
     */
    public getContainer(): HTMLDivElement {
        return this.container;
    }

    /**
     * 获取控制器实例
     * @returns 控制器实例，如果未初始化则返回 null
     */
    public getControls(): Controls | null {
        return this.controls;
    }

    	/**
	 * 获取数据服务实例
	 * @returns 数据服务实例，如果未初始化则返回 null
	 */
	public getDataService(): DataService | null {
		return this.dataService;
	}

	/**
	 * 自动调整相机视角以适配所有可见的网格
	 * 
	 * 该方法会：
	 * - 计算所有可见网格的包围盒
	 * - 调整相机位置到合适的观察距离
	 * - 更新控制器目标点
	 * 
	 * @example
	 * ```typescript
	 * // 手动调整视角
	 * viewer.autoFrameToMeshes();
	 * ```
	 */
	public autoFrameToMeshes(): void {
		if (this.dataService) {
			    // ArcballControls 会自动处理视角调整，无需手动调用
		}
	}

	/**
	 * 切换调试轨道显示状态
	 * @param visible 是否显示调试轨道
	 */
	public setGizmosVisible(visible: boolean): void {
		if (this.controls) {
			this.controls.setGizmosVisible(visible);
		}
	}

	/**
	 * 切换网格显示状态
	 * @param visible 是否显示网格
	 */
	public setGridVisible(visible: boolean): void {
		if (this.controls) {
			this.controls.setGridVisible(visible);
		}
	}

	/**
	 * 切换坐标轴显示状态
	 * @param visible 是否显示坐标轴
	 */
	public setAxesVisible(visible: boolean): void {
		if (!this.scene) return;
		if (visible && !this.axesHelper) {
			this.axesHelper = new AxesHelper(400);
			this.scene.add(this.axesHelper);
		} else if (!visible && this.axesHelper) {
			this.scene.remove(this.axesHelper);
			this.axesHelper.dispose();
			this.axesHelper = null;
		}
	}

    /**
     * 获取场景对象
     * @returns Three.js 场景对象，如果未初始化则返回 null
     */
    public getScene(): Scene | null {
        return this.scene;
    }

    /**
     * 获取相机对象
     * @returns Three.js 透视相机对象，如果未初始化则返回 null
     */
    public getCamera(): PerspectiveCamera | null {
        return this.camera;
    }

    /**
     * 获取渲染器对象
     * @returns Three.js WebGL 渲染器对象，如果未初始化则返回 null
     */
    public getRenderer(): WebGLRenderer | null {
        return this.renderer;
    }

    /**
     * 初始化Three.js场景
     * @param options 配置选项
     */
    constructor(options: ViewerOptions) {
        if (!defined(options.container)) {
            throw new Error('container is required');
        }
        this.container = options.container;
        // 默认铺满父容器：若未传入尺寸，则使用父容器尺寸
        this.width = options.width ?? this.container.clientWidth;
        this.height = options.height ?? this.container.clientHeight;
        this.backgroundColor = options.backgroundColor || '#000000';
        this.enableShadows = options.enableShadows || false;
        this.enableAxes = options.enableAxes || false;
        this.isDev = options.isDev || false;
        this.enableMobile = options.enableMobile || false;
        this.initThree();
    }

    private initThree() {
        // 创建场景
        this.scene = new Scene();
        this.scene.background = new Color(this.backgroundColor);
        // 创建相机
        // 使用容器尺寸初始化相机与渲染器
        const initialWidth = (this.container?.clientWidth || this.width);
        const initialHeight = (this.container?.clientHeight || this.height);
        this.camera = new PerspectiveCamera(60, initialWidth / initialHeight, 0.1, 10000);
        this.camera.position.set(0, 0, 100);

        // 创建渲染器
        this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(initialWidth, initialHeight);
        this.renderer.shadowMap.enabled = this.enableShadows;
        this.container.appendChild(this.renderer.domElement);

        // RoomEnvironment 作为PBR环境光源
        const pmremGenerator = new PMREMGenerator(this.renderer);
        this.roomEnvironment = new RoomEnvironment();
        this.scene.environment = pmremGenerator.fromScene(this.roomEnvironment, 0.04).texture;
        pmremGenerator.dispose();

        // 创建控制器
        this.controls = new Controls(this.camera, this.renderer, this.scene, {
            //是否启用移动端优化
            enableMobile: this.enableMobile
        });
        // 初始化光照
        // 环境光
        this.ambientLight = new AmbientLight(0xffffff, 0.1);
        this.scene!.add(this.ambientLight);

        // 主平行光
        this.dirLight = new DirectionalLight(0xffffff, 0.8);
        this.dirLight.position.set(1, -1, 1);
        this.scene!.add(this.dirLight);

        // 背光
        this.backLight = new DirectionalLight(0xffffff, 0.3);
        this.backLight.position.set(-1, 1, -1);
        this.scene!.add(this.backLight);

        // 初始化调试辅助器（仅开发模式）
        if (this.isDev) {
            this.initHelpers();
            this.debugUtils = new Utils({ enabled: true });
            this.debugUtils.initGUI(
                {
                    ambientLight: this.ambientLight,
                    dirLight: this.dirLight,
                    backLight: this.backLight
                },
                this.scene,
                this.enableAxes,
                (visible: boolean) => {
                    this.enableAxes = visible;
                    if (visible && !this.axesHelper) {
                        this.axesHelper = new AxesHelper(400);
                        this.scene!.add(this.axesHelper);
                    } else if (!visible && this.axesHelper) {
                        this.scene!.remove(this.axesHelper);
                        this.axesHelper.dispose();
                        this.axesHelper = null;
                    }
                }
            );
        }

        // 初始化数据服务
        this.dataService = new DataService({
            scene: this.scene!,
            controls: this.controls!,
            meshMap: this.meshMap,
            updateDebugInfo: this.updateDebugInfo.bind(this)
        });

        // 开始动画循环
        this.animate();

        // 同步尺寸到父容器
        this.updateSizeFromContainer();

        // 监听容器与窗口大小变化
        this.setupResizeListeners();
    }

    private setupResizeListeners() {
        // 容器尺寸变化观察
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(() => {
                this.updateSizeFromContainer();
            });
            this.resizeObserver.observe(this.container);
        }
        // 窗口大小变化兜底（缓存绑定后的引用，确保可正确移除）
        this.boundOnResize = this.boundOnResize || this.onResize.bind(this);
        window.addEventListener('resize', this.boundOnResize);
    }

    private updateSizeFromContainer() {
        if (!this.container || !this.renderer || !this.camera) return;
        const w = this.container.clientWidth || this.width;
        const h = this.container.clientHeight || this.height;
        if (w <= 0 || h <= 0) return;
        this.width = w;
        this.height = h;
        this.renderer.setSize(w, h);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    private initHelpers() {
        if (this.enableAxes && !this.axesHelper) {
            this.axesHelper = new AxesHelper(400);
            this.scene!.add(this.axesHelper);
        }
    }

    // 更新调试信息
    public updateDebugInfo() {
        if (this.debugUtils) {
            this.debugUtils.updateDebugInfo(this.meshMap, new Map());
        }
    }

    private animate() {
        requestAnimationFrame(this.animate.bind(this));
        // 更新控制器（包含自动旋转等增量逻辑）
        if (this.controls) {
            this.controls.update();
        }
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    private onResize() {
        this.updateSizeFromContainer();
    }

    // 业务性的一键替换加载接口已移除，由 SDK 使用者自行组合调用

    /**
     * 加载本地文件
     * 
     * 追加加载本地文件到场景中，不清空现有网格。支持单个或批量加载。
     * 
     * @param files - 要加载的文件，单个 File 或 File 数组
     * @param options - 图层配置选项，用于设置颜色、可见性、透明度等
     * @param format - 可选，指定加载器格式
     * 
     * @example
     * ```typescript
     * // 加载单个文件
     * await viewer.fromFiles(
     *   new File(['...'], 'model.stl'), 
     *   { name: 'model', color: '#ffff00', transparency: 20, visible: true }, 
     *   FileFormat.STL
     * );
     * 
     * // 批量加载文件
     * await viewer.fromFiles(
     *   [file1, file2], 
     *   { name: 'batch', color: '#00ffff', transparency: 35, visible: false }, 
     *   FileFormat.OBJ
     * );
     * ```
     */
    public async fromFiles(files: File | File[], options: LayerOptions, format?: FileFormat): Promise<void> {
        if (!this.dataService) return;
        const list = Array.isArray(files) ? files : [files];
        if (list.length === 0) return;
        await this.dataService.addFiles(list, options, format);
    }

    /**
     * 清除指定图层
     * 
     * 根据图层名称或配置对象清除指定的图层。按 LayerOptions.name 作为唯一标识。
     * 
     * @param target - 要清除的图层，支持以下格式：
     *   - 字符串：图层名称
     *   - 字符串数组：多个图层名称
     *   - LayerOptions 对象：图层配置对象
     *   - LayerOptions 数组：多个图层配置对象
     * 
     * @example
     * ```typescript
     * // 清除单个图层（使用名称）
     * viewer.clear('artery');
     * 
     * // 清除多个图层（使用名称数组）
     * viewer.clear(['artery', 'vein']);
     * 
     * // 使用图层配置对象
     * viewer.clear({ 
     *   name: 'artery', 
     *   color: '#ff0000', 
     *   transparency: 20, 
     *   visible: true, 
     *   path: '...' 
     * });
     * ```
     */
    public clear(target: LayerOptions | LayerOptions[] | string | string[]): void {
        if (!this.dataService) return;
        const list: string[] = Array.isArray(target)
            ? (typeof target[0] === 'string' ? target as string[] : (target as LayerOptions[]).map(o => o.name))
            : (typeof target === 'string' ? [target] : [target.name]);
        for (const key of list) {
            this.dataService.removeFile(key);
        }
        this.updateDebugInfo();
    }

    /**
     * 清空所有图层
     * 
     * 清除场景中的所有图层和材质资源。
     */
    public clearAll(): void {
        if (!this.dataService) return;
        this.dataService.clearAll();
        this.updateDebugInfo();
    }

    /**
     * 开始自动旋转
     * 
     * 始终绕世界上方向（+Y）水平向右旋转，不受物体姿态影响。
     * @param speedDegPerSec 旋转速度（度/秒），未传时默认 30°/s
     */
    public rotate(speedDegPerSec?: number | null): void {
        if (!this.controls) return;
        this.controls.startAutoRotate(typeof speedDegPerSec === 'number' ? speedDegPerSec : undefined);
    }

    /**
     * 停止自动旋转
     * 
     * 停止场景的自动旋转，保持当前姿态。
     */
    public stopRotate(): void {
        if (!this.controls) return;
        this.controls.stopAutoRotate();
    }



    /**
     * 设置图层可见性
     * 
     * 设置指定图层的显示或隐藏状态。支持单个或批量操作。
     * 
     * @param target - 目标图层，支持以下格式：
     *   - 字符串：图层名称
     *   - 字符串数组：多个图层名称
     *   - LayerOptions 对象：图层配置对象
     *   - LayerOptions 数组：多个图层配置对象
     * @param visible - 是否可见
     * 
     * @example
     * ```typescript
     * // 显示单个图层
     * viewer.setLayerVisibility('artery', true);
     * 
     * // 隐藏多个图层
     * viewer.setLayerVisibility(['artery', 'vein'], false);
     * 
     * // 使用图层配置对象
     * viewer.setLayerVisibility(
     *   { name: 'artery', color: '#f00', transparency: 20, visible: true, path: '...' }, 
     *   true
     * );
     * ```
     */
    public setLayerVisibility(target: LayerOptions | LayerOptions[] | string | string[], visible: boolean): void {
        if (!this.dataService) return;
        const names = this.normalizeTargetToNames(target);
        for (const n of names) this.dataService.setFileVisibility(n, visible);
        this.updateDebugInfo();
    }

    /**
     * 设置图层透明度
     * 
     * 设置指定图层的透明度。支持单个或批量操作。
     * 
     * @param target - 目标图层，支持以下格式：
     *   - 字符串：图层名称
     *   - 字符串数组：多个图层名称
     *   - LayerOptions 对象：图层配置对象
     *   - LayerOptions 数组：多个图层配置对象
     * @param transparency - 透明度值（0-100）
     *   - 0: 完全透明（opacity=0）
     *   - 100: 完全不透明（opacity=1）
     */
    public setLayerOpacity(target: LayerOptions | LayerOptions[] | string | string[], transparency: number): void {
        if (!this.dataService) return;
        const clamped = Math.max(0, Math.min(100, transparency));
        const opacity = clamped / 100;
        const names = this.normalizeTargetToNames(target);
        for (const n of names) this.dataService.setFileOpacity(n, opacity);
        this.updateDebugInfo();
    }

    /**
     * 设置图层颜色
     * 
     * 设置指定图层的颜色。支持单个或批量操作。
     * 
     * @param target - 目标图层，支持以下格式：
     *   - 字符串：图层名称
     *   - 字符串数组：多个图层名称
     *   - LayerOptions 对象：图层配置对象
     *   - LayerOptions 数组：多个图层配置对象
     * @param color - 颜色值，支持十六进制字符串或数值
     */
    public setLayerColor(target: LayerOptions | LayerOptions[] | string | string[], color: number | string): void {
        if (!this.dataService) return;
        const names = this.normalizeTargetToNames(target);
        for (const n of names) this.dataService.setFileColor(n, color);
        this.updateDebugInfo();
    }

    // 归一化：将 name / name[] / LayerOptions / LayerOptions[] 统一转换为名称数组
    private normalizeTargetToNames(target: LayerOptions | LayerOptions[] | string | string[]): string[] {
        if (Array.isArray(target)) {
            if (target.length === 0) return [];
            return typeof target[0] === 'string' ? (target as string[]) : (target as LayerOptions[]).map(o => o.name);
        }
        return typeof target === 'string' ? [target] : [target.name];
    }

    /**
     * 从 URL 加载模型
     * 
     * 根据 LayerOptions 中的 path 字段从 URL 加载模型，并追加到当前场景。
     * 支持单个或批量加载，不会清空现有内容。
     * 
     * @param options - 图层配置选项，单个或多个 LayerOptions 对象
     *   - 需包含 path（URL）、color、transparency、visible 等字段
     * @param format - 可选，指定加载器格式（如 FileFormat.STL）
     * 
     * @example
     * ```typescript
     * // 加载单个模型
     * await viewer.fromUrl({
     *   name: 'artery', 
     *   color: '#ff0000', 
     *   transparency: 20, 
     *   visible: true,
     *   path: 'https://example.com/artery.stl'
     * }, FileFormat.STL);
     *
     * // 批量加载模型
     * await viewer.fromUrl([
     *   { 
     *     name: 'artery', 
     *     color: '#ff0000', 
     *     transparency: 20, 
     *     visible: true, 
     *     path: 'https://example.com/artery.stl' 
     *   },
     *   { 
     *     name: 'vein',   
     *     color: '#0000ff', 
     *     transparency: 20, 
     *     visible: true, 
     *     path: 'https://example.com/vein.stl' 
     *   }
     * ], FileFormat.STL);
     * ```
     */
    public async fromUrl(options: LayerOptions | LayerOptions[], format?: FileFormat): Promise<void> {
        if (!this.dataService) return;
        const list = Array.isArray(options) ? options : [options];
        if (list.length === 0) return;
        await this.dataService.addUrls(list.map(o => o.path), list, format);
    }

    /**
     * 重置功能
     * 1、重置视角到初始状态
     * 2、重置数据应用到初始配置
     */
    public reset(): void {
        if (!this.controls) return;
        if (!this.dataService) return;
        this.controls.resetView();
        this.dataService.resetData();
    }

    // 清理材质Map
    // 已移除：材质由 DataService 内部按每个图层独立管理

    // 清理当前场景中的已加载网格
    // 已移除：清理网格由 DataService 统一实现

    /**
     * 更新光照参数
     * 
     * 动态更新场景中的光照参数，包括强度、颜色和方向。
     * 
     * @param params - 光照参数对象，所有属性均为可选
     *   - ambientIntensity: 环境光强度 (0-2)
     *   - ambientColor: 环境光颜色（十六进制字符串或数值）
     *   - dirIntensity: 主平行光强度 (0-5)
     *   - dirColor: 主平行光颜色（十六进制字符串或数值）
     *   - dirX: 主平行光 X 坐标位置 (-10 到 10)
     *   - dirY: 主平行光 Y 坐标位置 (-10 到 10)
     *   - dirZ: 主平行光 Z 坐标位置 (-10 到 10)
     *   - backIntensity: 背光强度 (0-5)
     *   - backColor: 背光颜色（十六进制字符串或数值）
     * 
     * @example
     * ```typescript
     * // 更新环境光
     * viewer.update({ ambientIntensity: 0.3, ambientColor: '#ffffff' });
     * 
     * // 更新主平行光
     * viewer.update({ 
     *   dirIntensity: 1.2, 
     *   dirColor: '#ffaa00', 
     *   dirX: 2, 
     *   dirY: -1, 
     *   dirZ: 3 
     * });
     * 
     * // 更新背光
     * viewer.update({ backIntensity: 0.5, backColor: '#0000ff' });
     * ```
     */
    public update(params: Partial<LightParams>) {
        if (!this.scene) return;
        if (params.ambientIntensity !== undefined && this.ambientLight) {
            this.ambientLight.intensity = params.ambientIntensity;
        }
        if (params.ambientColor !== undefined && this.ambientLight) {
            this.ambientLight.color.set(params.ambientColor);
        }

        if (params.dirIntensity !== undefined && this.dirLight) {
            this.dirLight.intensity = params.dirIntensity;
        }
        if (params.dirColor !== undefined && this.dirLight) {
            this.dirLight.color.set(params.dirColor);
        }
        if (this.dirLight) {
            if (params.dirX !== undefined) this.dirLight.position.x = params.dirX;
            if (params.dirY !== undefined) this.dirLight.position.y = params.dirY;
            if (params.dirZ !== undefined) this.dirLight.position.z = params.dirZ;
        }

        if (params.backIntensity !== undefined && this.backLight) {
            this.backLight.intensity = params.backIntensity;
        }
        if (params.backColor !== undefined && this.backLight) {
            this.backLight.color.set(params.backColor);
        }
    }

    /**
     * 销毁实例
     * 
     * 清理所有资源并销毁实例。调用此方法后，实例将无法继续使用。
     * 
     * 清理的资源包括：
     * - GUI 调试面板
     * - 轨道控制器
     * - 窗口事件监听器
     * - 数据服务及其管理的所有网格和材质
     * - Three.js 场景、渲染器、相机
     * - 光源和环境贴图
     * - 坐标轴辅助器
     * 
     * @example
     * ```typescript
     * // 在组件卸载时调用
     * viewer.destroy();
     * 
     * // 或者在使用完毕后调用
     * viewer.loadDataFiles(files, options);
     * // ... 使用查看器
     * viewer.destroy(); // 清理资源
     * ```
     */
    public destroy(): void {
        // 销毁调试工具
        if (this.debugUtils) {
            this.debugUtils.destroy();
            this.debugUtils = null;
        }
        // 清理控制器
        if (this.controls) {
            this.controls.dispose();
            this.controls = null;
        }
        // 清理ResizeObserver
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = undefined;
        }
        // 移除窗口事件监听器
        if (this.boundOnResize) {
            window.removeEventListener('resize', this.boundOnResize);
            this.boundOnResize = undefined;
        }
        // 清理数据服务
        if (this.dataService) {
            this.dataService.clearAll();
            this.dataService = null;
        }
        // 清理资源由 DataService 完成
        // 清理辅助器
        if (this.axesHelper) {
            this.axesHelper.dispose();
            this.axesHelper = null;
        }
        // 清理光源
        if (this.ambientLight) {
            this.ambientLight.dispose();
        }
        if (this.dirLight) {
            this.dirLight.dispose();
        }
        if (this.backLight) {
            this.backLight.dispose();
        }

        // 清理环境贴图
        if (this.scene?.environment) {
            this.scene.environment.dispose();
        }

        // 清理渲染器
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer = null;
        }

        // 清理场景
        if (this.scene) {
            this.scene.clear();
            this.scene = null;
        }

        // 清理相机
        this.camera = null;

        // 清理容器引用
        this.container = null as any;
    }



    /**
     * 设置场景背景颜色
     * 
     * 动态更改场景的背景颜色，支持多种颜色格式。
     * 
     * @param color - 背景颜色，支持以下格式：
     *   - 十六进制字符串：'#ff0000'、'#f00'、'0xff0000'
     *   - 颜色名称：'red'、'blue'、'white'、'black'
     *   - 数值：0xff0000
     * 
     * @example
     * ```typescript
     * // 使用十六进制字符串
     * viewer.setBackgroundColor('#ff0000');  // 红色
     * viewer.setBackgroundColor('#00ff00');  // 绿色
     * viewer.setBackgroundColor('#0000ff');  // 蓝色
     * 
     * // 使用颜色名称
     * viewer.setBackgroundColor('white');    // 白色
     * viewer.setBackgroundColor('black');    // 黑色
     * viewer.setBackgroundColor('gray');     // 灰色
     * 
     * // 使用数值
     * viewer.setBackgroundColor(0xff0000);   // 红色
     * viewer.setBackgroundColor(0x00ff00);   // 绿色
     * ```
     */
    public setBackgroundColor(color: string | number): void {
        if (!this.scene) return;
        this.backgroundColor = typeof color === 'string' ? color : '#' + color.toString(16).padStart(6, '0');
        this.scene.background = new Color(this.backgroundColor);
    }

    public setCameraPose(params: CameraPoseParams): void {
        if (!this.camera) return;
        
        // 处理 position - 数组格式 [x, y, z]
        if (params.position && Array.isArray(params.position) && params.position.length >= 3) {
            this.camera.position.set(params.position[0], params.position[1], params.position[2]);
        }
        
        // 处理 lookAt - 数组格式 [x, y, z]
        if (params.lookAt && Array.isArray(params.lookAt) && params.lookAt.length >= 3) {
            this.camera.lookAt(params.lookAt[0], params.lookAt[1], params.lookAt[2]);
        }
        
        // 处理 up - 数组格式 [x, y, z]
        if (params.up && Array.isArray(params.up) && params.up.length >= 3) {
            this.camera.up.set(params.up[0], params.up[1], params.up[2]);
        }
    }

    public getCameraPose(): CameraPoseParams {
        if (!this.camera) return { position: null, lookAt: null, up: null };
        // 计算当前 lookAt 点：沿视线方向从相机位置偏移 1 个单位
        const forward = this.camera.getWorldDirection(new Vector3());
        const lookAtPoint = this.camera.position.clone().add(forward);
        return {
            position: this.camera.position.toArray(),
            lookAt: lookAtPoint.toArray(),
            up: this.camera.up.toArray()
        };
    }
}