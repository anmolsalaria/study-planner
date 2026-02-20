/**
 * AI Controller
 * Handles AI-powered study plan generation (mock implementation)
 */

const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Generate AI-powered study plan (Mock)
 * @route   POST /api/ai/generate-plan
 * @access  Private
 */
const generatePlan = asyncHandler(async (req, res) => {
  const { subjects, hoursPerDay, examDate } = req.body;

  // Validate required fields
  if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
    res.status(400);
    throw new Error('Please provide an array of subjects');
  }

  if (!hoursPerDay || hoursPerDay < 1 || hoursPerDay > 12) {
    res.status(400);
    throw new Error('Please provide hours per day (1-12)');
  }

  if (!examDate) {
    res.status(400);
    throw new Error('Please provide an exam date');
  }

  const exam = new Date(examDate);
  const today = new Date();
  
  if (exam <= today) {
    res.status(400);
    throw new Error('Exam date must be in the future');
  }

  // Calculate days until exam
  const daysUntilExam = Math.ceil((exam - today) / (1000 * 60 * 60 * 24));
  const totalHours = daysUntilExam * hoursPerDay;
  const hoursPerSubject = Math.round(totalHours / subjects.length);

  // Generate mock study plan
  const studyPlan = subjects.map((subject, index) => {
    // Assign priority based on order (first subjects = higher priority)
    const priority = index < subjects.length / 3 ? 'high' 
      : index < (subjects.length * 2) / 3 ? 'medium' 
      : 'low';

    // Calculate recommended daily hours
    const dailyHours = Math.round((hoursPerDay / subjects.length) * 10) / 10;

    // Generate weekly schedule
    const weeklySchedule = generateWeeklySchedule(subject, dailyHours);

    // Generate milestones
    const milestones = generateMilestones(subject, daysUntilExam);

    // Generate recommended resources
    const resources = generateResources(subject);

    // Generate study tips
    const tips = generateStudyTips(subject);

    return {
      subject,
      priority,
      totalHoursAllocated: hoursPerSubject,
      dailyTargetHours: dailyHours,
      weeklySchedule,
      milestones,
      resources,
      tips,
    };
  });

  // Generate overall recommendations
  const recommendations = {
    totalStudyDays: daysUntilExam,
    totalStudyHours: totalHours,
    averageHoursPerSubject: hoursPerSubject,
    suggestedBreaks: {
      pomodoroSessions: Math.round(hoursPerDay * 60 / 25),
      shortBreaks: Math.round(hoursPerDay * 60 / 30),
      longBreaks: Math.round(hoursPerDay / 2),
    },
    weeklyReviewDay: 'Sunday',
    generalTips: [
      'Start with difficult subjects when your energy is highest',
      'Use active recall techniques instead of passive reading',
      'Take regular breaks to maintain focus (Pomodoro technique)',
      'Review completed topics every weekend',
      'Get adequate sleep (7-8 hours) for better retention',
      'Stay hydrated and take short walks between sessions',
    ],
  };

  res.status(200).json({
    success: true,
    message: 'AI study plan generated successfully',
    plan: {
      examDate: exam.toISOString(),
      daysRemaining: daysUntilExam,
      hoursPerDay,
      subjects: studyPlan,
      recommendations,
      generatedAt: new Date().toISOString(),
      disclaimer: 'This is an AI-generated plan. Adjust based on your personal learning pace and preferences.',
    },
  });
});

/**
 * Generate weekly schedule for a subject
 * @param {String} subject - Subject name
 * @param {Number} dailyHours - Daily hours allocated
 * @returns {Object} - Weekly schedule
 */
function generateWeeklySchedule(subject, dailyHours) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const schedule = {};

  days.forEach((day, index) => {
    if (day === 'Sunday') {
      // Sunday is review day
      schedule[day] = {
        hours: Math.round(dailyHours * 0.5 * 10) / 10,
        activity: 'Review & Practice',
        focus: 'Revision of weekly topics',
      };
    } else if (index % 2 === 0) {
      // Even days - new content
      schedule[day] = {
        hours: dailyHours,
        activity: 'Learn New Concepts',
        focus: `${subject} - New Topics`,
      };
    } else {
      // Odd days - practice
      schedule[day] = {
        hours: dailyHours,
        activity: 'Practice & Problems',
        focus: `${subject} - Problem Solving`,
      };
    }
  });

  return schedule;
}

/**
 * Generate milestones for a subject
 * @param {String} subject - Subject name
 * @param {Number} daysUntilExam - Days until exam
 * @returns {Array} - Array of milestones
 */
function generateMilestones(subject, daysUntilExam) {
  const milestones = [];
  const interval = Math.floor(daysUntilExam / 4);

  const phases = [
    { name: 'Foundation', description: 'Cover basic concepts and fundamentals' },
    { name: 'Deep Dive', description: 'Advanced topics and complex problems' },
    { name: 'Practice', description: 'Mock tests and problem-solving' },
    { name: 'Final Review', description: 'Revision and weak area focus' },
  ];

  phases.forEach((phase, index) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + interval * (index + 1));

    milestones.push({
      phase: phase.name,
      description: `${subject} - ${phase.description}`,
      targetDate: targetDate.toISOString().split('T')[0],
      weekNumber: index + 1,
    });
  });

  return milestones;
}

/**
 * Generate recommended resources for a subject
 * @param {String} subject - Subject name
 * @returns {Object} - Recommended resources
 */
function generateResources(subject) {
  return {
    textbooks: [
      `${subject} Fundamentals - Standard Reference`,
      `Advanced ${subject} - Comprehensive Guide`,
    ],
    onlineResources: [
      'Khan Academy',
      'Coursera',
      'YouTube educational channels',
      'MIT OpenCourseWare',
    ],
    practiceResources: [
      'Previous year question papers',
      'Online practice tests',
      'Flashcard apps (Anki, Quizlet)',
    ],
  };
}

/**
 * Generate study tips for a subject
 * @param {String} subject - Subject name
 * @returns {Array} - Study tips
 */
function generateStudyTips(subject) {
  return [
    `Create summary notes for each ${subject} chapter`,
    'Use mind maps to connect related concepts',
    'Teach concepts to others (or explain out loud)',
    'Practice with timed mock tests regularly',
    `Focus on understanding core ${subject} principles`,
    'Create flashcards for key formulas and definitions',
  ];
}

module.exports = {
  generatePlan,
};
