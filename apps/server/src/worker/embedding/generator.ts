import { db } from '@server/db'
import { article } from '@server/db/schema'
import { eq, inArray } from 'drizzle-orm'

// 轻量中文模型（35MB），仅在首次生成 embedding 时懒加载，避免构建或启动阶段加载模型
let generatorPromise: ReturnType<typeof createGenerator> | undefined

async function createGenerator() {
  const { pipeline } = await import('@huggingface/transformers')
  return pipeline('feature-extraction', 'TaylorAI/gte-tiny')
}

function getGenerator() {
  generatorPromise ??= createGenerator()
  return generatorPromise
}

async function processBatch(articleIds: number[]) {
  const generator = await getGenerator()
  const articles = await db
    .select({
      id: article.id,
      title: article.title,
      contentSnippet: article.contentSnippet,
    })
    .from(article)
    .where(inArray(article.id, articleIds))

  for (const a of articles) {
    if (!a.contentSnippet) continue

    // 构造输入：标题 + 摘要前200字
    const text = `${a.title} ${a.contentSnippet.slice(0, 200)}`

    // 生成 embedding
    const output = await generator(text, { pooling: 'mean', normalize: true })
    const embedding = Array.from(output.data)

    // 更新数据库
    await db.update(article).set({ embedding }).where(eq(article.id, a.id))
  }
}

export async function generateEmbedding() {
  const pending = await db.query.article.findMany({
    columns: {
      id: true,
    },
    where: {
      embedding: { isNull: true },
      contentSnippet: { isNotNull: true },
    },
    orderBy: {
      createdAt: 'desc',
    },
    limit: 100,
  })

  if (pending.length > 0) {
    console.log(`Processing ${pending.length} articles for embedding`)
    await processBatch(pending.map((p) => p.id))
  }
}
