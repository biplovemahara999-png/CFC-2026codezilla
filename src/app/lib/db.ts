import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  doc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';

// Types
export interface Appointment {
  id?: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: any;
}

export interface PillSchedule {
  id?: string;
  userId: string;
  medicationName: string;
  dosage: string;
  time: string;
  taken: boolean;
  startDate: string;
}

// Database Services
export const dbService = {
  // --- Appointments ---
  async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>) {
    try {
      const docRef = await addDoc(collection(db, 'appointments'), {
        ...appointment,
        createdAt: serverTimestamp(),
      });
      return { success: true, id: docRef.id };
    } catch (error: any) {
      console.error("Error creating appointment:", error);
      return { success: false, error: error.message };
    }
  },

  async getPatientAppointments(patientId: string) {
    try {
      const q = query(collection(db, 'appointments'), where('patientId', '==', patientId));
      const querySnapshot = await getDocs(q);
      const data: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Appointment);
      });
      return { success: true, data };
    } catch (error: any) {
      console.error("Error fetching appointments:", error);
      return { success: false, error: error.message };
    }
  },

  // --- Pill Tracker ---
  async addPill(pill: Omit<PillSchedule, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, 'prescriptions'), pill);
      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  async togglePillTaken(pillId: string, currentStatus: boolean) {
    try {
      const pillRef = doc(db, 'prescriptions', pillId);
      await updateDoc(pillRef, { taken: !currentStatus });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};