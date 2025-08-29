import { PerspectiveCamera, WebGLRenderer, Scene, Vector3, Vector2, Group, Box3, Matrix4, Euler, Raycaster, Object3D } from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ControlEventType, ControlEventCallback, ControlsOptions } from '@/types';

/**
 * 控制器接口
 * 定义所有控制器必须实现的方法
 */
export interface IControls {
    // 基础控制方法
    update(): void;
    dispose(): void;
    
    // 目标点控制
    setTarget(target: Vector3): void;
    getTarget(): Vector3;
    
    // 视图控制
    refreshView(rootGroup: Group): void;
    resetView(): void;
    
    // 自动旋转
    startAutoRotate(speedDegPerSec?: number): void;
    stopAutoRotate(): void;
    
    // 变换模式
    setTransformMode(mode: 'off' | 'rotate' | 'translate' | 'scale', root?: Group): void;
    
    // 事件管理
    bindEvent(eventType: ControlEventType, callback: ControlEventCallback): void;
    unbindEvent(eventType: ControlEventType): void;
    unbindEventCallback(eventType: ControlEventType, callback: ControlEventCallback): void;
    getEventStats(): { [key in ControlEventType]: number };
    
    // 获取控制器实例
    getControls(): OrbitControls | null;
    get(): OrbitControls | null;
    
    // 调试和辅助
    setGizmosVisible(visible: boolean): void;
    setGridVisible(visible: boolean): void;
    
    // 点击切换模式
    setClickToggleEnabled(enabled: boolean): void;
    getCurrentMode(): 'orbit' | 'transform';
    
    // 缓存信息
    getCachedBoundingBox(): { box: Box3; maxDim: number; center: Vector3 } | null;
}

/**
 * 控制器管理类
 * 负责 OrbitControls 和 TransformControls 的初始化、配置和管理
 */
export default class Controls implements IControls {
    /** 相机引用（用于程序化旋转） */
    private camera!: PerspectiveCamera;
    /** 是否启用移动端优化 */
    private enableMobile: boolean = false;
    /** 事件容器，存储各种事件回调函数 */
    private eventMap: Map<ControlEventType, ControlEventCallback[]> = new Map();
    /** 自动旋转开关 */
    private autoRotateEnabled = false;
    /** 角速度（弧度/秒），x=俯仰，y=水平，z=滚转 */
    private angularVelocity = new Vector3(0, 0, 0);
    /** 上一帧时间戳（ms） */
    private lastTs: number | null = null;
    /** 自转累计矩阵（用于精确复位时求逆还原） */
    private autoRotateAccum: Matrix4 | null = null;
    /** 当前控制的 Group（用于重置视角） */
    // @ts-ignore
    private rootGroup: Group | null = null;
    /** 记录物体的初始姿态信息 */
    private originalRotation: Euler | null = null;
    /** 记录物体的初始位置（平移至原点后的基准位置） */
    private originalPosition: Vector3 | null = null;
    // 模型中心固定为原点（不再持久保存中心）
    /** 渲染 DOM 与场景引用（用于 TransformControls 管理） */
    private domElement: HTMLElement | null = null;
    private sceneRef: Scene | null = null;
    /** TransformControls 用于直接变换模型，实现自由旋转 */
    private transformControls: TransformControls | null = null;
    /** OrbitControls（与 TransformControls 组合使用） */
    private orbitControls: OrbitControls | null = null;
    /** 射线检测器 */
    private raycaster: Raycaster = new Raycaster();
    /** 鼠标位置 */
    private mouse: Vector2 = new Vector2();
    /** 是否启用点击切换模式 */
    private enableClickToggle: boolean = true;
    /** 当前模式状态 */
    private currentMode: 'orbit' | 'transform' = 'orbit';
    /** 点击事件监听器引用（用于清理） */
    private clickEventListener: ((event: MouseEvent) => void) | null = null;
    /** 拖拽事件监听器引用（用于清理） */
    private dragEventListener: ((e: any) => void) | null = null;
    /** 缓存的边界框信息 */
    private cachedBoundingBox: { box: Box3; maxDim: number; center: Vector3 } | null = null;

    /**
     * 创建控制器实例
     * @param camera 相机对象
     * @param renderer 渲染器对象
     * @param scene 场景对象
     * @param options 控制器配置选项
     */
    constructor(
        camera: PerspectiveCamera,
        renderer: WebGLRenderer,
        scene: Scene,
        options: ControlsOptions = {}
    ) {
        this.enableMobile = options.enableMobile || false;
        this.camera = camera;
        this.init(camera, renderer, scene);
    }

    /**
     * 初始化控制器
     * @param camera 相机对象
     * @param renderer 渲染器对象
     * @param scene 场景对象
     */
    private init(camera: PerspectiveCamera, renderer: WebGLRenderer, _scene: Scene): void {
        // 创建 OrbitControls 替代相机操作
        this.orbitControls = new OrbitControls(camera, renderer.domElement);
        this.orbitControls.enableDamping = true;
        this.orbitControls.dampingFactor = 0.1;
        // 缓存引用
        this.domElement = renderer.domElement;
        this.sceneRef = _scene;

        // 移动端优化配置
        if (this.enableMobile) {
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            console.log('已启用移动端优化配置');
        }

        // 绑定控制器事件监听
        this.bindControlEvents();
        // 初始化 TransformControls（默认附加到场景，等待绑定 rootGroup）
        this.transformControls = new TransformControls(camera, renderer.domElement);
        this.transformControls.visible = false;
        _scene.add(this.transformControls);
        
        // 优化拖拽事件处理：TransformControls拖拽时禁用OrbitControls的旋转，保留平移和缩放
        this.dragEventListener = (e: any) => {
            if (!this.orbitControls) return;
            if (e.value) {
                // 开始拖拽时禁用OrbitControls的旋转，保留平移和缩放
                this.orbitControls.enableRotate = false;
                this.orbitControls.enablePan = true;
                this.orbitControls.enableZoom = true;
            } else {
                // 结束拖拽时根据当前模式恢复
                if (this.currentMode === 'transform') {
                    // Transform模式：禁用旋转，保留平移和缩放
                    this.orbitControls.enableRotate = false;
                    this.orbitControls.enablePan = true;
                    this.orbitControls.enableZoom = true;
                } else {
                    // Orbit模式：启用所有功能
                    this.orbitControls.enableRotate = true;
                    this.orbitControls.enablePan = true;
                    this.orbitControls.enableZoom = true;
                }
            }
        };
        this.transformControls.addEventListener('dragging-changed', this.dragEventListener);
        
        // 添加点击事件监听，实现点击切换模式
        this.setupClickToggle();
    }

    /**
     * 绑定控制器事件监听
     */
    private bindControlEvents(): void {
        if (!this.orbitControls) return;

        this.orbitControls.addEventListener('change', (event) => {
            this.triggerEvent('change', event);
        });
    }

    /**
     * 触发指定类型的事件
     * @param eventType 事件类型
     * @param event 事件对象
     */
    private triggerEvent(eventType: ControlEventType, event?: any): void {
        const callbacks = this.eventMap.get(eventType);
        if (callbacks && callbacks.length > 0) {
            callbacks.forEach(callback => {
                try {
                    callback(event);
                } catch (error) {
                    console.error(`执行控制器事件回调时出错 [${eventType}]:`, error);
                }
            });
        }
    }

    /**
     * 绑定事件回调函数
     * @param eventType 事件类型
     * @param callback 回调函数
     */
    public bindEvent(eventType: ControlEventType, callback: ControlEventCallback): void {
        if (!this.eventMap.has(eventType)) {
            this.eventMap.set(eventType, []);
        }
        this.eventMap.get(eventType)!.push(callback);
    }

    /**
     * 解绑指定事件类型的所有回调函数
     * @param eventType 事件类型
     */
    public unbindEvent(eventType: ControlEventType): void {
        this.eventMap.delete(eventType);
    }

    /**
     * 解绑指定事件类型的特定回调函数
     * @param eventType 事件类型
     * @param callback 要解绑的回调函数
     */
    public unbindEventCallback(eventType: ControlEventType, callback: ControlEventCallback): void {
        const callbacks = this.eventMap.get(eventType);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
            if (callbacks.length === 0) {
                this.eventMap.delete(eventType);
            }
        }
    }

    public getControls(): OrbitControls | null {
        return this.orbitControls;
    }

    public get(): OrbitControls | null {
        return this.orbitControls;
    }

    /**
     * 获取事件统计信息
     * @returns 事件统计对象
     */
    public getEventStats(): { [key in ControlEventType]: number } {
        const stats = {
            drag: 0,
            rotate: 0,
            pan: 0,
            zoom: 0,
            change: 0
        };

        this.eventMap.forEach((callbacks, eventType) => {
            stats[eventType] = callbacks.length;
        });

        return stats;
    }

    /**
     * 更新控制器
     */
    public update(): void {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const dt = this.lastTs == null ? 0 : (now - this.lastTs) / 1000;
        this.lastTs = now;

        if (this.autoRotateEnabled && dt > 0) {
            this.applyAutoRotate(dt);
        }

        if (this.orbitControls) {
            this.orbitControls.update();
        }
    }

    /**
     * 设置控制器目标点
     * @param target 目标点坐标
     */
    public setTarget(target: Vector3): void {
        if (this.orbitControls) {
            this.orbitControls.target.set(target.x, target.y, target.z);
            this.orbitControls.update();
        }
    }

    /**
     * 获取当前目标点
     * @returns 当前目标点坐标
     */
    public getTarget(): Vector3 {
        if (this.orbitControls) {
            return this.orbitControls.target.clone();
        }
        return new Vector3(0, 0, 0);
    }

    /**
     * 切换调试轨道显示状态
     * @param visible 是否显示调试轨道
     */
    public setGizmosVisible(_visible: boolean): void {}

    /**
     * 切换网格显示状态
     * @param visible 是否显示网格
     */
    public setGridVisible(_visible: boolean): void {}

    /**
     * 开始/更新自动旋转
     * 
     * 始终绕世界上方向（+Y）进行水平向右旋转，不受物体姿态影响。
     * @param speedDegPerSec 水平角速度（度/秒），未提供时默认 30°/s
     */
    public startAutoRotate(speedDegPerSec?: number): void {
        const speed = typeof speedDegPerSec === 'number' ? speedDegPerSec : 30;
        const yawRadPerSec = speed * Math.PI / 180;
        this.angularVelocity.set(0, yawRadPerSec, 0);
        this.autoRotateEnabled = true;
        // 自转开始时重置累计矩阵
        this.autoRotateAccum = new Matrix4();
        this.autoRotateAccum.identity();
    }

    /** 停止自动旋转 */
    public stopAutoRotate(): void {
        this.autoRotateEnabled = false;
    }

    /**
     * 设置变换模式：'off' | 'rotate' | 'translate' | 'scale'
     * - 开启时将控件附加到 rootGroup，对模型进行直接变换
     * - 关闭时分离并隐藏控件，恢复相机交互
     */
    public setTransformMode(mode: 'off' | 'rotate' | 'translate' | 'scale', root?: Group): void {
        if (!this.transformControls || !this.domElement) return;
        if (root) this.rootGroup = root;
        const target = this.rootGroup;
        if (!target) return;

        if (mode === 'off') {
            this.transformControls.detach();
            this.transformControls.visible = false;
            // 恢复相机交互（OrbitControls）
            if (this.orbitControls) this.orbitControls.enabled = true;
            return;
        }

        // 仅保留旋转
        this.transformControls.attach(target);
        this.transformControls.visible = false;
        this.transformControls.setMode('rotate');
        // Transform模式：OrbitControls负责平移和缩放，TransformControls负责旋转
        if (this.orbitControls) {
            this.orbitControls.enabled = true;
            this.orbitControls.enableRotate = false;  // 禁用OrbitControls旋转
            this.orbitControls.enablePan = true;      // 启用OrbitControls平移
            this.orbitControls.enableZoom = true;
        }
    }

    /** 按角速度对物体围绕自身中心做增量旋转 */
    private applyAutoRotate(dt: number) {
        if (!this.rootGroup) return;

        // 模型已平移到原点，使用 (0,0,0) 作为自转中心（本地坐标即世界原点）
        const localCenter = new Vector3(0, 0, 0);

        // 2. 创建围绕物体中心的旋转矩阵
        const rotationMatrix = new Matrix4();
        // 使用相机在世界坐标下的"上方向"作为旋转轴（视觉上始终水平向右）
        const upWorld = new Vector3(0, 1, 0);
        if (this.camera) {
            //这里相机的局部up坐标始终是(0,1,0),需要做一个变换，变换到世界坐标系下，获得实际的up坐标
            upWorld.copy(this.camera.up).applyQuaternion(this.camera.quaternion).normalize();
        }
        rotationMatrix.makeRotationAxis(upWorld, this.angularVelocity.y * dt);

        // 3. 将旋转中心平移到物体中心
        const translationMatrix = new Matrix4();
        translationMatrix.makeTranslation(localCenter.x, localCenter.y, localCenter.z);

        const inverseTranslationMatrix = new Matrix4();
        inverseTranslationMatrix.makeTranslation(-localCenter.x, -localCenter.y, -localCenter.z);

        // 4. 组合变换：平移到原点 -> 旋转 -> 平移回原位置
        const finalMatrix = translationMatrix.clone()
            .multiply(rotationMatrix)
            .multiply(inverseTranslationMatrix);

        // 5. 应用变换到物体
        this.rootGroup.applyMatrix4(finalMatrix);

        // 6. 记录累计矩阵，便于复位时精确还原（与 applyMatrix4 前乘一致）
        if (!this.autoRotateAccum) this.autoRotateAccum = new Matrix4().identity();
        this.autoRotateAccum.premultiply(finalMatrix);
    }

    /**
     * 设置点击切换模式
     */
    private setupClickToggle(): void {
        if (!this.domElement) return;
        
        this.clickEventListener = (event: MouseEvent) => {
            if (!this.enableClickToggle || !this.sceneRef || !this.rootGroup) return;
            
            // 计算鼠标在归一化设备坐标中的位置
            const rect = this.domElement!.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
            
            // 从相机发射射线
            this.raycaster.setFromCamera(this.mouse, this.camera);
            
            // 检测与场景中对象的相交
            const intersects = this.raycaster.intersectObjects(this.sceneRef.children, true);
            
            // 检查是否点击到了模型（rootGroup或其子对象）
            let hitModel = false;
            for (const intersect of intersects) {
                let current: Object3D | null = intersect.object;
                while (current) {
                    if (current === this.rootGroup) {
                        hitModel = true;
                        break;
                    }
                    current = current.parent;
                }
                if (hitModel) break;
            }
            
            // 根据点击结果切换模式
            if (hitModel) {
                this.enableTransformMode();
            } else {
                this.enableOrbitMode();
            }
        };
        this.domElement.addEventListener('click', this.clickEventListener);
    }

    /**
     * 启用Transform模式
     */
    private enableTransformMode(): void {
        if (!this.transformControls || !this.rootGroup || !this.orbitControls) return;
        
        if (this.currentMode === 'transform') return; // 避免重复切换
        
        console.log('切换到Transform模式');
        this.currentMode = 'transform';
        this.transformControls.attach(this.rootGroup);
        this.transformControls.setMode('rotate');
        this.transformControls.visible = false;
        // Transform模式：OrbitControls负责平移和缩放，TransformControls负责旋转
        this.orbitControls.enabled = true;
        this.orbitControls.enableRotate = false;  // 禁用OrbitControls旋转
        this.orbitControls.enablePan = true;      // 启用OrbitControls平移
        this.orbitControls.enableZoom = true;
        
        // 触发模式切换事件
        this.triggerEvent('change', { type: 'mode-change', mode: 'transform' });
    }

    /**
     * 启用Orbit模式
     */
    private enableOrbitMode(): void {
        if (!this.transformControls || !this.orbitControls) return;
        
        if (this.currentMode === 'orbit') return; // 避免重复切换
        
        console.log('切换到Orbit模式');
        this.currentMode = 'orbit';
        this.transformControls.detach();
        this.transformControls.visible = false;
        this.orbitControls.enabled = true;
        this.orbitControls.enableRotate = true;
        this.orbitControls.enablePan = true;
        this.orbitControls.enableZoom = true;
        
        // 触发模式切换事件
        this.triggerEvent('change', { type: 'mode-change', mode: 'orbit' });
    }

    /**
     * 设置是否启用点击切换模式
     */
    public setClickToggleEnabled(enabled: boolean): void {
        this.enableClickToggle = enabled;
    }

    /**
     * 初始化加载，来设置相机位置和观察目标
     * 计算 rootGroup 的中心点，调整相机位置和观察目标
     * @param rootGroup 包含所有加载模型的根 Group
     */
    public refreshView(rootGroup: Group): void {
        if (!this.orbitControls) return;
        this.rootGroup = rootGroup;
        
        // 清除缓存的边界框信息
        this.cachedBoundingBox = null;
        
        // 计算 rootGroup 的包围盒
        const box = new Box3().setFromObject(rootGroup);
        // 如果包围盒为空（没有内容），直接返回
        if (box.isEmpty()) {
            console.log('rootGroup 为空，无需重置视角');
            return;
        }
        // 获取包围盒的中心点和尺寸
        const center = new Vector3();
        box.getCenter(center);
        // 将模型"几何中心"平移到世界原点：调整子对象的位置，保持 rootGroup 本身 position 为 (0,0,0)
        if (this.rootGroup) {
            this.rootGroup.children.forEach((child) => {
                child.position.addScaledVector(center, -1);
            });
            this.rootGroup.position.set(0, 0, 0);
        }
        // 模型中心固定为原点（无需持久保存）
        const size = new Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z);
        
        // 缓存边界框信息
        this.cachedBoundingBox = { box, maxDim, center: center.clone() };
        
        // 1. 同步 target 到原点
        this.orbitControls.target.set(0, 0, 0);
        // 2. 计算相机距离并设置相机
        const distance = maxDim * 2.5;
        //TODO 如果有配置参数则使用配置参数
        this.camera.position.set(0, 0, distance);
        this.camera.lookAt(0, 0, 0);
        // 针对大模型，放大可用的缩放范围 & 提升缩放速度
        this.orbitControls.minDistance = Math.max(0.001, maxDim * 0.0005);
        this.orbitControls.maxDistance = Math.max(distance * 20, maxDim * 200);
        // 根据模型尺寸自适应缩放速度（更精细的调整）
        const adaptiveZoomSpeed = Math.min(3, Math.max(0.3, maxDim / 500));
        this.orbitControls.zoomSpeed = adaptiveZoomSpeed;
        
        // 调整相机近远裁剪面以适应大模型
        this.camera.near = Math.max(0.1, maxDim * 0.0001);
        this.camera.far = Math.max(10000, maxDim * 1000);
        this.camera.updateProjectionMatrix();
        
        // 记录初始姿态（仅 rotation）
        this.originalRotation = rootGroup.rotation.clone();
        // 记录初始位置（平移到原点后的基准位置）
        this.originalPosition = rootGroup.position.clone();
        // 3. 通知控制器相机变化
        this.orbitControls.update();
        // 4. 绑定 TransformControls 到 rootGroup，默认使用旋转模式
        if (this.transformControls && this.rootGroup) {
            this.transformControls.attach(this.rootGroup);
            this.transformControls.setMode('rotate');
            this.transformControls.visible = false;
        }
        
        // 重置为Orbit模式
        this.currentMode = 'orbit';
        this.enableOrbitMode();
    }

    public resetView(): void {
        if (!this.orbitControls) return;
        console.log('重置视角');
        // 若有 TransformControls，先隐藏并分离，避免干扰复位
        // 若处于自转状态则不执行复位
        if (this.autoRotateEnabled) {
            console.log('当前正在自转，跳过复位');
            return;
        }
        // 停止自转
        this.stopAutoRotate();
        // 如果自转期间对物体应用了累计矩阵，先用其逆矩阵精确还原
        if (this.rootGroup && this.autoRotateAccum) {
            const inv = this.autoRotateAccum.clone();
            if (inv.invert()) {
                this.rootGroup.applyMatrix4(inv);
            }
            // 重置累计矩阵
            this.autoRotateAccum.identity();
        }
        // 恢复物体初始位置与旋转（不触碰 scale）
        if (this.rootGroup) {
            if (this.originalPosition) {
                this.rootGroup.position.copy(this.originalPosition);
            }
            if (this.originalRotation) {
                this.rootGroup.rotation.copy(this.originalRotation);
            }
        }
        // 还原 OrbitControls 状态
        this.orbitControls.reset();
        this.orbitControls.target.set(0, 0, 0);
        this.orbitControls.update();
    }

    /**
     * 销毁控制器
     */
    public dispose(): void {
        // 清理所有事件
        this.eventMap.clear();

        // 清理事件监听器
        if (this.clickEventListener && this.domElement) {
            this.domElement.removeEventListener('click', this.clickEventListener);
            this.clickEventListener = null;
        }
        
        if (this.dragEventListener && this.transformControls) {
            this.transformControls.removeEventListener('dragging-changed', this.dragEventListener);
            this.dragEventListener = null;
        }

        if (this.transformControls && this.sceneRef) {
            this.sceneRef.remove(this.transformControls);
            this.transformControls.dispose?.();
            this.transformControls = null;
        }

        if (this.orbitControls) {
            this.orbitControls.dispose();
            this.orbitControls = null;
        }
        
        // 清理缓存
        this.cachedBoundingBox = null;
    }
    
    /**
     * 获取当前模式
     */
    public getCurrentMode(): 'orbit' | 'transform' {
        return this.currentMode;
    }
    
    /**
     * 获取缓存的边界框信息
     */
    public getCachedBoundingBox() {
        return this.cachedBoundingBox;
    }
}