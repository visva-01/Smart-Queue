import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, ArrowLeft, LogOut, Users, Clock, CheckCircle2, AlertTriangle, BarChart3, MapPin, Stethoscope, TrendingUp, Thermometer } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';
import { getPeakHourData, getHeatmapData } from '@/lib/queue-engine';

const PIE_COLORS = ['hsl(168, 80%, 36%)', 'hsl(38, 92%, 55%)', 'hsl(0, 72%, 55%)', 'hsl(210, 80%, 55%)'];

export default function AdminDashboard() {
  const { patients, doctors, stats, sortedQueue } = useQueue();
  const { userName, logout } = useAuth();
  const navigate = useNavigate();

  const peakData = getPeakHourData();
  const heatmapData = getHeatmapData();

  const statusDistribution = [
    { name: 'Waiting', value: stats.waitingPatients },
    { name: 'In Consultation', value: stats.inConsultation },
    { name: 'Completed', value: stats.completed },
    { name: 'No-Show', value: patients.filter(p => p.status === 'no-show').length || 1 },
  ];

  const severityDistribution = [
    { range: '1-3 (Low)', count: patients.filter(p => p.severityScore <= 3).length },
    { range: '4-6 (Med)', count: patients.filter(p => p.severityScore >= 4 && p.severityScore <= 6).length },
    { range: '7-8 (High)', count: patients.filter(p => p.severityScore >= 7 && p.severityScore <= 8).length },
    { range: '9-10 (Crit)', count: patients.filter(p => p.severityScore >= 9).length },
  ];

  return (
    <div className="min-h-screen bg-dashboard-bg">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">{userName} · System Administrator</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { icon: Users, label: 'Total Patients', value: stats.totalPatients, color: 'text-primary' },
            { icon: Clock, label: 'Avg Wait', value: `${stats.avgWaitTime}m`, color: 'text-warning' },
            { icon: Activity, label: 'In Queue', value: stats.waitingPatients, color: 'text-info' },
            { icon: Stethoscope, label: 'In Consult', value: stats.inConsultation, color: 'text-primary' },
            { icon: CheckCircle2, label: 'Completed', value: stats.completed, color: 'text-success' },
            { icon: AlertTriangle, label: 'No-Show Rate', value: `${stats.noShowRate}%`, color: 'text-critical' },
          ].map(({ icon: Icon, label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <Icon className={`w-6 h-6 ${color} mb-2`} />
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="analytics">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="queue">Live Queue</TabsTrigger>
            <TabsTrigger value="doctors">Doctors</TabsTrigger>
            <TabsTrigger value="heatmap">Heatmap</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Peak Hour Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Peak Hour Prediction
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer>
                      <LineChart data={peakData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(200, 15%, 89%)" />
                        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="patients" stroke="hsl(168, 80%, 36%)" strokeWidth={2} name="Actual" />
                        <Line type="monotone" dataKey="predicted" stroke="hsl(38, 92%, 55%)" strokeWidth={2} strokeDasharray="5 5" name="Predicted" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Patient Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={statusDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                          {statusDistribution.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Severity Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Thermometer className="w-5 h-5 text-critical" />
                    AI Severity Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer>
                      <BarChart data={severityDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(200, 15%, 89%)" />
                        <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="hsl(168, 80%, 36%)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Doctor Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Doctor Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer>
                      <BarChart data={doctors.map(d => ({ name: d.name.replace('Dr. ', ''), handled: d.patientsHandled, workload: d.workload }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(200, 15%, 89%)" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="handled" fill="hsl(168, 80%, 36%)" name="Patients Handled" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="workload" fill="hsl(38, 92%, 55%)" name="Workload %" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Peak Prediction Banner */}
            <Card className="border-warning/30 bg-warning/5">
              <CardContent className="p-4 flex items-center gap-4">
                <TrendingUp className="w-8 h-8 text-warning" />
                <div>
                  <p className="font-bold">Peak Hour Prediction</p>
                  <p className="text-sm text-muted-foreground">{stats.peakHourPrediction} — Consider additional staff allocation during 9 AM - 11 AM window</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="queue" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Queue — AI Priority Order</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-3 text-muted-foreground font-medium">#</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Token</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Name</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Age</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Symptoms</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Severity</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Priority</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Wait</th>
                        <th className="text-left p-3 text-muted-foreground font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedQueue.map((p, i) => (
                        <tr key={p.id} className="border-b border-border hover:bg-muted/50">
                          <td className="p-3 font-mono">{i + 1}</td>
                          <td className="p-3 font-mono font-bold">#{p.tokenNumber}</td>
                          <td className="p-3 font-medium">{p.name}</td>
                          <td className="p-3">{p.age}</td>
                          <td className="p-3 text-xs max-w-40 truncate">{p.symptoms.join(', ')}</td>
                          <td className="p-3">
                            <Badge className={
                              p.severityScore >= 8 ? 'bg-critical text-critical-foreground' :
                              p.severityScore >= 6 ? 'bg-queue-high text-primary-foreground' :
                              p.severityScore >= 4 ? 'bg-warning text-warning-foreground' :
                              'bg-success text-success-foreground'
                            }>{p.severityScore}</Badge>
                          </td>
                          <td className="p-3 font-mono text-xs">{p.priorityScore.toFixed(1)}</td>
                          <td className="p-3 font-mono">{p.estimatedWaitTime}m</td>
                          <td className="p-3">
                            {p.isPanic ? <Badge className="bg-critical text-critical-foreground">PANIC</Badge> : <Badge variant="outline">waiting</Badge>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="doctors" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map(d => (
                <Card key={d.id}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="font-bold">{d.name}</p>
                        <p className="text-sm text-muted-foreground">{d.specialization}</p>
                      </div>
                      <Badge className={
                        d.status === 'available' ? 'bg-success text-success-foreground' :
                        d.status === 'busy' ? 'bg-warning text-warning-foreground' :
                        'bg-muted text-muted-foreground'
                      }>{d.status}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-lg font-bold">{d.patientsHandled}</p>
                        <p className="text-xs text-muted-foreground">Handled</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-lg font-bold">{d.avgConsultationTime}m</p>
                        <p className="text-xs text-muted-foreground">Avg Time</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted">
                        <p className="text-lg font-bold">{d.workload}%</p>
                        <p className="text-xs text-muted-foreground">Load</p>
                      </div>
                    </div>
                    {/* Workload bar */}
                    <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          d.workload > 75 ? 'bg-critical' : d.workload > 50 ? 'bg-warning' : 'bg-success'
                        }`}
                        style={{ width: `${d.workload}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="heatmap" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Hospital Crowd Density Heatmap
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {heatmapData.map(area => (
                    <motion.div
                      key={area.area}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-xl border text-center ${
                        area.status === 'crowded' ? 'border-critical/40 bg-critical/10' :
                        area.status === 'moderate' ? 'border-warning/40 bg-warning/10' :
                        'border-success/40 bg-success/10'
                      }`}
                    >
                      <p className="font-medium text-sm mb-2">{area.area}</p>
                      <p className={`text-3xl font-bold font-mono ${
                        area.status === 'crowded' ? 'text-critical' :
                        area.status === 'moderate' ? 'text-warning' :
                        'text-success'
                      }`}>{area.density}%</p>
                      <Badge className={`mt-2 ${
                        area.status === 'crowded' ? 'bg-critical text-critical-foreground' :
                        area.status === 'moderate' ? 'bg-warning text-warning-foreground' :
                        'bg-success text-success-foreground'
                      }`}>{area.status}</Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
