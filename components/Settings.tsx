
import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, RefreshCw, FileText, Printer, Check } from 'lucide-react';
import { ClassRecord } from '../type';

interface SettingsProps {
  classRecord: ClassRecord;
  updateClass: (updated: ClassRecord) => void;
}

const Settings: React.FC<SettingsProps> = ({ classRecord, updateClass }) => {
  const [weights, setWeights] = useState(classRecord.weights);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    setWeights(classRecord.weights);
  }, [classRecord.id]);

  const total = weights.ww + weights.pt + weights.qa;
  const isValid = total === 100;

const handleSave = () => {
  if (!isValid) return;
  setSaveStatus('saving');
  
  // This sends the new weights back to your main App state
  updateClass({ ...classRecord, weights });

  setTimeout(() => {
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  }, 800);
};

  return (
    <div className="h-full overflow-y-auto px-8 py-10 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="mb-10">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Configuration</h2>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Class grading policy and export tools</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl p-10 space-y-12">
        <section>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Grading Weights</h3>
            {!isValid && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest ring-1 ring-red-100 animate-pulse">
                <AlertCircle size={14} /> 
                <span>Distribution Error: Total must be 100%</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <WeightSlider label="Written Works" value={weights.ww} onChange={v => setWeights({...weights, ww: v})} color="blue" />
            <WeightSlider label="Performance Tasks" value={weights.pt} onChange={v => setWeights({...weights, pt: v})} color="emerald" />
            <WeightSlider label="Quarterly Assessment" value={weights.qa} onChange={v => setWeights({...weights, qa: v})} color="amber" />
          </div>

          <div className="mt-10 p-8 bg-slate-50 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cumulative Total</p>
              <div className="flex items-baseline gap-2">
                <span className={`text-4xl font-black ${isValid ? 'text-blue-600' : 'text-red-600'}`}>{total}</span>
                <span className="text-slate-300 text-xl font-black">%</span>
              </div>
            </div>
            
            <button 
              disabled={!isValid || saveStatus !== 'idle'} 
              onClick={handleSave} 
              className={`
                px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center gap-3 transition-all
                ${isValid && saveStatus === 'idle' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 hover:bg-blue-700 hover:-translate-y-1' : ''}
                ${saveStatus === 'saving' ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : ''}
                ${saveStatus === 'saved' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/20' : ''}
                ${!isValid ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : ''}
              `}
            >
              {saveStatus === 'saving' && <RefreshCw size={18} className="animate-spin" />}
              {saveStatus === 'saved' && <Check size={18} />}
              {saveStatus === 'idle' && <Save size={18} />}
              <span>{saveStatus === 'saved' ? 'Settings Applied' : saveStatus === 'saving' ? 'Saving Config...' : 'Apply Weights'}</span>
            </button>
          </div>
        </section>

        <section className="pt-10 border-t border-slate-100">
          <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Data & Reporting</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ExportButton icon={<FileText size={20} />} label="Export to Excel" sublabel="Native DepEd Template (XLSX)" />
            <ExportButton icon={<Printer size={20} />} label="Print Grade Sheet" sublabel="High-Resolution PDF Export" />
          </div>
        </section>
      </div>
    </div>
  );
};

interface WeightSliderProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  color: 'blue' | 'emerald' | 'amber';
}
const WeightSlider = ({ label, value, onChange, color }: WeightSliderProps) => {
  const colors = {
    blue: 'text-blue-600 focus:ring-blue-500 bg-blue-50',
    emerald: 'text-emerald-600 focus:ring-emerald-500 bg-emerald-50',
    amber: 'text-amber-600 focus:ring-amber-500 bg-amber-50',
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
      </div>
      <div className="relative group">
        <input 
          type="number" value={value} 
          onChange={e => onChange(parseInt(e.target.value) || 0)}
          className={`w-full p-6 text-3xl font-black text-center rounded-3xl border-2 border-slate-100 outline-none transition-all ${colors[color as keyof typeof colors]} group-hover:border-slate-200`}
        />
        <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-200 text-2xl">%</span>
      </div>
      <input 
        type="range" min="0" max="100" value={value} 
        onChange={e => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
    </div>
  );
};

const ExportButton = ({ icon, label, sublabel }: any) => (
  <button className="flex items-center gap-5 p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-xl transition-all group text-left">
    <div className="bg-white p-4 rounded-2xl text-slate-400 group-hover:text-blue-600 shadow-sm group-hover:shadow-md transition-all">
      {icon}
    </div>
    <div>
      <p className="font-black text-slate-800 text-sm tracking-tight">{label}</p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">{sublabel}</p>
    </div>
  </button>
);

export default Settings;
