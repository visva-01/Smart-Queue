import { Patient, Doctor, calculateSeverityScore, calculatePriorityScore } from './queue-engine';

const randomId = () => Math.random().toString(36).substring(2, 10);

const symptomSets = [
  ['chest pain', 'difficulty breathing'],
  ['high fever', 'persistent vomiting'],
  ['cold', 'cough', 'sore throat'],
  ['fracture'],
  ['severe headache', 'dizziness'],
  ['abdominal pain', 'nausea'],
  ['back pain', 'fatigue'],
  ['skin rash'],
  ['mild fever', 'body ache'],
  ['ear pain'],
  ['joint pain', 'fatigue'],
  ['burn'],
  ['eye irritation'],
  ['dehydration', 'dizziness'],
  ['infection', 'high fever'],
];

const names = [
  'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Sunita Devi',
  'Mohammad Ali', 'Lakshmi Iyer', 'Vikram Singh', 'Anita Gupta',
  'Ravi Shankar', 'Meera Nair', 'Suresh Reddy', 'Kavitha Rao',
  'Deepak Joshi', 'Fatima Begum', 'Arjun Das',
];

export function generateDemoPatients(count = 15): Patient[] {
  const now = Date.now();
  return names.slice(0, count).map((name, i) => {
    const symptoms = symptomSets[i % symptomSets.length];
    const age = Math.floor(Math.random() * 70) + 5;
    const severity = calculateSeverityScore(symptoms, age);
    const registeredAt = new Date(now - (Math.random() * 120 * 60000));
    
    const patient: Patient = {
      id: randomId(),
      name,
      age,
      gender: i % 3 === 0 ? 'Female' : 'Male',
      symptoms,
      symptomDescription: symptoms.join(', '),
      registeredAt,
      tokenNumber: 101 + i,
      status: i < 2 ? 'in-consultation' : i < 12 ? 'waiting' : 'completed',
      severityScore: severity,
      priorityScore: 0,
      estimatedWaitTime: 0,
      isPanic: false,
      isAnonymous: false,
      contactPhone: `+91 ${Math.floor(7000000000 + Math.random() * 3000000000)}`,
      checkedIn: Math.random() > 0.2,
    };
    patient.priorityScore = calculatePriorityScore(patient);
    return patient;
  });
}

export function generateDemoDoctors(): Doctor[] {
  return [
    { id: 'd1', name: 'Dr. Anil Kapoor', specialization: 'General Medicine', available: true, patientsHandled: 12, avgConsultationTime: 10, workload: 65, status: 'busy', currentPatient: undefined },
    { id: 'd2', name: 'Dr. Shalini Mehta', specialization: 'Cardiology', available: true, patientsHandled: 8, avgConsultationTime: 15, workload: 40, status: 'available' },
    { id: 'd3', name: 'Dr. Rajan Verma', specialization: 'Orthopedics', available: true, patientsHandled: 10, avgConsultationTime: 12, workload: 55, status: 'busy', currentPatient: undefined },
    { id: 'd4', name: 'Dr. Nandini Roy', specialization: 'Pediatrics', available: false, patientsHandled: 6, avgConsultationTime: 8, workload: 0, status: 'break' },
    { id: 'd5', name: 'Dr. Farhan Sheikh', specialization: 'Emergency', available: true, patientsHandled: 15, avgConsultationTime: 7, workload: 80, status: 'busy', currentPatient: undefined },
  ];
}
