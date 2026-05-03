import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { issueAPI } from '../services/api';
import { 
  TrashIcon, 
  ArrowPathIcon,
  CheckCircleIcon, 
  ClockIcon, 
  ExclamationTriangleIcon,
  ChatBubbleLeftIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const MyTasks = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      const response = await issueAPI.getMyIssues();
      const sortedIssues = sortIssuesByPriority(response.data);
      setIssues(sortedIssues);
    } catch (error) {
      toast.error('Failed to fetch your tasks');
    } finally {
      setLoading(false);
    }
  };

  const sortIssuesByPriority = (issuesList) => {
    const priorityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3 };
    return [...issuesList].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  };

  const getPriorityClass = (priority) => {
    const classes = {
      'CRITICAL': 'bg-red-100 text-red-800 border-red-300',
      'HIGH': 'bg-orange-100 text-orange-800 border-orange-300',
      'MEDIUM': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'LOW': 'bg-blue-100 text-blue-800 border-blue-300'
    };
    return classes[priority] || classes['MEDIUM'];
  };

  const getStatusClass = (status) => {
    const classes = {
      'TODO': 'bg-gray-100 text-gray-800',
      'IN_PROGRESS': 'bg-yellow-100 text-yellow-800',
      'REVIEW': 'bg-purple-100 text-purple-800',
      'COMPLETED': 'bg-green-100 text-green-800'
    };
    return classes[status] || classes['TODO'];
  };

  const handleUpdateStatus = async (issueId, newStatus) => {
    try {
      await issueAPI.updateStatus(issueId, newStatus);
      toast.success(`Task marked as ${newStatus}`);
      fetchMyTasks();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const stats = {
    total: issues.length,
    todo: issues.filter(i => i.status === 'TODO').length,
    inProgress: issues.filter(i => i.status === 'IN_PROGRESS').length,
    review: issues.filter(i => i.status === 'REVIEW').length,
    completed: issues.filter(i => i.status === 'COMPLETED').length
  };
  
  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {user?.name}! Here are your assigned tasks ordered by priority.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total Tasks</p>
        </div>
        <div className="card text-center">
          <ClockIcon className="h-6 w-6 text-gray-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-500">{stats.todo}</p>
          <p className="text-sm text-gray-500">To Do</p>
        </div>
        <div className="card text-center">
          <ArrowPathIcon className="h-6 w-6 text-yellow-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="card text-center">
          <ExclamationTriangleIcon className="h-6 w-6 text-purple-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-purple-600">{stats.review}</p>
          <p className="text-sm text-gray-500">Review</p>
        </div>
        <div className="card text-center">
          <CheckCircleIcon className="h-6 w-6 text-green-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-gray-900">Your Progress</h3>
          <span className="text-lg font-bold text-primary-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Tasks Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Your Assigned Tasks (Ordered by Priority)</h2>
        {issues.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No tasks assigned to you yet.</p>
            <p className="text-sm text-gray-400 mt-2">Tasks assigned by admin will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Admin Feedback</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityClass(issue.priority)}`}>
                        {issue.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{issue.title}</p>
                      {issue.description && (
                        <p className="text-sm text-gray-500 line-clamp-1">{issue.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {issue.project?.name || 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={issue.status}
                        onChange={(e) => handleUpdateStatus(issue.id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusClass(issue.status)}`}
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="REVIEW">Review</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {issue.adminFeedback ? (
                        <div className="flex items-center space-x-1">
                          <ChatBubbleLeftIcon className="h-3 w-3 text-primary-600" />
                          <span className="text-xs text-gray-600 truncate max-w-[120px]">
                            {issue.adminFeedback}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No feedback</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {/* Only DELETE button - NO EDIT button */}
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this task?')) {
                            issueAPI.delete(issue.id).then(() => {
                              toast.success('Task deleted successfully');
                              fetchMyTasks();
                            }).catch(() => toast.error('Failed to delete task'));
                          }
                        }}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTasks;