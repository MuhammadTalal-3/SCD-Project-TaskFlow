import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, issueAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon 
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, canEditAll, canDeleteAll } = useAuth();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);
  const [issueForm, setIssueForm] = useState({
    title: '',
    description: '',
    type: 'TASK',
    priority: 'MEDIUM',
    assigneeId: ''
  });
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ todo: 0, inProgress: 0, review: 0, completed: 0 });

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const fetchProjectData = async () => {
    try {
      const [projectRes, issuesRes] = await Promise.all([
        projectAPI.getById(id),
        issueAPI.getByProject(id)
      ]);
      setProject(projectRes.data);
      setIssues(issuesRes.data);
      
      // Calculate stats
      const todo = issuesRes.data.filter(i => i.status === 'TODO').length;
      const inProgress = issuesRes.data.filter(i => i.status === 'IN_PROGRESS').length;
      const review = issuesRes.data.filter(i => i.status === 'REVIEW').length;
      const completed = issuesRes.data.filter(i => i.status === 'COMPLETED').length;
      setStats({ todo, inProgress, review, completed });
    } catch (error) {
      toast.error('Failed to load project data');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  // Check if user can edit a specific issue
  const canEditIssue = (issue) => {
    if (isAdmin()) return true;
    return issue.assignee?.id === user?.id || issue.createdBy?.id === user?.id;
  };

  // Check if user can delete a specific issue
  const canDeleteIssue = (issue) => {
    if (isAdmin()) return true;
    return issue.createdBy?.id === user?.id;
  };

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingIssue) {
        await issueAPI.update(editingIssue.id, issueForm);
        toast.success('Issue updated successfully');
      } else {
        await issueAPI.create(id, issueForm);
        toast.success('Issue created successfully');
      }
      fetchProjectData();
      setShowIssueModal(false);
      setIssueForm({ title: '', description: '', type: 'TASK', priority: 'MEDIUM', assigneeId: '' });
      setEditingIssue(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDeleteIssue = async (issueId) => {
    const issue = issues.find(i => i.id === issueId);
    if (!canDeleteIssue(issue)) {
      toast.error('You do not have permission to delete this issue');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this issue?')) {
      try {
        await issueAPI.delete(issueId);
        toast.success('Issue deleted successfully');
        fetchProjectData();
      } catch (error) {
        toast.error('Failed to delete issue');
      }
    }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    const issue = issues.find(i => i.id === issueId);
    if (!canEditIssue(issue)) {
      toast.error('You do not have permission to change the status of this issue');
      return;
    }
    
    try {
      await issueAPI.updateStatus(issueId, newStatus);
      toast.success('Status updated');
      fetchProjectData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'TODO': 'bg-gray-100 text-gray-800',
      'IN_PROGRESS': 'bg-yellow-100 text-yellow-800',
      'REVIEW': 'bg-purple-100 text-purple-800',
      'COMPLETED': 'bg-green-100 text-green-800'
    };
    return colors[status] || colors['TODO'];
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'LOW': 'bg-blue-100 text-blue-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'HIGH': 'bg-orange-100 text-orange-800',
      'CRITICAL': 'bg-red-100 text-red-800'
    };
    return colors[priority] || colors['MEDIUM'];
  };

  const completionRate = issues.length > 0 ? (stats.completed / issues.length) * 100 : 0;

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
        <button
          onClick={() => navigate('/projects')}
          className="text-gray-600 hover:text-gray-900 mb-4 inline-flex items-center"
        >
          ← Back to Projects
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project?.name}</h1>
            {project?.description && (
              <p className="text-gray-600 mt-2">{project.description}</p>
            )}
          </div>
          <button
            onClick={() => setShowIssueModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <PlusIcon className="h-5 w-5" />
            <span>New Issue</span>
          </button>
        </div>
      </div>

      {/* Project Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-900">{stats.todo}</p>
          <p className="text-sm text-gray-500">To Do</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
          <p className="text-sm text-gray-500">In Progress</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-purple-600">{stats.review}</p>
          <p className="text-sm text-gray-500">Review</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          <p className="text-sm text-gray-500">Completed</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-gray-900">Project Progress</h3>
          <span className="text-lg font-bold text-primary-600">{Math.round(completionRate)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* Issues Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Issues</h2>
        {issues.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No issues yet. Create your first issue!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assignee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created By</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{issue.title}</p>
                        {issue.description && (
                          <p className="text-sm text-gray-500 line-clamp-1">{issue.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        issue.type === 'BUG' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {issue.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                        {issue.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={issue.status}
                        onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                        disabled={!canEditIssue(issue)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(issue.status)} ${!canEditIssue(issue) ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="REVIEW">Review</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {issue.assignee?.name || 'Unassigned'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {issue.createdBy?.name || 'Unknown'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        {(canEditIssue(issue) || isAdmin()) && (
                          <button
                            onClick={() => {
                              setEditingIssue(issue);
                              setIssueForm({
                                title: issue.title,
                                description: issue.description || '',
                                type: issue.type,
                                priority: issue.priority,
                                assigneeId: issue.assignee?.id || ''
                              });
                              setShowIssueModal(true);
                            }}
                            className="text-gray-400 hover:text-primary-600"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                        )}
                        {(canDeleteIssue(issue) || isAdmin()) && (
                          <button
                            onClick={() => handleDeleteIssue(issue.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingIssue ? 'Edit Issue' : 'Create New Issue'}
            </h2>
            <form onSubmit={handleIssueSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={issueForm.title}
                    onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={issueForm.description}
                    onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                    className="input-field"
                    rows="3"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={issueForm.type}
                      onChange={(e) => setIssueForm({ ...issueForm, type: e.target.value })}
                      className="input-field"
                    >
                      <option value="TASK">Task</option>
                      <option value="BUG">Bug</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      value={issueForm.priority}
                      onChange={(e) => setIssueForm({ ...issueForm, priority: e.target.value })}
                      className="input-field"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign to (User ID)</label>
                  <input
                    type="number"
                    value={issueForm.assigneeId}
                    onChange={(e) => setIssueForm({ ...issueForm, assigneeId: e.target.value })}
                    className="input-field"
                    placeholder="Enter user ID"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Admin can assign to any user. Others can only assign to themselves.
                    {isAdmin() && " As Admin, you can assign to anyone."}
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowIssueModal(false);
                    setEditingIssue(null);
                    setIssueForm({ title: '', description: '', type: 'TASK', priority: 'MEDIUM', assigneeId: '' });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingIssue ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;