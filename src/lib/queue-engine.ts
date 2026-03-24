// AI-powered queue prioritization engine

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  symptoms: string[];
  symptomDescription: string;
  registeredAt: Date;
  tokenNumber: number;
  status: 'waiting' | 'in-consultation' | 'completed' | 'no-show' | 'skipped';
  assignedDoctor?: string;
  severityScore: number;
  priorityScore: number;
  estimatedWaitTime: number;
  isPanic: boolean;
  isAnonymous: boolean;
  contactPhone?: string;
  checkedIn: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  available: boolean;
  currentPatient?: string;
  patientsHandled: number;
  avgConsultationTime: number;
  workload: number; // 0-100
  status: 'available' | 'busy' | 'break' | 'offline';
}

export interface QueueStats {
  totalPatients: number;
  waitingPatients: number;
  inConsultation: number;
  completed: number;
  avgWaitTime: number;
  peakHourPrediction: string;
  noShowRate: number;
}

// Symptom to severity mapping (simulated AI model)
const SYMPTOM_SEVERITY: Record<string, number> = {
  'chest pain': 9, 'difficulty breathing': 9, 'severe bleeding': 10,
  'unconscious': 10, 'seizure': 9, 'stroke symptoms': 10,
  'heart attack': 10, 'severe allergic reaction': 9,
  'high fever': 6, 'persistent vomiting': 5, 'severe headache': 5,
  'abdominal pain': 5, 'fracture': 7, 'burn': 6,
  'dizziness': 4, 'dehydration': 5, 'infection': 4,
  'cold': 2, 'cough': 2, 'mild fever': 3, 'sore throat': 2,
  'body ache': 3, 'skin rash': 2, 'eye irritation': 3,
  'ear pain': 3, 'toothache': 3, 'back pain': 4,
  'joint pain': 3, 'nausea': 3, 'fatigue': 2,
  'anxiety': 3, 'insomnia': 2, 'minor cut': 1,
};

const SYMPTOM_OPTIONS = Object.keys(SYMPTOM_SEVERITY);

export function getSymptomOptions(): string[] {
  return SYMPTOM_OPTIONS;
}

// AI severity scoring: analyzes symptoms to assign 1-10 score
export function calculateSeverityScore(symptoms: string[], age: number): number {
  if (symptoms.length === 0) return 1;
  
  const maxSeverity = Math.max(...symptoms.map(s => SYMPTOM_SEVERITY[s.toLowerCase()] || 2));
  const avgSeverity = symptoms.reduce((sum, s) => sum + (SYMPTOM_SEVERITY[s.toLowerCase()] || 2), 0) / symptoms.length;
  
  let score = maxSeverity * 0.6 + avgSeverity * 0.4;
  
  // Age factor: elderly and very young get priority boost
  if (age > 65) score += 1.5;
  else if (age > 75) score += 2;
  else if (age < 5) score += 1.5;
  else if (age < 2) score += 2;
  
  return Math.min(10, Math.max(1, Math.round(score * 10) / 10));
}

// Multi-factor priority scoring
export function calculatePriorityScore(patient: Patient): number {
  const now = new Date();
  const waitMinutes = (now.getTime() - patient.registeredAt.getTime()) / 60000;
  
  let priority = patient.severityScore * 10; // Base: severity (0-100)
  
  // Waiting time factor (increases over time)
  priority += Math.min(waitMinutes * 0.3, 20);
  
  // Age factor
  if (patient.age > 65) priority += 8;
  if (patient.age < 5) priority += 8;
  
  // Panic override
  if (patient.isPanic) priority = 200;
  
  return Math.round(priority * 10) / 10;
}

// Sort queue by priority (highest first)
export function sortQueue(patients: Patient[]): Patient[] {
  return [...patients]
    .filter(p => p.status === 'waiting')
    .map(p => ({ ...p, priorityScore: calculatePriorityScore(p) }))
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

// Estimate wait time based on position and doctor availability
export function estimateWaitTime(position: number, doctors: Doctor[]): number {
  const availableDoctors = doctors.filter(d => d.status === 'available' || d.status === 'busy');
  if (availableDoctors.length === 0) return position * 15;
  
  const avgConsultTime = availableDoctors.reduce((sum, d) => sum + d.avgConsultationTime, 0) / availableDoctors.length;
  return Math.round((position / availableDoctors.length) * avgConsultTime);
}

// Doctor load balancing: find best doctor for patient
export function assignDoctor(patient: Patient, doctors: Doctor[]): Doctor | null {
  const available = doctors.filter(d => d.status === 'available');
  if (available.length === 0) return null;
  
  // Sort by workload (least loaded first)
  return available.sort((a, b) => a.workload - b.workload)[0];
}

// No-show prediction (simplified)
export function predictNoShow(patient: Patient): number {
  const waitMinutes = (new Date().getTime() - patient.registeredAt.getTime()) / 60000;
  let probability = 0;
  
  if (waitMinutes > 60) probability += 0.2;
  if (waitMinutes > 120) probability += 0.3;
  if (patient.severityScore < 3) probability += 0.15;
  if (!patient.checkedIn) probability += 0.2;
  
  return Math.min(1, probability);
}

// Generate queue stats
export function getQueueStats(patients: Patient[], doctors: Doctor[]): QueueStats {
  const waiting = patients.filter(p => p.status === 'waiting');
  const inConsultation = patients.filter(p => p.status === 'in-consultation');
  const completed = patients.filter(p => p.status === 'completed');
  const noShows = patients.filter(p => p.status === 'no-show');
  
  const avgWait = waiting.length > 0 
    ? waiting.reduce((sum, p) => sum + (new Date().getTime() - p.registeredAt.getTime()) / 60000, 0) / waiting.length
    : 0;
  
  const hour = new Date().getHours();
  let peakPrediction = 'Normal';
  if (hour >= 9 && hour <= 11) peakPrediction = 'Peak Hours - High Traffic';
  else if (hour >= 14 && hour <= 16) peakPrediction = 'Moderate Traffic';
  else if (hour >= 17) peakPrediction = 'Winding Down';
  
  return {
    totalPatients: patients.length,
    waitingPatients: waiting.length,
    inConsultation: inConsultation.length,
    completed: completed.length,
    avgWaitTime: Math.round(avgWait),
    peakHourPrediction: peakPrediction,
    noShowRate: patients.length > 0 ? Math.round((noShows.length / patients.length) * 100) : 0,
  };
}

// Peak hour data for charts
export function getPeakHourData() {
  return [
    { hour: '6 AM', patients: 5, predicted: 8 },
    { hour: '7 AM', patients: 12, predicted: 15 },
    { hour: '8 AM', patients: 28, predicted: 30 },
    { hour: '9 AM', patients: 45, predicted: 42 },
    { hour: '10 AM', patients: 52, predicted: 50 },
    { hour: '11 AM', patients: 48, predicted: 45 },
    { hour: '12 PM', patients: 30, predicted: 32 },
    { hour: '1 PM', patients: 25, predicted: 28 },
    { hour: '2 PM', patients: 38, predicted: 35 },
    { hour: '3 PM', patients: 42, predicted: 40 },
    { hour: '4 PM', patients: 35, predicted: 33 },
    { hour: '5 PM', patients: 20, predicted: 22 },
    { hour: '6 PM', patients: 10, predicted: 12 },
  ];
}

// Heatmap data
export function getHeatmapData() {
  return [
    { area: 'Main Waiting Hall', density: 85, status: 'crowded' as const },
    { area: 'OPD Wing A', density: 60, status: 'moderate' as const },
    { area: 'OPD Wing B', density: 40, status: 'low' as const },
    { area: 'Emergency', density: 70, status: 'moderate' as const },
    { area: 'Pharmacy', density: 55, status: 'moderate' as const },
    { area: 'Lab & Diagnostics', density: 30, status: 'low' as const },
    { area: 'Registration Counter', density: 90, status: 'crowded' as const },
    { area: 'Corridor B', density: 20, status: 'low' as const },
  ];
}

// Generate demo token number
let tokenCounter = 100;
export function generateToken(): number {
  return ++tokenCounter;
}
