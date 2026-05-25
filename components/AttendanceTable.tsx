import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, CheckCircle, XCircle, Clock } from 'lucide-react';
import { ClassRecord, Gender, Student } from '../type';


interface AttendanceTableProps {
  classRecord: ClassRecord;
  updateClass: (updated: ClassRecord) => void;
}

const AttendanceTable: React.FC<AttendanceTableProps> = ({ classRecord, updateClass }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const maleStudents = useMemo(() => [...classRecord.students].filter(s => s.gender === Gender.MALE).sort((a, b) => a.name.localeCompare(b.name)), [classRecord.students]);
  const femaleStudents = useMemo(() => [...classRecord.students].filter(s => s.gender === Gender.FEMALE).sort((a, b) => a.name.localeCompare(b.name)), [classRecord.students]);

  const currentRecord = classRecord.attendance.find((a: { date: string; records: Record<string, 'P' | 'A' | 'L'> }) => a.date === selectedDate);

  // FIX 2: Added explicit types to 'st' and 'day' to fix "implicit any" errors
  const stats = useMemo(() => {
    const s: { [studentId: string]: { P: number, A: number, L: number } } = {};
    
    // Explicitly typed 'st' as Student
    classRecord.students.forEach((st: Student) => s[st.id] = { P: 0, A: 0, L: 0 });
    
    // Explicitly typed 'day' (usually typed as part of ClassRecord's attendance array)
    classRecord.attendance.forEach((day: { date: string; records: Record<string, 'P' | 'A' | 'L'> }) => {
      Object.entries(day.records).forEach(([id, status]) => {
        if (s[id]) s[id][status as 'P'|'A'|'L']++;
      });
    });
    return s;
  }, [classRecord.attendance, classRecord.students]);

  const totals = useMemo(() => {
    let P = 0, A = 0, L = 0;
    // Explicitly typed 'status'
    (Object.values(currentRecord?.records || {}) as Array<'P' | 'A' | 'L'>).forEach((status) => {
      if (status === 'P') P++; else if (status === 'A') A++; else if (status === 'L') L++;
    });
    return { P, A, L };
  }, [currentRecord]);

  const handleStatus = (studentId: string, status: 'P'|'A'|'L') => {
    let newAttendance = [...classRecord.attendance];
    // Explicitly typed 'a' as the attendance object
    const idx = newAttendance.findIndex((a) => a.date === selectedDate);
    if (idx > -1) {
      const records = { ...newAttendance[idx].records };
      if (records[studentId] === status) delete records[studentId]; else records[studentId] = status;
      newAttendance[idx] = { ...newAttendance[idx], records };
    } else {
      newAttendance.push({ date: selectedDate, records: { [studentId]: status } });
    }
    updateClass({ ...classRecord, attendance: newAttendance });
  };

  return (
    <div className="h-full overflow-y-auto px-8 py-10 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <SummaryCard label="Total Present" count={totals.P} color="emerald" icon={<CheckCircle size={24} />} />
        <SummaryCard label="Total Absent" count={totals.A} color="rose" icon={<XCircle size={24} />} />
        <SummaryCard label="Late Arrivals" count={totals.L} color="amber" icon={<Clock size={24} />} />
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 mb-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Daily Record</h3>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-0.5">
                Marking for {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <input 
            type="date" 
            className="bg-transparent border-none font-bold text-slate-700 outline-none px-2 text-sm"
            value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} 
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-900 text-white border-b border-slate-800">
              <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-left">Learner's Full Name</th>
              <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Status Toggle</th>
              <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center bg-slate-800/50">P</th>
              <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center bg-slate-800/50">A</th>
              <th className="px-4 py-4 text-[10px] font-black uppercase tracking-widest text-center bg-slate-800/50">L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr className="bg-slate-50/80"><td colSpan={5} className="px-8 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">Male Learners</td></tr>
            {maleStudents.map((s, i) => <AttendanceRow key={s.id} student={s} idx={i} currentStatus={currentRecord?.records[s.id]} studentStats={stats[s.id]} onMark={handleStatus} />)}
            <tr className="bg-slate-50/80"><td colSpan={5} className="px-8 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest border-t border-slate-100">Female Learners</td></tr>
            {femaleStudents.map((s, i) => <AttendanceRow key={s.id} student={s} idx={i} currentStatus={currentRecord?.records[s.id]} studentStats={stats[s.id]} onMark={handleStatus} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface SummaryCardProps {
  label: string;
  count: number;
  color: 'emerald' | 'rose' | 'amber';
  icon: React.ReactNode;
}
const SummaryCard = ({ label, count, color, icon }: SummaryCardProps) => {
  const styles = {
    emerald: 'text-emerald-600 border-emerald-100 bg-emerald-50/30',
    rose: 'text-rose-600 border-rose-100 bg-rose-50/30',
    amber: 'text-amber-600 border-amber-100 bg-amber-50/30',
  };
  const s = styles[color as keyof typeof styles];

  return (
    <div className={`p-6 rounded-[2rem] border ${s} flex items-center justify-between`}>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</p>
        <h3 className="text-3xl font-black tracking-tight">{count}</h3>
      </div>
      <div className="p-3 bg-white rounded-2xl shadow-sm">{icon}</div>
    </div>
  );
};

export const StatusToggle = ({ active, label, color, onClick }: any) => {
  const colors = {
    emerald: active ? 'bg-emerald-600 text-white shadow-emerald-500/30 border-emerald-600' : 'text-slate-400 border-slate-200 hover:border-emerald-300',
    rose: active ? 'bg-rose-600 text-white shadow-rose-500/30 border-rose-600' : 'text-slate-400 border-slate-200 hover:border-rose-300',
    amber: active ? 'bg-amber-600 text-white shadow-amber-500/30 border-amber-600' : 'text-slate-400 border-slate-200 hover:border-amber-300',
  };

  return (
    <button 
      onClick={onClick}
      className={`w-9 h-9 flex items-center justify-center rounded-xl font-black text-xs border-2 transition-all ${active ? 'shadow-lg scale-110' : ''} ${colors[color as keyof typeof colors]}`}
    >
      {label}
    </button>
  );
};

export const AttendanceRow = ({ student, idx, currentStatus, studentStats, onMark }: {
  student: Student;
  idx: number;
  currentStatus: 'P' | 'A' | 'L' | undefined;
  studentStats: { P: number; A: number; L: number; };
  onMark: (id: string, status: 'P' | 'A' | 'L') => void;
}) => (
  <tr className="hover:bg-slate-50/50 transition-colors group">
    <td className="px-8 py-4">
      <div className="flex items-center gap-4">
        <span className="text-[10px] font-black text-slate-300 w-5">{idx + 1}</span>
        <span className="font-bold text-slate-800 text-sm group-hover:text-slate-900 transition-colors">{student.name}</span>
      </div>
    </td>
    <td className="px-4 py-4">
      <div className="flex justify-center gap-3">
        <StatusToggle active={currentStatus === 'P'} label="P" color="emerald" onClick={() => onMark(student.id, 'P')} />
        <StatusToggle active={currentStatus === 'A'} label="A" color="rose" onClick={() => onMark(student.id, 'A')} />
        <StatusToggle active={currentStatus === 'L'} label="L" color="amber" onClick={() => onMark(student.id, 'L')} />
      </div>
    </td>
    <td className="px-4 py-4 text-center font-black text-xs text-emerald-600 bg-emerald-50/10">{studentStats.P}</td>
    <td className="px-4 py-4 text-center font-black text-xs text-rose-600 bg-rose-50/10">{studentStats.A}</td>
    <td className="px-4 py-4 text-center font-black text-xs text-amber-600 bg-amber-50/10">{studentStats.L}</td>
  </tr>
);

export default AttendanceTable;
