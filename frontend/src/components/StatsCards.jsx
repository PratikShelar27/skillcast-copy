import { TrophyIcon, UsersIcon } from "lucide-react";

function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  return (
    <div className="lg:col-span-1 grid grid-cols-1 gap-6">
      {/* Active Count */}
      <div className="card bg-base-100 border-2 border-blue-300 hover:border-blue-500">
        <div className="card-body">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-blue-300 border-blue-500 rounded-2xl">
              <UsersIcon className="w-7 h-7 text-white" />
            </div>
            <div className="badge badge-primary bg-blue-300 border-blue-500">Live</div>
          </div>
          <div className="text-4xl font-black mb-1">{activeSessionsCount}</div>
          <div className="text-sm opacity-60">Active Sessions</div>
        </div>
      </div>

      {/* Recent Count */}
      <div className="card bg-base-100 border-2 border-blue-300 hover:border-blue-500">
        <div className="card-body">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-blue-300 border-blue-500 rounded-2xl">
              <TrophyIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="text-4xl font-black mb-1">{recentSessionsCount}</div>
          <div className="text-sm opacity-60">Total Sessions</div>
        </div>
      </div>
    </div>
  );
}

export default StatsCards;
