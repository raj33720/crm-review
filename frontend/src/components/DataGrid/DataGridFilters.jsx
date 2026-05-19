import { memo } from 'react';
import { Filter } from 'lucide-react';
import { useOwners } from '../../hooks/useOwners';

const statuses = ['New', 'Contacted', 'Qualified', 'Lost', 'Won'];

export const DataGridFilters = memo(function DataGridFilters({ filters, onChange }) {
  const { data: owners } = useOwners();

  return (
    <div className="flex items-center gap-3">
      <Filter className="w-4 h-4 text-gray-400" />

      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
        className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">All Statuses</option>
        {statuses.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <select
        value={filters.owner}
        onChange={(e) => onChange({ ...filters, owner: e.target.value })}
        className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">All Owners</option>
        {owners?.map((o) => (
          <option key={o._id} value={o._id}>{o.name}</option>
        ))}
      </select>

      {(filters.status || filters.owner) && (
        <button
          onClick={() => onChange({ status: '', owner: '' })}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Clear filters
        </button>
      )}
    </div>
  );
});
