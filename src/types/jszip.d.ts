declare module 'jszip' {
  interface JSZipGenerateOptions {
    type: 'blob' | 'base64' | 'uint8array' | 'arraybuffer' | 'nodebuffer' | 'binarystring'
    mimeType?: string
    compression?: 'STORE' | 'DEFLATE'
    compressionOptions?: { level: number }
  }

  interface JSZipMetadata {
    percent: number
    currentFile: string | null
  }

  interface JSZipObject {
    async(type: 'string'): Promise<string>
    async(type: 'uint8array'): Promise<Uint8Array>
    async(type: 'arraybuffer'): Promise<ArrayBuffer>
    async(type: 'blob'): Promise<Blob>
  }

  class JSZip {
    static loadAsync(data: Blob | ArrayBuffer | Uint8Array | string): Promise<JSZip>
    folder(name: string): JSZip
    file(name: string): JSZipObject | null
    file(name: string, data: Blob | string | ArrayBuffer | Uint8Array): this
    generateAsync(
      options: JSZipGenerateOptions,
      onUpdate?: (metadata: JSZipMetadata) => void
    ): Promise<Blob>
  }

  export default JSZip
}
