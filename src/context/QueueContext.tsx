import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Patient, Doctor, QueueStats, sortQueue, estimateWaitTime, getQueueStats, calculateSeverityScore, calculatePriorityScore, generateToken } from '@/lib/queue-engine';
import { generateDemoPatients, generateDemoDoctors } from '@/lib/demo-data';

interface QueueContextType {
  patients: Patient[];
  doctors: Doctor[];
  stats: QueueStats;
  sortedQueue: Patient[];
  addPatient: (data: Omit<Patient, 'id' | 'tokenNumber' | 'status' | 'severityScore' | 'priorityScore' | 'estimatedWaitTime'>) => Patient;
  updatePatient: (id: string, data: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  updatePatientStatus: (id: string, status: Patient['status']) => void;
  triggerPanic: (id: string) => void;
  callNextPatient: (doctorId: string) => void;
  completeConsultation: (doctorId: string) => void;
  addDoctor: (data: Omit<Doctor, 'id'>) => void;
  updateDoctor: (id: string, data: Partial<Doctor>) => void;
  deleteDoctor: (id: string) => void;
}

const QueueContext = createContext<QueueContextType>({} as QueueContextType);

export function QueueProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(() => generateDemoPatients());
  const [doctors, setDoctors] = useState<Doctor[]>(() => generateDemoDoctors());

  const sortedQueue = sortQueue(patients);
  const stats = getQueueStats(patients, doctors);

  // Update wait times periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => {
        const sorted = sortQueue(prev);
        return prev.map(p => {
          const pos = sorted.findIndex(s => s.id === p.id);
          return {
            ...p,
            priorityScore: calculatePriorityScore(p),
            estimatedWaitTime: pos >= 0 ? estimateWaitTime(pos, doctors) : p.estimatedWaitTime,
          };
        });
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [doctors]);

  const addPatient = useCallback((data: Omit<Patient, 'id' | 'tokenNumber' | 'status' | 'severityScore' | 'priorityScore' | 'estimatedWaitTime'>) => {
    const severity = calculateSeverityScore(data.symptoms, data.age);
    const token = generateToken();
    const newPatient: Patient = {
      ...data,
      id: Math.random().toString(36).substring(2, 10),
      tokenNumber: token,
      status: 'waiting',
      severityScore: severity,
      priorityScore: 0,
      estimatedWaitTime: 0,
    };
    newPatient.priorityScore = calculatePriorityScore(newPatient);
    const queue = sortQueue([...patients, newPatient]);
    const pos = queue.findIndex(p => p.id === newPatient.id);
    newPatient.estimatedWaitTime = estimateWaitTime(pos, doctors);
    
    setPatients(prev => [...prev, newPatient]);
    return newPatient;
  }, [patients, doctors]);

  const updatePatientStatus = useCallback((id: string, status: Patient['status']) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  }, []);

  const triggerPanic = useCallback((id: string) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, isPanic: true, priorityScore: 200 } : p));
  }, []);

  const callNextPatient = useCallback((doctorId: string) => {
    const next = sortedQueue[0];
    if (!next) return;
    setPatients(prev => prev.map(p => p.id === next.id ? { ...p, status: 'in-consultation', assignedDoctor: doctorId } : p));
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'busy', currentPatient: next.id, workload: Math.min(100, d.workload + 15) } : d));
  }, [sortedQueue]);

  const completeConsultation = useCallback((doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor?.currentPatient) return;
    const patientId = doctor.currentPatient;
    setPatients(prev => prev.map(p => p.id === patientId ? { ...p, status: 'completed' } : p));
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'available', currentPatient: undefined, patientsHandled: d.patientsHandled + 1, workload: Math.max(0, d.workload - 10) } : d));
  }, [doctors]);

  const updatePatient = useCallback((id: string, data: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  }, []);

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
  }, []);

  const addDoctor = useCallback((data: Omit<Doctor, 'id'>) => {
    const newDoctor: Doctor = { ...data, id: Math.random().toString(36).substring(2, 10) };
    setDoctors(prev => [...prev, newDoctor]);
  }, []);

  const updateDoctor = useCallback((id: string, data: Partial<Doctor>) => {
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
  }, []);

  const deleteDoctor = useCallback((id: string) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
  }, []);

  return (
    <QueueContext.Provider value={{ patients, doctors, stats, sortedQueue, addPatient, updatePatient, deletePatient, updatePatientStatus, triggerPanic, callNextPatient, completeConsultation, addDoctor, updateDoctor, deleteDoctor }}>
      {children}
    </QueueContext.Provider>
  );
}

export const useQueue = () => useContext(QueueContext);
