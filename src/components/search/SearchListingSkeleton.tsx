export function SearchListingSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-[#E5EAE7] bg-white md:flex-row">
      <div className="aspect-[16/10] w-full animate-pulse bg-[#E5EAE7] md:aspect-auto md:w-72 lg:w-80" />
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-3">
          <div className="flex justify-between gap-4">
            <div className="h-5 w-2/3 animate-pulse rounded bg-[#E5EAE7]" />
            <div className="h-5 w-20 animate-pulse rounded bg-[#E5EAE7]" />
          </div>
          <div className="h-3.5 w-1/3 animate-pulse rounded bg-[#F5F7F6]" />
          <div className="grid grid-cols-2 gap-3 border-y border-[#E5EAE7] py-3 sm:grid-cols-4">
            <div className="h-8 animate-pulse rounded bg-[#F5F7F6]" />
            <div className="h-8 animate-pulse rounded bg-[#F5F7F6]" />
            <div className="h-8 animate-pulse rounded bg-[#F5F7F6]" />
            <div className="h-8 animate-pulse rounded bg-[#F5F7F6]" />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <div className="h-9 w-24 animate-pulse rounded bg-[#F5F7F6]" />
          <div className="h-9 w-28 animate-pulse rounded bg-[#E5EAE7]" />
        </div>
      </div>
    </div>
  );
}
