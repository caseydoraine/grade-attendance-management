import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { login } from './authController.js';
import { createTeacherAccount, getTeachers, createClass, getClasses, updateTeacher, deleteTeacher, bulkUploadStudents } from './adminController.js';
import { saveStudentGrade } from './gradeController.js';
import { authenticateToken } from './authMiddleware.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.post('/api/login', login);

// Protected Routes
app.get('/api/admin/teachers', authenticateToken, getTeachers);
app.get('/api/admin/classes', authenticateToken, getClasses);
app.post('/api/admin/create-teacher', authenticateToken, createTeacherAccount);
app.post('/api/admin/create-class', authenticateToken, createClass);
app.put('/api/admin/teachers/:teacherId', authenticateToken, updateTeacher);
app.delete('/api/admin/teachers/:teacherId', authenticateToken, deleteTeacher);
app.post('/api/admin/bulk-upload-students', authenticateToken, bulkUploadStudents);
app.post('/api/grades', authenticateToken, saveStudentGrade);

const DEFAULT_PORT = process.env.PORT || 5000;

const startServer = (port) => {
    const server = app.listen(port, () => {
        console.log(`🚀 Backend running on http://localhost:${port}`);
    });

    server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
            console.warn(`⚠️  Port ${port} is busy, trying ${parseInt(port) + 1}...`);
            startServer(parseInt(port) + 1);
        } else {
            console.error('❌ Server error:', error);
            process.exit(1);
        }
    });
};

startServer(DEFAULT_PORT);