import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Plus, Edit2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
  const [faqs, setFaqs] = useState([]);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  
  const navigate = useNavigate();
  
  const getAuthHeaders = () => {
    const token = localStorage.getItem('uniassist_token');
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/admin/faqs', {
        headers: getAuthHeaders()
      });
      setFaqs(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch FAQs:', err);
      if (err.response && err.response.status === 401) {
        handleLogout();
      }
      setLoading(false);
    }
  };

  const handleAddFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return;
    
    try {
      if (editingId) {
        await axios.put(`http://localhost:8000/api/admin/faqs/${editingId}`, newFaq, {
          headers: getAuthHeaders()
        });
        setEditingId(null);
      } else {
        await axios.post('http://localhost:8000/api/admin/faqs', newFaq, {
          headers: getAuthHeaders()
        });
      }
      setNewFaq({ question: '', answer: '', category: 'General' });
      fetchFaqs();
    } catch (err) {
      console.error('Failed to save FAQ:', err);
    }
  };

  const handleEditClick = (faq) => {
    setEditingId(faq.id);
    setNewFaq({ question: faq.question, answer: faq.answer, category: faq.category });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNewFaq({ question: '', answer: '', category: 'General' });
  };

  const handleDeleteFaq = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;
    
    try {
      await axios.delete(`http://localhost:8000/api/admin/faqs/${id}`, {
        headers: getAuthHeaders()
      });
      fetchFaqs();
    } catch (err) {
      console.error('Failed to delete FAQ:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  return (
    <>
      <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Admin Dashboard</h2>
        <button className="btn" onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#ef4444' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>
      <div className="admin-container">
        <div className="card">
          <h3 className="card-title">{editingId ? 'Edit Knowledge (FAQ)' : 'Add New Knowledge (FAQ)'}</h3>
          <form onSubmit={handleAddFaq}>
            <div className="form-group">
              <label>Question</label>
              <input 
                type="text" 
                className="form-control" 
                value={newFaq.question}
                onChange={e => setNewFaq({...newFaq, question: e.target.value})}
                placeholder="e.g. What is the intake capacity for B.Tech?"
                required
              />
            </div>
            <div className="form-group">
              <label>Answer</label>
              <textarea 
                className="form-control" 
                rows="3"
                value={newFaq.answer}
                onChange={e => setNewFaq({...newFaq, answer: e.target.value})}
                placeholder="e.g. The intake capacity for B.Tech is 120 students per branch."
                required
              ></textarea>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select 
                className="form-control"
                value={newFaq.category}
                onChange={e => setNewFaq({...newFaq, category: e.target.value})}
              >
                <option value="General">General</option>
                <option value="Admissions">Admissions</option>
                <option value="Academics">Academics</option>
                <option value="Facilities">Facilities</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {editingId ? <Edit2 size={18} /> : <Plus size={18} />}
                {editingId ? 'Update Entry' : 'Add Entry'}
              </button>
              {editingId && (
                <button type="button" className="btn" onClick={cancelEdit} style={{ background: '#6b7280' }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title">Manage Knowledge Base</h3>
          {loading ? (
            <p>Loading data...</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Question</th>
                    <th>Answer</th>
                    <th width="100">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {faqs.map(faq => (
                    <tr key={faq.id}>
                      <td>
                        <span style={{ 
                          backgroundColor: '#3b82f633', 
                          color: '#60a5fa', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontSize: '0.8rem'
                        }}>
                          {faq.category}
                        </span>
                      </td>
                      <td>{faq.question}</td>
                      <td>{faq.answer.substring(0, 50)}{faq.answer.length > 50 ? '...' : ''}</td>
                      <td style={{ display: 'flex', gap: '5px' }}>
                        <button 
                          className="btn" 
                          style={{ padding: '6px', background: '#3b82f6' }}
                          onClick={() => handleEditClick(faq)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          className="btn btn-danger" 
                          style={{ padding: '6px' }}
                          onClick={() => handleDeleteFaq(faq.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {faqs.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: '#94a3b8' }}>No knowledge base entries found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Admin;
