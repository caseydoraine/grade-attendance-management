import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const createTeacherAccount = async (req, res) => {
    try {
        // 1. Verify if the requester is an Admin
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }

        const { email, name } = req.body;

        // Automatically generate a unique 8-character hex password
        const password = crypto.randomBytes(4).toString('hex');
        // 2. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create the Teacher account
        const newTeacher = await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
                role: 'TEACHER'
            }
        });

        res.status(201).json({ 
            message: "Teacher account created successfully", 
            teacherId: newTeacher.id,
            generatedPassword: password // Return to admin once for distribution
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getTeachers = async (req, res) => {
    try {
        const teachers = await prisma.user.findMany({
            where: { role: 'TEACHER' },
            select: { id: true, name: true, email: true }
        });
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getClasses = async (req, res) => {
    try {
        const isTeacher = req.user.role === 'TEACHER';
        const isAdmin = req.user.role === 'ADMIN';

        if (!isAdmin && !isTeacher) return res.status(403).json({ message: "Access denied." });

        const classes = await prisma.subject.findMany({
            where: isTeacher ? { teacherId: req.user.id } : {},
            include: { teacher: { select: { name: true } } }
        });
        res.json(classes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createClass = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Only admins can create classes." });
        }

        const { title, category, teacherId, gradeLevel, section, quarter, schoolYear, weights } = req.body;
        
        // Basic validation
        if (!title || !category || !teacherId || !gradeLevel || !section || !quarter || !schoolYear || !weights) {
            return res.status(400).json({ message: "All class fields are required." });
        }
        if (gradeLevel < 1 || gradeLevel > 12) { // Assuming K-12
            return res.status(400).json({ message: "Grade level must be between 1 and 12." });
        }

        // Verify teacher exists
        const teacher = await prisma.user.findUnique({
            where: { id: teacherId }
        });
        
        if (!teacher) {
            return res.status(400).json({ message: "Teacher not found. Please select a valid teacher." });
        }


        // Validate weights object
        if (!weights || typeof weights.ww !== 'number' || typeof weights.pt !== 'number' || typeof weights.qa !== 'number') {
            return res.status(400).json({ message: "Invalid weights format. Must include ww, pt, and qa as numbers." });
        }

        // Verify weights sum to 100
        const weightSum = weights.ww + weights.pt + weights.qa;
        if (Math.abs(weightSum - 100) > 0.01) {
            return res.status(400).json({ message: `Weights must sum to 100. Current sum: ${weightSum}` });
        }

        const newSubject = await prisma.subject.create({
            data: {
                title,
                category,
                teacherId,
                gradeLevel: parseInt(gradeLevel),
                section,
                quarter,
                schoolYear,
                wwWeight: weights.ww,
                ptWeight: weights.pt,
                qaWeight: weights.qa
            }
        });
        res.status(201).json(newSubject);
    } catch (error) {
        console.error('Error creating class:', error);
        res.status(500).json({ message: "Failed to create class", error: error.message });
    }
};

export const updateTeacher = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }

        const { teacherId } = req.params;
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: "Name and email are required." });
        }

        // Check if email is already used by another teacher
        const existingTeacher = await prisma.user.findUnique({
            where: { email }
        });

        if (existingTeacher && existingTeacher.id !== teacherId) {
            return res.status(400).json({ message: "Email is already in use." });
        }

        const updatedTeacher = await prisma.user.update({
            where: { id: teacherId },
            data: { name, email }
        });

        res.json({ message: "Teacher updated successfully", teacher: updatedTeacher });
    } catch (error) {
        console.error('Error updating teacher:', error);
        res.status(500).json({ message: "Failed to update teacher", error: error.message });
    }
};

export const deleteTeacher = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }

        const { teacherId } = req.params;

        // Check if teacher has any classes assigned
        const classCount = await prisma.subject.count({
            where: { teacherId }
        });

        if (classCount > 0) {
            return res.status(400).json({ message: "Cannot delete teacher with assigned classes. Please reassign or delete the classes first." });
        }

        await prisma.user.delete({
            where: { id: teacherId }
        });

        res.json({ message: "Teacher deleted successfully" });
    } catch (error) {
        console.error('Error deleting teacher:', error);
        res.status(500).json({ message: "Failed to delete teacher", error: error.message });
    }
};

export const bulkUploadStudents = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }

        const { subjectId, students } = req.body;

        if (!subjectId || !Array.isArray(students) || students.length === 0) {
            return res.status(400).json({ message: "SubjectId and students array are required." });
        }

        // Verify subject exists
        const subject = await prisma.subject.findUnique({
            where: { id: subjectId }
        });

        if (!subject) {
            return res.status(400).json({ message: "Subject not found." });
        }

        const studentsData = students.map(student => ({
            studentName: student.name,
            subjectId,
            writtenWork: 0,
            perfTask: 0,
            quarterlyExam: 0,
            initialGrade: 0,
            finalGrade: 0
        }));

        const result = await prisma.grade.createMany({
            data: studentsData
        });

        res.status(201).json({ 
            message: `${result.count} students uploaded successfully`,
            count: result.count
        });
    } catch (error) {
        console.error('Error uploading students:', error);
        res.status(500).json({ message: "Failed to upload students", error: error.message });
    }
};