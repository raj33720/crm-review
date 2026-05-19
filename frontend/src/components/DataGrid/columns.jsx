import { createColumnHelper } from '@tanstack/react-table';

const columnHelper = createColumnHelper();

const statusColors = {
  New: 'bg-blue-100 text-blue-700',
  Contacted: 'bg-yellow-100 text-yellow-700',
  Qualified: 'bg-purple-100 text-purple-700',
  Won: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
};

export const columns = [
  columnHelper.accessor('name', {
    header: 'Name',
    cell: (info) => <span className="font-medium text-gray-900">{info.getValue()}</span>,
  }),
  columnHelper.accessor('email', {
    header: 'Email',
    cell: (info) => <span className="text-gray-600">{info.getValue()}</span>,
  }),
  columnHelper.accessor('company', {
    header: 'Company',
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (info) => (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[info.getValue()] || 'bg-gray-100 text-gray-700'}`}>
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor('owner', {
    header: 'Owner',
  }),
  columnHelper.accessor('createdAt', {
    header: 'Created Date',
    cell: (info) => new Date(info.getValue()).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    }),
  }),
];
