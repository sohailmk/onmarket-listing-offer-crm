import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  MapPin, 
  User, 
  Link as LinkIcon, 
  FileCheck, 
  Trophy, 
  StickyNote, 
  Download, 
  Upload,
  Phone,
  CheckCircle,
  XCircle,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { exportToExcel, importFromExcel } from './utils/excelHandler';

const App = () => {
  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('listing_leads');
    return saved ? JSON.parse(saved) : [];
  });

  const [form, setForm] = useState({
    id: '',
    address: '',
    url: '',
    agentName: '',
    agentNumber: '',
    called: false,
    dealDone: false,
    contracted: false,
    notes: '',
    arv: '',
    repairs: '',
    profit: '',
    assignment: '',
    offerPrice: ''
  });

  const [editingLead, setEditingLead] = useState(null);

  useEffect(() => {
    localStorage.setItem('listing_leads', JSON.stringify(leads));
  }, [leads]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addLead = (e) => {
    e.preventDefault();
    const newLead = {
      ...form,
      id: Date.now().toString(),
      dateAdded: new Date().toLocaleDateString()
    };
    setLeads([newLead, ...leads]);
    setForm({
      id: '',
      address: '',
      url: '',
      agentName: '',
      agentNumber: '',
      called: false,
      dealDone: false,
      contracted: false,
      notes: '',
      arv: '',
      repairs: '',
      profit: '',
      assignment: '',
      offerPrice: ''
    });
  };

  const updateLead = (updatedLead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
    setEditingLead(null);
  };

  const toggleStatus = (id, field) => {
    setLeads(leads.map(lead => 
      lead.id === id ? { ...lead, [field]: !lead[field] } : lead
    ));
  };

  const deleteLead = (id) => {
    setLeads(leads.filter(lead => lead.id !== id));
  };

  const handleExport = () => {
    exportToExcel(leads);
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const importedData = await importFromExcel(file);
      // Basic merge logic, using address+name as simple key if id is missing
      const processed = importedData.map(item => ({
        ...item,
        id: item.id || Date.now() + Math.random().toString(),
        called: !!item.called,
        dealDone: !!item.dealDone,
        contracted: !!item.contracted
      }));
      setLeads([...processed, ...leads]);
    }
  };

  // Stats calculation
  const totalLeads = leads.length;
  const calledCount = leads.filter(l => l.called).length;
  const dealsCount = leads.filter(l => l.dealDone).length;
  const contractedCount = leads.filter(l => l.contracted).length;

  return (
    <div className="app-container">
      <header>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Listing Acquisition CRM
        </motion.h1>
      </header>

      <main>
        {/* Stats Row */}
        <div className="stats-container">
          <StatCard icon={<PhoneCall size={20} />} label="Total Agents" value={totalLeads} color="var(--primary)" />
          <StatCard icon={<CheckCircle size={20} />} label="Calls Made" value={calledCount} color="var(--secondary)" />
          <StatCard icon={<Trophy size={20} />} label="Deals Won" value={dealsCount} color="var(--success)" />
          <StatCard icon={<FileCheck size={20} />} label="Contracted" value={contractedCount} color="var(--accent)" />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'flex-end' }}>
          <label className="btn btn-excel" style={{ cursor: 'pointer' }}>
            <Upload size={18} /> Import Excel
            <input type="file" hidden accept=".xlsx, .xls" onChange={handleImport} />
          </label>
          <button className="btn btn-excel" onClick={handleExport}>
            <Download size={18} /> Export Excel
          </button>
        </div>

        {/* Form Section */}
        <section className="glass-card form-container">
          <form onSubmit={addLead}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Add New Property Lead</h2>
            <div className="form-grid">
              <div className="input-group">
                <label><MapPin size={14} /> Property Address</label>
                <input 
                  required 
                  name="address" 
                  value={form.address} 
                  onChange={handleInputChange} 
                  placeholder="e.g. 123 Luxury Ave, CA"
                />
              </div>
              <div className="input-group">
                <label><LinkIcon size={14} /> Listing URL</label>
                <input 
                  name="url" 
                  value={form.url} 
                  onChange={handleInputChange} 
                  placeholder="Zillow / Redfin link"
                />
              </div>
              <div className="input-group">
                <label><User size={14} /> Agent Name</label>
                <input 
                  required 
                  name="agentName" 
                  value={form.agentName} 
                  onChange={handleInputChange} 
                  placeholder="John Doe"
                />
              </div>
              <div className="input-group">
                <label><Phone size={14} /> Agent Phone</label>
                <input 
                  required 
                  name="agentNumber" 
                  value={form.agentNumber} 
                  onChange={handleInputChange} 
                  placeholder="(555) 000-0000"
                />
              </div>
            </div>

            <div className="form-grid" style={{ marginTop: '1rem', borderTop: '1px solid var(--surface-border)', paddingTop: '1rem' }}>
              <div className="input-group">
                <label>ARV ($)</label>
                <input type="number" name="arv" value={form.arv} onChange={handleInputChange} placeholder="350000" />
              </div>
              <div className="input-group">
                <label>Repairs ($)</label>
                <input type="number" name="repairs" value={form.repairs} onChange={handleInputChange} placeholder="50000" />
              </div>
              <div className="input-group">
                <label>Target Profit ($)</label>
                <input type="number" name="profit" value={form.profit} onChange={handleInputChange} placeholder="30000" />
              </div>
              <div className="input-group">
                <label>Assignment ($)</label>
                <input type="number" name="assignment" value={form.assignment} onChange={handleInputChange} placeholder="10000" />
              </div>
              <div className="input-group">
                <label>Final Offer Price ($)</label>
                <input type="number" name="offerPrice" value={form.offerPrice} onChange={handleInputChange} placeholder="260000" />
              </div>
            </div>
            
            <div className="input-group" style={{ marginBottom: '1.5rem', marginTop: '1rem' }}>
              <label><StickyNote size={14} /> Call Notes</label>
              <textarea 
                name="notes" 
                value={form.notes} 
                onChange={handleInputChange} 
                placeholder="What did the agent say?"
                rows="3"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Plus size={18} /> Add Listing Agent to Queue
            </button>
          </form>
        </section>

        {/* List Section */}
        <section>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Lead Queue ({totalLeads})</h2>
          <div className="leads-grid">
            <AnimatePresence>
              {leads.map((lead) => (
                <LeadCard 
                  key={lead.id} 
                  lead={lead} 
                  onToggle={toggleStatus} 
                  onDelete={deleteLead} 
                  onEdit={() => setEditingLead(lead)}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Edit Modal */}
        <AnimatePresence>
          {editingLead && (
            <div className="modal-overlay" onClick={() => setEditingLead(null)}>
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass-card modal-content" 
                onClick={e => e.stopPropagation()}
              >
                <h2 style={{ marginBottom: '1.5rem' }}>Edit Listing Details</h2>
                <div className="form-grid">
                  <div className="input-group"><label>Address</label><input value={editingLead.address} onChange={e => setEditingLead({...editingLead, address: e.target.value})} /></div>
                  <div className="input-group"><label>Agent</label><input value={editingLead.agentName} onChange={e => setEditingLead({...editingLead, agentName: e.target.value})} /></div>
                  <div className="input-group"><label>ARV</label><input type="number" value={editingLead.arv} onChange={e => setEditingLead({...editingLead, arv: e.target.value})} /></div>
                  <div className="input-group"><label>Repairs</label><input type="number" value={editingLead.repairs} onChange={e => setEditingLead({...editingLead, repairs: e.target.value})} /></div>
                  <div className="input-group"><label>Profit</label><input type="number" value={editingLead.profit} onChange={e => setEditingLead({...editingLead, profit: e.target.value})} /></div>
                  <div className="input-group"><label>Assignment</label><input type="number" value={editingLead.assignment} onChange={e => setEditingLead({...editingLead, assignment: e.target.value})} /></div>
                  <div className="input-group"><label>Offer</label><input type="number" value={editingLead.offerPrice} onChange={e => setEditingLead({...editingLead, offerPrice: e.target.value})} /></div>
                </div>
                <div className="input-group" style={{ marginTop: '1rem' }}><label>Notes</label><textarea value={editingLead.notes} onChange={e => setEditingLead({...editingLead, notes: e.target.value})} /></div>
                
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => updateLead(editingLead)}>Save Changes</button>
                  <button className="btn" style={{ background: '#334155' }} onClick={() => setEditingLead(null)}>Cancel</button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-card stat-box"
  >
    <div style={{ color, marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </motion.div>
);

const LeadCard = ({ lead, onToggle, onDelete, onEdit }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, x: -100 }}
    className={`glass-card lead-card ${lead.called ? 'called' : ''}`}
  >
    <div className="lead-header">
      <div style={{ flex: 1 }}>
        <p className="lead-address">{lead.address}</p>
        <a href={lead.url} target="_blank" rel="noopener noreferrer" className="lead-url">
          {lead.url || 'No URL provided'}
        </a>
      </div>
      <div style={{ display: 'flex' }}>
        <button 
          onClick={onEdit}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem' }}
        >
          <FileCheck size={18} />
        </button>
        <button 
          onClick={() => onDelete(lead.id)}
          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem' }}
        >
          <XCircle size={18} />
        </button>
      </div>
    </div>

    <div className="agent-info">
      <User size={14} /> <span>{lead.agentName}</span>
      <span style={{ color: 'var(--surface-border)' }}>|</span>
      <Phone size={14} /> <span>{lead.agentNumber}</span>
    </div>

    {/* Real Estate Stats */}
    {(lead.arv || lead.offerPrice) && (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: '8px' }}>
        <div><span style={{ color: 'var(--text-muted)' }}>ARV:</span> ${lead.arv || '0'}</div>
        <div><span style={{ color: 'var(--text-muted)' }}>Repairs:</span> ${lead.repairs || '0'}</div>
        <div><span style={{ color: 'var(--text-muted)' }}>Goal:</span> ${lead.profit || '0'}</div>
        <div><span style={{ color: 'var(--text-muted)' }}>Offer:</span> <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>${lead.offerPrice || '0'}</span></div>
      </div>
    )}

    {lead.notes && (
      <div className="notes-area">
        <StickyNote size={12} style={{ marginRight: '4px' }} />
        {lead.notes}
      </div>
    )}

    <div className="toggles-section">
      <ToggleItem 
        label="Called" 
        checked={lead.called} 
        onChange={() => onToggle(lead.id, 'called')} 
      />
      <ToggleItem 
        label="Deal Done" 
        checked={lead.dealDone} 
        onChange={() => onToggle(lead.id, 'dealDone')} 
      />
      <ToggleItem 
        label="Contracted" 
        checked={lead.contracted} 
        onChange={() => onToggle(lead.id, 'contracted')} 
      />
    </div>
  </motion.div>
);

const ToggleItem = ({ label, checked, onChange }) => (
  <div className="toggle-item">
    <label style={{ fontSize: '0.75rem' }}>{label}</label>
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="slider"></span>
    </label>
  </div>
);

export default App;
