import { SiGithub } from '@/components/brand-icons'
import { env } from '@/config/env'

const CURRENT_YEAR = new Date().getFullYear()

export function AppFooter() {
  return (
    <footer class="border-t border-border/40 bg-background/95 supports-backdrop-filter:bg-background/60">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div class="flex flex-col gap-3">
            <h2 class="text-sm font-semibold tracking-tight text-foreground">{env.appName}</h2>
            <p class="max-w-xs text-xs leading-relaxed text-muted-foreground">
              专注于深度阅读与信息过滤，助你摆脱信息焦虑，高效获取真正有价值的内容。
            </p>
          </div>

          <div class="flex flex-col gap-3 md:items-end">
            <h3 class="text-xs font-medium text-foreground/70">保持联系</h3>
            <div class="flex items-center gap-4 text-muted-foreground">
              <a href="https://github.com/Voemp" class="transition-colors hover:text-foreground">
                <SiGithub class="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 md:flex-row">
          <p class="text-[10px] tracking-wider text-muted-foreground/60 uppercase">
            © {CURRENT_YEAR} {env.appName}. All rights reserved.
          </p>
          <p class="text-[10px] tracking-wider text-muted-foreground/60 uppercase">
            Powered By Voemp
          </p>
        </div>
      </div>
    </footer>
  )
}
