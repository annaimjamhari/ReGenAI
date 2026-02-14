import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Globe, Link, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const WebhookManagement = () => {
  const [selectedUser, setSelectedUser] = useState('');

  // Fetch users for dropdown
  const { data: usersData } = useQuery(
    'admin-users-dropdown',
    async () => {
      const response = await axios.get('/api/admin/users', { params: { limit: 100 } });
      return response.data;
    }
  );

  // Fetch webhook events
  const { data: webhookData, isLoading } = useQuery(
    ['webhook-events', selectedUser],
    async () => {
      const response = await axios.get('/api/webhooks/events', {
        params: { 
          user_id: selectedUser,
          limit: 50 
        }
      });
      return response.data;
    },
    {
      enabled: true,
      refetchInterval: 10000, // Refresh every 10 seconds
    }
  );

  const getStatusIcon = (processed, error_message) => {
    if (error_message) {
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
    if (processed) {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    return <Clock className="w-4 h-4 text-yellow-500" />;
  };

  const getStatusText = (processed, error_message) => {
    if (error_message) return 'Failed';
    if (processed) return 'Processed';
    return 'Pending';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Webhook Management</h1>
        <div className="text-sm text-gray-500">
          Monitor webhook events and delivery status
        </div>
      </div>

      {/* User Filter */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Filter by User</h3>
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Users</option>
          {usersData?.users?.map((user) => (
            <option key={user.id} value={user.id}>
              {user.username} ({user.email})
            </option>
          ))}
        </select>
      </div>

      {/* Webhook Events */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Webhook Events</h3>
        </div>
        
        {isLoading ? (
          <div className="p-6 text-center">Loading webhook events...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {webhookData?.events?.length > 0 ? (
                  webhookData.events.map((event) => (
                    <tr key={event.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Globe className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {event.event_type}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {event.user?.username || 'System'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {event.user?.email || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStatusIcon(event.processed, event.error_message)}
                          <span className="ml-2 text-sm text-gray-900">
                            {getStatusText(event.processed, event.error_message)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(event.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {event.error_message ? (
                          <span className="text-sm text-red-600 truncate max-w-xs block">
                            {event.error_message}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No webhook events found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Webhook Configuration Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Webhook Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">KirimChat Integration</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Webhook endpoint: <code className="bg-gray-100 px-2 py-1 rounded">POST /api/webhooks/kirimchat</code></p>
              <p>• Supports message.received and message.sent events</p>
              <p>• Automatic contact creation from new phone numbers</p>
              <p>• Message threading and conversation history</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">CRM Integration</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• Automatic contact sync to external CRM</p>
              <p>• Configurable per-user webhook URLs</p>
              <p>• Real-time contact creation notifications</p>
              <p>• Failed webhook retry mechanism</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebhookManagement;