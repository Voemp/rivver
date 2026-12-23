import {
  AsideCard,
  FlowCard,
  type HomeArticleItem,
  VerticalCard,
} from '@/components/common/article-card.tsx'

export type { HomeArticleItem } from '@/components/common/article-card.tsx'

type HomeArticleCardProps = {
  article: HomeArticleItem
  variant: 'feature' | 'stack' | 'aside' | 'flow'
  reverse?: boolean
}

export function HomeArticleCard(props: HomeArticleCardProps) {
  return (
    <>
      {props.variant === 'feature' ? <VerticalCard article={props.article} /> : null}
      {props.variant === 'stack' ? <VerticalCard article={props.article} dense /> : null}
      {props.variant === 'aside' ? <AsideCard article={props.article} /> : null}
      {props.variant === 'flow' ? (
        <FlowCard article={props.article} reverse={props.reverse} />
      ) : null}
    </>
  )
}
