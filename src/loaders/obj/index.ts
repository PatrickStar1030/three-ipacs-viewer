import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import type { IModelLoader } from '@/types'
import { FileFormat, ReadMethod } from '@/types'

export default class ObjModelLoader implements IModelLoader<string> {
    public readonly format = FileFormat.OBJ
    public readonly readMethod = ReadMethod.TEXT
    private readonly loader: OBJLoader

    constructor() {
        this.loader = new OBJLoader()
    }

    parse(data: string) {
        return this.loader.parse(data)
    }
}

