// Runs each unit test file in its own process, as CI does with one job per file, so module state
// such as toast IDs and the press handler never carries over between files.
import { availableParallelism } from 'node:os'

const pattern = new Bun.Glob('tests/**/*.test.ts')
const files: string[] = []
for await (const file of pattern.scan('.')) files.push(file)
files.sort()

const failures: string[] = []
let next = 0
async function worker() {
  while (next < files.length) {
    const file = files[next++]!
    const run = Bun.spawn(['bun', 'test', `./${file}`], { stdout: 'pipe', stderr: 'pipe' })
    const [code, out, err] = await Promise.all([
      run.exited,
      new Response(run.stdout).text(),
      new Response(run.stderr).text(),
    ])
    if (code !== 0) {
      failures.push(file)
      process.stdout.write(out + err)
    }
  }
}
await Promise.all(Array.from({ length: Math.min(availableParallelism(), 8) }, worker))
console.log(`${files.length - failures.length}/${files.length} test files passed`)
if (failures.length > 0) {
  console.log(`Failed:\n${failures.join('\n')}`)
  process.exit(1)
}
