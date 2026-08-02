"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Bell,
  Calendar,
  Clock,
  Plus,
  Send,
  Dumbbell,
  Search,
  ChevronRight,
  Check,
} from "lucide-react";

// --- TYPES ---
interface Exercise {
  name: string;
  sets: number;
  reps: number;
  image: string;
}

interface RehabProgress {
  poseName: string;
  accuracy: number;
  status: "Perfect" | "Needs Correction" | "Critical Form Error";
  aiFeedback: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: "Pending" | "Completed";
  doctorFeedback?: string;
  assignedExercises?: Exercise[];
}

interface Reminder {
  id: string;
  title: string;
  time: string;
  priority: "High" | "Medium" | "Low";
}

interface Patient {
  id: string;
  name: string;
  age: number;
  condition: string;
  lastActive: string;
  overallProgress: number;
  rehabData: RehabProgress[];
  tasks: Task[];
  reminders: Reminder[];
}

const initialPatients: Patient[] = [
  {
    id: "patient-1",
    name: "Aarav Sharma",
    age: 34,
    condition: "Post-operative knee rehabilitation",
    lastActive: "Today, 10:42 AM",
    overallProgress: 72,
    rehabData: [
      { poseName: "Knee extension", accuracy: 91, status: "Perfect", aiFeedback: "Good control and full extension." },
      { poseName: "Supported squat", accuracy: 76, status: "Needs Correction", aiFeedback: "Keep your knee aligned over your toes." },
    ],
    tasks: [{
      id: "task-1", title: "Knee extension routine", description: "Complete the guided knee extensions slowly.", dueDate: "2026-08-03", status: "Pending",
      doctorFeedback: "Excellent progress. Keep the movement slow and pain-free.",
      assignedExercises: [{ name: "Seated knee extension", sets: 3, reps: 10, image: "https://images.unsplash.com/photo-1600965962102-9d260a71890d?auto=format&fit=crop&w=800&q=80" }],
    }],
    reminders: [{ id: "reminder-1", title: "Complete knee routine", time: "08:00", priority: "High" }],
  },
  {
    id: "patient-2", name: "Maya Thapa", age: 48, condition: "Shoulder mobility rehabilitation", lastActive: "Yesterday, 6:15 PM", overallProgress: 58,
    rehabData: [{ poseName: "Wall slide", accuracy: 82, status: "Needs Correction", aiFeedback: "Avoid lifting your shoulder toward your ear." }], tasks: [], reminders: [],
  },
];

export default function DoctorDashboard() {
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(initialPatients[0].id);
  const [activeTab, setActiveTab] = useState<"overview" | "tasks" | "reminders">("overview");

  // Form states
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderTime, setNewReminderTime] = useState("");
  const [newReminderPriority, setNewReminderPriority] = useState<"High" | "Medium" | "Low">("Medium");

  const [feedbackInputs, setFeedbackInputs] = useState<{ [taskId: string]: string }>({});
  const [patientQuery, setPatientQuery] = useState("");

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];
  const visiblePatients = useMemo(() => patients.filter((patient) =>
    `${patient.name} ${patient.condition}`.toLowerCase().includes(patientQuery.toLowerCase())
  ), [patients, patientQuery]);

  const persistCarePlan = async (action: 'task' | 'reminder' | 'feedback', data: object) => {
    if (!selectedPatientId) return false;
    try {
      const response = await fetch(`/api/patients/${selectedPatientId}/care-plan`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, data }),
      });
      if (response.ok) return true;
      const body = await response.json() as { error?: string };
      window.alert(body.error ?? 'Could not save this change.');
    } catch {
      window.alert('Could not reach the care-plan service.');
    }
    return false;
  };

  // --- ADD TASK TO FIRESTORE ---
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !selectedPatientId) return;

    const newTask: Task = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDesc,
      dueDate: newTaskDueDate || "Tomorrow",
      status: "Pending",
      assignedExercises: [
        {
          name: "Recommended Pose Exercise",
          sets: 3,
          reps: 10,
          image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&auto=format&fit=crop&q=60",
        },
      ],
    };

    if (!await persistCarePlan('task', newTask)) return;

    setPatients((current) => current.map((patient) =>
      patient.id === selectedPatientId ? { ...patient, tasks: [...patient.tasks, newTask] } : patient
    ));
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskDueDate("");
  };

  // --- ADD REMINDER TO FIRESTORE ---
  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle || !selectedPatientId) return;

    const newRem: Reminder = {
      id: `rem_${Date.now()}`,
      title: newReminderTitle,
      time: newReminderTime || "12:00 PM",
      priority: newReminderPriority,
    };

    if (!await persistCarePlan('reminder', newRem)) return;

    setPatients((current) => current.map((patient) =>
      patient.id === selectedPatientId ? { ...patient, reminders: [...patient.reminders, newRem] } : patient
    ));
    setNewReminderTitle("");
    setNewReminderTime("");
  };

  // --- SAVE DOCTOR FEEDBACK TO FIRESTORE ---
  const handleSaveFeedback = async (taskId: string) => {
    const feedbackText = feedbackInputs[taskId];
    if (!feedbackText || !selectedPatientId || !selectedPatient) return;

    const updatedTasks = selectedPatient.tasks.map((task) =>
      task.id === taskId ? { ...task, doctorFeedback: feedbackText } : task
    );

    if (!await persistCarePlan('feedback', { taskId, feedback: feedbackText })) return;

    setPatients((current) => current.map((patient) =>
      patient.id === selectedPatientId ? { ...patient, tasks: updatedTasks } : patient
    ));
    setFeedbackInputs((prev) => ({ ...prev, [taskId]: "" }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* SIDEBAR */}
      <aside className="w-80 shrink-0 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-4 text-emerald-600 font-bold text-lg">
            <Activity className="w-6 h-6" />
            <span>SahayogCare Doctor</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={patientQuery}
              onChange={(event) => setPatientQuery(event.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-100 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {visiblePatients.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No patients are available yet.
            </div>
          ) : (
            visiblePatients.map((patient) => {
              const isSelected = patient.id === selectedPatientId;
              return (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    isSelected ? "border-emerald-300 bg-emerald-50 shadow-sm" : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">{patient.name.split(' ').map((name) => name[0]).join('')}</span><h4 className="font-semibold text-slate-900">{patient.name}</h4></div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {patient.condition} • {patient.age}y/o
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="w-24 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{ width: `${patient.overallProgress}%` }}
                        ></div>
                      </div>
                      <span className="text-[10px] font-medium text-slate-500">
                        {patient.overallProgress}%
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">• Active</span>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${isSelected ? "text-emerald-600" : "text-slate-300"}`} />
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {!selectedPatient ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <Activity className="w-12 h-12 text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-700">No Patient Selected</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select a patient from the left panel.
            </p>
          </div>
        ) : (
          <>
            <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{selectedPatient.name}</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Condition: <span className="font-medium text-slate-700">{selectedPatient.condition}</span> | Last AI Session: {selectedPatient.lastActive}
                </p>
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl">
                {(
                  [
                    { id: "overview", label: "AI Progress", icon: Activity },
                    { id: "tasks", label: "Assignments & Feedback", icon: Dumbbell },
                    { id: "reminders", label: "Reminders", icon: Bell },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                        isActive ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8">
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Recovery</span>
                      <div className="text-3xl font-extrabold text-slate-900 mt-2">{selectedPatient.overallProgress}%</div>
                      <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${selectedPatient.overallProgress}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assigned Tasks</span>
                      <div className="text-3xl font-extrabold text-slate-900 mt-2">{(selectedPatient.tasks || []).length}</div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Reminders</span>
                      <div className="text-3xl font-extrabold text-slate-900 mt-2">{(selectedPatient.reminders || []).length}</div>
                    </div>
                  </div>

                  {/* REHAB AI DATA FEED */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-emerald-600" />
                      Rehab AI Pose Metrics
                    </h3>
                    <div className="grid gap-4">
                      {(!selectedPatient.rehabData || selectedPatient.rehabData.length === 0) ? (
                        <p className="text-xs text-slate-400">No AI sessions recorded in Firestore for this patient yet.</p>
                      ) : (
                        selectedPatient.rehabData.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-emerald-100 text-emerald-700">
                                {item.accuracy}%
                              </div>
                              <div>
                                <h4 className="font-semibold text-slate-900">{item.poseName}</h4>
                                <p className="text-xs text-slate-500">{item.aiFeedback}</p>
                              </div>
                            </div>
                            <span className="text-xs px-3 py-1 rounded-full font-medium bg-emerald-100 text-emerald-800">
                              {item.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: TASKS & FEEDBACK */}
              {activeTab === "tasks" && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-7 space-y-6">
                    <h3 className="text-lg font-bold text-slate-900">Current Assigned Tasks</h3>
                    {(!selectedPatient.tasks || selectedPatient.tasks.length === 0) ? (
                      <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500 text-xs">
                        No tasks currently assigned to {selectedPatient.name}.
                      </div>
                    ) : (
                      selectedPatient.tasks.map((task) => (
                        <div key={task.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 bg-slate-100 text-slate-600">
                                {task.status}
                              </span>
                              <h4 className="font-bold text-slate-900 text-base">{task.title}</h4>
                              <p className="text-xs text-slate-500">{task.description}</p>
                            </div>
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Due: {task.dueDate}
                            </span>
                          </div>

                          <div className="border-t border-slate-100 pt-3">
                            <label className="text-xs font-semibold text-slate-700 block mb-1">
                              Doctor's Feedback
                            </label>
                            {task.doctorFeedback ? (
                              <div className="bg-emerald-50 text-emerald-900 p-3 rounded-xl text-xs flex justify-between items-center">
                                <span>"{task.doctorFeedback}"</span>
                                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Write feedback for patient to view..."
                                  value={feedbackInputs[task.id] || ""}
                                  onChange={(e) =>
                                    setFeedbackInputs({ ...feedbackInputs, [task.id]: e.target.value })
                                  }
                                  className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                />
                                <button
                                  onClick={() => handleSaveFeedback(task.id)}
                                  className="bg-emerald-600 text-white text-xs px-3 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
                                >
                                  Send
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* TASK ASSIGNMENT FORM */}
                  <div className="col-span-5">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-6">
                      <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-emerald-600" /> Assign New Task
                      </h3>
                      <form onSubmit={handleAddTask} className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-slate-600">Task Title</label>
                          <input
                            type="text"
                            placeholder="e.g., Ankle Extension"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            className="w-full text-xs mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-600">Description / Instructions</label>
                          <textarea
                            placeholder="Keep form straight..."
                            value={newTaskDesc}
                            onChange={(e) => setNewTaskDesc(e.target.value)}
                            rows={3}
                            className="w-full text-xs mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          ></textarea>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-600">Due Date</label>
                          <input
                            type="date"
                            value={newTaskDueDate}
                            onChange={(e) => setNewTaskDueDate(e.target.value)}
                            className="w-full text-xs mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-emerald-600 text-white font-medium text-xs py-2.5 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Send className="w-3.5 h-3.5" /> Assign Task
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: REMINDERS */}
              {activeTab === "reminders" && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-7 space-y-4">
                    <h3 className="text-lg font-bold text-slate-900">Scheduled Reminders</h3>
                    {(!selectedPatient.reminders || selectedPatient.reminders.length === 0) ? (
                      <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500 text-xs">
                        No active reminders set.
                      </div>
                    ) : (
                      selectedPatient.reminders.map((rem) => (
                        <div key={rem.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-3">
                            <Bell className="w-4 h-4 text-amber-600" />
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{rem.title}</h4>
                              <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" /> {rem.time}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                            {rem.priority}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* REMINDER FORM */}
                  <div className="col-span-5">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-600" /> Set Reminder
                      </h3>
                      <form onSubmit={handleAddReminder} className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-slate-600">Reminder Title</label>
                          <input
                            type="text"
                            placeholder="e.g., Ice Knee 15 Mins"
                            value={newReminderTitle}
                            onChange={(e) => setNewReminderTitle(e.target.value)}
                            className="w-full text-xs mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-600">Time</label>
                          <input
                            type="time"
                            value={newReminderTime}
                            onChange={(e) => setNewReminderTime(e.target.value)}
                            className="w-full text-xs mt-1 p-2.5 bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <button type="submit" className="w-full bg-emerald-600 text-white font-medium text-xs py-2.5 rounded-lg hover:bg-emerald-700 transition-colors">
                          Set Reminder
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
