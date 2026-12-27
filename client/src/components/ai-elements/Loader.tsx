export function Loader({ label = 'Thinking...' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#4338CA]">
      <span className="inline-block h-2.5 w-2.5 animate-spin rounded-full border-2 border-[#C7D2FE] border-t-[#4F46E5]" />
      <span>{label}</span>
    </span>
  );
}
