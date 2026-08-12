export default function EmptyState({ text }: { text: string }) {
  return <div className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-neutral-800 px-4 text-center text-sm text-neutral-500">{text}</div>
}
