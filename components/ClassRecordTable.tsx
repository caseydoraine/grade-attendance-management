
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, HelpCircle, AlertCircle, Info, RotateCcw } from 'lucide-react';
import { ClassRecord, ComponentType, Student, Gender, Activity } from '../type';
import { transmute } from '../gradeCalculator';

interface ClassRecordTableProps {
  classRecord: ClassRecord;
  updateClass: (updated: ClassRecord) => void;
}

const ClassRecordTable: React.FC<ClassRecordTableProps> = ({ classRecord, updateClass }) => {
  const [showAddActivity, setShowAddActivity] = useState<ComponentType | null>(null);
  const [newActivityName, setNewActivityName] = useState('');
  const [newActivityHps, setNewActivityHps] = useState(20);

  const maleStudents = useMemo(() => [...classRecord.students].filter(s => s.gender === Gender.MALE).sort((a, b) => a.name.localeCompare(b.name)), [classRecord.students]);
  const femaleStudents = useMemo(() => [...classRecord.students].filter(s => s.gender === Gender.FEMALE).sort((a, b) => a.name.localeCompare(b.name)), [classRecord.students]);

  const activitiesByType = useMemo(() => ({
    [ComponentType.WW]: classRecord.activities.filter((a: Activity) => a.type === ComponentType.WW),
    [ComponentType.PT]: classRecord.activities.filter((a: Activity) => a.type === ComponentType.PT),
    [ComponentType.QA]: classRecord.activities.filter((a: Activity) => a.type === ComponentType.QA),
  }), [classRecord.activities]);

  const handleScoreChange = (studentId: string, activityId: string, value: string) => {
    const numValue = value === '' ? null : Math.max(0, parseInt(value));
    const hps = classRecord.activities.find((a: Activity) => a.id === activityId)?.hps || 100;
    const finalValue = numValue === null ? null : Math.min(numValue, hps);

    const existingScoreIdx = classRecord.scores.findIndex((s: typeof classRecord.scores[0]) => s.studentId === studentId && s.activityId === activityId);
    let newScores = [...classRecord.scores];
    if (existingScoreIdx > -1) {
      newScores[existingScoreIdx] = { ...newScores[existingScoreIdx], score: finalValue };
    } else {
      newScores.push({ studentId, activityId, score: finalValue });
    }
    updateClass({ ...classRecord, scores: newScores });
  };

  const handleManualGradeChange = (studentId: string, value: string) => {
    const manualGrades = { ...(classRecord.manualQuarterlyGrades || {}) };
    const numValue = value === '' ? null : parseInt(value);
    if (numValue === null) {
      delete manualGrades[studentId];
    } else {
      manualGrades[studentId] = numValue;
    }
    updateClass({ ...classRecord, manualQuarterlyGrades: manualGrades });
  };

  const calculateStudentGrades = (studentId: string) => {
    const getComponentStats = (type: ComponentType) => {
      const typeActivities = activitiesByType[type];
      if (typeActivities.length === 0) return { tp: 0, thps: 0, ps: 0 };
      let tp = 0; let thps = 0;
      typeActivities.forEach((a: Activity) => {
        const score = classRecord.scores.find((s: typeof classRecord.scores[0]) => s.studentId === studentId && s.activityId === a.id)?.score || 0;
        tp += score; thps += a.hps;
      });
      return { tp, thps, ps: thps > 0 ? (tp / thps) * 100 : 0 };
    };

    const ww = getComponentStats(ComponentType.WW);
    const pt = getComponentStats(ComponentType.PT);
    const qa = getComponentStats(ComponentType.QA);

    const ws_ww = ww.ps * (classRecord.weights.ww / 100);
    const ws_pt = pt.ps * (classRecord.weights.pt / 100);
    const ws_qa = qa.ps * (classRecord.weights.qa / 100);

    const initialGrade = ws_ww + ws_pt + ws_qa;
    const computedQuarterlyGrade = transmute(initialGrade);
    const manualGrade = classRecord.manualQuarterlyGrades?.[studentId];
    const finalQuarterlyGrade = manualGrade !== undefined && manualGrade !== null ? manualGrade : computedQuarterlyGrade;

    return {
      ww, pt, qa, ws_ww, ws_pt, ws_qa, initialGrade,
      quarterlyGrade: finalQuarterlyGrade,
      isManual: manualGrade !== undefined && manualGrade !== null
    };
  };

  const StudentRow = ({ student, index, genderIdx }: { student: Student; index: number, genderIdx: number }) => {
    const grades = calculateStudentGrades(student.id);
    return (
      <tr className="hover:bg-slate-50 transition-colors bg-white group border-b border-slate-100 last:border-0">
        <td className="sticky-col border-r-2 border-slate-200 px-6 py-3 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-slate-300 w-4">{genderIdx + 1}</span>
            <span className="font-bold text-slate-800 text-sm whitespace-nowrap">{student.name}</span>
          </div>
        </td>
        {/* Written Works */}
        {activitiesByType[ComponentType.WW].map((a: Activity) => (
          <td key={a.id} className="p-0 border-r border-slate-100 min-w-[50px]">
            <input 
              type="number" className="w-full h-full text-center py-3 font-bold text-slate-700 bg-transparent outline-none focus:bg-blue-50 focus:ring-1 focus:ring-blue-400"
              value={classRecord.scores.find((s: typeof classRecord.scores[0]) => s.studentId === student.id && s.activityId === a.id)?.score ?? ''}
              onChange={e => handleScoreChange(student.id, a.id, e.target.value)}
            />
          </td>
        ))}
        <td className="bg-slate-50/50 text-center font-bold text-slate-900 border-r border-slate-100">{grades.ww.tp}</td>
        <td className="bg-blue-50/30 text-center font-black text-blue-600 border-r-2 border-slate-200">{grades.ws_ww.toFixed(1)}</td>
        
        {/* Performance Tasks */}
        {activitiesByType[ComponentType.PT].map((a: Activity) => (
          <td key={a.id} className="p-0 border-r border-slate-100 min-w-[50px]">
            <input 
              type="number" className="w-full h-full text-center py-3 font-bold text-slate-700 bg-transparent outline-none focus:bg-emerald-50 focus:ring-1 focus:ring-emerald-400"
              value={classRecord.scores.find((s: typeof classRecord.scores[0]) => s.studentId === student.id && s.activityId === a.id)?.score ?? ''}
              onChange={e => handleScoreChange(student.id, a.id, e.target.value)}
            />
          </td>
        ))}
        <td className="bg-slate-50/50 text-center font-bold text-slate-900 border-r border-slate-100">{grades.pt.tp}</td>
        <td className="bg-emerald-50/30 text-center font-black text-emerald-600 border-r-2 border-slate-200">{grades.ws_pt.toFixed(1)}</td>

        {/* Quarterly Assessment */}
        {activitiesByType[ComponentType.QA].map((a: Activity) => (
          <td key={a.id} className="p-0 border-r border-slate-100 min-w-[50px]">
            <input 
              type="number" className="w-full h-full text-center py-3 font-bold text-slate-700 bg-transparent outline-none focus:bg-amber-50 focus:ring-1 focus:ring-amber-400"
              value={classRecord.scores.find((s: typeof classRecord.scores[0]) => s.studentId === student.id && s.activityId === a.id)?.score ?? ''}
              onChange={e => handleScoreChange(student.id, a.id, e.target.value)}
            />
          </td>
        ))}
        <td className="bg-amber-50/30 text-center font-black text-amber-600 border-r-2 border-slate-200">{grades.ws_qa.toFixed(1)}</td>
        
        <td className="bg-slate-100/50 text-center font-bold text-slate-600 border-r border-slate-100">{grades.initialGrade.toFixed(1)}</td>
        <td className={`p-0 text-center group/final relative border-r border-slate-100 ${grades.quarterlyGrade >= 75 ? 'bg-emerald-100/30' : 'bg-red-100/30'}`}>
          <input 
            type="number" 
            className={`w-full h-full text-center py-3 font-black text-lg outline-none focus:ring-2 focus:ring-blue-600 transition-all ${grades.isManual ? 'text-amber-600 underline decoration-dotted' : (grades.quarterlyGrade >= 75 ? 'text-emerald-700' : 'text-red-700')}`}
            value={grades.quarterlyGrade}
            onChange={e => handleManualGradeChange(student.id, e.target.value)}
          />
          {grades.isManual && (
            <button 
              onClick={() => handleManualGradeChange(student.id, '')}
              className="absolute right-1 top-1 text-amber-600 opacity-0 group-hover/final:opacity-100 transition-opacity"
              title="Reset to computed grade"
            >
              <RotateCcw size={12} />
            </button>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="h-full flex flex-col p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 flex-shrink-0">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowAddActivity(ComponentType.WW)} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-0.5 transition-all">+ Written Work</button>
          <button onClick={() => setShowAddActivity(ComponentType.PT)} className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all">+ Perf. Task</button>
          <button onClick={() => setShowAddActivity(ComponentType.QA)} className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-600/20 hover:bg-amber-700 hover:-translate-y-0.5 transition-all">+ Assessment</button>
        </div>
        <div className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-xl border border-slate-200 text-[10px] font-bold text-slate-400 italic shadow-sm">
          <Info size={14} className="text-blue-500" />
          <span>Double-tap headers to remove • Underlined gold grades are custom overrides</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-[2rem] border border-slate-200 shadow-xl bg-white relative">
        <table className="w-full border-collapse">
          <thead className="sticky-header shadow-md z-30">
            <tr>
              <th rowSpan={2} className="sticky-col sticky-header bg-slate-900 text-white px-6 py-4 text-xs font-black uppercase tracking-widest text-left border-r-2 border-slate-700">Learner's Names</th>
              <th colSpan={activitiesByType[ComponentType.WW].length + 2} className="bg-blue-700 text-white px-4 py-2.5 text-[10px] font-black uppercase tracking-widest border-r-2 border-slate-600">Written Works ({classRecord.weights.ww}%)</th>
              <th colSpan={activitiesByType[ComponentType.PT].length + 2} className="bg-emerald-700 text-white px-4 py-2.5 text-[10px] font-black uppercase tracking-widest border-r-2 border-slate-600">Performance Tasks ({classRecord.weights.pt}%)</th>
              <th colSpan={activitiesByType[ComponentType.QA].length + 1} className="bg-amber-600 text-white px-4 py-2.5 text-[10px] font-black uppercase tracking-widest border-r-2 border-slate-600">Assessment ({classRecord.weights.qa}%)</th>
              <th colSpan={2} className="bg-slate-900 text-white px-4 py-2.5 text-[10px] font-black uppercase tracking-widest">Summary</th>
            </tr>
            <tr className="bg-slate-800 text-slate-400 text-[9px] font-black uppercase">
              {activitiesByType[ComponentType.WW].map((a: Activity) => <th key={a.id} onDoubleClick={() => updateClass({...classRecord, activities: classRecord.activities.filter((act: Activity) => act.id !== a.id)})} className="px-2 py-3 border-r border-slate-700 hover:text-white hover:bg-slate-700 cursor-help transition-colors">{a.name}</th>)}
              <th className="px-4 py-3 border-r border-slate-700">Total</th><th className="px-4 py-3 border-r-2 border-slate-600 text-blue-400">WS</th>
              {activitiesByType[ComponentType.PT].map((a: Activity) => <th key={a.id} onDoubleClick={() => updateClass({...classRecord, activities: classRecord.activities.filter((act: Activity) => act.id !== a.id)})} className="px-2 py-3 border-r border-slate-700 hover:text-white hover:bg-slate-700 cursor-help transition-colors">{a.name}</th>)}
              <th className="px-4 py-3 border-r border-slate-700">Total</th><th className="px-4 py-3 border-r-2 border-slate-600 text-emerald-400">WS</th>
              {activitiesByType[ComponentType.QA].map((a: Activity) => <th key={a.id} onDoubleClick={() => updateClass({...classRecord, activities: classRecord.activities.filter((act: Activity) => act.id !== a.id)})} className="px-2 py-3 border-r border-slate-700 hover:text-white hover:bg-slate-700 cursor-help transition-colors">{a.name}</th>)}
              <th className="px-4 py-3 border-r-2 border-slate-600 text-amber-400">WS</th>
              <th className="px-4 py-3 border-r border-slate-700">Init</th><th className="px-4 py-3">Final</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-slate-50 font-black text-[10px] text-slate-600 tracking-tighter uppercase border-b border-slate-200">
              <td className="sticky-col px-6 py-2 border-r-2 border-slate-200 bg-slate-50">HIGHEST POSSIBLE SCORE</td>
              {activitiesByType[ComponentType.WW].map((a: Activity) => <td key={a.id} className="text-center">{a.hps}</td>)}
              <td className="text-center italic">{activitiesByType[ComponentType.WW].reduce((s: number, a: Activity)=>s+a.hps,0)}</td><td className="text-center text-blue-600 font-black">{classRecord.weights.ww}</td>
              {activitiesByType[ComponentType.PT].map((a: Activity) => <td key={a.id} className="text-center">{a.hps}</td>)}
              <td className="text-center italic">{activitiesByType[ComponentType.PT].reduce((s: number, a: Activity)=>s+a.hps,0)}</td><td className="text-center text-emerald-600 font-black">{classRecord.weights.pt}</td>
              {activitiesByType[ComponentType.QA].map((a: Activity) => <td key={a.id} className="text-center">{a.hps}</td>)}
              <td className="text-center text-amber-600 font-black">{classRecord.weights.qa}</td>
              <td className="text-center">100</td><td className="text-center">100</td>
            </tr>
            <tr className="bg-slate-100/80 border-b border-slate-200"><td colSpan={100} className="sticky-col px-6 py-1 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] border-r-2 border-slate-200 bg-slate-100/80">MALE LEARNERS</td></tr>
            {maleStudents.map((s, i) => <StudentRow key={s.id} student={s} index={i} genderIdx={i} />)}
            <tr className="bg-slate-100/80 border-b border-slate-200 border-t-2 border-slate-200"><td colSpan={100} className="sticky-col px-6 py-1 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] border-r-2 border-slate-200 bg-slate-100/80">FEMALE LEARNERS</td></tr>
            {femaleStudents.map((s, i) => <StudentRow key={s.id} student={s} index={i} genderIdx={i} />)}
          </tbody>
        </table>
      </div>

      {showAddActivity && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 relative overflow-hidden animate-in zoom-in duration-200">
            <div className={`absolute top-0 left-0 w-full h-2 ${showAddActivity === ComponentType.WW ? 'bg-blue-600' : showAddActivity === ComponentType.PT ? 'bg-emerald-600' : 'bg-amber-600'}`} />
            <h3 className="text-2xl font-black text-slate-900 mb-6">New {showAddActivity}</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Activity Identifier (e.g. Quiz 1)</label>
                <input 
                  type="text" autoFocus className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-slate-300 font-bold transition-all text-slate-800" 
                  value={newActivityName} onChange={e => setNewActivityName(e.target.value)} 
                  placeholder={showAddActivity === ComponentType.WW ? `WW${activitiesByType[ComponentType.WW].length + 1}` : showAddActivity === ComponentType.PT ? `PT${activitiesByType[ComponentType.PT].length + 1}` : 'Exam'}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Maximum Achievable Score (HPS)</label>
                <input 
                  type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-slate-300 font-bold transition-all text-slate-800" 
                  value={newActivityHps} onChange={e => setNewActivityHps(parseInt(e.target.value) || 0)} 
                />
              </div>
              <div className="flex gap-4 pt-2">
                <button onClick={() => setShowAddActivity(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold hover:bg-slate-200 transition-all">Cancel</button>
                <button 
                  onClick={() => {
                    const id = Math.random().toString(36).substr(2, 9);
                    const defaultName = showAddActivity === ComponentType.WW ? `WW${activitiesByType[ComponentType.WW].length + 1}` : showAddActivity === ComponentType.PT ? `PT${activitiesByType[ComponentType.PT].length + 1}` : 'QA';
                    updateClass({ ...classRecord, activities: [...classRecord.activities, { id, type: showAddActivity!, name: newActivityName || defaultName, hps: newActivityHps }] });
                    setShowAddActivity(null); setNewActivityName('');
                  }} 
                  className={`flex-[2] py-4 text-white rounded-2xl font-bold transition-all shadow-xl shadow-opacity-30 ${showAddActivity === ComponentType.WW ? 'bg-blue-600 shadow-blue-600' : showAddActivity === ComponentType.PT ? 'bg-emerald-600 shadow-emerald-600' : 'bg-amber-600 shadow-amber-600'}`}
                >
                  Confirm & Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassRecordTable;
