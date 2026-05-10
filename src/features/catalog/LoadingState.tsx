export function LoadingState() {
  return (
    <div
      className="flex min-h-[200px] items-center justify-center px-4 py-12"
      role="status"
      aria-label="加载中"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
        <p className="text-sm text-gray-500">加载中…</p>
      </div>
    </div>
  );
}
