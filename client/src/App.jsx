import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import {
  Upload, Sparkles, Plus, Image as ImageIcon, History,
  Download, Play, X, AlertCircle, CheckCircle2,
  ChevronRight, Loader2, Monitor, Calendar, MapPin, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import pptxgen from "pptxgenjs";

// --- Nav Component ---

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 px-8 flex items-center justify-between">
    <Link to="/" className="flex items-center gap-2 group">
      {/* Simple text logo based on screenshot */}
      <div className="text-3xl font-extrabold flex items-center gap-1.5 text-slate-900 tracking-tight">
        SmartSlide<span className="text-[#3b82f6]">.ai</span>
      </div>
    </Link>
    <div className="flex items-center gap-4">
      <Link to="/memories" className="btn-secondary text-sm">
        <History size={16} /> Memories
      </Link>
    </div>
  </nav>
);

// --- Slide Result Component (Matching Screenshot 3) ---

const SlideResult = ({ slide, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-xl mb-12"
  >
    <div className="grid grid-cols-1 md:grid-cols-2">
      {/* Left Side: Image */}
      <div className="h-[400px] md:h-auto relative overflow-hidden group">
        <img
          src={slide.imageUrl}
          alt={slide.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </div>

      {/* Right Side: Content */}
      <div className="p-10 md:p-12 flex flex-col justify-center">
        <h2 className="text-3xl font-extrabold text-[#3b82f6] leading-tight mb-8">
          {index + 1}. {slide.title}
        </h2>

        <div className="bg-[#eff6ff] rounded-[1.2rem] p-5 mb-8">
          <label className="text-[10px] font-bold text-[#3b82f6]/60 mb-2 block uppercase tracking-wider">Key Points:</label>
          <div className="flex flex-wrap gap-2">
            {slide.tags.map((tag, tIdx) => (
              <span key={tIdx} className="pill bg-white/80 border-blue-100/50 shadow-sm text-[11px] py-1">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {slide.bullets.map((bullet, bIdx) => (
            <div key={bIdx} className="flex items-start gap-4">
              <div className="bullet-dot mt-2.5" />
              <p className="text-slate-600 text-[15px] leading-relaxed font-medium">
                {bullet}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

// --- Pages ---

const Home = () => {
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState("");
  const [files, setFiles] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [slides, setSlides] = useState(null);

  const handleFileUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...uploadedFiles]);
  };

  const generateSlides = async () => {
    if (!topic || !files.length) {
      setError("Topic does not match uploaded images. Please revise.");
      return;
    }
    setIsGenerating(true);
    setError("");

    const formData = new FormData();
    formData.append("topic", topic);
    formData.append("format", format || "Standard");
    files.forEach(file => formData.append("images", file));

    try {
      const resp = await axios.post("http://localhost:5000/api/generate", formData);
      setSlides(resp.data.slides);
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    } catch (err) {
      if (err.response?.status === 429) {
        setError("Rate limit reached: your API key has exceeded its quota. Wait a minute or remove the key to use demo mode.");
      } else {
        setError(err.response?.data?.error || "Neural synthesis disrupted. Check keys.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
      {/* Header section based on Screenshot 2 */}
      <div className="text-center mb-16">
        <div className="header-badge gap-2 mx-auto">
          <Sparkles size={14} fill="currentColor" /> AI-Powered Presentations
        </div>
        <h1 className="text-6xl font-[900] text-slate-800 tracking-tight mb-4">
          SmartSlide<span className="text-[#3b82f6]">.ai</span>
        </h1>
        <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
          Transform images into perfectly-sized, concise presentation slides
        </p>
      </div>

      {/* Input Card based on Screenshot 2 */}
      <div className="bg-white border border-slate-100 rounded-2xl p-10 shadow-[0_10px_50px_-20px_rgba(0,0,0,0.1)]">
        <div className="space-y-8">
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Presentation Topic</label>
            <input
              type="text"
              placeholder="Enter your topic..."
              className="input-field"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Slide Format</label>
            <select
              className="input-field text-slate-500"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="">Choose a format...</option>
              <option>Standard</option>
              <option>Minimal</option>
              <option>Academic</option>
              <option>Professional</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Upload Images</label>
            <div className="relative group">
              <input
                type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-10"
                onChange={handleFileUpload}
              />
              <div className="input-field flex items-center justify-center gap-3 bg-slate-50 border-dashed border-2 group-hover:bg-slate-100 group-hover:border-blue-300">
                <Upload size={20} className="text-slate-400 group-hover:text-blue-500" />
                <span className="text-slate-500 font-semibold">Choose Images</span>
              </div>
            </div>
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {files.map((f, i) => (
                  <div key={i} className="w-16 h-16 rounded-lg overflow-hidden border border-slate-100 relative group">
                    <img src={URL.createObjectURL(f)} className="w-full h-full object-cover" />
                    <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white"><X size={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3 font-semibold text-sm">
              <AlertCircle size={20} /> {error}
            </div>
          )}

          <button
            onClick={generateSlides}
            disabled={isGenerating}
            className="btn-primary w-full h-14 text-lg font-bold disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="animate-spin" />
            ) : (
              <><Monitor size={20} strokeWidth={3} /> Generate Slides</>
            )}
          </button>
        </div>
      </div>

      {/* Results Section based on Screenshot 3 */}
      {slides && (
        <div className="mt-24 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-[900] text-slate-800">Generated Slides ({slides.length})</h2>
            <div className="flex gap-4">
              <button className="btn-secondary py-2.5 px-6"><Play size={18} /> Present</button>
              <button
                className="btn-primary py-2.5 px-6"
                onClick={() => {
                  const pptx = new pptxgen();
                  slides.forEach((slide, idx) => {
                    let s = pptx.addSlide();
                    s.addImage({ path: slide.imageUrl, x: 0, y: 0, w: "45%", h: "100%" });
                    s.addText(slide.title, { x: "50%", y: 0.8, w: "45%", fontSize: 32, bold: true, color: "3B82F6" });
                    const bullets = slide.bullets.map(b => ({ text: b, options: { bullet: true } }));
                    s.addText(bullets, { x: "50%", y: 2.2, w: "45%", h: 4, fontSize: 13, color: "475569" });
                  });
                  pptx.writeFile({ fileName: `SmartSlide-${topic}.pptx` });
                }}
              >
                <Download size={18} /> Download PPTX
              </button>
            </div>
          </div>
          <div className="space-y-12">
            {slides.map((slide, idx) => <SlideResult key={idx} slide={slide} index={idx} />)}
          </div>
        </div>
      )}
    </div>
  );
};

const Memories = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/memories")
      .then(res => setHistory(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-32 pb-20 px-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl font-black text-slate-800">Memories</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary text-sm h-10 px-6"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />} {showForm ? "Cancel" : "Add Memory"}
        </button>
      </div>
      <p className="text-slate-500 font-medium mb-12">Store your precious moments and generate presentations anytime</p>

      {/* Create Memory Form based on Screenshot 1 */}
      {showForm && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="bg-white border border-slate-100 rounded-2xl p-10 shadow-xl mb-16"
        >
          <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-2">
            <ImageIcon className="text-[#3b82f6]" size={20} /> Create New Memory
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Topic / Title</label>
              <input type="text" placeholder="e.g., minor review" className="input-field bg-slate-50" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Place</label>
              <input type="text" placeholder="e.g., valtech university" className="input-field bg-slate-50" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Date</label>
              <div className="relative">
                <input type="date" className="input-field text-slate-500" />
              </div>
            </div>
            <div>
              <label className="text-sm font-bold text-slate-700 mb-2 block">Slide Format</label>
              <select className="input-field text-slate-500">
                <option>Standard</option>
                <option>Academic</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-bold text-slate-700 mb-2 block">Upload Images</label>
              <div className="border-2 border-dashed border-slate-100 rounded-xl h-40 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 transition-all cursor-pointer">
                <Upload size={32} className="text-slate-200" />
                <span className="text-slate-400 font-medium font-sm">Click or drag images here</span>
              </div>
            </div>
            <button className="md:col-span-2 btn-primary h-12 text-sm mt-4">Save Memory</button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {history.map((item, idx) => (
          <div key={idx} className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden group shadow-sm hover:shadow-xl transition-all">
            <img src={item.images[0]} className="h-48 w-full object-cover group-hover:scale-105 transition-transform" />
            <div className="p-8">
              <h3 className="font-bold text-xl text-slate-800 mb-3">{item.topic}</h3>
              <div className="flex items-center gap-4 text-slate-400 text-sm font-medium">
                <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(item.date).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><MapPin size={14} /> Location</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/memories" element={<Memories />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;
