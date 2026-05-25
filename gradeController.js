import { calculateFinalGrade, WEIGHTS } from './gradeCalculator.js';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export const saveStudentGrade = async (req, res) => {
    const { studentName, writtenWork, perfTask, quarterlyExam, subjectId } = req.body;

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) return res.status(404).json({ message: "Class not found" });

    // Convert DB weights (0-100) to decimals (0-1)
    const weights = {
        ww: subject.wwWeight / 100,
        pt: subject.ptWeight / 100,
        qa: subject.qaWeight / 100
    };

    const initialGrade = (writtenWork * weights.ww) + (perfTask * weights.pt) + (quarterlyExam * weights.qa);
    const finalGrade = calculateFinalGrade({ writtenWork, perfTask, quarterlyExam }, weights);

    const grade = await prisma.grade.create({
        data: {
            studentName,
            writtenWork,
            perfTask,
            quarterlyExam,
            initialGrade,
            finalGrade,
            subjectId
        }
    });

    res.json(grade);
};