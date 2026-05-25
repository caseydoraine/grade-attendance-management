import React, { useState, useEffect } from 'react';
import { UserPlus, LogOut, ShieldCheck, Mail, Key, User, BookOpen, Users, FileUp, Download, Edit, Trash2, X } from 'lucide-react';
import axios from 'axios';
import { User as UserType } from '../type';
import { Subject as SubjectType } from '../type';
import { WEIGHTS } from '../gradeCalculator';

interface AdminDashboardProps {
  onLogout: () => void;
  user: UserType;
}

interface TeacherType {
  id: string;
  name: string;
  email: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, user }) => {
  const [activeTab, setActiveTab] = useState<'accounts' | 'classes'>('accounts');
  const [teacherData, setTeacherData] = useState({ name: '', email: '' });
  const [classData, setClassData] = useState({ title: '', teacherId: '', category: 'CORE', gradeLevel: 1, section: '', quarter: '1st Quarter', schoolYear: '2023-2024' });
  const [teachers, setTeachers] = useState<TeacherType[]>([]);
  const [classes, setClasses] = useState<SubjectType[]>([]);
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [generatedPass, setGeneratedPass] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [selectedClassForUpload, setSelectedClassForUpload] = useState<string>('');
  
  // Edit Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherType | null>(null);
  const [editTeacherData, setEditTeacherData] = useState({ name: '', email: '' });
  
  // Delete Modal States
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState<TeacherType | null>(null);

  // Fetch teachers
  const fetchTeachers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/teachers', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTeachers(res.data);
    } catch (err: any) {
      setStatus({ type: 'error', msg: 'Failed to fetch teachers' });
    }
  };

  // Fetch all classes for display
  const fetchClasses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/classes', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setClasses(res.data);
    } catch (err: any) {
      setStatus({ type: 'error', msg: 'Failed to fetch classes' });
    }
  };

  useEffect(() => {
    if (activeTab === 'accounts') {
      fetchTeachers();
    } else if (activeTab === 'classes') {
      fetchTeachers(); // For dropdown
      fetchClasses();
    }
  }, [activeTab]);

  // Handle teacher account creation
  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratedPass('');
    try {
      const res = await axios.post('http://localhost:5000/api/admin/create-teacher', teacherData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setGeneratedPass(res.data.generatedPassword);
      setStatus({ type: 'success', msg: 'Teacher account created successfully!' });
      setTeacherData({ name: '', email: '' });
      fetchTeachers();
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to create account' });
    }
  };

  // Handle teacher update
  const handleUpdateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    
    try {
      await axios.put(`http://localhost:5000/api/admin/teachers/${editingTeacher.id}`, editTeacherData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStatus({ type: 'success', msg: 'Teacher updated successfully!' });
      setShowEditModal(false);
      setEditingTeacher(null);
      fetchTeachers();
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to update teacher' });
    }
  };

  // Handle teacher delete
  const handleDeleteTeacher = async () => {
    if (!deletingTeacher) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/admin/teachers/${deletingTeacher.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStatus({ type: 'success', msg: 'Teacher deleted successfully!' });
      setShowDeleteModal(false);
      setDeletingTeacher(null);
      fetchTeachers();
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to delete teacher' });
    }
  };

  // Open edit modal
  const openEditModal = (teacher: TeacherType) => {
    setEditingTeacher(teacher);
    setEditTeacherData({ name: teacher.name, email: teacher.email });
    setShowEditModal(true);
  };

  // Open delete modal
  const openDeleteModal = (teacher: TeacherType) => {
    setDeletingTeacher(teacher);
    setShowDeleteModal(true);
  };

  // Handle class creation
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', msg: 'Creating class...' });
    try {
      const weights = WEIGHTS[classData.category as keyof typeof WEIGHTS];
      const classRes = await axios.post('http://localhost:5000/api/admin/create-class', {
        ...classData,
        weights: { ww: weights.ww * 100, pt: weights.pt * 100, qa: weights.qa * 100 }
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      // Handle CSV upload if file is selected
      if (csvFile) {
        await handleBulkUploadStudents(classRes.data.id);
      } else {
        setStatus({ type: 'success', msg: 'Class created successfully!' });
      }

      setClassData({ title: '', teacherId: '', category: 'CORE', gradeLevel: 1, section: '', quarter: '1st Quarter', schoolYear: '2023-2024' });
      setCsvFile(null);
      fetchClasses();
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to create class' });
    }
  };

  // Handle bulk student upload
  const handleBulkUploadStudents = async (subjectId: string) => {
    if (!csvFile) {
      setStatus({ type: 'error', msg: 'Please select a CSV file' });
      return;
    }

    try {
      const text = await csvFile.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        setStatus({ type: 'error', msg: 'CSV file must have a header and at least one student record' });
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const nameIndex = headers.indexOf('name');
      
      if (nameIndex === -1) {
        setStatus({ type: 'error', msg: 'CSV must have a "name" column' });
        return;
      }

      const students = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        return { name: values[nameIndex] };
      }).filter(s => s.name); // Remove empty names

      if (students.length === 0) {
        setStatus({ type: 'error', msg: 'No valid student records found in CSV' });
        return;
      }

      await axios.post('http://localhost:5000/api/admin/bulk-upload-students', 
        { subjectId, students },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      setStatus({ type: 'success', msg: `Class created and ${students.length} students uploaded successfully!` });
      setCsvFile(null);
    } catch (err: any) {
      console.error('CSV Upload Error:', err);
      setStatus({ type: 'error', msg: err.response?.data?.message || 'Failed to upload students' });
    }
  };

  // Handle CSV file selection
  const handleCSVFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
      setStatus({ type: 'success', msg: `CSV file selected: ${e.target.files[0].name}` });
    }
  };

  // Handle CSV template download
  const handleCSVTemplate = () => {
    const content = "name\nJuan Dela Cruz\nMaria Clara\nJose Santos";
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-slate-900 text-white p-6 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-blue-400" size={28} />
          <div>
            <h1 className="font-black text-xl tracking-tight">Admin Console</h1>
            <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">System Management</p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 bg-slate-800 hover:bg-red-600/20 hover:text-red-400 px-4 py-2 rounded-xl transition-all font-bold text-sm">
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div className="bg-white border-b border-slate-200 px-8 py-2 flex gap-4">
        <button onClick={() => setActiveTab('accounts')} className={`px-4 py-3 text-sm font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'accounts' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400'}`}>Accounts</button>
        <button onClick={() => setActiveTab('classes')} className={`px-4 py-3 text-sm font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === 'classes' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400'}`}>Classes</button>
      </div>

      <main className="flex-1 p-8 max-w-6xl mx-auto w-full">
        {status.msg && (
          <div className={`mb-6 p-4 rounded-2xl font-bold text-sm ${
            status.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
            status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
            'bg-blue-50 text-blue-700 border border-blue-200'
          }`}>
            {status.msg}
          </div>
        )}

        {activeTab === 'accounts' && (
          <div className="space-y-8">
            {/* Teacher Registration Form */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-slate-200 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-3xl font-black text-slate-900 mb-6">Teacher Registration</h2>
              <form onSubmit={handleCreateTeacher} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input type="text" required className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" 
                    value={teacherData.name} onChange={e => setTeacherData({...teacherData, name: e.target.value})} placeholder="Full Name" />
                  <input type="email" required className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" 
                    value={teacherData.email} onChange={e => setTeacherData({...teacherData, email: e.target.value})} placeholder="Email Address" />
                </div>
                <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:bg-blue-700 transition-all">Create Account & Generate Password</button>
              </form>
              {generatedPass && (
                <div className="mt-8 p-6 bg-emerald-50 border-2 border-dashed border-emerald-200 rounded-3xl text-center">
                  <p className="text-emerald-800 font-bold text-sm uppercase tracking-widest mb-2">Temporary Password Generated</p>
                  <code className="text-3xl font-black text-emerald-600">{generatedPass}</code>
                  <p className="text-emerald-500 text-xs mt-2 italic font-medium">Please provide this code to the teacher. It will not be shown again.</p>
                </div>
              )}
            </div>

            {/* Teachers List */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-slate-200 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-3xl font-black text-slate-900 mb-6">Teacher Accounts</h2>
              {teachers.length === 0 ? (
                <p className="text-slate-500 italic">No teachers registered yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {teachers.map((teacher) => (
                        <tr key={teacher.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{teacher.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{teacher.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                            <button onClick={() => openEditModal(teacher)} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all font-bold text-xs">
                              <Edit size={14} /> Edit
                            </button>
                            <button onClick={() => openDeleteModal(teacher)} className="inline-flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all font-bold text-xs">
                              <Trash2 size={14} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'classes' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 space-y-8">
            {/* Class Creation Form */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-slate-200">
              <h2 className="text-3xl font-black text-slate-900 mb-6">Create New Class</h2>
              <form onSubmit={handleCreateClass} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input type="text" required placeholder="Subject Name (e.g. Mathematics)" className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" 
                    value={classData.title} onChange={e => setClassData({...classData, title: e.target.value})} />
                  <select required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold text-slate-800"
                    value={classData.teacherId} onChange={e => setClassData({...classData, teacherId: e.target.value})}>
                    <option value="" disabled>Select Teacher</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <input type="text" required placeholder="Section" className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" 
                    value={classData.section} onChange={e => setClassData({...classData, section: e.target.value})} />
                  <input type="number" required placeholder="Grade Level" className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" 
                    value={isNaN(classData.gradeLevel) ? '' : classData.gradeLevel} 
                    onChange={e => setClassData({...classData, gradeLevel: parseInt(e.target.value) || 1})} />
                  <select required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold"
                    value={classData.category} onChange={e => setClassData({...classData, category: e.target.value})}>
                    <option value="CORE">Core (30/50/20)</option>
                    <option value="SCIENCE_MATH">Science/Math (40/40/20)</option>
                    <option value="MAPEH_TLE_EPP">MAPEH/TLE/EPP (20/60/20)</option>
                  </select>
                  <select required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold"
                    value={classData.quarter} onChange={e => setClassData({...classData, quarter: e.target.value})}>
                    <option value="1st Quarter">1st Quarter</option>
                    <option value="2nd Quarter">2nd Quarter</option>
                    <option value="3rd Quarter">3rd Quarter</option>
                    <option value="4th Quarter">4th Quarter</option>
                  </select>
                </div>

                {/* CSV Upload Section */}
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Bulk Student Upload (Optional)</h3>
                      <p className="text-sm text-slate-500 mt-1">Upload a CSV file with student names to create students during class creation.</p>
                    </div>
                    <button type="button" onClick={handleCSVTemplate} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-all text-xs">
                      <Download size={14} /> Template
                    </button>
                  </div>
                  <div className="space-y-3">
                    <input type="file" accept=".csv" onChange={handleCSVFileChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg font-medium text-sm file:bg-blue-600 file:text-white file:px-4 file:py-2 file:rounded-lg file:border-0 file:font-bold file:cursor-pointer hover:file:bg-blue-700" />
                    {csvFile && (
                      <p className="text-sm text-emerald-600 font-medium">✓ Selected: {csvFile.name}</p>
                    )}
                  </div>
                </div>

                <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase text-sm shadow-xl hover:bg-blue-700 transition-all">Create Class & Upload Students</button>
              </form>
            </div>

            {/* Existing Classes */}
            <div className="bg-white rounded-[2.5rem] shadow-xl p-10 border border-slate-200">
              <h2 className="text-3xl font-black text-slate-900 mb-6">Existing Classes</h2>
              {classes.length === 0 ? (
                <p className="text-slate-500 italic">No classes created yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Subject</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Teacher</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Grade/Section</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-black text-slate-500 uppercase tracking-wider">Quarter</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {classes.map((cls: any) => (
                        <tr key={cls.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{cls.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{cls.teacher.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Grade {cls.gradeLevel} - {cls.section}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{cls.category}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{cls.quarter}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Edit Teacher Modal */}
      {showEditModal && editingTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 max-w-md w-full animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-slate-900">Edit Teacher</h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-all">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateTeacher} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Name</label>
                <input type="text" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg font-medium" 
                  value={editTeacherData.name} onChange={e => setEditTeacherData({...editTeacherData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-widest mb-2">Email</label>
                <input type="email" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg font-medium" 
                  value={editTeacherData.email} onChange={e => setEditTeacherData({...editTeacherData, email: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-all">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Teacher Modal */}
      {showDeleteModal && deletingTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 max-w-md w-full animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-2xl font-black text-slate-900 mb-4">Confirm Delete</h3>
            <p className="text-slate-600 mb-6">Are you sure you want to delete <strong>{deletingTeacher.name}</strong>? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-all">
                Cancel
              </button>
              <button onClick={handleDeleteTeacher} className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-all">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;