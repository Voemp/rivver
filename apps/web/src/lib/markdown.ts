import DOMPurify from 'dompurify'
import { marked } from 'marked'

export const renderMarkdown = (content: string) => {
  const raw = marked.parse(content, { gfm: true, breaks: false, async: false })
  const clean = DOMPurify.sanitize(raw, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'target'],
  })

  const doc = new DOMParser().parseFromString(clean, 'text/html')
  for (const iframe of doc.querySelectorAll('iframe')) {
    const wrapper = doc.createElement('div')
    wrapper.className =
      'my-6 aspect-video w-full overflow-hidden rounded-xl border bg-muted shadow-sm'
    iframe.classList.add('h-full', 'w-full')
    iframe.parentNode?.insertBefore(wrapper, iframe)
    wrapper.appendChild(iframe)
  }

  return doc.body.innerHTML
}
