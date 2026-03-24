import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Activity, UserRound, Stethoscope, ShieldCheck, ArrowRight, Brain, Clock, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Brain, title: 'AI Severity Scoring', desc: 'Automatic symptom analysis assigns priority dynamically' },
  { icon: Clock, title: 'Smart Wait Prediction', desc: 'ML-powered estimation of accurate waiting times' },
  { icon: Users, title: 'Doctor Load Balancing', desc: 'Intelligent distribution across available physicians' },
  { icon: Zap, title: 'Real-Time Updates', desc: 'Live queue reordering based on multiple parameters' },
];

const roles = [
  { role: 'patient' as const, icon: UserRound, title: 'Patient', desc: 'Register & track your queue', color: 'bg-primary' },
  { role: 'doctor' as const, icon: Stethoscope, title: 'Doctor', desc: 'Manage consultations', color: 'bg-info' },
  { role: 'admin' as const, icon: ShieldCheck, title: 'Administrator', desc: 'Monitor & analytics', color: 'bg-accent' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRoleSelect = (role: 'patient' | 'doctor' | 'admin') => {
    const names = { patient: 'Patient User', doctor: 'Dr. Shalini Mehta', admin: 'Admin User' };
    login(role, names[role]);
    const paths = { patient: '/patient', doctor: '/doctor', admin: '/admin' };
    navigate(paths[role]);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-6 py-8">
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold">SmartQueue AI</span>
            </div>
            <div className="text-sm opacity-70">Government Hospital Initiative</div>
          </nav>

          <div className="max-w-3xl mx-auto text-center pb-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-8">
                <Zap className="w-4 h-4" />
                AI-Powered Healthcare Queue Management
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
                Intelligent Patient
                <span className="text-gradient-primary block">Prioritization System</span>
              </h1>
              <p className="text-lg opacity-70 max-w-xl mx-auto mb-10">
                Reduce waiting times by up to 60% with AI-driven severity scoring, 
                predictive analytics, and dynamic queue optimization for government hospitals.
              </p>
            </motion.div>

            {/* Role Selection */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto"
            >
              {roles.map(({ role, icon: Icon, title, desc, color }) => (
                <button
                  key={role}
                  onClick={() => handleRoleSelect(role)}
                  className="group relative p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 text-left hover:border-primary/50"
                >
                  <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-bold mb-1">{title}</h3>
                  <p className="text-sm opacity-60">{desc}</p>
                  <ArrowRight className="absolute top-6 right-6 w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                </button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Powered by AI Intelligence</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Our system uses machine learning to transform traditional hospital queues
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="p-6 rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          SmartQueue AI — Government Hospital Queue Management System © 2026
        </div>
      </footer>
    </div>
  );
}
