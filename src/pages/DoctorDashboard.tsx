import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, ArrowLeft, LogOut, UserCheck, Clock, Stethoscope, PlayCircle, CheckCircle2, Trash2, Edit, X, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function DoctorDashboard() {
  const { patients, doctors, sortedQueue, callNextPatient, completeConsultation, updatePatient, deletePatient, stats } = useQueue();
  const { userName, logout } = useAuth();
  const navigate = useNavigate();

  const [editingPatient, setEditingPatient] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');

  const currentDoctor = doctors[1];
  const currentPatient = patients.find(p => p.id === currentDoctor?.currentPatient);

  const handleCallNext = () => {
    if (sortedQueue.length === 0) { toast.info('No patients in queue'); return; }
    callNextPatient(currentDoctor.id);
    toast.success('Next patient called');
  };

  const handleComplete = () => {
    completeConsultation(currentDoctor.id);
    toast.success('Consultation completed');
  };

  const startEdit = (p: { id: string; name: string; age: number }) => {
    setEditingPatient(p.id);
    setEditName(p.name);
    setEditAge(String(p.age));
  };

  const saveEdit = () => {
    if (!editingPatient) return;
    updatePatient(editingPatient, { name: editName, age: parseInt(editAge) });
    setEditingPatient(null);
    toast.success('Patient updated');
  };

  const handleDelete = (id: string, name: string) => {
    deletePatient(id);
    toast.success(`${name} removed from queue`);
  };

  return (
    <div className="min-h-screen bg-dashboard-bg">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-info flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-info-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Doctor Dashboard</h1>
              <p className="text-xs text-muted-foreground">{userName} · {currentDoctor?.specialization}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: UserCheck, label: 'Queue Length', value: stats.waitingPatients, color: 'text-primary' },
            { icon: Clock, label: 'Avg Consult', value: `${currentDoctor?.avgConsultationTime}m`, color: 'text-warning' },
            { icon: CheckCircle2, label: 'Handled Today', value: currentDoctor?.patientsHandled || 0, color: 'text-success' },
            { icon: Activity, label: 'Workload', value: `${currentDoctor?.workload}%`, color: 'text-info' },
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

        {/* Current Patient */}
        <Card className={currentPatient ? 'border-primary/30 shadow-glow' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-primary" />
                Current Patient
              </span>
              <div className="flex gap-2">
                {currentPatient ? (
                  <Button size="sm" onClick={handleComplete}>
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Complete
                  </Button>
                ) : (
                  <Button size="sm" onClick={handleCallNext} disabled={sortedQueue.length === 0}>
                    <PlayCircle className="w-4 h-4 mr-1" /> Call Next
                  </Button>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentPatient ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold">{currentPatient.name}</p>
                    <p className="text-sm text-muted-foreground">Token #{currentPatient.tokenNumber} · Age {currentPatient.age} · {currentPatient.gender}</p>
                  </div>
                  <Badge className={currentPatient.severityScore >= 7 ? 'bg-critical text-critical-foreground' : 'bg-warning text-warning-foreground'}>
                    Severity: {currentPatient.severityScore}/10
                  </Badge>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-sm font-medium mb-1">Symptoms</p>
                  <div className="flex flex-wrap gap-2">
                    {currentPatient.symptoms.map(s => (
                      <Badge key={s} variant="outline">{s}</Badge>
                    ))}
                  </div>
                  {currentPatient.symptomDescription && currentPatient.symptomDescription !== currentPatient.symptoms.join(', ') && (
                    <p className="text-sm text-muted-foreground mt-2 italic">"{currentPatient.symptomDescription}"</p>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No patient in consultation. Click "Call Next" to begin.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Queue with Edit/Delete */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Patients (AI-Prioritized)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sortedQueue.slice(0, 8).map((p, i) => (
                <div key={p.id} className={`flex items-center justify-between p-3 rounded-lg border border-border ${p.isPanic ? 'border-critical bg-critical/5' : ''}`}>
                  {editingPatient === p.id ? (
                    <div className="flex items-center gap-2 flex-1 mr-2">
                      <span className="text-sm font-bold text-muted-foreground w-6">#{i + 1}</span>
                      <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-8 text-sm w-40" />
                      <Input type="number" value={editAge} onChange={e => setEditAge(e.target.value)} className="h-8 text-sm w-16" placeholder="Age" />
                      <Button size="sm" variant="ghost" onClick={saveEdit}><Save className="w-4 h-4 text-success" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingPatient(null)}><X className="w-4 h-4" /></Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-muted-foreground w-6">#{i + 1}</span>
                        <div>
                          <p className="font-medium text-sm">{p.name} <span className="text-muted-foreground">(Age {p.age})</span></p>
                          <p className="text-xs text-muted-foreground">{p.symptoms.slice(0, 3).join(', ')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.isPanic && <Badge className="bg-critical text-critical-foreground text-xs">EMERGENCY</Badge>}
                        <Badge variant="outline" className="font-mono text-xs">Severity {p.severityScore}</Badge>
                        <Button size="sm" variant="ghost" onClick={() => startEdit(p)}><Edit className="w-4 h-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(p.id, p.name)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
              {sortedQueue.length === 0 && (
                <p className="text-center text-muted-foreground py-4">Queue is empty</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* All Doctors Status */}
        <Card>
          <CardHeader><CardTitle>All Doctors Status</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {doctors.map(d => (
                <div key={d.id} className="p-3 rounded-lg border border-border flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialization}</p>
                  </div>
                  <Badge className={
                    d.status === 'available' ? 'bg-success text-success-foreground' :
                    d.status === 'busy' ? 'bg-warning text-warning-foreground' :
                    'bg-muted text-muted-foreground'
                  }>{d.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
