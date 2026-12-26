export class GenealogyError extends Error {
  code
  constructor(code, message) {
    super(message)
    this.name = 'GenealogyError'
    this.code = code
  }
}
