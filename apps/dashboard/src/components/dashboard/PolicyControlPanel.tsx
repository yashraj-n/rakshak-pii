import React, { useState } from 'react';
import { ShieldCheck, Rocket, Plus, X, ChevronDown, Check, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type PolicyRecord = { id: string; target: string; allowed: string[]; blocked: string[]; status: 'Active' | 'Draft'; type: 'EmployeeRule' | 'PolicyTemplate' };

const MOCK_POLICIES: PolicyRecord[] = [
  { id: 'rule-1', target: 'Aarav Sharma', allowed: ['github.com', 'aws.amazon.com'], blocked: ['chatgpt.com', 'claude.ai'], status: 'Active', type: 'EmployeeRule' },
  { id: 'rule-2', target: 'Priya Patel', allowed: ['jira.com'], blocked: ['pastebin.com', 'reddit.com'], status: 'Active', type: 'EmployeeRule' },
  { id: 'rule-3', target: 'Vihaan Desai', allowed: ['internal.rakshak.in'], blocked: ['twitter.com', 'linkedin.com'], status: 'Active', type: 'EmployeeRule' },
];

const EMPLOYEES = ['Aarav Sharma', 'Priya Patel', 'Vihaan Desai', 'Rohan Gupta', 'Neha Singh'];

export function PolicyControlPanel() {
  const [policies, setPolicies] = useState(MOCK_POLICIES);
  
  // Create Flow State
  const [createOpen, setCreateOpen] = useState(false);
  const [newPolicy, setNewPolicy] = useState({ name: '', allowed: [] as string[], blocked: [] as string[], sensitivity: 'Balanced', redaction: true });
  const [allowedInput, setAllowedInput] = useState('');
  const [blockedInput, setBlockedInput] = useState('');

  // Deploy Flow State
  const [deployOpen, setDeployOpen] = useState(false);
  const [selectedPolicyId, setSelectedPolicyId] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [deploying, setDeploying] = useState(false);

  // Computed
  const draftPolicies = policies.filter(p => p.status === 'Draft' && p.type === 'PolicyTemplate');

  const addChip = (e: React.KeyboardEvent, type: 'allowed' | 'blocked', input: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      setNewPolicy(prev => ({ ...prev, [type]: [...new Set([...prev[type], val])] }));
      if (type === 'allowed') setAllowedInput('');
      else setBlockedInput('');
    }
  };

  const removeChip = (type: 'allowed' | 'blocked', value: string) => {
    setNewPolicy(prev => ({ ...prev, [type]: prev[type].filter(v => v !== value) }));
  };

  const toggleEmployee = (emp: string) => {
    setSelectedEmployees(prev => prev.includes(emp) ? prev.filter(e => e !== emp) : [...prev, emp]);
  };

  const handleCreateSave = () => {
    if (!newPolicy.name) return;
    const newRecord: PolicyRecord = {
      id: `pol-${Date.now()}`,
      target: newPolicy.name, // Name of the draft policy
      allowed: newPolicy.allowed,
      blocked: newPolicy.blocked,
      status: 'Draft',
      type: 'PolicyTemplate'
    };
    setPolicies([newRecord, ...policies]);
    setCreateOpen(false);
    setNewPolicy({ name: '', allowed: [], blocked: [], sensitivity: 'Balanced', redaction: true });
  };

  const handleDeploy = () => {
    if (!selectedPolicyId || selectedEmployees.length === 0) return;
    setDeploying(true);
    
    setTimeout(() => {
      const template = policies.find(p => p.id === selectedPolicyId);
      if (!template) return;
      
      const newRules = selectedEmployees.map(emp => ({
        id: `rule-${Date.now()}-${Math.random()}`,
        target: emp,
        allowed: [...template.allowed],
        blocked: [...template.blocked],
        status: 'Active' as const,
        type: 'EmployeeRule' as const
      }));

      // In this mock, we append the new rules and remove the draft template to simulate deployment consumption
      setPolicies(prev => [...newRules, ...prev.filter(p => !newRules.find(r => r.target === p.target) && p.id !== selectedPolicyId)]);
      
      setDeploying(false);
      setDeployOpen(false);
      setSelectedPolicyId('');
      setSelectedEmployees([]);
    }, 1500);
  };

  return (
    <div className="surface-card p-6 mt-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#C6A85E]/5 blur-[80px] rounded-full pointer-events-none" />

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[#EDEDED] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C6A85E]" />
            Enterprise Policy Control
          </h3>
          <p className="text-sm mt-1 text-[#9AA0A6]">
            Configure and push zero-trust edge policies for individual personnel.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 relative">
          <button
            onClick={() => setCreateOpen(true)}
            className="h-10 px-5 rounded-xl border border-[#C6A85E]/50 text-[#C6A85E] flex items-center gap-2 font-bold text-sm transition-all duration-[120ms] ease-out hover:bg-[#C6A85E]/5 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Create Policy
          </button>

          <div className="relative">
            <button
              onClick={() => setDeployOpen(!deployOpen)}
              className={cn(
                "h-10 px-6 rounded-xl flex items-center gap-2 font-bold text-sm transition-all duration-[120ms] ease-out hover:scale-[1.02] shadow-[0_0_15px_rgba(198,168,94,0.15)] active:scale-[0.98]",
                deployOpen ? "bg-[#e0c278] text-[#0A0A0A] shadow-[0_0_25px_rgba(198,168,94,0.4)]" : "bg-[#C6A85E] text-[#0A0A0A]"
              )}
            >
              <Rocket className="w-4 h-4" />
              Deploy Policy
            </button>

            {/* Deploy Dropdown Panel */}
            <AnimatePresence>
              {deployOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-3 w-80 bg-[#12141A] border border-[#2A2F3A] rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-[#2A2F3A]/50">
                    <h4 className="text-sm font-bold text-[#EDEDED] uppercase tracking-wider mb-3">Push Configuration</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-[#9AA0A6] font-medium block mb-1">Select Draft Policy</label>
                        <select 
                          value={selectedPolicyId}
                          onChange={e => setSelectedPolicyId(e.target.value)}
                          className="w-full h-9 bg-[#0A0A0A] border border-[#2A2F3A] rounded-lg text-sm text-[#EDEDED] px-3 outline-none focus:border-[#C6A85E]/50 transition-colors"
                        >
                          <option value="">-- Choose Policy --</option>
                          {draftPolicies.map(p => <option key={p.id} value={p.id}>{p.target}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-[#9AA0A6] font-medium block mb-1">Target Personnel</label>
                        <div className="max-h-32 overflow-y-auto bg-[#0A0A0A] border border-[#2A2F3A] rounded-lg p-2 space-y-1">
                          {EMPLOYEES.map(emp => (
                            <label key={emp} className="flex items-center gap-2 text-sm text-[#EDEDED] hover:bg-[#1A1D24] p-1.5 rounded cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                checked={selectedEmployees.includes(emp)}
                                onChange={() => toggleEmployee(emp)}
                                className="rounded border-[#2A2F3A] bg-[#12141A] text-[#C6A85E] focus:ring-[#C6A85E] focus:ring-offset-[#12141A]"
                              />
                              {emp}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-[#0A0A0A]/50 flex justify-end">
                    <button
                      onClick={handleDeploy}
                      disabled={deploying || !selectedPolicyId || selectedEmployees.length === 0}
                      className="h-8 px-4 bg-[#C6A85E] text-[#0A0A0A] text-xs font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-[#e0c278] transition-colors disabled:opacity-50"
                    >
                      {deploying ? <div className="w-3 h-3 border-2 border-[#0A0A0A]/30 border-t-[#0A0A0A] rounded-full animate-spin" /> : <Check className="w-3 h-3" />}
                      Execute Push
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#2A2F3A]/30 rounded-xl bg-[#0A0A0A]/30 backdrop-blur-sm relative z-10 transition-colors duration-300 hover:border-[#2A2F3A]/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs uppercase tracking-widest border-b border-[#2A2F3A]/30 text-[#9AA0A6]">
              <th className="px-5 py-4 font-semibold">Target / Policy</th>
              <th className="px-5 py-4 font-semibold">Allowed Sites</th>
              <th className="px-5 py-4 font-semibold">Blocked Sites</th>
              <th className="px-5 py-4 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2F3A]/20">
            {policies.map((p) => (
              <motion.tr 
                key={p.id} 
                className="hover:bg-[#12141A] transition-colors duration-[120ms] ease-out group cursor-pointer table-row-hover"
                whileHover={{ y: -1, scale: 1.002 }}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    {p.type === 'PolicyTemplate' && <Settings2 className="w-4 h-4 text-[#C6A85E]" />}
                    <span className={cn("font-semibold text-[#EDEDED]", p.type === 'PolicyTemplate' && "text-[#C6A85E]")}>{p.target}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.allowed.map(site => (
                      <span key={site} className="px-2 py-0.5 rounded text-[10px] font-mono border transition-colors group-hover:border-[#3FBF7F]/40" style={{ background: 'rgba(63, 191, 127, 0.05)', color: '#3FBF7F', borderColor: 'rgba(63, 191, 127, 0.2)' }}>
                        {site}
                      </span>
                    ))}
                    {p.allowed.length === 0 && <span className="text-xs text-[#9AA0A6] italic opacity-50">None</span>}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.blocked.map(site => (
                      <span key={site} className="px-2 py-0.5 rounded text-[10px] font-mono border transition-colors group-hover:border-[#B23A3A]/40" style={{ background: 'rgba(178, 58, 58, 0.05)', color: '#B23A3A', borderColor: 'rgba(178, 58, 58, 0.2)' }}>
                        {site}
                      </span>
                    ))}
                    {p.blocked.length === 0 && <span className="text-xs text-[#9AA0A6] italic opacity-50">None</span>}
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  <span className={cn(
                    "inline-flex items-center justify-center text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded border transition-colors",
                    p.status === 'Active' ? "text-[#3FBF7F] bg-[#3FBF7F]/5 border-[#3FBF7F]/20 group-hover:border-[#3FBF7F]/40 group-hover:shadow-[0_0_10px_rgba(63,191,127,0.1)]" : "text-[#9AA0A6] bg-[#9AA0A6]/5 border-[#9AA0A6]/20 group-hover:border-[#9AA0A6]/40"
                  )}>
                    {p.status}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Policy Modal Content Overlay */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0A0A]/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-[#12141A] border border-[#2A2F3A] rounded-2xl w-full max-w-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden relative"
            >
              <div className="flex items-center justify-between p-5 border-b border-[#2A2F3A]/50 bg-[#0F1115]">
                <h2 className="text-lg font-bold text-[#EDEDED] flex items-center gap-2">
                  <Settings2 className="w-5 h-5 text-[#C6A85E]" />
                  Create Policy Template
                </h2>
                <button onClick={() => setCreateOpen(false)} className="text-[#9AA0A6] hover:text-[#EDEDED] transition-colors"><X className="w-5 h-5" /></button>
              </div>

              <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
                <div>
                  <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">Policy Identifier</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Strict Developer Mode" 
                    value={newPolicy.name}
                    onChange={e => setNewPolicy({...newPolicy, name: e.target.value})}
                    className="w-full h-11 bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl px-4 text-sm text-[#EDEDED] focus:border-[#C6A85E]/50 focus:ring-1 focus:ring-[#C6A85E]/50 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">Exempt Domains (Whitelist)</label>
                  <div className="bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl p-2 min-h-[44px] flex flex-wrap gap-2 focus-within:border-[#C6A85E]/30 transition-colors">
                    {newPolicy.allowed.map(site => (
                      <span key={site} className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#3FBF7F]/10 border border-[#3FBF7F]/30 text-[#3FBF7F] rounded text-xs font-mono">
                        {site}
                        <button onClick={() => removeChip('allowed', site)} className="hover:text-white"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                    <input 
                      type="text" 
                      placeholder="Type domain and hit Enter..." 
                      value={allowedInput}
                      onChange={e => setAllowedInput(e.target.value)}
                      onKeyDown={e => addChip(e, 'allowed', allowedInput)}
                      className="flex-1 bg-transparent outline-none text-sm text-[#EDEDED] min-w-[150px] font-mono px-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">Blocked Domains (Blacklist)</label>
                  <div className="bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl p-2 min-h-[44px] flex flex-wrap gap-2 focus-within:border-[#C6A85E]/30 transition-colors">
                    {newPolicy.blocked.map(site => (
                      <span key={site} className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#B23A3A]/10 border border-[#B23A3A]/30 text-[#B23A3A] rounded text-xs font-mono">
                        {site}
                        <button onClick={() => removeChip('blocked', site)} className="hover:text-white"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                    <input 
                      type="text" 
                      placeholder="Type domain and hit Enter..." 
                      value={blockedInput}
                      onChange={e => setBlockedInput(e.target.value)}
                      onKeyDown={e => addChip(e, 'blocked', blockedInput)}
                      className="flex-1 bg-transparent outline-none text-sm text-[#EDEDED] min-w-[150px] font-mono px-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">Detection Sensitivity</label>
                    <div className="relative">
                      <select 
                        value={newPolicy.sensitivity}
                        onChange={e => setNewPolicy({...newPolicy, sensitivity: e.target.value})}
                        className="w-full h-11 bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl px-4 appearance-none text-sm text-[#EDEDED] focus:border-[#C6A85E]/50 outline-none cursor-pointer"
                      >
                        <option value="Low">Low - Strict Hits Only</option>
                        <option value="Balanced">Balanced - Standard</option>
                        <option value="Aggressive">Aggressive - AI Heuristics</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA0A6] pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">In-line Redaction</label>
                    <button 
                      onClick={() => setNewPolicy({...newPolicy, redaction: !newPolicy.redaction})}
                      className="w-full h-11 bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl px-4 flex items-center justify-between transition-colors"
                    >
                      <span className="text-sm text-[#EDEDED] font-medium">{newPolicy.redaction ? 'Enabled' : 'Disabled'}</span>
                      <div className={cn("w-10 h-5 rounded-full flex items-center px-1 transition-colors", newPolicy.redaction ? "bg-[#3FBF7F]" : "bg-[#2A2F3A]")}>
                        <div className={cn("w-3.5 h-3.5 bg-white rounded-full transition-transform", newPolicy.redaction ? "translate-x-4.5" : "translate-x-0")} />
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-[#2A2F3A]/50 bg-[#0F1115] flex justify-end gap-3">
                <button onClick={() => setCreateOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#9AA0A6] hover:text-[#EDEDED] transition-colors">Cancel</button>
                <button 
                  onClick={handleCreateSave}
                  disabled={!newPolicy.name}
                  className="px-6 py-2.5 rounded-xl bg-[#C6A85E] text-[#0A0A0A] text-sm font-bold shadow-[0_0_15px_rgba(198,168,94,0.15)] hover:shadow-[0_0_20px_rgba(198,168,94,0.3)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                >
                  Save to Drafts
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
