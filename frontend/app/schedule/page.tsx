'use client';

import { useState, useEffect } from 'react';
import { medicationApi, Medication } from '@/lib/api';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Pill, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Schedule() {
  const router = useRouter();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filteredMeds, setFilteredMeds] = useState<Medication[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchMedications = async () => {
      try {
        const response = await medicationApi.getAll();
        setMedications(response.data);
      } catch (error) {
        console.error('Failed to fetch medications:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMedications();
  }, [router]);

  useEffect(() => {
    const filterMedications = () => {
      const filtered = medications.filter(med => {
        const start = new Date(med.startDate || med.createdAt);
        start.setHours(0, 0, 0, 0);
        const target = new Date(selectedDate);
        target.setHours(0, 0, 0, 0);

        if (target < start) return false;

        const diffTime = Math.abs(target.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (med.frequency === 'Alternate Days') {
          return diffDays % 2 === 0;
        } else if (med.frequency === 'Weekly') {
          return target.getDay() === start.getDay();
        }
        
        // Default to Daily
        return true;
      });
      setFilteredMeds(filtered);
    };
    filterMedications();
  }, [selectedDate, medications]);

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4"
      >
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Daily Schedule</h1>
          <p className="text-slate-500 font-medium mt-2">A comprehensive timeline of your medication plan.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
          <button 
            onClick={() => changeDate(-1)}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="px-6 font-bold text-slate-700 flex items-center gap-2 min-w-[200px] justify-center">
            <CalendarIcon size={18} className="text-blue-600" />
            {selectedDate.toDateString() === new Date().toDateString() ? 'Today, ' : ''}
            {formatDate(selectedDate)}
          </div>
          <button 
            onClick={() => changeDate(1)}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>

        <div className="relative pb-12">
          {/* Vertical Timeline Line */}
          <div className="absolute left-[29px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 via-blue-200 to-transparent opacity-30" />

          <div className="space-y-8 relative">
            {filteredMeds.length === 0 ? (
              <div className="card-premium py-20 text-center">
                <p className="text-slate-500">No medications scheduled for this date.</p>
              </div>
            ) : (
              filteredMeds
                .sort((a, b) => {
                  const getMinutes = (t: string) => {
                    const timeParts = t.split(' ');
                    const [hourStr, minStr] = timeParts[0].split(':');
                    let hours = parseInt(hourStr);
                    const minutes = parseInt(minStr);
                    const ampm = timeParts[1];
                    if (ampm === 'PM' && hours !== 12) hours += 12;
                    if (ampm === 'AM' && hours === 12) hours = 0;
                    return hours * 60 + minutes;
                  };
                  return getMinutes(a.timing) - getMinutes(b.timing);
                })
                .map((med, index) => (
                  <motion.div 
                    key={med._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative pl-16"
                  >
                    {/* Timeline Dot */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="h-14 w-14 rounded-full bg-white border-4 border-blue-50 flex items-center justify-center shadow-lg z-10">
                        <div className="h-3 w-3 rounded-full bg-blue-600" />
                      </div>
                    </div>

                    {/* Content Card */}
                    <div className="card-premium hover:shadow-xl transition-all duration-300 group">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                            <Pill size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="text-xl font-black text-slate-900 leading-tight">
                                {med.medicineName}
                              </h3>
                              <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-black tracking-widest uppercase shadow-sm border border-blue-100">
                                {med.timing}
                              </span>
                            </div>
                        <p className="text-slate-500 font-medium mt-1 flex items-center gap-2 flex-wrap">
                          <span className="text-blue-600 font-bold">{med.dosage}</span>
                          {med.duration && (
                            <>
                              <span className="h-1 w-1 rounded-full bg-slate-300" />
                              <span className="text-slate-700 font-bold">{med.duration}</span>
                            </>
                          )}
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                          {med.instruction || 'As directed'}
                        </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 md:border-l md:pl-6 border-slate-100">
                          <div className={cn(
                            "px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2",
                            med.status === 'taken' ? "bg-emerald-50 text-emerald-600" :
                            med.status === 'due' ? "bg-amber-50 text-amber-600 animate-pulse" :
                            "bg-slate-50 text-slate-400"
                          )}>
                            {med.status === 'taken' ? <Check size={14} /> : <Clock size={14} />}
                            {med.status?.toUpperCase() || 'UPCOMING'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
            )}
          </div>
        </div>
    </div>
  );
}
