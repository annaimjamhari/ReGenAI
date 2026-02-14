import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { Plus, Edit, Trash2, Key, UserPlus, Search, Globe, Link } from 'lucide-react';
import toast from 'react-hot-toast';

const UserManagement = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [webhookConfigUser, setWebhookConfigUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  // Fetch users
  const { data: usersData, isLoading } = useQuery(
    ['admin-users', searchTerm],
    async () => {
      const response = await axios.get('/api/admin/users', {
        params: { search: searchTerm }
      });
      return response.data;
    }
  );

  // Create user mutation
  const createUserMutation = useMutation(
    async (userData) => {
      const response = await axios.post('/api/admin/users', userData);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-users');
        toast.success('User created successfully');
        setShowAddModal(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create user');
      }
    }
  );

  // Update user mutation
  const updateUserMutation = useMutation(
    async ({ id, data }) => {
      const response = await axios.put(`/api/admin/users/${id}`, data);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-users');
        toast.success('User updated successfully');
        setEditingUser(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update user');
      }
    }
  );

  // Update user mutation
  const updateUserMutation = useMutation(
    async ({ id, data }) => {
      const response = await axios.put(`/api/admin/users/${id}`, data);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-users');
        toast.success('User updated successfully');
        setEditingUser(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update user');
      }
    }
  );

  // Reset password mutation
  const resetPasswordMutation = useMutation(
    async ({ id, newPassword }) => {
      const response = await axios.post(`/api/admin/users/${id}/reset-password`, {
        newPassword
      });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Password reset successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to reset password');
      }
    }
  );

  // Delete user mutation
  const deleteUserMutation = useMutation(
    async (id) => {
      const response = await axios.delete(`/api/admin/users/${id}`);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-users');
        toast.success('User deleted successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to delete user');
      }
    }
  );

  const handleResetPassword = (userId) => {
    const newPassword = prompt('Enter new password (minimum 6 characters):');
    if (newPassword && newPassword.length >= 6) {
      resetPasswordMutation.mutate({ id: userId, newPassword });
    } else if (newPassword) {
      toast.error('Password must be at least 6 characters');
    }
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      deleteUserMutation.mutate(userId);
    }
  };

  // Generate webhook URL mutation
  const generateWebhookMutation = useMutation(
    async (userId) => {
      const response = await axios.post(`/api/admin/users/${userId}/generate-webhook`);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Webhook URL generated successfully');
        // Show the webhook URL to admin
        alert(`Webhook URL: ${data.data.webhook_url}\n\nWebhook Secret: ${data.data.webhook_secret}\n\nPlease save this information securely.`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to generate webhook URL');
      }
    }
  );

  // Get webhook config mutation
  const webhookConfigMutation = useMutation(
    async (userId) => {
      const response = await axios.get(`/api/admin/users/${userId}/webhook-config`);
      return response.data;
    },
    {
      onSuccess: (data) => {
        setWebhookConfigUser(data);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to fetch webhook config');
      }
    }
  );

  const handleGenerateWebhook = (userId) => {
    if (window.confirm('Generate new webhook URL? This will invalidate the previous webhook URL.')) {
      generateWebhookMutation.mutate(userId);
    }
  };

  const handleViewWebhookConfig = (userId) => {
    webhookConfigMutation.mutate(userId);
  };

  if (isLoading) return <div className="p-6">Loading users...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search users by username or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {usersData?.users?.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{user.username}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.role === 'superadmin' 
                      ? 'bg-red-100 text-red-800'
                      : user.role === 'admin'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.is_active 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingUser(user)}
                      className="text-primary-600 hover:text-primary-900"
                      title="Edit User"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleViewWebhookConfig(user.id)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Webhook Configuration"
                    >
                      <Globe className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleGenerateWebhook(user.id)}
                      className="text-green-600 hover:text-green-900"
                      title="Generate Webhook URL"
                    >
                      <Link className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleResetPassword(user.id)}
                      className="text-yellow-600 hover:text-yellow-900"
                      title="Reset Password"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {usersData?.users?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No users found
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Add New User</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = {
                  username: formData.get('username'),
                  email: formData.get('email'),
                  password: formData.get('password'),
                  role: formData.get('role'),
                  is_active: formData.get('is_active') === 'true'
                };
                createUserMutation.mutate(data);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  name="username"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength="6"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  name="role"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="is_active"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createUserMutation.isLoading}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  {createUserMutation.isLoading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Edit User</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = {
                  email: formData.get('email'),
                  role: formData.get('role'),
                  is_active: formData.get('is_active') === 'true',
                  kirimchat_webhook_url: formData.get('kirimchat_webhook_url'),
                  crm_webhook_url: formData.get('crm_webhook_url'),
                  kirimchat_bearer_token: formData.get('kirimchat_bearer_token')
                };
                updateUserMutation.mutate({ id: editingUser.id, data });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  name="username"
                  value={editingUser.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  defaultValue={editingUser.email}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  name="role"
                  defaultValue={editingUser.role}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  {req.user?.role === 'superadmin' && (
                    <option value="superadmin">Super Admin</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="is_active"
                  defaultValue={editingUser.is_active.toString()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">KirimChat Webhook URL</label>
                <input
                  type="url"
                  name="kirimchat_webhook_url"
                  defaultValue={editingUser.kirimchat_webhook_url || ''}
                  placeholder="https://your-domain.com/api/webhooks/kirimchat"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CRM Webhook URL</label>
                <input
                  type="url"
                  name="crm_webhook_url"
                  defaultValue={editingUser.crm_webhook_url || ''}
                  placeholder="https://your-crm.com/webhook/contact"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">KirimChat Bearer Token</label>
                <input
                  type="password"
                  name="kirimchat_bearer_token"
                  defaultValue={editingUser.kirimchat_bearer_token || ''}
                  placeholder="kc_live_xxxxxxxxxx"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Required for sending messages via KirimChat API
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateUserMutation.isLoading}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  {updateUserMutation.isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Webhook Configuration Modal */}
      {webhookConfigUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Webhook Configuration</h3>
              <button
                onClick={() => setWebhookConfigUser(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">User</label>
                <input
                  type="text"
                  value={webhookConfigUser.user.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <div className="flex">
                  <input
                    type="text"
                    value={webhookConfigUser.webhook_config.webhook_url || 'Not generated'}
                    disabled
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg bg-gray-50"
                  />
                  <button
                    onClick={() => {
                      if (webhookConfigUser.webhook_config.webhook_url) {
                        navigator.clipboard.writeText(webhookConfigUser.webhook_config.webhook_url);
                        toast.success('Webhook URL copied to clipboard');
                      }
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-200"
                    disabled={!webhookConfigUser.webhook_config.webhook_url}
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Use this URL in your KirimChat webhook configuration
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook Secret</label>
                <div className="flex">
                  <input
                    type="text"
                    value={webhookConfigUser.webhook_config.webhook_secret || 'Not generated'}
                    disabled
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg bg-gray-50"
                  />
                  <button
                    onClick={() => {
                      if (webhookConfigUser.webhook_config.webhook_secret) {
                        navigator.clipboard.writeText(webhookConfigUser.webhook_config.webhook_secret);
                        toast.success('Webhook secret copied to clipboard');
                      }
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-200"
                    disabled={!webhookConfigUser.webhook_config.webhook_secret}
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Keep this secret secure and never share it publicly
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">KirimChat Bearer Token</label>
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">
                    {webhookConfigUser.webhook_config.has_bearer_token ? 'Configured' : 'Not configured'}
                  </span>
                  {webhookConfigUser.webhook_config.bearer_token_preview && (
                    <span className="ml-2 text-xs text-gray-500">
                      ({webhookConfigUser.webhook_config.bearer_token_preview})
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Required for sending messages via KirimChat API
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setWebhookConfigUser(null)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Generate new webhook URL? This will invalidate the current webhook URL.')) {
                      handleGenerateWebhook(webhookConfigUser.user.id);
                      setWebhookConfigUser(null);
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Generate New URL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;