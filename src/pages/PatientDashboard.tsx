import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getSymptomOptions, Patient } from '@/lib/queue-engine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Clock, Hash, AlertTriangle, CheckCircle2, LogOut, UserRound, Plus, X, ArrowLeft, Shield, XCircle } from 'lucide-react';
import { toast } from 'sonner';

function SeverityBadge({ score }: { score: number }) {
  const config = score >= 8 ? { className: 'bg-critical text-critical-foreground', label: 'Critical' }
    : score >= 6 ? { className: 'bg-queue-high text-primary-foreground', label: 'High' }
    : score >= 4 ? { className: 'bg-warning text-warning-foreground', label: 'Medium' }
    : { className: 'bg-success text-success-foreground', label: 'Low' };
  return <Badge className={config.className}>{config.label} ({score})</Badge>;
}

export default function PatientDashboard() {
  const { patients, sortedQueue, addPatient, deletePatient, triggerPanic, stats } = useQueue();
  const { userName, logout } = useAuth();
  const navigate = useNavigate();
  const [showRegister, setShowRegister] = useState(false);
  const [registeredPatient, setRegisteredPatient] = useState<Patient | null>(null);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [manualSymptoms, setManualSymptoms] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const symptomOptions = getSymptomOptions();

  const handleRegister = () => {
    if (!name.trim() || !age || (selectedSymptoms.length === 0 && !manualSymptoms.trim())) {
      toast.error('Please fill all required fields and select at least one symptom or describe symptoms');
      return;
    }
    const patient = addPatient({
      name: isAnonymous ? 'Anonymous Patient' : name,
      age: parseInt(age),
      gender,
      symptoms: selectedSymptoms,
      symptomDescription: manualSymptoms.trim() || selectedSymptoms.join(', '),
      registeredAt: new Date(),
      isPanic: false,
      isAnonymous,
      contactPhone: phone,
      checkedIn: true,
    });
    setRegisteredPatient(patient);
    setShowRegister(false);
    setName(''); setAge(''); setPhone(''); setSelectedSymptoms([]); setManualSymptoms(''); setIsAnonymous(false);
    toast.success(`Token #${patient.tokenNumber} generated. AI Severity: ${patient.severityScore}/10`);
  };

  const handleCancelRegistration = () => {
    if (!registeredPatient) return;
    deletePatient(registeredPatient.id);
    setRegisteredPatient(null);
    toast.success('Registration cancelled successfully');
  };

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  // Sync registered patient data with context
  const currentPatientData = registeredPatient ? patients.find(p => p.id === registeredPatient.id) : null;

  return (
    <div className="min-h-screen bg-dashboard-bg">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Patient Portal</h1>
              <p className="text-xs text-muted-foreground">Welcome, {userName}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowRegister(true)}>
              <Plus className="w-4 h-4 mr-1" /> Register
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: UserRound, label: 'In Queue', value: stats.waitingPatients, color: 'text-primary' },
            { icon: Clock, label: 'Avg Wait', value: `${stats.avgWaitTime}m`, color: 'text-warning' },
            { icon: CheckCircle2, label: 'Completed', value: stats.completed, color: 'text-success' },
            { icon: Activity, label: 'Active Doctors', value: '3', color: 'text-info' },
          ].map(({ icon: Icon, label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-4 flex items-center gap-3">
                <Icon className={`w-8 h-8 ${color}`} />
                <div>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Registered Patient Token */}
        {currentPatientData && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="border-primary/30 shadow-glow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">Your Token</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={handleCancelRegistration}>
                      <XCircle className="w-4 h-4 mr-1" /> Cancel
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => triggerPanic(currentPatientData.id)}>
                      <AlertTriangle className="w-4 h-4 mr-1" /> Panic
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-4xl font-bold text-primary font-mono">#{currentPatientData.tokenNumber}</p>
                    <p className="text-xs text-muted-foreground">Token</p>
                  </div>
                  <div>
                    <SeverityBadge score={currentPatientData.severityScore} />
                    <p className="text-xs text-muted-foreground mt-1">AI Severity</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{currentPatientData.estimatedWaitTime}m</p>
                    <p className="text-xs text-muted-foreground">Est. Wait</p>
                  </div>
                  <div>
                    <Badge variant="outline">{currentPatientData.status}</Badge>
                    <p className="text-xs text-muted-foreground mt-1">Status</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Live Queue */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-primary" />
              Live Queue (AI-Prioritized)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sortedQueue.slice(0, 10).map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    currentPatientData?.id === p.id ? 'border-primary bg-primary/5' : 'border-border'
                  } ${p.isPanic ? 'border-critical bg-critical/5' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-muted-foreground w-8">#{i + 1}</span>
                    <div>
                      <p className="font-medium flex items-center gap-2">
                        {p.isAnonymous ? <Shield className="w-4 h-4" /> : null}
                        {p.name}
                        {p.isPanic && <Badge className="bg-critical text-critical-foreground">EMERGENCY</Badge>}
                      </p>
                      <p className="text-xs text-muted-foreground">Token #{p.tokenNumber} · {p.symptoms.slice(0, 2).join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <SeverityBadge score={p.severityScore} />
                    <div className="text-right">
                      <p className="text-sm font-mono font-bold">{p.estimatedWaitTime}m</p>
                      <p className="text-xs text-muted-foreground">wait</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Registration Modal */}
      <AnimatePresence>
        {showRegister && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowRegister(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card rounded-xl border border-border shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Patient Registration</h2>
                  <button onClick={() => setShowRegister(false)}><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="anon" checked={isAnonymous} onChange={e => setIsAnonymous(e.target.checked)} className="rounded" />
                    <Label htmlFor="anon" className="text-sm">Anonymous consultation</Label>
                  </div>

                  <div>
                    <Label>Full Name *</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} placeholder="Enter patient name" disabled={isAnonymous} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Age *</Label>
                      <Input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Age" />
                    </div>
                    <div>
                      <Label>Gender</Label>
                      <select value={gender} onChange={e => setGender(e.target.value)} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <Label>Contact Phone</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" />
                  </div>

                  <div>
                    <Label>Symptoms * (select all that apply)</Label>
                    <p className="text-xs text-muted-foreground mb-2">AI will automatically assess severity based on your symptoms</p>
                    <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 border border-border rounded-lg">
                      {symptomOptions.map(s => (
                        <button
                          key={s}
                          onClick={() => toggleSymptom(s)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            selectedSymptoms.includes(s)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    {selectedSymptoms.length > 0 && (
                      <p className="text-xs text-primary mt-2">
                        Selected: {selectedSymptoms.join(', ')}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label>Describe Symptoms (optional)</Label>
                    <Textarea
                      value={manualSymptoms}
                      onChange={e => setManualSymptoms(e.target.value)}
                      placeholder="Describe your symptoms in detail, e.g. 'I have been having a headache for 3 days with mild nausea...'"
                      rows={3}
                    />
                  </div>

                  <Button onClick={handleRegister} className="w-full" size="lg">
                    Generate Token & Enter Queue
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
