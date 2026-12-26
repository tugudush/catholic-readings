export class BiblicalMapError extends Error {
  public readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'BiblicalMapError'
    this.code = code
  }
}
