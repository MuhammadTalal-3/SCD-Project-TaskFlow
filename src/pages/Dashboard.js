import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectAPI, issueAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { 
  FolderIcon, 
  BugAntIcon, 
  CheckCircleIcon, 
  ClockIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [allIssues, setAllIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalIssues: 0,
    todo: 0,
    inProgress: 0,
    review: 0,
    completed: 0,
    bugs: 0,
    tasks: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all projects
      const projectsRes = await projectAPI.getAll();
      setProjects(projectsRes.data);
      
      let allIssuesList = [];
      
      // Fetch issues for each project
      for (const project of projectsRes.data) {
        try {
          const issuesRes = await issueAPI.getByProject(project.id);
          const issues = issuesRes.data;
          allIssuesList = [...allIssuesList, ...issues];
        } catch (error) {
          console.error(`Error fetching issues for project ${project.id}:`, error);
        }
      }
      
      setAllIssues(allIssuesList);
      
      // Calculate statistics
      const totalIssues = allIssuesList.length;
      const todo = allIssuesList.filter(i => i.status === 'TODO').length;
      const inProgress = allIssuesList.filter(i => i.status === 'IN_PROGRESS').length;
      const review = allIssuesList.filter(i => i.status === 'REVIEW').length;
      const completed = allIssuesList.filter(i => i.status === 'COMPLETED').length;
      const bugs = allIssuesList.filter(i => i.type === 'BUG').length;
      const tasks = allIssuesList.filter(i => i.type === 'TASK').length;
      
      setStats({
        totalProjects: projectsRes.data.length,
        totalIssues,
        todo,
        inProgress,
        review,
        completed,
        bugs,
        tasks
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Projects', value: stats.totalProjects, icon: FolderIcon, color: 'bg-blue-500' },
    { title: 'Total Issues', value: stats.totalIssues, icon: BugAntIcon, color: 'bg-purple-500' },
    { title: 'To Do', value: stats.todo, icon: ClockIcon, color: 'bg-gray-500' },
    { title: 'In Progress', value: stats.inProgress, icon: ArrowPathIcon, color: 'bg-yellow-500' },
    { title: 'Review', value: stats.review, icon: ExclamationTriangleIcon, color: 'bg-orange-500' },
    { title: 'Completed', value: stats.completed, icon: CheckCircleIcon, color: 'bg-green-500' },
  ];

  // Calculate completion percentage
  const completionRate = stats.totalIssues > 0 
    ? Math.round((stats.completed / stats.totalIssues) * 100) 
    : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600 mt-1">
          Role: <span className="font-semibold text-primary-600">{user?.role}</span>
          {isAdmin() && " - You have full access to all projects and issues"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wide">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-2 rounded-full`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-semibold text-gray-900">Overall Progress</h3>
          <span className="text-2xl font-bold text-primary-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-3 text-sm text-gray-600">
          <span>✅ Completed: {stats.completed}</span>
          <span>🔄 In Progress: {stats.inProgress}</span>
          <span>📋 To Do: {stats.todo}</span>
          <span>🔍 Review: {stats.review}</span>
        </div>
      </div>

      {/* Issue Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Issue Distribution</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Bugs</span>
                <span>{stats.bugs} ({stats.totalIssues > 0 ? Math.round((stats.bugs / stats.totalIssues) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: `${stats.totalIssues > 0 ? (stats.bugs / stats.totalIssues) * 100 : 0}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Tasks</span>
                <span>{stats.tasks} ({stats.totalIssues > 0 ? Math.round((stats.tasks / stats.totalIssues) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${stats.totalIssues > 0 ? (stats.tasks / stats.totalIssues) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/projects" className="btn-primary w-full text-center block">
              View All Projects
            </Link>
            <Link to="/projects" className="btn-secondary w-full text-center block">
              Create New Project
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Projects</h2>
          <Link to="/projects" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All →
          </Link>
        </div>
        
        {projects.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No projects yet. Create your first project!</p>
            <Link to="/projects" className="btn-primary inline-block mt-4">
              Create Project
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.slice(0, 5).map((project) => {
              const projectIssues = allIssues.filter(i => i.project?.id === project.id);
              const completedCount = projectIssues.filter(i => i.status === 'COMPLETED').length;
              const projectProgress = projectIssues.length > 0 ? (completedCount / projectIssues.length) * 100 : 0;
              
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{project.name}</h3>
                      {project.description && (
                        <p className="text-sm text-gray-500 mt-1">{project.description}</p>
                      )}
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{Math.round(projectProgress)}% ({completedCount}/{projectIssues.length} issues)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-primary-600 h-1.5 rounded-full"
                            style={{ width: `${projectProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;