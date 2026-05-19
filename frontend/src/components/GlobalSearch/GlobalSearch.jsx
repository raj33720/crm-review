import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { useGlobalSearch } from '../../hooks/useGlobalSearch';

const statusColors = {
  New: 'bg-blue-100 text-blue-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  Qualified: 'bg-purple-100 text-purple-700',
  Won: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
};

export function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const inputRef = useRef(null);

  const { data: results, isFetching, debouncedQuery } = useGlobalSearch(query);

  // Close on click outside
  useEffect(() => {
    const handler = (e) => {
      if (!ref.current?.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Cmd+K shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
    setIsOpen(false);
  }, []);

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-shadow">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Global search... (⌘K)"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          className="ml-2 flex-1 outline-none text-sm bg-transparent"
        />
        {isFetching && <Loader2 className="w-4 h-4 text-gray-400 animate-spin shrink-0" />}
        {query && !isFetching && (
          <X className="w-4 h-4 cursor-pointer text-gray-400 hover:text-gray-600 shrink-0" onClick={handleClear} />
        )}
      </div>

      {isOpen && debouncedQuery.length >= 2 && (
        <div className="absolute top-full mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto">
          {isFetching && !results ? (
            <div className="p-4 flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Searching...
            </div>
          ) : results?.length > 0 ? (
            <>
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-medium text-gray-400 uppercase">
                  {results.length} result{results.length !== 1 ? 's' : ''}
                </p>
              </div>
              {results.map((lead) => (
                <div
                  key={lead._id}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-gray-900">{lead.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[lead.status] || ''}`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{lead.email} &middot; {lead.company}</p>
                </div>
              ))}
            </>
          ) : (
            <div className="p-8 text-center">
              <Search className="w-6 h-6 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No results for "{debouncedQuery}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
