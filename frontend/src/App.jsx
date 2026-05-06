import { useState, useEffect } from 'react';
import axios from 'axios';
import { Rocket, CheckCircle, Clock, Cpu, Plus, History } from 'lucide-react';

export default function App() {
  const [idea, setIdea] = useState("");
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyList, setHistoryList] = useState([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/projects');
      setHistoryList(res.data);
    } catch (err) { console.error("Could not fetch history"); }
  };

  const generateRoadmap = async () => {
    if (!idea) return alert("Please enter an idea first!");
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/generate-roadmap', { idea });
      setRoadmap(res.data);
      fetchProjects(); 
    } catch (err) {
      alert("Error: Make sure your Backend is running on port 5000");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased text-gray-900">
      {/* Container */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl text-indigo-600 mb-4">
            <Cpu size={32} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">AI-Ops Architect</h1>
          <p className="mt-2 text-gray-600">Instantly convert product ideas into technical execution plans.</p>
        </div>

        {/* Input Area */}
        <div className="bg-white rounded-3xl shadow-xl p-2 mb-10 flex flex-col md:flex-row gap-2 border border-gray-100">
          <input 
            className="flex-1 px-6 py-4 rounded-2xl text-lg focus:outline-none"
            placeholder="What are we building today?"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
          />
          <button 
            onClick={generateRoadmap}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:bg-gray-400"
          >
            {loading ? "Processing..." : <><Plus size={20}/> Build Roadmap</>}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Roadmap Area */}
          <div className="lg:col-span-3">
            {roadmap ? (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-8 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
                  <h2 className="text-3xl font-bold">{roadmap.title}</h2>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {roadmap.techStack?.map((tech, i) => (
                      <span key={i} className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="p-8">
                  <h3 className="flex items-center gap-2 text-xl font-bold mb-8">
                    <Rocket className="text-indigo-600" size={24} /> Execution Steps
                  </h3>
                  <div className="space-y-8 relative">
                    {roadmap.milestones?.map((step, idx) => (
                      <div key={idx} className="relative pl-10 border-l-2 border-indigo-50 pb-8 last:pb-0">
                        <div className="absolute -left-3 top-0 bg-white border-4 border-indigo-600 w-6 h-6 rounded-full" />
                        <h4 className="text-lg font-bold text-gray-800">{step.name}</h4>
                        <p className="text-gray-600 mt-1">{step.description}</p>
                        <div className="mt-3 flex items-center gap-4 text-sm font-medium text-gray-400">
                          <span className="flex items-center gap-1"><Clock size={14}/> {step.estimatedDays} days</span>
                          <span className="flex items-center gap-1"><CheckCircle size={14}/> Technical</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-100 border-2 border-dashed border-gray-200 rounded-3xl h-96 flex flex-col items-center justify-center text-gray-400">
                <Rocket size={48} className="mb-4 opacity-20" />
                <p className="font-medium">Enter an idea above to see the magic happen.</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 h-full">
              <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                <History size={18} className="text-indigo-500" /> Recent Plans
              </h3>
              <div className="space-y-4">
                {historyList.map((item) => (
                  <button 
                    key={item._id}
                    onClick={() => setRoadmap(item)}
                    className="w-full text-left p-4 rounded-2xl hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all group"
                  >
                    <p className="font-bold text-sm text-gray-700 group-hover:text-indigo-700 truncate">{item.title}</p>
                    <p className="text-xs text-gray-400 mt-1">View Details →</p>
                  </button>
                ))}
                {historyList.length === 0 && <p className="text-gray-400 text-sm italic">No history yet.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}