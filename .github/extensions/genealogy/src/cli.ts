import { execFile } from 'node:child_process'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { GenealogyInstance } from './server.js'
import { deriveDomainKey, GenealogyStore } from './storage.js'
import { CANVAS_ID } from './types.js'

const execFileAsync = promisify(execFile)

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_PORT = 9724
const HOST = '127.0.0.1'
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..')

interface ServerPidRecord {
  pid: number
  port: number
  url: string
  domainKey: string
  startedAt: string
  entry: string
}

function getPidFilePath(store: GenealogyStore, domainKey: string): string {
  return path.join(store.dataDir, `server-${domainKey}.pid.json`)
}

function resolveWorkspaceDir(): string {
  const envDir = process.env.GENEALOGY_WORKSPACE
  return typeof envDir === 'string' && envDir.trim().length > 0 ? path.resolve(envDir) : REPO_ROOT
}

function parsePort(args: string[]): number {
  let raw = process.env.PORT
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--port' && args[i + 1]) {
      raw = args[i + 1]
      i++
    } else if (arg?.startsWith('--port=')) {
      raw = arg.slice('--port='.length)
    }
  }
  if (raw === undefined || raw.trim() === '') return DEFAULT_PORT
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new Error(`Invalid port: ${raw}. Expected an integer between 0 and 65535.`)
  }
  return parsed
}

function isPidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    const err = error as NodeJS.ErrnoException
    return err?.code === 'EPERM'
  }
}

async function getProcessCommandLine(pid: number): Promise<string | null> {
  try {
    if (process.platform === 'win32') {
      const { stdout } = await execFileAsync(
        'powershell.exe',
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          `(Get-CimInstance Win32_Process -Filter 'ProcessId = ${pid}').CommandLine`,
        ],
        { windowsHide: true },
      )
      const trimmed = stdout.trim()
      return trimmed.length > 0 ? trimmed : null
    }
    const { stdout } = await execFileAsync('ps', ['-p', String(pid), '-o', 'args='])
    const trimmed = stdout.trim()
    return trimmed.length > 0 ? trimmed : null
  } catch {
    return null
  }
}

async function isMatchingServerProcess(record: ServerPidRecord): Promise<boolean> {
  if (!Number.isInteger(record.pid) || record.pid <= 0) return false
  if (!isPidAlive(record.pid)) return false
  const cmdLine = await getProcessCommandLine(record.pid)
  if (!cmdLine) return false
  const normalized = cmdLine.replace(/\\/g, '/').toLowerCase()
  return normalized.includes('genealogy/dist/cli.js') || normalized.includes('dist/cli.js')
}

async function readPidRecord(pidFile: string): Promise<ServerPidRecord | null> {
  try {
    const text = await readFile(pidFile, 'utf8')
    const parsed = JSON.parse(text) as Partial<ServerPidRecord>
    if (
      typeof parsed.pid === 'number' &&
      typeof parsed.port === 'number' &&
      typeof parsed.url === 'string' &&
      typeof parsed.domainKey === 'string' &&
      typeof parsed.startedAt === 'string' &&
      typeof parsed.entry === 'string'
    ) {
      return parsed as ServerPidRecord
    }
    return null
  } catch {
    return null
  }
}

async function writePidRecord(pidFile: string, record: ServerPidRecord): Promise<void> {
  const dir = path.dirname(pidFile)
  await mkdir(dir, { recursive: true })
  const tmp = `${pidFile}.${process.pid}.tmp`
  await writeFile(tmp, JSON.stringify(record, null, 2), 'utf8')
  await rename(tmp, pidFile)
}

async function removePidRecord(pidFile: string): Promise<void> {
  try {
    await unlink(pidFile)
  } catch (error) {
    const err = error as NodeJS.ErrnoException
    if (err?.code !== 'ENOENT') {
      throw error
    }
  }
}

async function waitForExit(pid: number, timeoutMs = 5000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (!isPidAlive(pid)) return true
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  return !isPidAlive(pid)
}

async function runStart(args: string[]): Promise<void> {
  const port = parsePort(args)
  const workspaceDir = resolveWorkspaceDir()
  const domainKey = deriveDomainKey(workspaceDir)
  const store = new GenealogyStore(CANVAS_ID)
  const pidFile = getPidFilePath(store, domainKey)

  const existing = await readPidRecord(pidFile)
  if (existing) {
    if (await isMatchingServerProcess(existing)) {
      console.error(`Genealogy server is already running (PID ${existing.pid}) at ${existing.url}`)
      console.error('Run `npm stop` first to stop it.')
      process.exitCode = 1
      return
    }
    await removePidRecord(pidFile)
  }

  const instance = new GenealogyInstance({
    instanceId: `standalone-${domainKey}`,
    domainKey,
    store,
    port,
    host: HOST,
    log: (msg) => console.error(`[genealogy] ${msg}`),
  })

  const url = await instance.start()
  const actualPort = instance.getPort() ?? port
  const record: ServerPidRecord = {
    pid: process.pid,
    port: actualPort,
    url,
    domainKey,
    startedAt: new Date().toISOString(),
    entry: fileURLToPath(import.meta.url),
  }
  await writePidRecord(pidFile, record)

  let shuttingDown = false
  const shutdown = async (reason: string): Promise<void> => {
    if (shuttingDown) return
    shuttingDown = true
    console.log(`\nStopping genealogy server (${reason})...`)
    await instance.stop()
    const current = await readPidRecord(pidFile)
    if (current?.pid === process.pid) {
      await removePidRecord(pidFile)
    }
    process.exit(0)
  }

  process.once('SIGINT', () => void shutdown('SIGINT'))
  process.once('SIGTERM', () => void shutdown('SIGTERM'))
  process.once('exit', () => {
    // Best-effort cleanup if killed normally.
  })

  console.log(`Genealogy Explorer running at ${url}`)
  console.log(`PID: ${process.pid}`)
  console.log(`State file: ${store.getFilePath(domainKey)}`)
  console.log('Press Ctrl+C to stop, or run `npm stop` in another terminal.')
}

async function runStop(): Promise<void> {
  const workspaceDir = resolveWorkspaceDir()
  const domainKey = deriveDomainKey(workspaceDir)
  const store = new GenealogyStore(CANVAS_ID)
  const pidFile = getPidFilePath(store, domainKey)

  const record = await readPidRecord(pidFile)
  if (!record) {
    console.log('No standalone genealogy server PID record found.')
    return
  }

  if (!(await isMatchingServerProcess(record))) {
    await removePidRecord(pidFile)
    console.log('Genealogy server is not running (removed stale PID record).')
    return
  }

  process.kill(record.pid, 'SIGTERM')
  const exited = await waitForExit(record.pid, 5000)
  if (!exited) {
    throw new Error(`Timed out waiting for genealogy server PID ${record.pid} to exit.`)
  }
  await removePidRecord(pidFile)
  console.log(`Stopped genealogy server (PID ${record.pid}, ${record.url}).`)
}

async function runStatus(): Promise<void> {
  const workspaceDir = resolveWorkspaceDir()
  const domainKey = deriveDomainKey(workspaceDir)
  const store = new GenealogyStore(CANVAS_ID)
  const pidFile = getPidFilePath(store, domainKey)

  const record = await readPidRecord(pidFile)
  if (!record) {
    console.log('Status: stopped')
    return
  }
  if (!(await isMatchingServerProcess(record))) {
    await removePidRecord(pidFile)
    console.log('Status: stopped (removed stale PID record)')
    return
  }
  console.log(`Status: running`)
  console.log(`PID: ${record.pid}`)
  console.log(`URL: ${record.url}`)
  console.log(`Started: ${record.startedAt}`)
  console.log(`State file: ${store.getFilePath(domainKey)}`)
}

async function main(): Promise<void> {
  const [command = 'start', ...args] = process.argv.slice(2)
  switch (command) {
    case 'start':
      await runStart(args)
      break
    case 'stop':
      await runStop()
      break
    case 'status':
      await runStatus()
      break
    default:
      console.error(`Unknown command: ${command}`)
      console.error('Usage: node dist/cli.js <start|stop|status> [--port <number>]')
      process.exitCode = 1
      break
  }
}

main().catch((error: unknown) => {
  const err = error as Error
  console.error(`[genealogy] ${err?.message || String(error)}`)
  process.exitCode = 1
})
