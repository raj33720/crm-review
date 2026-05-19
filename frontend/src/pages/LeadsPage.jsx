import { useState } from 'react';
import { Plus } from 'lucide-react';
import { DataGrid } from '../components/DataGrid/DataGrid';
import { LeadFormModal } from '../components/DataGrid/LeadFormModal';

export default function LeadsPage() {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leads</h2>
          <p className="text-gray-500 text-sm mt-1">Manage and track all your leads</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          New Lead
        </button>
      </div>

      <DataGrid />

      <LeadFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  );
}
