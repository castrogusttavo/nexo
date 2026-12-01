'use client'

import {
  type AvatarDefinition,
  type AvatarMood,
  type AvatarState,
  examples,
} from 'open-bot-avatar'
import { type MountedAvatar, mountAvatar } from 'open-bot-avatar/dom'
import { useEffect, useRef, useState } from 'react'

const STATES: { id: AvatarState; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'working', label: 'Working' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'blocked', label: 'Blocked' },
  { id: 'done', label: 'Done' },
]

const MOODS: { id: AvatarMood; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy' },
]

const COLORS = [
  '#ff6a1a',
  '#1fbf68',
  '#3b82f6',
  '#e5484d',
  '#a855f7',
  '#eab308',
  '#14b8a6',
]

type LiveOptions = {
  definition: AvatarDefinition
  color: string
  state: AvatarState
  mood: AvatarMood
  depth: number
  followPointer: boolean
}

// The single animated avatar: mounted once, every control goes through
// update(), which only redraws what changed.
function LiveAvatar(options: LiveOptions) {
  const hostRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<MountedAvatar | null>(null)
  const latest = useRef(options)
  latest.current = options

  useEffect(() => {
    const avatar = mountAvatar(hostRef.current as HTMLElement, latest.current)
    avatarRef.current = avatar
    return () => {
      avatar.destroy()
      avatarRef.current = null
    }
  }, [])

  useEffect(() => {
    avatarRef.current?.update(options)
  }, [options])

  return <div ref={hostRef} className='size-72 max-w-full' />
}

// Static SVG, no animation loop: cheap enough for the whole picker row.
function StillAvatar({
  definition,
  color,
}: {
  definition: AvatarDefinition
  color: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const avatar = mountAvatar(hostRef.current as HTMLElement, {
      definition,
      color,
      still: true,
      label: '',
    })
    return () => avatar.destroy()
  }, [definition, color])

  return <div ref={hostRef} className='size-10' />
}

function OptionGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className='flex flex-col gap-2'>
      <p className='font-medium text-muted-foreground text-xs uppercase tracking-wide'>
        {title}
      </p>
      {children}
    </div>
  )
}

const chip =
  'rounded-full border bg-card px-3 py-1.5 text-sm transition-colors hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-accent aria-pressed:font-medium'

export function AvatarGallery() {
  const [index, setIndex] = useState(0)
  const [color, setColor] = useState(COLORS[0])
  const [state, setState] = useState<AvatarState>('idle')
  const [mood, setMood] = useState<AvatarMood>('neutral')
  const [depth, setDepth] = useState(6)
  const [followPointer, setFollowPointer] = useState(true)

  const definition = examples[index]
  // Same object identity until a control changes, so update() is not called
  // on unrelated re-renders.
  const options = useRef<LiveOptions | null>(null)
  const next: LiveOptions = {
    definition,
    color,
    state,
    mood,
    depth,
    followPointer,
  }
  const prev = options.current
  if (
    !prev ||
    (Object.keys(next) as (keyof LiveOptions)[]).some(
      (key) => prev[key] !== next[key],
    )
  ) {
    options.current = next
  }

  return (
    <div className='grid items-start gap-8 md:grid-cols-[auto_1fr]'>
      <div className='flex items-center justify-center rounded-2xl border bg-card p-6 md:p-10'>
        <LiveAvatar {...(options.current as LiveOptions)} />
      </div>

      <div className='flex flex-col gap-6'>
        <OptionGroup title='Modelo'>
          <div className='flex flex-wrap gap-2'>
            {examples.map((item, i) => (
              <button
                key={item.id}
                type='button'
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={`${chip} flex items-center gap-2 py-1 pl-1.5`}
              >
                <StillAvatar definition={item} color={color} />
                {item.name}
              </button>
            ))}
          </div>
        </OptionGroup>

        <OptionGroup title='Estado'>
          <div className='flex flex-wrap gap-2'>
            {STATES.map((item) => (
              <button
                key={item.id}
                type='button'
                aria-pressed={item.id === state}
                onClick={() => setState(item.id)}
                className={chip}
              >
                {item.label}
              </button>
            ))}
          </div>
        </OptionGroup>

        <OptionGroup title='Humor'>
          <div className='flex flex-wrap gap-2'>
            {MOODS.map((item) => (
              <button
                key={item.id}
                type='button'
                aria-pressed={item.id === mood}
                onClick={() => setMood(item.id)}
                className={chip}
              >
                {item.label}
              </button>
            ))}
          </div>
        </OptionGroup>

        <OptionGroup title='Cor'>
          <div className='flex flex-wrap gap-2'>
            {COLORS.map((item) => (
              <button
                key={item}
                type='button'
                aria-label={item}
                aria-pressed={item === color}
                onClick={() => setColor(item)}
                style={{ backgroundColor: item }}
                className='size-8 rounded-full border-2 border-transparent ring-offset-2 ring-offset-background aria-pressed:ring-2 aria-pressed:ring-foreground'
              />
            ))}
          </div>
        </OptionGroup>

        <OptionGroup title={`Profundidade (${depth})`}>
          <input
            type='range'
            min={0}
            max={14}
            step={1}
            value={depth}
            onChange={(event) => setDepth(Number(event.target.value))}
            className='w-full max-w-xs'
          />
        </OptionGroup>

        <label className='flex items-center gap-2 text-sm'>
          <input
            type='checkbox'
            checked={followPointer}
            onChange={(event) => setFollowPointer(event.target.checked)}
          />
          Olhos seguem o mouse
        </label>
      </div>
    </div>
  )
}
