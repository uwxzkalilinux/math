'use client'

import { useState } from 'react'
import { useAuth } from '@/app/providers'
import Sidebar from './Sidebar'
import Header from './Header'
import StatsCards from './StatsCards'
import RecentBookings from './RecentBookings'
import ArtisansTable from './ArtisansTable'
import ServicesChart from './ServicesChart'

export default function Dashboard() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      
      <div className="lg:pl-64">
        <Header setSidebarOpen={setSidebarOpen} />
        
        <main className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Page header */}
            <div className="md:flex md:items-center md:justify-between">
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                  Dashboard
                </h2>
              </div>
              <div className="mt-4 flex md:mt-0 md:ml-4">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                >
                  Export Data
                </button>
              </div>
            </div>

            {/* Stats cards */}
            <div className="mt-8">
              <StatsCards />
            </div>

            {/* Charts and tables */}
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <ServicesChart />
              <RecentBookings />
            </div>

            {/* Artisans table */}
            <div className="mt-8">
              <ArtisansTable />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
