export {}

// Lists the test files CI fans out into one job each, as JSON matrices for GITHUB_OUTPUT:
//   unit=[{"name":"toast","file":"tests/toast.test.ts"}, …]
//   ios=[{"name":"show","file":"src/__tests__/show.harness.ts","pattern":"^src/__tests__/show\\.harness\\.ts$"}, …]
//   android=[…]
// Harness files are relative to example/, which is where `nitro-ui test` runs. Files named
// *.ios.harness.ts or *.android.harness.ts only run on that platform, as the harness itself decides.

type Entry = { name: string; file: string; pattern?: string }

async function scan(glob: string, cwd: string): Promise<string[]> {
  const files: string[] = []
  for await (const file of new Bun.Glob(glob).scan({ cwd })) {
    if (!file.split('/').some((part) => part === 'node_modules' || part.startsWith('.'))) files.push(file)
  }
  return files.sort()
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const unit: Entry[] = (await scan('tests/**/*.test.ts', '.')).map((file) => ({
  name: file.replace(/^tests\//, '').replace(/\.test\.ts$/, ''),
  file,
}))

const harnessFiles = await scan('src/**/*.harness.{ts,tsx}', 'example')
function harness(platform: 'ios' | 'android'): Entry[] {
  return harnessFiles
    .filter((file) => {
      const only = /\.(ios|android)\.harness\.tsx?$/.exec(file)?.[1]
      return only === undefined || only === platform
    })
    .map((file) => ({
      name: file.replace(/^src\/(__tests__\/)?/, '').replace(/(\.(ios|android))?\.harness\.tsx?$/, ''),
      file,
      pattern: `^${escape(file)}$`,
    }))
}

const output = [`unit=${JSON.stringify(unit)}`, `ios=${JSON.stringify(harness('ios'))}`, `android=${JSON.stringify(harness('android'))}`]
const target = process.env.GITHUB_OUTPUT
if (target) await Bun.write(target, `${await Bun.file(target).text().catch(() => '')}${output.join('\n')}\n`)
else console.log(output.join('\n'))
