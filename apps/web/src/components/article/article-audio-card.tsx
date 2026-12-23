import { Download, Headphones, Pause, Play, Volume2, VolumeX } from '@lucide/solid'
import { createEffect, createSignal, onSettled } from 'solid-js'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { Slider } from '@/components/ui/slider'

type ArticleAudioCardProps = {
  url: string
}

const initialVolume = 0.8

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00'

  const totalSeconds = Math.floor(seconds)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const remainingSeconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

export function ArticleAudioCard(props: ArticleAudioCardProps) {
  let audioEl: HTMLAudioElement | undefined
  const [isPlaying, setIsPlaying] = createSignal(false)
  const [currentTime, setCurrentTime] = createSignal(0)
  const [duration, setDuration] = createSignal(0)
  const [volume, setVolume] = createSignal(initialVolume)
  const [isMuted, setIsMuted] = createSignal(false)

  onSettled(() => {
    const audio = audioEl
    if (!audio) return

    audio.volume = initialVolume

    const syncDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
    }
    const syncCurrentTime = () => {
      setCurrentTime(audio.currentTime)
    }
    const onPlay = () => {
      setIsPlaying(true)
    }
    const onPause = () => {
      setIsPlaying(false)
    }
    const onVolumeChange = () => {
      setVolume(audio.volume)
      setIsMuted(audio.muted || audio.volume === 0)
    }

    audio.addEventListener('loadedmetadata', syncDuration)
    audio.addEventListener('durationchange', syncDuration)
    audio.addEventListener('timeupdate', syncCurrentTime)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('volumechange', onVolumeChange)

    return () => {
      audio.removeEventListener('loadedmetadata', syncDuration)
      audio.removeEventListener('durationchange', syncDuration)
      audio.removeEventListener('timeupdate', syncCurrentTime)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('volumechange', onVolumeChange)
    }
  })

  createEffect(
    () => props.url,
    () => {
      const audio = audioEl
      if (!audio) return
      audio.pause()
      audio.load()
      setIsPlaying(false)
      setCurrentTime(0)
      setDuration(0)
    },
    { defer: true },
  )

  const canSeek = () => duration() > 0
  const progressValue = () => (canSeek() ? Math.min(currentTime(), duration()) : 0)
  const volumeValue = () => (isMuted() ? 0 : volume())

  const togglePlay = () => {
    const audio = audioEl
    if (!audio) return

    if (audio.paused) {
      void audio.play().catch(() => {})
      return
    }

    audio.pause()
  }

  const handleSeek = (value: number[]) => {
    const audio = audioEl
    const nextTime = Math.min(...value)
    if (!audio || !Number.isFinite(duration()) || duration() <= 0) return

    audio.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  const handleVolumeChange = (value: number[]) => {
    const audio = audioEl
    const nextVolume = Math.min(...value)
    if (!audio) return

    audio.muted = false
    audio.volume = nextVolume
    setVolume(nextVolume)
    setIsMuted(nextVolume === 0)
  }

  const toggleMute = () => {
    const audio = audioEl
    if (!audio) return

    audio.muted = !audio.muted
    setIsMuted(audio.muted)
  }

  return (
    <section class="mx-auto mt-10 max-w-3xl py-6">
      <div class="mb-4 flex items-center justify-between gap-3">
        <div class="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.24em] text-muted-foreground/80 uppercase">
          <Headphones class="size-4" />
          <span>Audio</span>
        </div>

        <Button
          render={(buttonProps) => (
            <a
              {...buttonProps}
              href={props.url}
              download
              aria-label="Download audio"
              title="Download audio"
            />
          )}
          size="icon-sm"
          variant="outline"
          class="rounded-full border-border/70 bg-background/80 shadow-none hover:bg-accent/60"
        >
          <Download class="size-4" />
        </Button>
      </div>

      <p class="mb-5 max-w-2xl text-sm leading-6 text-muted-foreground">
        这篇文章提供了音频版本，您可以在此收听。
      </p>

      <audio
        ref={(el) => {
          audioEl = el
        }}
        preload="metadata"
        src={props.url}
        class="sr-only"
      >
        Your browser does not support audio playback.
      </audio>

      <div class="rounded-xl border border-border/70 bg-background/70 p-4 sm:p-5">
        <div class="flex items-center gap-3">
          <Button
            onClick={togglePlay}
            size="icon-lg"
            class="rounded-full shadow-none transition-transform active:scale-95"
            aria-label={isPlaying() ? 'Pause audio' : 'Play audio'}
          >
            {isPlaying() ? <Pause class="size-4" /> : <Play class="size-4 translate-x-px" />}
          </Button>

          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-3">
              <Slider
                value={[progressValue()]}
                min={0}
                max={duration() || 100}
                step={0.1}
                onValueChange={handleSeek}
                disabled={!canSeek()}
                aria-label="Audio progress"
                class="min-w-0 flex-1"
              />
              <Separator orientation="vertical" />
              <div class="hidden shrink-0 items-center gap-2 sm:flex sm:w-36">
                <Button
                  onClick={toggleMute}
                  size="icon-sm"
                  variant="ghost"
                  class="rounded-full text-muted-foreground hover:text-foreground"
                  aria-label={isMuted() ? 'Unmute audio' : 'Mute audio'}
                >
                  {isMuted() ? <VolumeX class="size-4" /> : <Volume2 class="size-4" />}
                </Button>
                <Slider
                  value={[volumeValue()]}
                  min={0}
                  max={1}
                  step={0.01}
                  onValueChange={handleVolumeChange}
                  aria-label="Audio volume"
                  class="min-w-0 flex-1"
                />
              </div>
            </div>

            <div class="mt-2 flex items-center justify-start text-[11px] tracking-[0.12em] text-muted-foreground/90">
              <span>
                {formatTime(currentTime())} / {formatTime(duration())}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ArticleAudioSkeleton() {
  return (
    <section class="mx-auto mt-10 max-w-3xl py-6">
      <div class="mb-4 flex items-center justify-between gap-3">
        <Skeleton class="h-3 w-24 rounded-none" />
        <Skeleton class="size-8 rounded-full" />
      </div>

      <Skeleton class="mb-5 h-4 w-2/3 rounded-none" />

      <div class="rounded-xl border border-border/70 bg-background/70 p-4 sm:p-5">
        <div class="flex items-center gap-3">
          <Skeleton class="size-10 rounded-full" />
          <div class="min-w-0 flex-1 space-y-3">
            <Skeleton class="h-3 w-full rounded-none" />
            <Skeleton class="h-3 w-24 rounded-none" />
          </div>
        </div>
      </div>
    </section>
  )
}
