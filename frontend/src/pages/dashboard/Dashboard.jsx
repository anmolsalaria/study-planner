/**
 * Dashboard Page
 * Main dashboard with overview of study progress
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import studyPlanService from '../../services/studyPlanService';
import focusService from '../../services/focusService';
import {
  BookOpen,
  Clock,
  Target,
  Flame,
  TrendingUp,
  Plus,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardBody } from '../../components/Card';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPlans: 0,
    totalSessions: 0,
    totalHours: 0,
    currentStreak: 0,
    longestStreak: 0,
  });
  const [recentPlans, setRecentPlans] = useState([]);
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch data in parallel
      const [plansRes, focusRes, activeRes] = await Promise.all([
        studyPlanService.getAll({ limit: 5 }),
        focusService.getHistory({ limit: 1 }),
        focusService.getActiveSession(),
      ]);

      setRecentPlans(plansRes.data || []);
      setStats({
        totalPlans: plansRes.total || 0,
        totalSessions: focusRes.stats?.totalSessions || 0,
        totalHours: focusRes.stats?.totalHours || 0,
        currentStreak: focusRes.streak?.currentStreak || 0,
        longestStreak: focusRes.streak?.longestStreak || 0,
      });

      if (activeRes.hasActiveSession) {
        setActiveSession(activeRes.data);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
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

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="dashboard">
      {/* Welcome Section */}
      <div className="dashboard-header">
        <div className="welcome-text">
          <h1>{getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Ready to crush your study goals today?</p>
        </div>
        <div className="header-actions">
          <Link to="/study-plans">
            <Button>
              <Plus size={18} />
              New Study Plan
            </Button>
          </Link>
        </div>
      </div>

      {/* Active Session Alert */}
      {activeSession && (
        <Card className="active-session-card">
          <CardBody>
            <div className="active-session">
              <div className="active-session-info">
                <div className="pulse-dot"></div>
                <div>
                  <h3>Active Focus Session</h3>
                  <p>Studying: {activeSession.subject}</p>
                </div>
              </div>
              <Link to="/focus">
                <Button variant="success">
                  Continue Session
                  <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        <Card className="stat-card">
          <CardBody>
            <div className="stat-icon" style={{ background: '#eef2ff' }}>
              <BookOpen size={24} color="#6366f1" />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stats.totalPlans}</span>
              <span className="stat-label">Study Plans</span>
            </div>
          </CardBody>
        </Card>

        <Card className="stat-card">
          <CardBody>
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <Target size={24} color="#f59e0b" />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stats.totalSessions}</span>
              <span className="stat-label">Focus Sessions</span>
            </div>
          </CardBody>
        </Card>

        <Card className="stat-card">
          <CardBody>
            <div className="stat-icon" style={{ background: '#dcfce7' }}>
              <Clock size={24} color="#10b981" />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stats.totalHours}h</span>
              <span className="stat-label">Total Study Time</span>
            </div>
          </CardBody>
        </Card>

        <Card className="stat-card">
          <CardBody>
            <div className="stat-icon" style={{ background: '#fee2e2' }}>
              <Flame size={24} color="#dc2626" />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stats.currentStreak}</span>
              <span className="stat-label">Day Streak 🔥</span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Recent Study Plans */}
        <Card className="recent-plans-card">
          <div className="card-header-custom">
            <h2>
              <BookOpen size={20} />
              Recent Study Plans
            </h2>
            <Link to="/study-plans" className="view-all-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <CardBody>
            {recentPlans.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={48} />
                <p>No study plans yet</p>
                <Link to="/study-plans">
                  <Button variant="outline" size="small">
                    Create Your First Plan
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="plans-list">
                {recentPlans.map((plan) => (
                  <div key={plan._id} className="plan-item">
                    <div className="plan-info">
                      <span
                        className="priority-dot"
                        style={{ background: getPriorityColor(plan.priority) }}
                      ></span>
                      <div>
                        <h4>{plan.subject}</h4>
                        <p>{plan.dailyTargetHours}h/day target</p>
                      </div>
                    </div>
                    {plan.deadline && (
                      <div className="plan-deadline">
                        <Calendar size={14} />
                        <span>
                          {new Date(plan.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card className="quick-actions-card">
          <div className="card-header-custom">
            <h2>
              <TrendingUp size={20} />
              Quick Actions
            </h2>
          </div>
          <CardBody>
            <div className="quick-actions">
              <Link to="/focus" className="quick-action">
                <div className="action-icon" style={{ background: '#dcfce7' }}>
                  <Clock size={24} color="#10b981" />
                </div>
                <div className="action-text">
                  <h4>Start Focus Session</h4>
                  <p>Begin a timed study session</p>
                </div>
              </Link>

              <Link to="/study-plans" className="quick-action">
                <div className="action-icon" style={{ background: '#eef2ff' }}>
                  <Plus size={24} color="#6366f1" />
                </div>
                <div className="action-text">
                  <h4>Create Study Plan</h4>
                  <p>Plan your next subject</p>
                </div>
              </Link>

              <Link to="/ai-planner" className="quick-action">
                <div className="action-icon" style={{ background: '#fef3c7' }}>
                  <Target size={24} color="#f59e0b" />
                </div>
                <div className="action-text">
                  <h4>AI Study Planner</h4>
                  <p>Get AI-generated study plan</p>
                </div>
              </Link>
            </div>
          </CardBody>
        </Card>

        {/* Streak Info */}
        <Card className="streak-card">
          <CardBody>
            <div className="streak-content">
              <div className="streak-icon">
                <Flame size={48} />
              </div>
              <div className="streak-info">
                <h3>Your Study Streak</h3>
                <div className="streak-stats">
                  <div className="streak-stat">
                    <span className="streak-number">{stats.currentStreak}</span>
                    <span className="streak-label">Current</span>
                  </div>
                  <div className="streak-divider"></div>
                  <div className="streak-stat">
                    <span className="streak-number">{stats.longestStreak}</span>
                    <span className="streak-label">Longest</span>
                  </div>
                </div>
                {stats.currentStreak > 0 ? (
                  <p className="streak-message">
                    Keep it up! You're on fire! 🔥
                  </p>
                ) : (
                  <p className="streak-message">
                    Start a focus session to build your streak!
                  </p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
