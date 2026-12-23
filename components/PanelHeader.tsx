import { BackIcon } from './Icons'

interface Props {
  title: string
  onBack: () => void
}

// Every screen past the main one opens with its name and the same way back.
export default function PanelHeader({ title, onBack }: Props) {
  return (
    <div className='flex items-center justify-between'>
      <p className='text-[15px] font-semibold tracking-[-0.01em]'>{title}</p>
      <button type='button' onClick={onBack} className='-mr-2 flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11.5px] text-stone-400 hover:bg-white/[0.07] hover:text-stone-100'>
        <BackIcon />
        Back
      </button>
    </div>
  )
}
