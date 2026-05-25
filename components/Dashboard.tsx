
import React from 'react';
import { Grid, Trash2, BookOpen, Clock } from 'lucide-react';
import { ClassRecord } from '../type';

interface DashboardProps {
  classes: ClassRecord[];
  setActiveClass: (id: string) => void;
  deleteClass: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ classes, setActiveClass, deleteClass }) => {
  const mainClasses = classes.filter(c => {
    return !classes.some(p => p.subSubjects && Object.values(p.subSubjects).includes(c.id));
  });

  return (
    <div className="h-full overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1 font-medium italic">Assigned Class Records</p>
          </div>
        </header>

        {mainClasses.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 p-20 text-center flex flex-col items-center justify-center">
            <div className="bg-slate-50 p-6 rounded-full mb-6">
              <BookOpen size={48} className="text-slate-300" />
            </div>
            <h2 className="text-xl font-black text-slate-800">No classes found</h2>
            <p className="text-slate-500 max-w-xs mx-auto mt-2 font-medium">
              Ready to start grading? Create your first class record to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {mainClasses.map(c => (
              <div 
                key={c.id} 
                className="group relative bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-2xl hover:border-blue-200 transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => setActiveClass(c.id)}
              >
                {/* Accent line */}
                <div className={`absolute top-0 left-0 w-full h-1.5 transition-colors ${c.isMAPEH ? 'bg-purple-500' : 'bg-blue-600'}`} />
                
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-2xl ${c.isMAPEH ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                    <Grid size={24} />
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteClass(c.id); }}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <h3 className="text-xl font-black text-slate-900 leading-tight mb-1 truncate">{c.subject}</h3>
                <div className="flex items-center gap-2 text-slate-500 font-bold text-xs mb-6">
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">Grade {c.gradeLevel}</span>
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">Section {c.section}</span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                      <Clock size={12} /> {c.schoolYear}
                    </div>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full uppercase">
                      {c.quarter}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-200" />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">{c.students.length} Learners</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
