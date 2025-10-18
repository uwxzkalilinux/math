'use client'

import { 
  UsersIcon, 
  HandRaisedIcon, 
  CalendarIcon, 
  CurrencyDollarIcon 
} from '@heroicons/react/24/outline'

const stats = [
  {
    name: 'Total Users',
    value: '2,847',
    change: '+12%',
    changeType: 'positive',
    icon: UsersIcon,
  },
  {
    name: 'Active Artisans',
    value: '1,234',
    change: '+8%',
    changeType: 'positive',
    icon: HandRaisedIcon,
  },
  {
    name: 'Bookings This Month',
    value: '3,456',
    change: '+23%',
    changeType: 'positive',
    icon: CalendarIcon,
  },
  {
    name: 'Revenue',
    value: '$45,678',
    change: '+15%',
    changeType: 'positive',
    icon: CurrencyDollarIcon,
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {stat.name}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">
                      {stat.value}
                    </div>
                    <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                      stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
