/**
 * AI Planner Page
 * AI-powered study plan generator
 */

import { useState } from 'react';
import aiService from '../../services/aiService';
import {
  Sparkles,
  Plus,
  X,
  Calendar,
  Clock,
  BookOpen,
  Target,
  ChevronRight,
  Download,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardBody } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import './AIPlanner.css';

const AIPlanner = () => {
  const [formData, setFormData] = useState({
    subjects: [''],
    hoursPerDay: '',
    examDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [errors, setErrors] = useState({});

  const handleSubjectChange = (index, value) => {
    const newSubjects = [...formData.subjects];
    newSubjects[index] = value;
    setFormData((prev) => ({ ...prev, subjects: newSubjects }));
  };

  const addSubject = () => {
    if (formData.subjects.length < 10) {
      setFormData((prev) => ({
        ...prev,
        subjects: [...prev.subjects, ''],
      }));
    }
  };

  const removeSubject = (index) => {
    if (formData.subjects.length > 1) {
      const newSubjects = formData.subjects.filter((_, i) => i !== index);
      setFormData((prev) => ({ ...prev, subjects: newSubjects }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    const validSubjects = formData.subjects.filter((s) => s.trim());
    if (validSubjects.length === 0) {
      newErrors.subjects = 'Add at least one subject';
    }

    if (!formData.hoursPerDay) {
      newErrors.hoursPerDay = 'Hours per day is required';
    } else {
      const hours = parseFloat(formData.hoursPerDay);
      if (hours < 1 || hours > 12) {
        newErrors.hoursPerDay = 'Must be between 1 and 12 hours';
      }
    }

    if (!formData.examDate) {
      newErrors.examDate = 'Exam date is required';
    } else if (new Date(formData.examDate) <= new Date()) {
      newErrors.examDate = 'Exam date must be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      const response = await aiService.generatePlan({
        subjects: formData.subjects.filter((s) => s.trim()),
        hoursPerDay: parseFloat(formData.hoursPerDay),
        examDate: formData.examDate,
      });

      setGeneratedPlan(response.plan);
      toast.success('Study plan generated! 🎉');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate plan';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      subjects: [''],
      hoursPerDay: '',
      examDate: '',
    });
    setGeneratedPlan(null);
    setErrors({});
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#dc2626';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="ai-planner-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-icon">
          <Sparkles size={32} />
        </div>
        <h1>AI Study Planner</h1>
        <p>Generate a personalized study plan powered by AI</p>
      </div>

      {!generatedPlan ? (
        // Input Form
        <Card className="planner-form-card">
          <CardBody>
            <form onSubmit={handleGenerate}>
              {/* Subjects */}
              <div className="form-section">
                <label className="section-label">
                  <BookOpen size={18} />
                  Subjects to Study
                </label>
                <div className="subjects-list">
                  {formData.subjects.map((subject, index) => (
                    <div key={index} className="subject-input-row">
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => handleSubjectChange(index, e.target.value)}
                        placeholder={`Subject ${index + 1}`}
                        className="subject-input"
                      />
                      {formData.subjects.length > 1 && (
                        <button
                          type="button"
                          className="remove-subject-btn"
                          onClick={() => removeSubject(index)}
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {errors.subjects && (
                  <span className="error-text">{errors.subjects}</span>
                )}
                {formData.subjects.length < 10 && (
                  <button
                    type="button"
                    className="add-subject-btn"
                    onClick={addSubject}
                  >
                    <Plus size={18} />
                    Add Another Subject
                  </button>
                )}
              </div>

              {/* Hours Per Day */}
              <div className="form-section">
                <Input
                  label={
                    <span className="section-label inline">
                      <Clock size={18} />
                      Hours Available Per Day
                    </span>
                  }
                  type="number"
                  name="hoursPerDay"
                  value={formData.hoursPerDay}
                  onChange={handleChange}
                  placeholder="e.g., 4"
                  min="1"
                  max="12"
                  error={errors.hoursPerDay}
                  required
                />
              </div>

              {/* Exam Date */}
              <div className="form-section">
                <Input
                  label={
                    <span className="section-label inline">
                      <Calendar size={18} />
                      Exam Date
                    </span>
                  }
                  type="date"
                  name="examDate"
                  value={formData.examDate}
                  onChange={handleChange}
                  error={errors.examDate}
                  required
                />
              </div>

              <Button
                type="submit"
                size="large"
                fullWidth
                loading={loading}
                className="generate-btn"
              >
                <Sparkles size={20} />
                Generate Study Plan
              </Button>
            </form>
          </CardBody>
        </Card>
      ) : (
        // Generated Plan
        <div className="generated-plan">
          {/* Plan Overview */}
          <Card className="plan-overview-card">
            <CardBody>
              <div className="plan-overview">
                <div className="overview-stat">
                  <Calendar size={24} />
                  <div>
                    <span className="stat-value">{generatedPlan.daysRemaining}</span>
                    <span className="stat-label">Days Until Exam</span>
                  </div>
                </div>
                <div className="overview-stat">
                  <Clock size={24} />
                  <div>
                    <span className="stat-value">{generatedPlan.hoursPerDay}h</span>
                    <span className="stat-label">Hours/Day</span>
                  </div>
                </div>
                <div className="overview-stat">
                  <BookOpen size={24} />
                  <div>
                    <span className="stat-value">{generatedPlan.subjects.length}</span>
                    <span className="stat-label">Subjects</span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Subject Plans */}
          <div className="subject-plans">
            {generatedPlan.subjects.map((subject, index) => (
              <Card key={index} className="subject-plan-card">
                <CardBody>
                  <div className="subject-header">
                    <h3>{subject.subject}</h3>
                    <span
                      className="priority-tag"
                      style={{
                        background: `${getPriorityColor(subject.priority)}20`,
                        color: getPriorityColor(subject.priority),
                      }}
                    >
                      {subject.priority} priority
                    </span>
                  </div>

                  <div className="subject-stats">
                    <div className="subject-stat">
                      <Clock size={16} />
                      <span>{subject.dailyTargetHours}h/day</span>
                    </div>
                    <div className="subject-stat">
                      <Target size={16} />
                      <span>{subject.totalHoursAllocated}h total</span>
                    </div>
                  </div>

                  {/* Milestones */}
                  <div className="milestones">
                    <h4>Milestones</h4>
                    <div className="milestone-list">
                      {subject.milestones.map((milestone, mIndex) => (
                        <div key={mIndex} className="milestone-item">
                          <div className="milestone-marker">
                            <ChevronRight size={16} />
                          </div>
                          <div className="milestone-content">
                            <span className="milestone-phase">{milestone.phase}</span>
                            <span className="milestone-desc">{milestone.description}</span>
                            <span className="milestone-date">
                              Week {milestone.weekNumber} • {milestone.targetDate}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tips */}
                  <div className="subject-tips">
                    <h4>Study Tips</h4>
                    <ul>
                      {subject.tips.slice(0, 3).map((tip, tIndex) => (
                        <li key={tIndex}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* Recommendations */}
          <Card className="recommendations-card">
            <CardBody>
              <h3>
                <Target size={20} />
                General Recommendations
              </h3>
              <ul className="recommendations-list">
                {generatedPlan.recommendations.generalTips.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
              <div className="pomodoro-suggestion">
                <h4>Suggested Pomodoro Sessions</h4>
                <p>
                  Based on your {generatedPlan.hoursPerDay} hours/day, we recommend:
                </p>
                <div className="pomodoro-stats">
                  <span>🍅 {generatedPlan.recommendations.suggestedBreaks.pomodoroSessions} sessions</span>
                  <span>☕ {generatedPlan.recommendations.suggestedBreaks.shortBreaks} short breaks</span>
                  <span>🚶 {generatedPlan.recommendations.suggestedBreaks.longBreaks} long breaks</span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Actions */}
          <div className="plan-actions">
            <Button variant="outline" onClick={resetForm}>
              <RefreshCw size={18} />
              Generate New Plan
            </Button>
          </div>

          {/* Disclaimer */}
          <p className="disclaimer">{generatedPlan.disclaimer}</p>
        </div>
      )}
    </div>
  );
};

export default AIPlanner;
