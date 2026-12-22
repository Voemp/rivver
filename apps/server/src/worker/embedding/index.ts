import { generateEmbedding } from './generator'

export async function runEmbeddingGenerate() {
  console.log('[Embedding] generate start')
  await generateEmbedding()
  console.log('[Embedding] generate done')
}

async function runSafely() {
  try {
    await runEmbeddingGenerate()
    return true
  } catch (err) {
    console.error('[Embedding] generate failed', err)
    return false
  }
}

if (import.meta.main) {
  if (process.argv.includes('--cron')) {
    console.log('[Embedding] worker started (schedule: 0 0 * * *)')
    Bun.cron('0 0 * * *', async () => {
      await runSafely()
    })
  } else {
    const ok = await runSafely()
    process.exit(ok ? 0 : 1)
  }
}
