import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { MessageSquare, Users, Clock, TrendingUp } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboard',
    async () => {
      const response = await axios.get('/api/users/dashboard');
      return response.data;
    },
    {
      refetchInterval: 30000, // Refresh every 30 seconds
    }
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-red-600">Error loading dashboard</div>;

  const stats = [
    {
      name: 'Total Contacts',
      value: dashboardData?.stats?.totalContacts || 0,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Total Messages',
      value: dashboardData?.stats?.totalMessages || 0,
      icon: MessageSquare,
      color: 'bg-green-500',
    },
    {
      name: 'Recent Messages',
      value: dashboardData?.stats?.recentMessages || 0,
      icon: Clock,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`${stat.color} rounded-lg p-3`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Contacts */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Contacts</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {dashboardData?.recentContacts?.length > 0 ? (
            dashboardData.recentContacts.map((contact) => (
              <div key={contact.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {contact.name || contact.phone_number}
                    </p>
                    <p className="text-sm text-gray-500">{contact.phone_number}</p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {contact.last_message_at 
                      ? new Date(contact.last_message_at).toLocaleDateString()
                      : 'No messages yet'
                    }
                  </div>
                </div>
                {contact.messages?.[0] && (
                  <div className="mt-2 text-sm text-gray-600">
                    Last message: {contact.messages[0].content.substring(0, 50)}...
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center text-gray-500">
              No contacts yet. Messages from KirimChat will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;