import React, { useState, useEffect, useMemo } from 'react';
import { 
  Grid,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  GraduationCap,
  X
} from 'lucide-react';
import { 
  ClassRecord, 
  Quarter, 
  User 
} from './type';  // Changed from './types' to './type' to match the filename
import Dashboard from './components/Dashboard';
import ClassDetail from './components/ClassDetail';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';

const STORAGE_KEY = 'deped_class_record_v2';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setClasses(data.classes || []);
        if (data.user) setUser(data.user);
      } catch (e) {
        console.error("Failed to parse stored data", e);
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, classes }));
    }
  }, [user, classes, isInitialized]);

  const handleLogout = () => {
    setUser(null);
    setActiveClassId(null);
  };

  const updateClass = (updatedClass: ClassRecord) => {
    setClasses(prev => {
      const mainMapeh = updatedClass.subSubjects 
        ? updatedClass 
        : prev.find(c => c.subSubjects && Object.values(c.subSubjects).includes(updatedClass.id));

      if (mainMapeh && mainMapeh.subSubjects) {
        const groupIds = [mainMapeh.id, ...Object.values(mainMapeh.subSubjects)];
        return prev.map(c => {
          if (c.id === updatedClass.id) return updatedClass;
          if (groupIds.includes(c.id)) {
            return { ...c, students: updatedClass.students };
          }
          return c;
        });
      }
      return prev.map(c => c.id === updatedClass.id ? updatedClass : c);
    });
  };

  const deleteClass = (id: string) => {
    if (!confirm('Are you sure you want to delete this class? This action cannot be undone.')) return;
    setClasses(prev => prev.filter(c => c.id !== id));
    if (activeClassId === id) setActiveClassId(null);
  };

  const activeClass = useMemo(() => classes.find(c => c.id === activeClassId), [classes, activeClassId]);

  if (!user) return <Login onLogin={setUser} />;

  if (user.role === 'ADMIN') {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 w-full">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-slate-900 text-white flex flex-col z-50 transition-transform duration-300 transform
        lg:translate-x-0 lg:static lg:inset-auto
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-black text-lg tracking-tight leading-none">ClassPro</h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">E-Grading System</p>
            </div>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          <button 
            onClick={() => {setActiveClassId(null); setIsSidebarOpen(false);}}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${!activeClassId ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-semibold">Dashboard</span>
          </button>
          
          <div className="mt-8 mb-4 px-4 flex items-center justify-between">
            <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Active Classes</h2>
          </div>
          
          {classes.filter(c => !c.subSubjects && !classes.some(p => p.subSubjects && Object.values(p.subSubjects).includes(c.id))).map(c => (
            <button
              key={c.id}
              onClick={() => {setActiveClassId(c.id); setIsSidebarOpen(false);}}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-left ${activeClassId === c.id ? 'bg-slate-800 text-white ring-1 ring-slate-700' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
              <div className={`p-1.5 rounded-lg ${activeClassId === c.id ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-700/50 text-slate-500 group-hover:text-slate-300'}`}>
                <Grid size={16} />
              </div>
              <div className="truncate flex-1">
                <div className="text-sm font-bold truncate">{c.subject}</div>
                <div className="text-[10px] text-slate-500 font-medium">Grade {c.gradeLevel} - {c.section}</div>
              </div>
              <ChevronRight size={14} className={`transition-opacity ${activeClassId === c.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
            </button>
          ))}
        </nav>

        <div className="p-4 bg-slate-900/50 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-blue-500 border border-slate-700">
              {user.fullName.charAt(0)}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-bold truncate leading-tight">{user.fullName}</p>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter mt-0.5">Teacher</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-red-600/10 hover:text-red-500 text-slate-400 transition-all text-sm font-bold border border-slate-700 hover:border-red-600/30"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-6 h-16 bg-white border-b border-slate-200">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600">
            <Menu size={24} />
          </button>
          <div className="flex items-center gap-2">
            <GraduationCap className="text-blue-600" size={24} />
            <h1 className="font-black text-lg text-slate-900">ClassPro</h1>
          </div>
          <div className="w-10" />
        </header>

        <div className="flex-1 overflow-hidden relative bg-slate-50">
          {activeClass ? (
            <ClassDetail 
              classRecord={activeClass} 
              updateClass={updateClass} 
              deleteClass={deleteClass}
              allClasses={classes}
            />
          ) : (
            <Dashboard 
              classes={classes} 
              setActiveClass={setActiveClassId} 
              deleteClass={deleteClass}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
