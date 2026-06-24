import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' or 'applications'
  
  // Job Form State
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: '', company: '', location: '', salary: '', employmentType: 'Full-time', category: '', description: '', responsibilities: '', skills: ''
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      if (user.role === 'Employer') {
        const [jobsRes, appsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/jobs'),
          axios.get('http://localhost:5000/api/applications/employer', { headers: { Authorization: `Bearer ${user.token}` } })
        ]);
        setData(jobsRes.data.filter(job => job.employer?._id === user._id || job.employer === user._id));
        setApplications(appsRes.data);
      } else if (user.role === 'Candidate') {
        const res = await axios.get('http://localhost:5000/api/applications/candidate', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setData(res.data);
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      const formattedJob = {
        ...jobForm,
        responsibilities: jobForm.responsibilities.split(',').map(item => item.trim()),
        skills: jobForm.skills.split(',').map(item => item.trim())
      };
      
      const res = await axios.post('http://localhost:5000/api/jobs', formattedJob, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      
      setData([res.data, ...data]);
      setShowJobModal(false);
      setJobForm({ title: '', company: '', location: '', salary: '', employmentType: 'Full-time', category: '', description: '', responsibilities: '', skills: '' });
      toast.success('Job posted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post job');
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/jobs/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setData(data.filter(job => job._id !== id));
      toast.success('Job deleted successfully');
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/applications/${appId}/status`, { status }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setApplications(applications.map(app => app._id === appId ? { ...app, status } : app));
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-2xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome, {user.name}</h1>
              <p className="text-gray-600 dark:text-gray-400 font-medium">{user.role} Account</p>
            </div>
          </div>
        </div>

        {/* Employer View */}
        {user.role === 'Employer' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="space-x-4 border-b border-gray-200 dark:border-gray-700 pb-2">
                <button onClick={() => setActiveTab('jobs')} className={`text-xl font-bold pb-2 ${activeTab === 'jobs' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400'}`}>My Jobs</button>
                <button onClick={() => setActiveTab('applications')} className={`text-xl font-bold pb-2 ${activeTab === 'applications' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400'}`}>Applicants</button>
              </div>
              <button onClick={() => setShowJobModal(true)} className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                Post New Job
              </button>
            </div>
            
            {loading ? (
               <div className="text-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div></div>
            ) : activeTab === 'jobs' ? (
              data.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-100 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't posted any jobs yet.</p>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Job Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Posted On</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {data.map(job => (
                        <tr key={job._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{job.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(job.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button onClick={() => deleteJob(job._id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              // Applicants Tab
              applications.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-100 dark:border-gray-700">
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No one has applied to your jobs yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map(app => (
                    <div key={app._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{app.candidate?.name || 'Unknown Candidate'}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Applied for: <span className="font-semibold">{app.job?.title}</span></p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Email: {app.candidate?.email}</p>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          app.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          app.status === 'Reviewed' ? 'bg-blue-100 text-blue-800' :
                          app.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          Status: {app.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {app.resumeUrl && (
                          <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline border border-primary-600 px-3 py-1 rounded-md">View Resume</a>
                        )}
                        <select 
                          value={app.status} 
                          onChange={(e) => updateApplicationStatus(app._id, e.target.value)}
                          className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {/* Candidate View */}
        {user.role === 'Candidate' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Your Applications</h2>
            {loading ? (
               <div className="text-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div></div>
            ) : data.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-100 dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't applied to any jobs yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.map(app => (
                  <div key={app._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{app.job?.title || 'Unknown Job'}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{app.job?.company}</p>
                      <span className="text-xs text-gray-400">Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        app.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        app.status === 'Reviewed' ? 'bg-blue-100 text-blue-800' :
                        app.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Create Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Post a New Job</h3>
              <button onClick={() => setShowJobModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleJobSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Title</label>
                  <input required type="text" value={jobForm.title} onChange={e => setJobForm({...jobForm, title: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company</label>
                  <input required type="text" value={jobForm.company} onChange={e => setJobForm({...jobForm, company: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                  <input required type="text" value={jobForm.location} onChange={e => setJobForm({...jobForm, location: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Salary</label>
                  <input required type="text" value={jobForm.salary} onChange={e => setJobForm({...jobForm, salary: e.target.value})} placeholder="$80,000 - $100,000" className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Employment Type</label>
                  <select required value={jobForm.employmentType} onChange={e => setJobForm({...jobForm, employmentType: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white">
                    <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <input required type="text" value={jobForm.category} onChange={e => setJobForm({...jobForm, category: e.target.value})} placeholder="e.g. Engineering" className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea required rows="4" value={jobForm.description} onChange={e => setJobForm({...jobForm, description: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Responsibilities (comma separated)</label>
                <input type="text" value={jobForm.responsibilities} onChange={e => setJobForm({...jobForm, responsibilities: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills (comma separated)</label>
                <input type="text" value={jobForm.skills} onChange={e => setJobForm({...jobForm, skills: e.target.value})} className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 dark:bg-gray-700 dark:text-white" />
              </div>
              <div className="flex gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button type="button" onClick={() => setShowJobModal(false)} className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium">Post Job</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
