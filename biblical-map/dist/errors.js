export class BiblicalMapError extends Error {
  code
  constructor(code, message) {
    super(message)
    this.name = 'BiblicalMapError'
    this.code = code
  }
}
