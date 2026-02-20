/**
 * Focus Session Page
 * Timer-based focus sessions with history
 */

import { useState, useEffect, useRef } from 'react';
import focusService from '../../services/focusService';
import studyPlanService from '../../services/studyPlanService';
import {
  Play,
  Square,
  Clock,
  Calendar,
  Flame,
  History,
  Target,
  ChevronDown,
  CheckCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardBody } from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import './Focus.css';

const Focus = () => {
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalHours: 0,
    averageDuration: 0,
  });
  const [streak, setStreak] = useState({
    currentStreak: 0,
    longestStreak: 0,
  });
  const [sessionLoading, setSessionLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    fetchInitialData();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeSession) {
      startTimer();
    } else {
      stopTimer();
    }
  }, [activeSession]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      
      const [activeRes, historyRes, plansRes] = await Promise.all([
        focusService.getActiveSession(),
        focusService.getHistory({ limit: 10 }),
        studyPlanService.getAll({ limit: 50 }),
      ]);

      // Set active session if exists
      if (activeRes.hasActiveSession) {
        setActiveSession(activeRes.data);
        setSelectedSubject(activeRes.data.subject);
      }

      // Set history and stats
      setHistory(historyRes.data || []);
      setStats(historyRes.stats || {});
      setStreak(historyRes.streak || {});

      // Get unique subjects from study plans
      const uniqueSubjects = [...new Set(plansRes.data?.map((p) => p.subject) || [])];
      setSubjects(uniqueSubjects);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load focus data');
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setElapsedTime(0);
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartSession = async () => {
    const subject = showCustomInput ? customSubject : selectedSubject;
    
    if (!subject) {
      toast.error('Please select or enter a subject');
      return;
    }

    setSessionLoading(true);
    try {
      const response = await focusService.startSession({ subject });
      setActiveSession(response.data);
      toast.success('Focus session started! Stay focused! 🎯');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to start session';
      toast.error(message);
    } finally {
      setSessionLoading(false);
    }
  };

  const handleEndSession = async () => {
    if (!activeSession) return;

    setSessionLoading(true);
    try {
      const response = await focusService.endSession({
        sessionId: activeSession.sessionId || activeSession.id,
      });
      
      setActiveSession(null);
      setStreak({
        currentStreak: response.data.streak.currentStreak,
        longestStreak: response.data.streak.longestStreak,
      });
      
      toast.success(response.message || 'Great job! Session completed! 🎉');
      
      // Refresh history
      fetchInitialData();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to end session';
      toast.error(message);
    } finally {
      setSessionLoading(false);
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '0 min';
    if (minutes < 60) return `${minutes} min`;
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="focus-page">
      {/* Timer Section */}
      <Card className={`timer-card ${activeSession ? 'active' : ''}`}>
        <CardBody>
          <div className="timer-section">
            <div className="timer-display">
              <span className="timer-time">{formatTime(elapsedTime)}</span>
              {activeSession && (
                <span className="timer-subject">{activeSession.subject}</span>
              )}
            </div>

            {!activeSession ? (
              <div className="start-session">
                <h3>Ready to Focus?</h3>
                <p>Select a subject and start your study session</p>

                <div className="subject-selector">
                  {!showCustomInput ? (
                    <>
                      <div className="select-wrapper">
                        <select
                          value={selectedSubject}
                          onChange={(e) => setSelectedSubject(e.target.value)}
                          className="subject-select"
                        >
                          <option value="">Select a subject...</option>
                          {subjects.map((subject) => (
                            <option key={subject} value={subject}>
                              {subject}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={18} />
                      </div>
                      <button
                        className="custom-toggle"
                        onClick={() => setShowCustomInput(true)}
                      >
                        Or enter custom
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={customSubject}
                        onChange={(e) => setCustomSubject(e.target.value)}
                        placeholder="Enter subject name..."
                        className="custom-input"
                      />
                      <button
                        className="custom-toggle"
                        onClick={() => {
                          setShowCustomInput(false);
                          setCustomSubject('');
                        }}
                      >
                        Select from list
                      </button>
                    </>
                  )}
                </div>

                <Button
                  size="large"
                  onClick={handleStartSession}
                  loading={sessionLoading}
                  className="start-btn"
                >
                  <Play size={20} />
                  Start Focus Session
                </Button>
              </div>
            ) : (
              <div className="active-controls">
                <div className="active-info">
                  <div className="pulse-indicator"></div>
                  <span>Session in progress...</span>
                </div>
                <Button
                  variant="danger"
                  size="large"
                  onClick={handleEndSession}
                  loading={sessionLoading}
                >
                  <Square size={20} />
                  End Session
                </Button>
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Stats Section */}
      <div className="focus-stats">
        <Card className="stat-card">
          <CardBody>
            <div className="stat-content">
              <Target size={24} className="stat-icon sessions" />
              <div>
                <span className="stat-number">{stats.totalSessions}</span>
                <span className="stat-label">Total Sessions</span>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="stat-card">
          <CardBody>
            <div className="stat-content">
              <Clock size={24} className="stat-icon hours" />
              <div>
                <span className="stat-number">{stats.totalHours}h</span>
                <span className="stat-label">Study Time</span>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="stat-card">
          <CardBody>
            <div className="stat-content">
              <Flame size={24} className="stat-icon streak" />
              <div>
                <span className="stat-number">{streak.currentStreak}</span>
                <span className="stat-label">Day Streak 🔥</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* History Section */}
      <Card className="history-card">
        <div className="history-header">
          <h2>
            <History size={20} />
            Recent Sessions
          </h2>
        </div>
        <CardBody>
          {history.length === 0 ? (
            <div className="empty-history">
              <Clock size={48} />
              <p>No focus sessions yet. Start your first one!</p>
            </div>
          ) : (
            <div className="history-list">
              {history.map((session) => (
                <div key={session._id} className="history-item">
                  <div className="history-icon">
                    <CheckCircle size={20} />
                  </div>
                  <div className="history-info">
                    <h4>{session.subject}</h4>
                    <div className="history-meta">
                      <span>
                        <Clock size={14} />
                        {formatDuration(session.duration)}
                      </span>
                      <span>
                        <Calendar size={14} />
                        {new Date(session.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default Focus;
