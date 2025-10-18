'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const data = [
  { name: 'Carpentry', bookings: 45, revenue: 6750 },
  { name: 'Electrical', bookings: 38, revenue: 7600 },
  { name: 'Plumbing', bookings: 42, revenue: 6300 },
  { name: 'Painting', bookings: 35, revenue: 5250 },
  { name: 'Blacksmithing', bookings: 28, revenue: 4200 },
  { name: 'Tailoring', bookings: 32, revenue: 4800 },
  { name: 'Cleaning', bookings: 25, revenue: 3750 },
  { name: 'Gardening', bookings: 18, revenue: 2700 },
]

export default function ServicesChart() {
  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Services Performance</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  name === 'bookings' ? `${value} bookings` : `$${value}`,
                  name === 'bookings' ? 'Bookings' : 'Revenue'
                ]}
                labelFormatter={(label) => `Service: ${label}`}
              />
              <Bar dataKey="bookings" fill="#3B82F6" name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {data.reduce((sum, item) => sum + item.bookings, 0)}
            </div>
            <div className="text-sm text-gray-500">Total Bookings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              ${data.reduce((sum, item) => sum + item.revenue, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Total Revenue</div>
          </div>
        </div>
      </div>
    </div>
  )
}
