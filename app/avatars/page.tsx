import type { Metadata } from 'next'
import { AvatarGallery } from './_components/avatar-gallery'

export const metadata: Metadata = {
  title: 'Avatares | Nexo',
  description:
    'Os modelos padrão do open-bot-avatar em cada estado de animação.',
  robots: { index: false },
}

export default function AvatarsPage() {
  return (
    <main className='mx-auto max-w-5xl px-4 py-10'>
      <h1 className='font-semibold text-2xl'>Avatares</h1>
      <p className='mt-1 mb-8 text-muted-foreground'>
        Modelos padrão do open-bot-avatar em cada estado. Mova o mouse: os olhos
        seguem o cursor.
      </p>
      <AvatarGallery />
    </main>
  )
}
