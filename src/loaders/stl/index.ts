import { Mesh, MeshPhongMaterial, Group } from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import type { IModelLoader } from '@/types';
import { FileFormat, ReadMethod } from '@/types';

export default class StlModelLoader implements IModelLoader<ArrayBuffer> {
    public readonly format = FileFormat.STL;
    public readonly readMethod = ReadMethod.ARRAY_BUFFER;
    private readonly loader: STLLoader;

    constructor() {
        this.loader = new STLLoader();
    }

    parse(data: ArrayBuffer) {
        // 使用 parse 方法解析 ArrayBuffer 数据
        const geometry = this.loader.parse(data);
        const mesh = new Mesh(geometry, new MeshPhongMaterial());
        
        // 创建 Group 并将 Mesh 添加到其中
        const group = new Group();
        group.add(mesh);
        
        return group;
    }

    // 添加 load 方法用于 URL 加载
    load(url: string): Promise<Group> {
        return new Promise((resolve, reject) => {
            this.loader.load(
                url,
                (geometry) => {
                    const mesh = new Mesh(geometry, new MeshPhongMaterial());
                    
                    // 创建 Group 并将 Mesh 添加到其中
                    const group = new Group();
                    group.add(mesh);
                    
                    resolve(group);
                },
                (progress) => {
                    console.log('STL 加载进度:', progress);
                },
                (error) => {
                    reject(error);
                }
            );
        });
    }
}