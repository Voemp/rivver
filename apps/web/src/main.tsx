import { render } from '@solidjs/web'

import { App } from '@/app'

const appElement = document.getElementById('app')
if (!appElement) {
  throw new Error('未找到 #app 挂载节点')
}

render(() => <App />, appElement)
