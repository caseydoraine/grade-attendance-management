
import React, { useState } from 'react';
import { Trash2, UserPlus, Upload, Search, Users as UsersIcon } from 'lucide-react';
import { ClassRecord, Student, Gender } from '../type';

interface StudentListProps {
  classRecord: ClassRecord;
  updateClass: (updated: ClassRecord) => void;
}

const StudentList: React.FC<StudentListProps> = ({ classRecord, updateClass }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<Gender>(Gender.MALE);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const newStudent: Student = { id: Math.random().toString(36).substr(2, 9), name: newName.trim(), gender: newGender };
    updateClass({ ...classRecord, students: [...classRecord.students, newStudent] });
    setNewName(''); setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this learner? All their grades will be deleted.')) {
      updateClass({
        ...classRecord,
        students: classRecord.students.filter((s: Student) => s.id !== id),
        scores: classRecord.scores.filter((sc: any) => sc.studentId !== id)
      });
    }
  };

  const maleStudents = [...classRecord.students]
    .filter(s => s.gender === Gender.MALE && s.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
    
  const femaleStudents = [...classRecord.students]
    .filter(s => s.gender === Gender.FEMALE && s.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="h-full overflow-y-auto px-8 py-10 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-xl shadow-blue-600/20">
            <UsersIcon size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Learner Roster</h2>
            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-0.5">{classRecord.students.length} Total Registered Learners</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" placeholder="Quick search..." 
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 font-bold transition-all shadow-sm"
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => setShowAdd(true)} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all">
            <UserPlus size={20} />
            <span>Enroll Learner</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <StudentSection title="Male Learners" count={maleStudents.length} list={maleStudents} onDelete={handleDelete} accentColor="blue" />
        <StudentSection title="Female Learners" count={femaleStudents.length} list={femaleStudents} onDelete={handleDelete} accentColor="rose" />
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 relative overflow-hidden animate-in zoom-in duration-200">
            <div className="absolute top-0 left-0 w-full h-2 bg-blue-600" />
            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-8">Enroll New Learner</h3>
            <form onSubmit={handleAdd} className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2">Learner Full Name</label>
                <input 
                  type="text" required autoFocus placeholder="e.g. Dela Cruz, Juan"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold text-slate-800"
                  value={newName} onChange={e => setNewName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2">Gender Category</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button" onClick={() => setNewGender(Gender.MALE)}
                    className={`py-4 rounded-2xl font-bold border-2 transition-all ${newGender === Gender.MALE ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                  >
                    Male
                  </button>
                  <button 
                    type="button" onClick={() => setNewGender(Gender.FEMALE)}
                    className={`py-4 rounded-2xl font-bold border-2 transition-all ${newGender === Gender.FEMALE ? 'bg-rose-50 border-rose-600 text-rose-700' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                  >
                    Female
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all">Cancel</button>
                <button type="submit" className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-600/20 hover:bg-blue-700 transition-all">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StudentSection = ({ title, count, list, onDelete, accentColor }: any) => {
  const styles = {
    blue: { bg: 'bg-blue-600', text: 'text-blue-600', hover: 'hover:text-blue-700' },
    rose: { bg: 'bg-rose-600', text: 'text-rose-600', hover: 'hover:text-rose-700' },
  };
  const s = styles[accentColor as keyof typeof styles];

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
      <div className={`px-8 py-5 flex justify-between items-center border-b border-slate-100 ${s.bg}`}>
        <h3 className="text-sm font-black text-white uppercase tracking-widest">{title}</h3>
        <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black text-white">{count} Total</span>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {list.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-10 opacity-30 italic font-medium text-slate-400">
            No learners listed in this category
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {list.map((student: Student, i: number) => (
              <div key={student.id} className="px-8 py-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-black text-slate-300 w-5">{i + 1}</span>
                  <span className="font-bold text-slate-700 text-sm group-hover:text-slate-900 transition-colors">{student.name}</span>
                </div>
                <button 
                  onClick={() => onDelete(student.id)}
                  className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentList;
