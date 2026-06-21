'use client';

import { useState, useEffect } from 'react';
import { medicationApi, Medication } from '@/lib/api';
import { CheckCircle2, Clock, AlertCircle, RefreshCw, Pill as PillIcon, Plus, Bell, BellRing } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMedications = async () => {
    try {
      setRefreshing(true);
      const response = await medicationApi.getReminders();
      setMedications(response.data);
    } catch (error) {
      console.error('Failed to fetch medications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Small delay to ensure localStorage is available (Next.js hydration)
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
      } else {
        fetchMedications();
      }
    };
    
    checkAuth();
  }, [router]);

  const handleMarkTaken = async (id: string) => {
    try {
      await medicationApi.markAsTaken(id);
      fetchMedications();
    } catch (error) {
      console.error('Failed to mark as taken:', error);
    }
  };

  const takenCount = medications.filter(m => m.taken).length;
  const progress = medications.length > 0 ? (takenCount / medications.length) * 100 : 0;

  const getTimeCategory = (timing: string) => {
    const hour = parseInt(timing.split(':')[0]);
    const ampm = timing.split(' ')[1];
    
    if (ampm === 'AM') {
      if (hour >= 5 && hour < 12) return 'Morning';
      return 'Night';
    } else {
      if (hour === 12 || hour < 5) return 'Afternoon';
      if (hour >= 5 && hour < 9) return 'Evening';
      return 'Night';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Header & Progress */}
      <div className="grid gap-8 lg:grid-cols-3 mb-10">
        <div className="lg:col-span-2">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-extrabold text-slate-900 tracking-tight"
          >
            Your Daily <span className="text-[var(--primary)]">Wellness</span>
          </motion.h1>
          <p className="text-slate-500 text-lg mt-2 font-medium">Monitoring your health journey with precision.</p>
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card-premium flex items-center gap-6 bg-gradient-to-br from-white to-slate-50/50"
        >
          <div className="relative h-20 w-20">
            <svg className="h-full w-full" viewBox="0 0 36 36">
              <path
                className="stroke-slate-100"
                strokeWidth="3"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="stroke-blue-600 transition-all duration-1000 ease-out"
                strokeWidth="3"
                strokeDasharray={`${progress}, 100`}
                strokeLinecap="round"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-blue-600">
              {Math.round(progress)}%
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Adherence</p>
            <p className="text-2xl font-bold text-slate-900">{takenCount}/{medications.length}</p>
            <p className="text-sm text-slate-500">Doses taken</p>
          </div>
        </motion.div>
      </div>

      {/* Medication List */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Clock className="text-blue-600" size={20} />
          Today's Schedule
        </h2>
        <div className="flex gap-2">
           <button 
            onClick={fetchMedications}
            className={cn("p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-all", refreshing && "animate-spin")}
            title="Refresh schedule"
          >
            <RefreshCw size={20} />
          </button>
          <Link href="/add" className="btn-primary py-2 px-4 text-xs">
            <Plus size={16} className="mr-1" /> Add New
          </Link>
        </div>
      </div>

      {medications.length === 0 ? (
        <div className="card-premium py-20 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-400">
            <PillIcon size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No medications found</h3>
          <p className="text-slate-500 mt-2">Start by adding your first medication.</p>
          
          <div className="flex items-center justify-center mt-8">
            <Link href="/add" className="btn-primary w-full sm:w-auto">
              Add Medication
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {medications.map((med) => (
              <motion.div
                key={med._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "card-premium flex flex-wrap items-center justify-between gap-4 border-l-4",
                  med.status === 'taken' ? "border-l-emerald-500 bg-emerald-50/30" : 
                  med.status === 'missed' ? "border-l-rose-500 bg-rose-50/30" : 
                  med.status === 'due' ? "border-l-amber-500 bg-amber-50/30 shadow-lg scale-[1.01]" : 
                  "border-l-blue-500"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-3 rounded-xl",
                    med.status === 'taken' ? "bg-emerald-100 text-emerald-600" :
                    med.status === 'missed' ? "bg-rose-100 text-rose-600" :
                    med.status === 'due' ? "bg-amber-100 text-amber-600" :
                    "bg-blue-100 text-blue-600"
                  )}>
                    <PillIcon size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">{med.medicineName}</h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                        {getTimeCategory(med.timing)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                      <span className="text-sm text-slate-600 flex items-center gap-1">
                        <Clock size={14} /> {med.timing}
                      </span>
                      <span className="text-sm text-slate-600 flex items-center gap-1">
                        <CheckCircle2 size={14} /> {med.dosage}
                      </span>
                      {med.duration && (
                        <span className="text-sm text-slate-500 font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                           <Clock size={12} /> {med.duration}
                        </span>
                      )}
                      {med.frequency && (
                        <span className="text-sm text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                           <RefreshCw size={12} className={cn(med.status === 'due' && "animate-spin")} /> {med.frequency}
                        </span>
                      )}
                      {med.instruction && (
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                          {med.instruction}
                        </span>
                      )}
                      {med.nextReminder && (
                        <span className="w-full md:w-auto text-[10px] font-black text-blue-500 bg-blue-50/50 px-2 py-1 rounded-lg flex items-center gap-1 mt-1 md:mt-0">
                          <Clock size={10} /> Next: {med.nextReminder}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  {med.status === 'due' && (
                    <motion.div 
                      animate={{ opacity: [1, 0.5, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="hidden md:block text-[10px] font-bold text-amber-600 uppercase tracking-tighter"
                    >
                      Due Now
                    </motion.div>
                  )}
                  {med.status === 'taken' ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-100 px-4 py-2 rounded-xl">
                      <CheckCircle2 size={20} />
                      Taken
                    </div>
                  ) : (
                    <button
                      onClick={() => handleMarkTaken(med._id)}
                      className={cn(
                        "btn-primary py-2 px-6",
                        med.status === 'due' ? "bg-amber-600 hover:bg-amber-700" : ""
                      )}
                    >
                      Mark as Taken
                    </button>
                  )}
                  {med.status === 'missed' && (
                    <div className="flex items-center gap-2 text-rose-600 font-bold bg-rose-100 px-4 py-2 rounded-xl">
                      <AlertCircle size={20} />
                      Missed
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
