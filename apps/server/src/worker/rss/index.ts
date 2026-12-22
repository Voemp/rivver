import { fetchAllFeeds } from './fetcher'

export async function runRssFetch() {
  console.log('[RSS] fetch start')
  await fetchAllFeeds()
  console.log('[RSS] fetch done')
}

async function runSafely() {
  try {
    await runRssFetch()
    return true
  } catch (err) {
    console.error('[RSS] fetch failed', err)
    return false
  }
}

if (import.meta.main) {
  if (process.argv.includes('--cron')) {
    console.log('[RSS] worker started (schedule: 0 0 * * *)')
    Bun.cron('0 0 * * *', async () => {
      await runSafely()
    })
  } else {
    const ok = await runSafely()
    process.exit(ok ? 0 : 1)
  }
}
