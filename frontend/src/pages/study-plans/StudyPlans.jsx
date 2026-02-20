/**
 * Study Plans Page
 * CRUD interface for study plans
 */

import { useState, useEffect } from 'react';
import studyPlanService from '../../services/studyPlanService';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  Filter,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardBody } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import './StudyPlans.css';

const StudyPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    dailyTargetHours: '',
    priority: 'medium',
    deadline: '',
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchPlans();
  }, [priorityFilter]);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const params = {};
      if (priorityFilter) params.priority = priorityFilter;
      
      const response = await studyPlanService.getAll(params);
      setPlans(response.data || []);
    } catch (error) {
      toast.error('Failed to load study plans');
    } finally {
      setLoading(false);
    }
  };

  const filteredPlans = plans.filter((plan) =>
    plan.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        subject: plan.subject,
        dailyTargetHours: plan.dailyTargetHours.toString(),
        priority: plan.priority,
        deadline: plan.deadline
          ? new Date(plan.deadline).toISOString().split('T')[0]
          : '',
      });
    } else {
      setEditingPlan(null);
      setFormData({
        subject: '',
        dailyTargetHours: '',
        priority: 'medium',
        deadline: '',
      });
    }
    setFormErrors({});
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingPlan(null);
    setFormData({
      subject: '',
      dailyTargetHours: '',
      priority: 'medium',
      deadline: '',
    });
    setFormErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!formData.dailyTargetHours) {
      errors.dailyTargetHours = 'Daily target is required';
    } else {
      const hours = parseFloat(formData.dailyTargetHours);
      if (hours < 0.5 || hours > 16) {
        errors.dailyTargetHours = 'Must be between 0.5 and 16 hours';
      }
    }
    
    if (formData.deadline && new Date(formData.deadline) <= new Date()) {
      errors.deadline = 'Deadline must be in the future';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setFormLoading(true);
    try {
      const data = {
        subject: formData.subject,
        dailyTargetHours: parseFloat(formData.dailyTargetHours),
        priority: formData.priority,
        deadline: formData.deadline || undefined,
      };

      if (editingPlan) {
        await studyPlanService.update(editingPlan._id, data);
        toast.success('Study plan updated!');
      } else {
        await studyPlanService.create(data);
        toast.success('Study plan created!');
      }

      handleCloseModal();
      fetchPlans();
    } catch (error) {
      const message = error.response?.data?.message || 'Operation failed';
      toast.error(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await studyPlanService.delete(id);
      toast.success('Study plan deleted');
      setDeleteConfirm(null);
      fetchPlans();
    } catch (error) {
      toast.error('Failed to delete study plan');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return { bg: '#fee2e2', text: '#dc2626' };
      case 'medium':
        return { bg: '#fef3c7', text: '#d97706' };
      case 'low':
        return { bg: '#dcfce7', text: '#16a34a' };
      default:
        return { bg: '#f3f4f6', text: '#6b7280' };
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const dead = new Date(deadline);
    const diff = Math.ceil((dead - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="study-plans-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Study Plans</h1>
          <p>Manage your study goals and track progress</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={18} />
          Add Study Plan
        </Button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search subjects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <Filter size={18} />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Plans Grid */}
      {filteredPlans.length === 0 ? (
        <Card>
          <CardBody>
            <div className="empty-state">
              <BookOpen size={64} />
              <h3>No Study Plans Yet</h3>
              <p>Create your first study plan to get started!</p>
              <Button onClick={() => handleOpenModal()}>
                <Plus size={18} />
                Create Study Plan
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="plans-grid">
          {filteredPlans.map((plan) => {
            const priorityStyle = getPriorityColor(plan.priority);
            const daysRemaining = getDaysRemaining(plan.deadline);

            return (
              <Card key={plan._id} className="plan-card">
                <CardBody>
                  <div className="plan-header">
                    <h3>{plan.subject}</h3>
                    <span
                      className="priority-badge"
                      style={{
                        background: priorityStyle.bg,
                        color: priorityStyle.text,
                      }}
                    >
                      {plan.priority}
                    </span>
                  </div>

                  <div className="plan-details">
                    <div className="plan-detail">
                      <Clock size={16} />
                      <span>{plan.dailyTargetHours}h/day</span>
                    </div>
                    {plan.deadline && (
                      <div className="plan-detail">
                        <Calendar size={16} />
                        <span>
                          {daysRemaining > 0
                            ? `${daysRemaining} days left`
                            : 'Deadline passed'}
                        </span>
                      </div>
                    )}
                  </div>

                  {plan.deadline && (
                    <div className="deadline-date">
                      Due: {new Date(plan.deadline).toLocaleDateString()}
                    </div>
                  )}

                  <div className="plan-actions">
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={() => handleOpenModal(plan)}
                    >
                      <Edit2 size={16} />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={() => setDeleteConfirm(plan._id)}
                    >
                      <Trash2 size={16} />
                      Delete
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title={editingPlan ? 'Edit Study Plan' : 'Create Study Plan'}
      >
        <form onSubmit={handleSubmit} className="plan-form">
          <Input
            label="Subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="e.g., Mathematics, Physics"
            error={formErrors.subject}
            required
          />

          <Input
            label="Daily Target Hours"
            type="number"
            name="dailyTargetHours"
            value={formData.dailyTargetHours}
            onChange={handleChange}
            placeholder="e.g., 2"
            min="0.5"
            max="16"
            step="0.5"
            error={formErrors.dailyTargetHours}
            required
          />

          <div className="input-group">
            <label className="input-label">Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="input"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <Input
            label="Deadline (Optional)"
            type="date"
            name="deadline"
            value={formData.deadline}
            onChange={handleChange}
            error={formErrors.deadline}
          />

          <div className="form-actions">
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" loading={formLoading}>
              {editingPlan ? 'Update Plan' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Study Plan"
        size="small"
      >
        <div className="delete-confirm">
          <p>Are you sure you want to delete this study plan?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default StudyPlans;
