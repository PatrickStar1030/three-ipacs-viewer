import { Scene, Mesh, MeshPhongMaterial, Color, Group } from 'three'
import { 
	LayerOptions, 
	DataFileInfo, 
	FileFormat, 
	ReadMethod,
	LoaderMap,
	DataServiceParams,
	IModelLoader
} from '@/types'
import Controls from '@/controls'
import StlModelLoader from '@/loaders/stl'
import ObjModelLoader from '@/loaders/obj'

/**
 * 3D 数据服务
 * - 支持多种 3D 格式的单个/批量加载
 * - 提供文件级 CRUD（新增、查询、更新、删除）
 * - 负责将网格加入指定 `scene`，并使用共享材质按"类型"复用
 * - 自动识别文件格式并使用对应的加载器
 * - 使用 Map 统一管理所有格式的加载器，便于扩展
 */
export default class DataService {
	/** Three.js 场景，用于承载已加载的 3D 网格 */
	private scene: Scene
	/** 统一的根 Group，用于管理所有加载的 Mesh */
	private rootGroup: Group
	/** 控制器实例，用于视角重置 */
	private controls: Controls
	/** 格式到加载器的映射，统一管理所有支持的格式 */
	private loaderMap: LoaderMap
	/** 名称到文件信息的映射（包含网格、颜色、透明度、显隐等） */
	private meshMap: Map<string, DataFileInfo>
	/** 调试信息更新回调（可选） */
	private updateDebugInfo?: () => void

	/**
	 * 构造函数
	 * @param params.scene Three.js 场景
	 * @param params.controls 控制器实例
	 * @param params.customLoaders 可选自定义加载器映射
	 * @param params.meshMap 文件名到文件信息的 Map（外部传入以便与主类共享）
	 * @param params.updateDebugInfo 可选调试信息更新回调
	 */
	constructor(params: DataServiceParams) {
		this.scene = params.scene
		this.controls = params.controls
		this.meshMap = params.meshMap
		this.updateDebugInfo = params.updateDebugInfo
		
		// 初始化统一的根 Group
		this.rootGroup = new Group()
		this.scene.add(this.rootGroup)
		
		// 初始化加载器映射
		this.loaderMap = params.customLoaders || this.createDefaultLoaders()
	}

	/**
	 * 创建默认的加载器映射
	 * @returns 包含 STL 和 OBJ 加载器的映射
	 */
	private createDefaultLoaders(): LoaderMap {
		const loaders: LoaderMap = new Map()
		loaders.set(FileFormat.STL, new StlModelLoader())
		loaders.set(FileFormat.OBJ, new ObjModelLoader())
		return loaders
	}

	/**
	 * 注册新的文件格式加载器
	 * 
	 * 该方法允许扩展支持的文件格式。注册后，系统将能够自动识别和加载该格式的文件。
	 * 
	 * @param format 文件格式枚举，必须是 FileFormat 中定义的值
	 * @param loader 加载器实例，通常是 Three.js 的加载器对象
	 * @param parseMethod 解析方法，接收文件数据并返回 Mesh 或 Group 对象
	 * @param readMethod 文件读取方法枚举，指定如何读取文件（二进制或文本）
	 * @example
	 * ```typescript
	 * import { PLYLoader } from 'three/addons/loaders/PLYLoader.js';
	 * import { FileFormat, ReadMethod } from '@/types/index.js';
	 * 
	 * const plyLoader = new PLYLoader();
	 * dataService.registerLoader(
	 *   FileFormat.PLY,
	 *   plyLoader,
	 *   (data: ArrayBuffer) => {
	 *     const geometry = plyLoader.parse(data);
	 *     return new Mesh(geometry, new MeshPhongMaterial());
	 *   },
	 *   ReadMethod.ARRAY_BUFFER
	 * );
	 * ```
	 */
	public registerLoader(loader: IModelLoader<any>): void {
		this.loaderMap.set(loader.format, loader)
	}

	public unregisterLoader(format: FileFormat): void {
		this.loaderMap.delete(format)
	}

	/**
	 * 获取支持的文件格式列表
	 * @returns 支持的文件格式枚举数组
	 * @example
	 * ```typescript
	 * const formats = dataService.getSupportedFormats();
	 * console.log('支持的文件格式:', formats);
	 * // 输出: [FileFormat.STL, FileFormat.OBJ]
	 * ```
	 */
	public getSupportedFormats(): FileFormat[] {
		return Array.from(this.loaderMap.keys())
	}

	/**
	 * 获取支持的文件格式字符串列表
	 * @returns 支持的文件格式字符串数组
	 * @example
	 * ```typescript
	 * const formatStrings = dataService.getSupportedFormatStrings();
	 * console.log('支持的文件格式字符串:', formatStrings);
	 * // 输出: ['stl', 'obj']
	 * ```
	 */
	public getSupportedFormatStrings(): string[] {
		return Array.from(this.loaderMap.keys()).map(format => format.toString())
	}

	/**
	 * 检查文件格式是否被支持
	 * @param format 文件格式字符串（如 'stl', 'obj'）
	 * @returns 是否支持该格式
	 * @example
	 * ```typescript
	 * const isStlSupported = dataService.isFormatSupported('stl');
	 * console.log('STL 格式是否支持:', isStlSupported); // true
	 * 
	 * const isFbxSupported = dataService.isFormatSupported('fbx');
	 * console.log('FBX 格式是否支持:', isFbxSupported); // false
	 * ```
	 */
	public isFormatSupported(format: string): boolean {
		return Object.values(FileFormat).includes(format as FileFormat) && 
			   this.loaderMap.has(format as FileFormat)
	}

	/**
	 * 根据文件扩展名获取文件格式枚举
	 * @param extension 文件扩展名（不包含点，如 'stl', 'obj'）
	 * @returns 文件格式枚举或 null（如果格式不支持）
	 * @example
	 * ```typescript
	 * const stlFormat = dataService.getFormatFromExtension('stl');
	 * console.log('STL 格式枚举:', stlFormat); // FileFormat.STL
	 * 
	 * const unknownFormat = dataService.getFormatFromExtension('xyz');
	 * console.log('未知格式:', unknownFormat); // null
	 * ```
	 */
	public getFormatFromExtension(extension: string): FileFormat | null {
		const format = extension.toLowerCase() as FileFormat
		return this.loaderMap.has(format) ? format : null
	}

	// 业务性的清空并加载接口已移除，由使用者自行组合 clearAll + addMany 实现

	// 业务性的清空并加载（URL）接口已移除，由使用者自行组合 clearAll + addManyFromUrls 实现

	/**
	 * 批量追加加载 3D 文件（不清空现有网格）
	 * 
	 * 该方法会在现有网格的基础上追加新的文件，不会清空当前场景。
	 * 
	 * @param files 3D 文件列表
	 * @param options 类型到显示别名/样式配置
	 * @param format 可选的文件格式枚举，用于强制指定加载器类型
	 * @throws {Error} 当文件格式不支持或文件解析失败时抛出错误
	 * @example
	 * ```typescript
	 * const additionalFiles = [file4, file5];
	 * const options = {
	 *   'vein': { name: '静脉', color: '#0000ff', opacity: 0.9, visible: true }
	 * };
	 * 
	 * // 自动检测格式
	 * await dataService.addMany(additionalFiles, options);
	 * 
	 * // 强制使用 OBJ 格式
	 * await dataService.addMany(additionalFiles, options, FileFormat.OBJ);
	 * ```
	 */
	public async addFiles(files: File[], options: LayerOptions, format?: FileFormat): Promise<void> {
		await Promise.all(files.map(file => this.createOne(file, options, format)))
		this.updateDebugInfo?.()
		// 数据加载完成后重置视角
		this.resetViewToFitData()
	}

	/**
	 * 批量追加加载 3D 文件（URL 形式）
	 * @param urls 3D 文件 URL 列表
	 * @param options 类型到显示别名/样式配置
	 * @param format 可选的文件格式枚举，用于强制指定加载器类型
	 */
	public async addUrls(urls: string[], options: LayerOptions | LayerOptions[], format?: FileFormat): Promise<void> {
		if (Array.isArray(options)) {
			await Promise.all(urls.map((url, idx) => this.createOneFromUrl(url, options[idx] ?? options[0], format)))
		} else {
			await Promise.all(urls.map(url => this.createOneFromUrl(url, options, format)))
		}
		this.updateDebugInfo?.()
		// 数据加载完成后重置视角
		this.resetViewToFitData()

	}

	/**
	 * 追加单个 3D 文件（不清空现有网格）
	 * 
	 * 该方法会在现有网格的基础上追加单个文件，不会清空当前场景。
	 * 
	 * @param file 单个 3D 文件
	 * @param options 类型到显示别名/样式配置
	 * @param format 可选的文件格式枚举，用于强制指定加载器类型
	 * @throws {Error} 当文件格式不支持或文件解析失败时抛出错误
	 * @example
	 * ```typescript
	 * const singleFile = new File(['...'], 'model.stl');
	 * const options = {
	 *   'model': { name: '模型', color: '#ffff00', opacity: 1.0, visible: true }
	 * };
	 * 
	 * // 自动检测格式
	 * await dataService.addOne(singleFile, options);
	 * 
	 * // 强制使用 STL 格式
	 * await dataService.addOne(singleFile, options, FileFormat.STL);
	 * ```
	 */
	public async addOne(file: File, options: LayerOptions, format?: FileFormat): Promise<void> {
		// 已合并为 addFiles(files, options, format)
		await this.createOne(file, options, format)
		this.updateDebugInfo?.()
	}

	/**
	 * 追加单个 3D 文件（URL 形式）
	 * @param url 单个 3D 文件 URL
	 * @param options 类型到显示别名/样式配置
	 * @param format 可选的文件格式枚举，用于强制指定加载器类型
	 */
	public async addOneFromUrl(url: string, options: LayerOptions, format?: FileFormat): Promise<void> {
		// 已合并为 addUrls(options | options[], format)
		await this.createOneFromUrl(url, options, format)
		this.updateDebugInfo?.()
	}

	/**
	 * 获取已加载文件的信息
	 * @param fileName 文件名（必须与加载时使用的文件名完全一致）
	 * @returns 对应文件信息或 null（如果文件不存在）
	 * @example
	 * ```typescript
	 * const fileInfo = dataService.getFileInfo('lung_nodule_1.stl');
	 * if (fileInfo) {
	 *   console.log('文件类型:', fileInfo.type);
	 *   console.log('是否可见:', fileInfo.visible);
	 *   console.log('透明度:', fileInfo.opacity);
	 *   console.log('颜色:', fileInfo.color);
	 * }
	 * ```
	 */
	public getFileInfo(key: string): DataFileInfo | null {
		return this.meshMap.get(key) ?? null
	}

	/**
	 * 获取网格映射表
	 * @returns 网格映射表
	 */
	public getMeshMap(): Map<string, DataFileInfo> {
		return this.meshMap;
	}

	/**
	 * 获取根 Group
	 * @returns 统一管理所有 Mesh 的根 Group
	 */
	public getRootGroup(): Group {
		return this.rootGroup;
	}

	/**
	 * 重置视角以适配当前加载的数据
	 * 调用控制器的重置视角方法，自动计算并调整相机位置和观察目标
	 */
	public resetViewToFitData(): void {
		this.controls.refreshView(this.rootGroup);
	}

	public resetData(): void {
		for (const [, info] of this.meshMap.entries()) {
			const baseColor = info.initialColor ?? info.color
			const baseOpacity = info.initialOpacity ?? info.opacity
			// 重置材质：克隆当前材质，写回初始颜色/不透明度
			const newMat = (info.material as MeshPhongMaterial).clone()
			newMat.color = new Color(baseColor)
			newMat.emissive = new Color(baseColor)
			newMat.opacity = baseOpacity
			newMat.transparent = baseOpacity < 0.99
			newMat.depthWrite = baseOpacity >= 0.99
			newMat.needsUpdate = true

			if (info.mesh instanceof Group) {
				info.mesh.traverse((child) => {
					if (child instanceof Mesh) child.material = newMat
				})
			} else {
				(info.mesh as Mesh).material = newMat
			}

			// 更新记录
			info.material = newMat
			info.color = baseColor
			info.opacity = baseOpacity
		}
		this.updateDebugInfo?.()
	}
	/**
	 * 设置单个文件的可见性
	 * @param fileName 文件名（必须与加载时使用的文件名完全一致）
	 * @param visible 是否可见
	 * @example
	 * ```typescript
	 * // 隐藏特定文件
	 * dataService.setFileVisibility('lung_nodule_1.stl', false);
	 * 
	 * // 显示特定文件
	 * dataService.setFileVisibility('artery.stl', true);
	 * ```
	 */
	public setFileVisibility(key: string, visible: boolean): void {
		const info = this.meshMap.get(key)
		if (!info) return
		info.mesh.visible = visible
		info.visible = visible
		this.updateDebugInfo?.()
	}

	/**
	 * 设置单个文件的透明度
	 * 
	 * 注意：为避免影响同类型的其它文件，该方法会克隆材质并仅作用于当前文件。
	 * 这意味着即使多个文件属于同一类型，修改其中一个文件的透明度不会影响其他文件。
	 * 
	 * @param fileName 文件名（必须与加载时使用的文件名完全一致）
	 * @param opacity 透明度（0-1，0 为完全透明，1 为完全不透明）
	 * @example
	 * ```typescript
	 * // 设置为半透明
	 * dataService.setFileOpacity('lung_nodule_1.stl', 0.5);
	 * 
	 * // 设置为完全不透明
	 * dataService.setFileOpacity('artery.stl', 1.0);
	 * 
	 * // 设置为完全透明
	 * dataService.setFileOpacity('vein.stl', 0.0);
	 * ```
	 */
	public setFileOpacity(key: string, opacity: number): void {
		const info = this.meshMap.get(key)
		if (!info) return
		
		if (info.mesh instanceof Group) {
			// 对于 Group，需要为所有子网格应用新材质
			const baseMaterial = info.material as MeshPhongMaterial
			const newMaterial = baseMaterial.clone()
			newMaterial.opacity = opacity
			newMaterial.transparent = opacity < 0.99
			newMaterial.depthWrite = opacity >= 0.99
			
			info.mesh.traverse((child) => {
				if (child instanceof Mesh) {
					child.material = newMaterial
				}
			})
			info.material = newMaterial
		} else {
			// 单个 Mesh 的处理
			const baseMaterial = info.mesh.material as MeshPhongMaterial
			const newMaterial = baseMaterial.clone()
			newMaterial.opacity = opacity
			newMaterial.transparent = opacity < 0.99
			newMaterial.depthWrite = opacity >= 0.99
			info.mesh.material = newMaterial
			info.material = newMaterial
		}
		
		info.opacity = opacity
		this.updateDebugInfo?.()
	}

	/**
	 * 设置单个文件的颜色
	 * 
	 * 注意：为避免影响同类型的其它文件，该方法会克隆材质并仅作用于当前文件。
	 * 这意味着即使多个文件属于同一类型，修改其中一个文件的颜色不会影响其他文件。
	 * 
	 * @param fileName 文件名（必须与加载时使用的文件名完全一致）
	 * @param color 颜色值（十六进制字符串或数值）
	 * @example
	 * ```typescript
	 * // 使用十六进制字符串
	 * dataService.setFileColor('lung_nodule_1.stl', '#ff0000');
	 * 
	 * // 使用数值
	 * dataService.setFileColor('artery.stl', 0x00ff00);
	 * 
	 * // 使用 CSS 颜色名称
	 * dataService.setFileColor('vein.stl', 'blue');
	 * ```
	 */
	public setFileColor(key: string, color: number | string): void {
		const info = this.meshMap.get(key)
		if (!info) return
		
		const colorObj = typeof color === 'string' ? new Color(color) : new Color(color)
		
		if (info.mesh instanceof Group) {
			// 对于 Group，需要为所有子网格应用新材质
			const baseMaterial = info.material as MeshPhongMaterial
			const newMaterial = baseMaterial.clone()
			newMaterial.color = colorObj
			newMaterial.emissive = colorObj
			newMaterial.needsUpdate = true
			
			info.mesh.traverse((child) => {
				if (child instanceof Mesh) {
					child.material = newMaterial
				}
			})
			info.material = newMaterial
		} else {
			// 单个 Mesh 的处理
			const baseMaterial = info.mesh.material as MeshPhongMaterial
			const newMaterial = baseMaterial.clone()
			newMaterial.color = colorObj
			newMaterial.emissive = colorObj
			newMaterial.needsUpdate = true
			info.mesh.material = newMaterial
			info.material = newMaterial
		}
		
		info.color = colorObj.getHex()
		this.updateDebugInfo?.()
	}

	/**
	 * 删除单个已加载文件
	 * 
	 * 该方法会：
	 * - 从场景移除网格并释放几何体
	 * - 若该类型无其它网格在使用共享材质，则一并释放该材质
	 * - 更新调试信息
	 * 
	 * @param fileName 文件名（必须与加载时使用的文件名完全一致）
	 * @example
	 * ```typescript
	 * // 删除特定文件
	 * dataService.removeFile('lung_nodule_1.stl');
	 * 
	 * // 删除后检查是否还存在
	 * const fileInfo = dataService.getFileInfo('lung_nodule_1.stl');
	 * console.log('文件是否还存在:', fileInfo !== null); // false
	 * ```
	 */
	public removeFile(key: string): void {
		const info = this.meshMap.get(key)
		if (!info) return
		this.rootGroup.remove(info.mesh)
		
		// 释放几何体
		if (info.mesh instanceof Group) {
			info.mesh.traverse((child) => {
				if (child instanceof Mesh && child.geometry) {
					child.geometry.dispose()
				}
			})
		} else if (info.mesh.geometry) {
			info.mesh.geometry.dispose()
		}
		
		// 直接释放材质（不再共享按类型复用）
		const mat = info.material as MeshPhongMaterial
		if (mat) mat.dispose()
		this.meshMap.delete(key)
		this.updateDebugInfo?.()
	}

	/**
	 * 清空所有已加载的网格与材质，并触发调试信息更新
	 * 
	 * 该方法会：
	 * - 从场景移除所有网格
	 * - 释放所有几何体
	 * - 释放所有材质
	 * - 清空内部映射表
	 * - 更新调试信息
	 * 
	 * @example
	 * ```typescript
	 * // 清空所有内容
	 * dataService.clearAll();
	 * 
	 * // 清空后检查是否还有文件
	 * const groups = dataService.getHierarchy({});
	 * console.log('剩余文件组数:', groups.length); // 0
	 * ```
	 */
	public clearAll(): void {
		for (const info of this.meshMap.values()) {
			this.rootGroup.remove(info.mesh)
			if (info.mesh instanceof Group) {
				info.mesh.traverse((child) => {
					if (child instanceof Mesh && child.geometry) {
						child.geometry.dispose()
					}
				})
			} else if (info.mesh.geometry) {
				info.mesh.geometry.dispose()
			}
		}
		this.meshMap.clear()
		this.updateDebugInfo?.()
	}

	/**
	 * 检测文件格式
	 * @param file 文件对象
	 * @returns 文件格式
	 */
	private detectFileFormat(file: File): FileFormat {
		const fileName = file.name.toLowerCase()
		const extension = fileName.split('.').pop()
		if (!extension) {
			throw new Error(`文件 ${file.name} 没有扩展名`)
		}
		
		const format = this.getFormatFromExtension(extension)
		if (!format) {
			throw new Error(`不支持的文件格式: ${file.name}。支持的格式: ${this.getSupportedFormatStrings().join(', ')}`)
		}
		return format
	}

	private getFileNameFromUrl(url: string): string {
		try {
			const u = new URL(url, window.location.href)
			const pathname = u.pathname
			const seg = pathname.substring(pathname.lastIndexOf('/') + 1)
			return decodeURIComponent(seg || 'unnamed')
		} catch {
			const idx = url.lastIndexOf('/')
			return decodeURIComponent((idx >= 0 ? url.substring(idx + 1) : url) || 'unnamed')
		}
	}

	private detectUrlFormat(url: string): FileFormat {
		const name = this.getFileNameFromUrl(url).toLowerCase()
		// 处理带查询参数的 URL，先去掉查询参数再提取扩展名
		const nameWithoutQuery = name.split('?')[0]
		const ext = nameWithoutQuery.split('.').pop()
		if (!ext) throw new Error(`URL 无法识别扩展名: ${url}`)
		const format = this.getFormatFromExtension(ext)
		if (!format) throw new Error(`不支持的文件格式: ${url}。支持的格式: ${this.getSupportedFormatStrings().join(', ')}`)
		return format
	}

	private async createOne(file: File, layerOptions: LayerOptions, forcedFormat?: FileFormat): Promise<void> {
		const format = forcedFormat || this.detectFileFormat(file)
		const loaderInfo = this.loaderMap.get(format)!
		
		// 根据加载器的读取方法读取文件
		let data: any
		if (loaderInfo.readMethod === ReadMethod.ARRAY_BUFFER) {
			data = await file.arrayBuffer()
		} else {
			data = await file.text()
		}
		
		// 解析文件
		const mesh = loaderInfo.parse(data)
		
		// 检查解析结果
		if (!mesh) {
			throw new Error(`文件 ${file.name} 解析失败，返回了空结果`)
		}
		
		const material = this.createMaterial(layerOptions)
		
		// 为 Group 中的所有 Mesh 应用统一材质
		if (mesh instanceof Group) {
			mesh.traverse((child) => {
				if (child instanceof Mesh && child.geometry) {
					child.material = material
				}
			})
		} else if (mesh.geometry) {
			// 替换默认材质
			mesh.material = material
		} else {
			throw new Error(`文件 ${file.name} 解析后的网格没有几何体`)
		}


		
		mesh.visible = layerOptions.visible
		this.rootGroup.add(mesh)
		this.meshMap.set(layerOptions.name, {
			mesh,
			material,
			color: material.color.getHex(),
			opacity: material.opacity,
			visible: layerOptions.visible,
			initialColor: material.color.getHex(),
			initialOpacity: material.opacity
		})
	}

	/**
	 * 创建单个 URL 的网格
	 * @param url 单个 3D 文件 URL
	 * @param options 类型到显示别名/样式配置
	 * @param format 可选的文件格式枚举，用于强制指定加载器类型
	 */
	private async createOneFromUrl(url: string, layerOptions: LayerOptions, forcedFormat?: FileFormat): Promise<void> {
		try {
			console.log(`开始加载 URL: ${url}`)
			const format = forcedFormat || this.detectUrlFormat(url)
			console.log(`检测到格式: ${format}`)
			const loaderInfo = this.loaderMap.get(format)!
			
			// 使用 STL 加载器的 load 方法
			let mesh: any
			if (format === FileFormat.STL && 'load' in loaderInfo) {
				console.log(`使用 STL 加载器的 load 方法...`)
				mesh = await (loaderInfo as any).load(url)
			} else {
				// 对于其他格式，使用原来的 fetch + parse 方式
				console.log(`使用 fetch + parse 方式...`)
				const response = await fetch(url)
				if (!response.ok) throw new Error(`下载失败: ${url} (${response.status})`)
				console.log(`下载成功，状态: ${response.status}`)
				
				let data: any
				if (loaderInfo.readMethod === ReadMethod.ARRAY_BUFFER) {
					data = await response.arrayBuffer()
					console.log(`读取为 ArrayBuffer，大小: ${data.byteLength} bytes`)
				} else {
					data = await response.text()
					console.log(`读取为文本，长度: ${data.length} characters`)
				}
				
				mesh = loaderInfo.parse(data)
			}
			
			if (!mesh) {
				throw new Error(`URL ${url} 解析失败，返回了空结果`)
			}
			console.log(`解析成功，网格类型: ${mesh.constructor.name}`)
			
			const material = this.createMaterial(layerOptions)
			console.log(`创建材质成功，颜色: ${material.color.getHexString()}, 透明度: ${material.opacity}`)
			
			if (mesh instanceof Group) {
				mesh.traverse((child) => {
					if (child instanceof Mesh && child.geometry) {
						child.material = material
					}
				})
				console.log(`Group 处理完成，子网格数量: ${mesh.children.length}`)
			} else if (mesh.geometry) {
				mesh.material = material
				console.log(`Mesh 处理完成，几何体顶点数: ${mesh.geometry.attributes.position?.count || 0}`)
			} else {
				throw new Error(`URL ${url} 解析后的网格没有几何体`)
			}


			
			mesh.visible = layerOptions.visible
			this.rootGroup.add(mesh)
			this.meshMap.set(layerOptions.name, {
				mesh,
				material,
				color: material.color.getHex(),
				opacity: material.opacity,
				visible: layerOptions.visible,
				initialColor: material.color.getHex(),
				initialOpacity: material.opacity
			})
			console.log(`成功添加到场景，名称: ${layerOptions.name}`)
		} catch (error) {
			console.error(`加载 URL 失败: ${url}`, error)
			throw error
		}
	}

	private createMaterial(layerOptions: LayerOptions): MeshPhongMaterial {
		const colorObj = typeof layerOptions.color === 'string' ? new Color(layerOptions.color) : new Color(layerOptions.color)
		// 使用 transparency(0-100) 计算不透明度
		const effectiveOpacity = typeof layerOptions.transparency === 'number'
			? Math.max(0, Math.min(1, layerOptions.transparency / 100))
			: 1

		const material = new MeshPhongMaterial({
			color: colorObj,
			shininess: 0,
			specular: new Color('#aaaaaa'),
			transparent: effectiveOpacity < 0.99,
			opacity: effectiveOpacity,
			emissive: colorObj,
			emissiveIntensity: 0.0,
			side: 2,
			flatShading: false,
			depthWrite: effectiveOpacity >= 0.99,
			depthTest: true
		})
		return material
	}


}
