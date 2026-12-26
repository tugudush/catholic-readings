export class GenealogyError extends Error {
  public readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'GenealogyError'
    this.code = code
  }
}
