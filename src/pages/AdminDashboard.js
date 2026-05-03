import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { issueAPI, userAPI, projectAPI } from '../services/api';
import { 
  ArrowPathIcon, 
  PencilIcon, 
  TrashIcon, 
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ChatBubbleLeftIcon,
  FlagIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [allIssues, setAllIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [issueForm, setIssueForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    assigneeId: '',
    projectId: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [issuesRes, usersRes, projectsRes] = await Promise.all([
        issueAPI.getAll(),
        userAPI.getAll(),
        projectAPI.getAll()
      ]);
      
      const sortedIssues = sortIssuesByPriority(issuesRes.data);
      setAllIssues(sortedIssues);
      setUsers(usersRes.data.filter(u => u.role !== 'ADMIN'));
      setProjects(projectsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const sortIssuesByPriority = (issues) => {
    const priorityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3 };
    return [...issues].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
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

  const handlePriorityChange = async (issueId, newPriority) => {
    try {
      await issueAPI.updatePriority(issueId, newPriority);
      toast.success(`Priority updated to ${newPriority}`);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to update priority');
    }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      await issueAPI.updateStatus(issueId, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteIssue = async (issueId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await issueAPI.delete(issueId);
        toast.success('Task deleted successfully');
        fetchAllData();
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const handleAddFeedback = async () => {
    if (!feedbackText.trim()) {
      toast.error('Please enter feedback');
      return;
    }
    try {
      await issueAPI.addFeedback(selectedIssue.id, feedbackText);
      toast.success('Feedback added successfully');
      setShowFeedbackModal(false);
      setFeedbackText('');
      setSelectedIssue(null);
      fetchAllData();
    } catch (error) {
      toast.error('Failed to add feedback');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!issueForm.assigneeId) {
      toast.error('Please select a user');
      return;
    }
    if (!issueForm.projectId) {
      toast.error('Please select a project');
      return;
    }
    try {
      await issueAPI.create({
        title: issueForm.title,
        description: issueForm.description,
        type: 'TASK',  // Fixed type as TASK
        priority: issueForm.priority,
        assigneeId: parseInt(issueForm.assigneeId),
        projectId: parseInt(issueForm.projectId),
        status: 'TODO'
      });
      toast.success('Task assigned successfully');
      setShowAddModal(false);
      setIssueForm({ title: '', description: '', priority: 'MEDIUM', assigneeId: '', projectId: '' });
      fetchAllData();
    } catch (error) {
      toast.error('Failed to assign task');
    }
  };

  const filteredIssues = selectedUser === 'all' 
    ? allIssues 
    : allIssues.filter(issue => issue.assignee?.id === parseInt(selectedUser));

  const totalIssues = allIssues.length;
  const completedIssues = allIssues.filter(i => i.status === 'COMPLETED').length;
  const inProgressIssues = allIssues.filter(i => i.status === 'IN_PROGRESS').length;
  const todoIssues = allIssues.filter(i => i.status === 'TODO').length;
  const completionRate = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage all users' tasks, set priorities, and provide feedback</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Assign Task</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-900">{totalIssues}</p>
          <p className="text-sm text-gray-500">Total Tasks</p>
        </div>
        <div className="card text-center">
          <ClockIcon className="h-6 w-6 text-gray-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-gray-500">{todoIssues}</p>
          <p className="text-sm text-gray-500">To Do</p>
        </div>
        <div className="card text-center">
          <ArrowPathIcon className="h-6 w-6 text-yellow-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-yellow-600">{inProgressIssues}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="card text-center">
          <CheckCircleIcon className="h-6 w-6 text-green-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-green-600">{completedIssues}</p>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-gray-900">Team Overall Progress</h3>
          <span className="text-lg font-bold text-primary-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Filter by User */}
      <div className="mb-6 flex items-center space-x-4">
        <label className="font-medium text-gray-700">Filter by User:</label>
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="input-field w-64"
        >
          <option value="all">All Users</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
          ))}
        </select>
      </div>

      {/* Tasks Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">All Tasks (Sorted by Priority)</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assignee</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Feedback</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredIssues.map((issue) => (
                <tr key={issue.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <select
                      value={issue.priority}
                      onChange={(e) => handlePriorityChange(issue.id, e.target.value)}
                      className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityClass(issue.priority)}`}
                    >
                      <option value="CRITICAL">🔥 CRITICAL</option>
                      <option value="HIGH">⬆️ HIGH</option>
                      <option value="MEDIUM">➡️ MEDIUM</option>
                      <option value="LOW">⬇️ LOW</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{issue.title}</p>
                    {issue.description && (
                      <p className="text-sm text-gray-500 line-clamp-1">{issue.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-600">{issue.assignee?.name || 'Unassigned'}</span>
                    <p className="text-xs text-gray-400">{issue.assignee?.role}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={issue.status}
                      onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                      className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusClass(issue.status)}`}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="REVIEW">Review</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 max-w-[150px] truncate">
                        {issue.adminFeedback || 'No feedback'}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedIssue(issue);
                          setFeedbackText(issue.adminFeedback || '');
                          setShowFeedbackModal(true);
                        }}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <ChatBubbleLeftIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDeleteIssue(issue.id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredIssues.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No tasks found</p>
          </div>
        )}
      </div>

      {/* Assign Task Modal - Removed Project and Type fields */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Assign New Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                  <select
                    required
                    value={issueForm.assigneeId}
                    onChange={(e) => setIssueForm({ ...issueForm, assigneeId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select a user</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                  <select
                    required
                    value={issueForm.projectId}
                    onChange={(e) => setIssueForm({ ...issueForm, projectId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select a project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={issueForm.title}
                    onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
                    className="input-field"
                    placeholder="Enter task title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={issueForm.description}
                    onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                    className="input-field"
                    rows="3"
                    placeholder="Enter task description"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={issueForm.priority}
                    onChange={(e) => setIssueForm({ ...issueForm, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Assign Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Admin Feedback</h2>
            <p className="text-sm text-gray-600 mb-4">
              Task: <span className="font-medium">{selectedIssue.title}</span>
              <br />
              Assignee: <span className="font-medium">{selectedIssue.assignee?.name}</span>
            </p>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="input-field"
              rows="4"
              placeholder="Enter your feedback here..."
            />
            <div className="flex justify-end space-x-3 mt-6">
              <button onClick={() => setShowFeedbackModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleAddFeedback} className="btn-primary">Add Feedback</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;