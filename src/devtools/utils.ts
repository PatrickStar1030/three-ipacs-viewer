import * as dat from 'dat.gui';
import { DebugOptions, LightObjects } from '@/types';

/**
 * 调试工具类
 * 负责 dat.GUI 调试面板的初始化、配置和管理
 */
export default class Utils {
    /** dat.GUI 实例 */
    private gui: dat.GUI | null = null;
    /** 是否启用调试模式 */
    private enabled: boolean = false;
    /** 调试面板的顶部边距 */
    private marginTop: number = 48;

    /**
     * 创建调试工具实例
     * @param options 调试工具配置选项
     */
    constructor(options: DebugOptions = {}) {
        this.enabled = options.enabled || false;
        this.marginTop = options.marginTop || 48;
    }

    /**
     * 初始化 dat.GUI 调试面板
     * @param lights 光源对象
     * @param scene 场景对象
     * @param enableAxes 是否显示坐标轴
     * @param onAxesChange 坐标轴显示状态改变的回调
     */
    public initGUI(
        lights: LightObjects,
        _scene: any,
        enableAxes: boolean,
        onAxesChange?: (visible: boolean) => void
    ): void {
        if (!this.enabled || this.gui) return;

        this.gui = new dat.GUI({ name: '调试面板' });
        // 将调试面板整体下移，避免遮挡顶部元素
        (this.gui.domElement as HTMLElement).style.marginTop = `${this.marginTop}px`;

        // 环境光
        const ambientFolder = this.gui.addFolder('环境光');
        const ambientState = {
            intensity: lights.ambientLight?.intensity ?? 0.1,
            color: `#${lights.ambientLight?.color.getHexString() ?? 'ffffff'}`
        };
        ambientFolder.add(ambientState, 'intensity', 0, 2, 0.01).name('强度').onChange((v: number) => {
            if (lights.ambientLight) lights.ambientLight.intensity = v;
        });
        ambientFolder.addColor(ambientState, 'color').name('颜色').onChange((v: string) => {
            if (lights.ambientLight) lights.ambientLight.color.set(v);
        });
        ambientFolder.open();

        // 主平行光
        const dirFolder = this.gui.addFolder('主平行光');
        const dirState = {
            intensity: lights.dirLight?.intensity ?? 0.8,
            color: `#${lights.dirLight?.color.getHexString() ?? 'ffffff'}`,
            x: lights.dirLight?.position.x ?? 1,
            y: lights.dirLight?.position.y ?? -1,
            z: lights.dirLight?.position.z ?? 1
        };
        dirFolder.add(dirState, 'intensity', 0, 5, 0.01).name('强度').onChange((v: number) => {
            if (lights.dirLight) lights.dirLight.intensity = v;
        });
        dirFolder.addColor(dirState, 'color').name('颜色').onChange((v: string) => {
            if (lights.dirLight) lights.dirLight.color.set(v);
        });
        dirFolder.add(dirState, 'x', -10, 10, 0.1).name('位置X').onChange((v: number) => {
            if (lights.dirLight) lights.dirLight.position.x = v;
        });
        dirFolder.add(dirState, 'y', -10, 10, 0.1).name('位置Y').onChange((v: number) => {
            if (lights.dirLight) lights.dirLight.position.y = v;
        });
        dirFolder.add(dirState, 'z', -10, 10, 0.1).name('位置Z').onChange((v: number) => {
            if (lights.dirLight) lights.dirLight.position.z = v;
        });
        dirFolder.open();

        // 背光
        const backFolder = this.gui.addFolder('背光');
        const backState = {
            intensity: lights.backLight?.intensity ?? 0.3,
            color: `#${lights.backLight?.color.getHexString() ?? 'ffffff'}`,
            x: lights.backLight?.position.x ?? -1,
            y: lights.backLight?.position.y ?? 1,
            z: lights.backLight?.position.z ?? -1
        };
        backFolder.add(backState, 'intensity', 0, 5, 0.01).name('强度').onChange((v: number) => {
            if (lights.backLight) lights.backLight.intensity = v;
        });
        backFolder.addColor(backState, 'color').name('颜色').onChange((v: string) => {
            if (lights.backLight) lights.backLight.color.set(v);
        });
        backFolder.add(backState, 'x', -10, 10, 0.1).name('位置X').onChange((v: number) => {
            if (lights.backLight) lights.backLight.position.x = v;
        });
        backFolder.add(backState, 'y', -10, 10, 0.1).name('位置Y').onChange((v: number) => {
            if (lights.backLight) lights.backLight.position.y = v;
        });
        backFolder.add(backState, 'z', -10, 10, 0.1).name('位置Z').onChange((v: number) => {
            if (lights.backLight) lights.backLight.position.z = v;
        });
        backFolder.open();

        // 其他
        const miscFolder = this.gui.addFolder('其他');
        const miscState = { axes: enableAxes };
        miscFolder.add(miscState, 'axes').name('显示坐标轴').onChange((v: boolean) => {
            if (onAxesChange) {
                onAxesChange(v);
            }
        });
        miscFolder.open();
    }

    /**
     * 更新调试信息
     * @param meshMap 网格映射
     * @param materialMap 材质映射
     */
    public updateDebugInfo(
        meshMap: Map<string, any>,
        materialMap: Map<string, any>
    ): void {
        if (!this.enabled) return;

        const fileCount = document.getElementById('fileCount');
        const materialCount = document.getElementById('materialCount');
        const visibleCount = document.getElementById('visibleCount');
        const typeCount = document.getElementById('typeCount');

        if (fileCount) fileCount.textContent = meshMap.size.toString();
        if (materialCount) materialCount.textContent = materialMap.size.toString();

        let visibleObjects = 0;
        for (const fileInfo of meshMap.values()) {
            if (fileInfo.visible) visibleObjects++;
        }
        if (visibleCount) visibleCount.textContent = visibleObjects.toString();

        const groups = this.getTypeGroups(meshMap);
        if (typeCount) typeCount.textContent = Object.keys(groups).length.toString();
    }

    /**
     * 获取所有类型分组信息
     * @param meshMap 网格映射
     * @returns 类型到文件名数组的映射对象
     */
    private getTypeGroups(meshMap: Map<string, any>): { [key: string]: string[] } {
        const groups: { [key: string]: string[] } = {};

        for (const [fileName, fileInfo] of meshMap.entries()) {
            const type = fileInfo.type;
            if (!groups[type]) {
                groups[type] = [];
            }
            groups[type].push(fileName);
        }

        return groups;
    }

    /**
     * 销毁调试面板
     */
    public destroy(): void {
        if (this.gui) {
            this.gui.destroy();
            this.gui = null;
        }
    }

    /**
     * 获取 dat.GUI 实例
     * @returns dat.GUI 实例
     */
    public getGUI(): dat.GUI | null {
        return this.gui;
    }
}