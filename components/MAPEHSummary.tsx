
import React, { useMemo } from 'react';
import { ClassRecord, ComponentType } from '../type';
import { transmute, getDescriptor } from '../gradeCalculator';

interface MAPEHSummaryProps {
  mainClass: ClassRecord;
  allClasses: ClassRecord[];
}

const MAPEHSummary: React.FC<MAPEHSummaryProps> = ({ mainClass, allClasses }) => {
  const subSubjects = useMemo(() => {
    if (!mainClass.subSubjects) return null;
    return {
      Music: allClasses.find(c => c.id === mainClass.subSubjects?.Music),
      Arts: allClasses.find(c => c.id === mainClass.subSubjects?.Arts),
      PE: allClasses.find(c => c.id === mainClass.subSubjects?.PE),
      Health: allClasses.find(c => c.id === mainClass.subSubjects?.Health),
    };
  }, [mainClass, allClasses]);

  const calculateSubGrade = (subClass: ClassRecord | undefined, studentId: string) => {
    if (!subClass) return 0;
    const getComponentPS = (type: ComponentType) => {
      const typeActivities = subClass.activities.filter((a: typeof subClass.activities[number]) => a.type === type);
      if (typeActivities.length === 0) return 0;
      let tp = 0; let thps = 0;
      typeActivities.forEach((a: typeof subClass.activities[number]) => {
        const score = subClass.scores.find((s: typeof subClass.scores[number]) => s.studentId === studentId && s.activityId === a.id)?.score || 0;
        tp += score; thps += a.hps;
      });
      return thps > 0 ? (tp / thps) * 100 : 0;
    };
    const wwPs = getComponentPS(ComponentType.WW);
    const ptPs = getComponentPS(ComponentType.PT);
    const qaPs = getComponentPS(ComponentType.QA);
    const initial = (wwPs * subClass.weights.ww / 100) + (ptPs * subClass.weights.pt / 100) + (qaPs * subClass.weights.qa / 100);
    return transmute(initial);
  };

  const students = useMemo(() => {
    return [...mainClass.students].sort((a, b) => {
      if (a.gender !== b.gender) return a.gender === 'MALE' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [mainClass.students]);

  return (
    <div className="h-full overflow-y-auto px-8 py-10 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden flex flex-col">
        <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Consolidated MAPEH Grades</h2>
            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Weighted averages from all four components</p>
          </div>
          <div className="flex gap-2">
            <span className="bg-blue-600 w-3 h-3 rounded-full" title="Music" />
            <span className="bg-purple-600 w-3 h-3 rounded-full" title="Arts" />
            <span className="bg-emerald-600 w-3 h-3 rounded-full" title="PE" />
            <span className="bg-rose-600 w-3 h-3 rounded-full" title="Health" />
          </div>
        </div>
        
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="px-8 py-5 text-xs font-black uppercase tracking-widest sticky-col z-20">Learner's Name</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center border-l border-slate-800 text-blue-400">Music</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center border-l border-slate-800 text-purple-400">Arts</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center border-l border-slate-800 text-emerald-400">P.E.</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-center border-l border-slate-800 text-rose-400">Health</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center border-l-2 border-slate-700 bg-slate-800">Final Avg</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-center bg-blue-700">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s, idx) => {
                const music = calculateSubGrade(subSubjects?.Music, s.id);
                const arts = calculateSubGrade(subSubjects?.Arts, s.id);
                const pe = calculateSubGrade(subSubjects?.PE, s.id);
                const health = calculateSubGrade(subSubjects?.Health, s.id);
                const avg = (music + arts + pe + health) / 4;
                const final = Math.round(avg);
                const desc = getDescriptor(final);
                
                return (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-4 sticky-col group-hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${s.gender === 'MALE' ? 'bg-blue-400' : 'bg-rose-400'}`} />
                        <span className="font-bold text-slate-800 text-sm whitespace-nowrap">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center font-bold text-slate-600 border-l border-slate-50">{music}</td>
                    <td className="px-4 py-4 text-center font-bold text-slate-600 border-l border-slate-50">{arts}</td>
                    <td className="px-4 py-4 text-center font-bold text-slate-600 border-l border-slate-50">{pe}</td>
                    <td className="px-4 py-4 text-center font-bold text-slate-600 border-l border-slate-50">{health}</td>
                    <td className="px-6 py-4 text-center border-l-2 border-slate-100 bg-slate-50/50">
                      <span className={`text-lg font-black ${final >= 75 ? 'text-blue-600' : 'text-red-600'}`}>{final}</span>
                    </td>
                    <td className="px-8 py-4 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${final >= 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {desc}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MAPEHSummary;
