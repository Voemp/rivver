import { aot } from 'elysia/plugin/aot/bun'

await Bun.build({
  entrypoints: ['src/index.ts'],
  compile: {
    outfile: './dist/rivver-server',
    aot: true,
    trim: true,
    autoloadDotenv: true,
  },
  target: 'bun',
  minify: {
    whitespace: true,
    syntax: true,
  },
  plugins: [aot('src/index.ts', { target: 'bun' })],
})

process.exit(0)
