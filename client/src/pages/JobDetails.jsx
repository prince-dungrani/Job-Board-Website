import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { MapPin, Briefcase, DollarSign, Calendar, Building, ChevronLeft } from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/jobs/${id}`);
        setJob(res.data);
      } catch (error) {
        toast.error('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/applications', {
        job: id,
        coverLetter,
        resumeUrl: resumeUrl || (user.profile && user.profile.resumeUrl)
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      toast.success('Application submitted successfully!');
      setShowApplyModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Application failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!job) return <div className="text-center py-20 dark:text-white">Job not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/jobs" className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline mb-6 font-medium">
          <ChevronLeft size={20} /> Back to jobs
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="p-8 border-b border-gray-100 dark:border-gray-700">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{job.title}</h1>
                <p className="text-xl text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-4">
                  <Building size={20} /> {job.company}
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 px-3 py-1 rounded-full font-medium">
                    <Briefcase size={16} /> {job.employmentType}
                  </span>
                  <span className="flex items-center gap-1 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 px-3 py-1 rounded-full font-medium">
                    <MapPin size={16} /> {job.location}
                  </span>
                  <span className="flex items-center gap-1 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-3 py-1 rounded-full font-medium">
                    <DollarSign size={16} /> {job.salary}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 py-1">
                    <Calendar size={16} /> Posted {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="shrink-0 w-full md:w-auto">
                {user ? (
                  user.role === 'Candidate' ? (
                    <button onClick={() => setShowApplyModal(true)} className="w-full md:w-auto bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-lg shadow-sm transition-colors">
                      Apply Now
                    </button>
                  ) : null
                ) : (
                  <button onClick={() => navigate('/login')} className="w-full md:w-auto bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-lg shadow-sm transition-colors">
                    Log in to apply
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-8 prose prose-primary dark:prose-invert max-w-none">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Job Description</h3>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line mb-8">{job.description}</p>
            
            {job.responsibilities && job.responsibilities.length > 0 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Key Responsibilities</h3>
                <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-2 mb-8">
                  {job.responsibilities.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </>
            )}

            {job.skills && job.skills.length > 0 && (
              <>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, idx) => (
                    <span key={idx} className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-md text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Apply for {job.title}</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleApply} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Resume URL (Optional)</label>
                <input 
                  type="url" 
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                  placeholder="https://link-to-your-resume.pdf"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cover Letter</label>
                <textarea 
                  rows="5"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                  placeholder="Tell the employer why you're a great fit..."
                  required
                ></textarea>
              </div>
              <div className="flex gap-4 pt-4 mt-6 border-t border-gray-100 dark:border-gray-700">
                <button type="button" onClick={() => setShowApplyModal(false)} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg font-medium transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
