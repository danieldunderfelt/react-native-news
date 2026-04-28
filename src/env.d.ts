declare module '*.css'

declare module '*.pte' {
  const asset: number
  export default asset
}

declare module '*.txt' {
  const asset: number
  export default asset
}

declare const global: typeof globalThis
