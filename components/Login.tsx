import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { User as UserType } from '../type';

interface LoginProps {
  onLogin: (user: UserType) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [formData, setFormData] = useState({ email: '', fullName: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
        const response = await axios.post('http://localhost:5000/api/login', {
            email: formData.email,
            password: formData.password
        });
        
        const { token, user } = response.data;
        localStorage.setItem('token', token); // Store token for future requests
        
        // Map backend fields (name/email) to frontend properties (fullName/username)
        onLogin({
          ...user,
          fullName: user.name,
          username: user.email
        }); 
    } catch (err: any) {
        setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6 selection:bg-blue-500/30">
      <div className="w-full max-w-[1000px] bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-in zoom-in duration-500">
        
        {/* Left Branding Side */}
        <div className="w-full md:w-[45%] bg-blue-600 p-12 md:p-16 flex flex-col justify-between text-white relative overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500 rounded-full -translate-x-1/2 translate-y-1/2" />
          
          <div className="relative z-10">
            <div className="bg-white/20 backdrop-blur-md w-14 h-14 rounded-2xl flex items-center justify-center mb-8 shadow-xl">
              <GraduationCap size={32} />
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-4">ClassPro</h1>
            <p className="text-blue-100 text-lg font-medium max-w-xs leading-relaxed opacity-90">
              The professional digital grading assistant for DepEd teachers.
            </p>
          </div>
          
          <div className="relative z-10">
            <div className="flex -space-x-3 mb-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-4 border-blue-600 bg-blue-400/50" />
              ))}
            </div>
            <p className="text-[11px] font-black uppercase tracking-widest opacity-60">
              Trusted by 10,000+ Educators
            </p>
          </div>
        </div>

        {/* Right Form Side */}
        <div className="flex-1 p-12 md:p-20 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <header className="mb-10">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                Welcome Teacher
              </h2>
              <p className="text-slate-500 font-medium mt-2">
                Sign in to access your class records.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">School ID / Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" required placeholder="teacher@deped.gov.ph" 
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.25rem] outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-slate-800" 
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Secret Key</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="password" required placeholder="••••••••" 
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.25rem] outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-slate-800" 
                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} 
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-xs font-bold px-1">{error}</p>}

              <button 
                type="submit" 
                className="w-full flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-[1.25rem] font-black tracking-wider uppercase text-sm shadow-xl shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95 mt-4"
              >
                <span>Access Records</span>
                <ArrowRight size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
