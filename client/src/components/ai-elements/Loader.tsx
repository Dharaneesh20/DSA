export function Loader({ label = 'Thinking...' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#A78BFA]">
      <span className="inline-block h-2.5 w-2.5 animate-spin rounded-none border-2 border-[#333333] border-t-[#7C3AED]" />
      <span>{label}</span>
    </span>
  );
}
