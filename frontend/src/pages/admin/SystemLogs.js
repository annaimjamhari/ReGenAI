import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Activity, AlertTriangle, Info, Clock } from 'lucide-react';

const SystemLogs = () => {
  // This would typically fetch from a logs endpoint
  // For now, we'll show a placeholder
  
  const mockLogs = [
    {
      id: 1,
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      level: 'info',
      message: 'Webhook processed successfully for user john_doe',
      source: 'webhook-service'
    },
    {
      id: 2,
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      level: 'warning',
      message: 'Rate limit approaching for KirimChat API calls',
      source: 'api-client'
    },
    {
      id: 3,
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      level: 'error',
      message: 'Failed to send CRM webhook for contact creation',
      source: 'crm-integration'
    },
    {
      id: 4,
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      level: 'info',
      message: 'Database connection established successfully',
      source: 'database'
    }
  ];

  const getLogIcon = (level) => {
    switch (level) {
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning':
        return <Activity className="w-4 h-4 text-yellow-500" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getLogColor = (level) => {
    switch (level) {
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'info':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">System Logs</h1>
        <div className="text-sm text-gray-500">
          System activity and error tracking
        </div>
      </div>

      {/* Log Level Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Filter by level:</span>
          <button className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
            All Levels
          </button>
          <button className="px-3 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
            Errors
          </button>
          <button className="px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
            Warnings
          </button>
          <button className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
            Info
          </button>
        </div>
      </div>

      {/* Logs List */}
      <div className="space-y-4">
        {mockLogs.map((log) => (
          <div key={log.id} className={`rounded-lg border p-4 ${getLogColor(log.level)}`}>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                {getLogIcon(log.level)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">
                    {log.message}
                  </p>
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
                <div className="mt-1 flex items-center space-x-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    {log.source}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    log.level === 'error' 
                      ? 'bg-red-100 text-red-800'
                      : log.level === 'warning'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {log.level.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* System Health Overview */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-green-800">Database</p>
              <p className="text-xs text-green-600">Connected</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-green-800">API Service</p>
              <p className="text-xs text-green-600">Operational</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
            <div>
              <p className="text-sm font-medium text-yellow-800">Webhook Queue</p>
              <p className="text-xs text-yellow-600">Processing</p>
            </div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;