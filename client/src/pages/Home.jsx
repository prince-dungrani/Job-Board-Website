import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/jobs');
        // Get the latest 3 jobs
        setFeaturedJobs(res.data.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${searchTerm}&location=${location}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary-600 dark:bg-primary-900 text-white overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary-400 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Find Your <span className="text-primary-200">Dream Job</span> Today
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl text-primary-100 mx-auto mb-10">
            Connect with top employers and discover opportunities that match your skills and passion.
          </p>

          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-xl p-2 md:p-4">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Job title, keywords, or company" 
                  className="w-full pl-10 pr-4 py-3 rounded-lg border-none bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex-1 relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="City, state, or zip code" 
                  className="w-full pl-10 pr-4 py-3 rounded-lg border-none bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-lg transition-colors">
                Search Jobs
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Featured Opportunities</h2>
            <p className="text-gray-600 dark:text-gray-400">Discover hand-picked jobs from top companies.</p>
          </div>

          {loading ? (
             <div className="flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
          ) : featuredJobs.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400">No jobs posted yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredJobs.map((job) => (
                <div key={job._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 dark:border-gray-700">
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-primary-100 dark:bg-gray-700 p-3 rounded-lg">
                      <Briefcase className="text-primary-600 dark:text-primary-400" size={24} />
                    </div>
                    <span className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs font-semibold px-2.5 py-0.5 rounded">{job.employmentType}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{job.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">{job.company}</p>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-6">
                    <MapPin size={16} className="mr-1" />
                    {job.location}
                  </div>
                  <Link to={`/jobs/${job._id}`} className="block w-full text-center bg-gray-50 hover:bg-primary-50 dark:bg-gray-700 dark:hover:bg-gray-600 text-primary-600 dark:text-primary-400 font-semibold py-2 px-4 rounded transition-colors">
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link to="/jobs" className="inline-flex items-center text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              View all jobs <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
