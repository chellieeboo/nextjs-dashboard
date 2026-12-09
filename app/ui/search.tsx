"use client";

// Import Next.js hooks for URL handling
import { useSearchParams, usePathname, useRouter } from "next/navigation";
// Import the debounce function to reduce frequent search updates
import { useDebouncedCallback } from "use-debounce";

// Import the search icon
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

// Search component receives placeholder text
export default function Search({ placeholder }: { placeholder: string }) {
  // Read the current URL search parameters
  const searchParams = useSearchParams();

  // Get the current page path
  const pathname = usePathname();

  // Get the router's replace function
  const { replace } = useRouter();
  // Wait until the user stops typing before running the search
  const handleSearch = useDebouncedCallback((term) => {
    console.log(`Searching... ${term}`);

    // Create a copy of the current URL search parameters
    const params = new URLSearchParams(searchParams);
    // Reset pagination to page 1 whenever a new search is made
    params.set("page", "1");

    // Add or remove the search query
    if (term) {
      params.set("query", term);
    } else {
      params.delete("query");
    }

    // Update the URL
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div className="relative flex flex-1 flex-shrink-0">
      <label htmlFor="search" className="sr-only">
        Search
      </label>

      {/* Search input field */}
      <input
        className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
        placeholder={placeholder}
        onChange={(e) => {
          handleSearch(e.target.value);
        }}
        // Restore search text from the URL
        defaultValue={searchParams.get("query")?.toString()}
      />

      {/* Magnifying glass icon */}
      <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
    </div>
  );
}
