'use client'

import { useState } from 'react'

const bookings = [
  {
    id: '1',
    customer: 'Ahmed Al-Rashid',
    artisan: 'Mohammed Carpenter',
    service: 'Furniture Repair',
    date: '2024-01-15',
    time: '10:00 AM',
    status: 'confirmed',
    amount: '$150',
  },
  {
    id: '2',
    customer: 'Fatima Al-Zahra',
    artisan: 'Ali Electrician',
    service: 'Electrical Repair',
    date: '2024-01-15',
    time: '2:00 PM',
    status: 'pending',
    amount: '$200',
  },
  {
    id: '3',
    customer: 'Omar Al-Mahmoud',
    artisan: 'Hassan Plumber',
    service: 'Pipe Repair',
    date: '2024-01-14',
    time: '9:00 AM',
    status: 'completed',
    amount: '$120',
  },
  {
    id: '4',
    customer: 'Layla Al-Ahmad',
    artisan: 'Yusuf Painter',
    service: 'House Painting',
    date: '2024-01-14',
    time: '11:00 AM',
    status: 'in_progress',
    amount: '$300',
  },
]

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function RecentBookings() {
  const [selectedStatus, setSelectedStatus] = useState('all')

  const filteredBookings = selectedStatus === 'all' 
    ? bookings 
    : bookings.filter(booking => booking.status === selectedStatus)

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Bookings</h3>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        
        <div className="flow-root">
          <ul className="-my-5 divide-y divide-gray-200">
            {filteredBookings.map((booking) => (
              <li key={booking.id} className="py-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {booking.customer.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {booking.customer}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {booking.service} by {booking.artisan}
                    </p>
                    <p className="text-xs text-gray-400">
                      {booking.date} at {booking.time}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusColors[booking.status as keyof typeof statusColors]
                    }`}>
                      {booking.status.replace('_', ' ')}
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {booking.amount}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="mt-6">
          <a
            href="/bookings"
            className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            View all bookings
          </a>
        </div>
      </div>
    </div>
  )
}
