
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, 
  Table as TableIcon, 
  Calendar, 
  Settings as SettingsIcon,
  BarChart3,
  Music,
  Palette,
  Heart,
  Activity as PEIcon
} from 'lucide-react';
// Update the import path if your types are in a different location, for example:
import { ClassRecord } from '../type';
// Or, if you don't have a types folder, define the ClassRecord type here as a temporary fix:
// type ClassRecord = { /* define the shape here */ };
import StudentList from './StudentList';
import ClassRecordTable from './ClassRecordTable';
import Settings from './Settings';
import MAPEHSummary from './MAPEHSummary';
import AttendanceTable from './AttendanceTable';

interface ClassDetailProps {
  classRecord: ClassRecord;
  updateClass: (updated: ClassRecord) => void;
  deleteClass: (id: string) => void;
  allClasses: ClassRecord[];
}

const ClassDetail: React.FC<ClassDetailProps> = ({ classRecord, updateClass, deleteClass, allClasses }) => {
  const [activeTab, setActiveTab] = useState<'record' | 'attendance' | 'students' | 'settings' | 'mapeh-summary'>('record');
  const [selectedSubSubject, setSelectedSubSubject] = useState<string | null>(null);

  useEffect(() => {
    if (classRecord.isMAPEH && activeTab === 'record' && !selectedSubSubject) {
      setSelectedSubSubject('Music');
    }
  }, [classRecord.id, classRecord.isMAPEH, activeTab, selectedSubSubject]);

  const subSubjectsMap = useMemo(() => {
    if (!classRecord.isMAPEH || !classRecord.subSubjects) return null;
    return {
      Music: allClasses.find(c => c.id === classRecord.subSubjects?.Music),
      Arts: allClasses.find(c => c.id === classRecord.subSubjects?.Arts),
      PE: allClasses.find(c => c.id === classRecord.subSubjects?.PE),
      Health: allClasses.find(c => c.id === classRecord.subSubjects?.Health),
    };
  }, [classRecord, allClasses]);

  const currentViewingRecord = useMemo(() => {
    if (classRecord.isMAPEH && selectedSubSubject) {
      return subSubjectsMap?.[selectedSubSubject as keyof typeof subSubjectsMap] || classRecord;
    }
    return classRecord;
  }, [classRecord, selectedSubSubject, subSubjectsMap]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 overflow-hidden">
      {/* Detail Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{classRecord.subject}</h2>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
              {classRecord.quarter}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-tighter">
            Grade {classRecord.gradeLevel} - {classRecord.section} <span className="mx-1 text-slate-300">•</span> SY {classRecord.schoolYear}
          </p>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl overflow-x-auto no-scrollbar">
          <TabButton 
            active={activeTab === 'record'} 
            onClick={() => setActiveTab('record')} 
            icon={<TableIcon size={18} />} 
            label={classRecord.isMAPEH ? "Score Entry" : "Class Record"} 
          />
          {classRecord.isMAPEH && (
            <TabButton 
              active={activeTab === 'mapeh-summary'} 
              onClick={() => setActiveTab('mapeh-summary')} 
              icon={<BarChart3 size={18} />} 
              label="MAPEH Summary" 
            />
          )}
          <TabButton 
            active={activeTab === 'attendance'} 
            onClick={() => setActiveTab('attendance')} 
            icon={<Calendar size={18} />} 
            label="Attendance" 
          />
          <TabButton 
            active={activeTab === 'students'} 
            onClick={() => setActiveTab('students')} 
            icon={<Users size={18} />} 
            label="Learners" 
          />
          <TabButton 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            icon={<SettingsIcon size={18} />} 
            label="Settings" 
          />
        </nav>
      </div>

      {/* MAPEH Component Navigation */}
      {classRecord.isMAPEH && activeTab === 'record' && (
        <div className="bg-white px-8 py-3 border-b border-slate-200 flex items-center gap-4 flex-shrink-0">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">Component:</span>
          <div className="flex items-center gap-2">
            <SubTabButton 
              active={selectedSubSubject === 'Music'} 
              onClick={() => setSelectedSubSubject('Music')} 
              icon={<Music size={14} />} 
              label="Music" 
              colorClass="music"
            />
            <SubTabButton 
              active={selectedSubSubject === 'Arts'} 
              onClick={() => setSelectedSubSubject('Arts')} 
              icon={<Palette size={14} />} 
              label="Arts" 
              colorClass="arts"
            />
            <SubTabButton 
              active={selectedSubSubject === 'PE'} 
              onClick={() => setSelectedSubSubject('PE')} 
              icon={<PEIcon size={14} />} 
              label="P.E." 
              colorClass="pe"
            />
            <SubTabButton 
              active={selectedSubSubject === 'Health'} 
              onClick={() => setSelectedSubSubject('Health')} 
              icon={<Heart size={14} />} 
              label="Health" 
              colorClass="health"
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'record' && (
          <ClassRecordTable 
            classRecord={currentViewingRecord} 
            updateClass={updateClass} 
          />
        )}
        {activeTab === 'mapeh-summary' && classRecord.isMAPEH && (
          <MAPEHSummary 
            mainClass={classRecord} 
            allClasses={allClasses} 
          />
        )}
        {activeTab === 'attendance' && (
          <AttendanceTable 
            classRecord={classRecord} 
            updateClass={updateClass} 
          />
        )}
        {activeTab === 'students' && (
          <StudentList 
            classRecord={classRecord} 
            updateClass={updateClass} 
          />
        )}
        {activeTab === 'settings' && (
          <Settings 
            classRecord={classRecord} 
            updateClass={updateClass} 
          />
        )}
      </div>
    </div>
  );
};

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
      active 
        ? 'bg-white text-blue-600 shadow-sm' 
        : 'text-slate-500 hover:text-slate-800'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const SubTabButton = ({ active, onClick, icon, label, colorClass }: any) => {
  const activeStyles = {
    music: 'bg-blue-600 text-white shadow-blue-600/20',
    arts: 'bg-purple-600 text-white shadow-purple-600/20',
    pe: 'bg-emerald-600 text-white shadow-emerald-600/20',
    health: 'bg-rose-600 text-white shadow-rose-600/20',
  };

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black transition-all border ${
        active 
          ? `${activeStyles[colorClass as keyof typeof activeStyles]} shadow-lg border-transparent` 
          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

export default ClassDetail;
