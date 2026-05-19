import { useQuery } from '@tanstack/react-query';
import { Users, UserCheck, Trophy, XCircle, Clock } from 'lucide-react';
import api from '../api/axiosInstance';

const statCards = [
  { key: 'total', label: 'Total Leads', icon: Users, color: 'blue' },
  { key: 'New', label: 'New', icon: Clock, color: 'sky' },
  { key: 'Contacted', label: 'Contacted', icon: UserCheck, color: 'yellow' },
  { key: 'Qualified', label: 'Qualified', icon: UserCheck, color: 'purple' },
  { key: 'Won', label: 'Won', icon: Trophy, color: 'green' },
  { key: 'Lost', label: 'Lost', icon: XCircle, color: 'red' },
];

const colorMap = {
  blue: { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600', text: 'text-blue-600' },
  sky: { bg: 'bg-sky-50', icon: 'bg-sky-100 text-sky-600', text: 'text-sky-600' },
  yellow: { bg: 'bg-yellow-50', icon: 'bg-yellow-100 text-yellow-600', text: 'text-yellow-600' },
  purple: { bg: 'bg-purple-50', icon: 'bg-purple-100 text-purple-600', text: 'text-purple-600' },
  green: { bg: 'bg-green-50', icon: 'bg-green-100 text-green-600', text: 'text-green-600' },
  red: { bg: 'bg-red-50', icon: 'bg-red-100 text-red-600', text: 'text-red-600' },
};

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const statuses = ['New', 'Contacted', 'Qualified', 'Won', 'Lost'];
      const requests = [
        api.get('/leads', { params: { page: 1, limit: 1 } }),
        ...statuses.map((s) => api.get('/leads', { params: { page: 1, limit: 1, status: s } })),
      ];
      const results = await Promise.all(requests);
      const counts = { total: results[0].data.data.pagination.total };
      statuses.forEach((s, i) => { counts[s] = results[i + 1].data.data.pagination.total; });
      return counts;
    },
    staleTime: 60 * 1000,
  });

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Overview of your leads pipeline</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ key, label, icon: Icon, color }) => {
          const c = colorMap[color];
          return (
            <div key={key} className={`${c.bg} rounded-xl p-5 border border-gray-100`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{label}</p>
                  {isLoading ? (
                    <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mt-1" />
                  ) : (
                    <p className={`text-2xl font-bold ${c.text} mt-1`}>
                      {(stats?.[key] || 0).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-lg ${c.icon} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
