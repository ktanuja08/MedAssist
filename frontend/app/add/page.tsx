'use client';

import { useState, useEffect } from 'react';
import { medicationApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Plus, Check, Loader2, Clock, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function AddMedication() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  // State to hold multiple medications before submission
  const [medList, setMedList] = useState<Array<any>>([]);

  // Current form state
  const [manualForm, setManualForm] = useState({
    medicineName: '',
    dosage: '',
    duration: '',
    frequency: 'Daily',
    startDate: new Date().toISOString().split('T')[0],
    timing: '',
    instruction: '',
  });

  const handleAddToList = () => {
    if (!manualForm.medicineName || !manualForm.dosage || !manualForm.duration) {
      alert('Please fill in at least the Medicine Name, Dosage, and Duration.');
      return;
    }
    setMedList([...medList, manualForm]);
    setManualForm({
      medicineName: '',
      dosage: '',
      duration: '',
      frequency: 'Daily',
      startDate: new Date().toISOString().split('T')[0],
      timing: '',
      instruction: '',
    });
  };

  const handleRemoveFromList = (index: number) => {
    const newList = [...medList];
    newList.splice(index, 1);
    setMedList(newList);
  };

  const handleSubmitAll = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const allMeds = [...medList];
    // If the form has data but hasn't been added to the list, add it automatically
    if (manualForm.medicineName && manualForm.dosage && manualForm.duration) {
      allMeds.push(manualForm);
    }

    if (allMeds.length === 0) {
      alert('Please add at least one medication.');
      return;
    }

    setLoading(true);
    try {
      for (const med of allMeds) {
        await medicationApi.add(med);
      }
      router.push('/dashboard');
    } catch (error: any) {
      if (error.response?.status !== 401) {
        console.error('Failed to add medication(s):', error);
        alert('Failed to save medications. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Add New Medication</h1>
        <p className="text-slate-600 mt-2">Enter your medication details manually. You can add multiple before saving.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-premium space-y-6"
      >
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Medicine Name *</label>
            <input
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              placeholder="e.g. Metformin"
              value={manualForm.medicineName}
              onChange={(e) => setManualForm({ ...manualForm, medicineName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Dosage *</label>
            <input
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              placeholder="e.g. 500mg or 10ml"
              value={manualForm.dosage}
              onChange={(e) => setManualForm({ ...manualForm, dosage: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Duration *</label>
            <input
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              placeholder="e.g. 5 Days or Ongoing"
              value={manualForm.duration}
              onChange={(e) => setManualForm({ ...manualForm, duration: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Timing (Optional for syrups)</label>
          <div className="relative">
            <input
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              placeholder="e.g. 06:30 PM"
              value={manualForm.timing}
              onChange={(e) => setManualForm({ ...manualForm, timing: e.target.value.toUpperCase() })}
            />
            <Clock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <p className="text-[10px] text-slate-500 font-medium">Use format: <span className="text-blue-600">HH:MM AM/PM</span> (e.g. 07:00 AM)</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Frequency</label>
            <select
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
              value={manualForm.frequency}
              onChange={(e) => setManualForm({ ...manualForm, frequency: e.target.value })}
            >
              <option value="Daily">Daily</option>
              <option value="Alternate Days">Alternate Days</option>
              <option value="Weekly">Weekly</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Start Date</label>
            <input
              type="date"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              value={manualForm.startDate}
              onChange={(e) => setManualForm({ ...manualForm, startDate: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Instruction (Optional)</label>
          <textarea
            className="w-full rounded-xl border border-slate-200 px-4 py-3 focus:ring-2 focus:ring-blue-600 focus:outline-none"
            placeholder="e.g. Take after breakfast"
            value={manualForm.instruction}
            onChange={(e) => setManualForm({ ...manualForm, instruction: e.target.value })}
          />
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleAddToList}
            className="flex-1 py-3 px-4 border-2 border-blue-600 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add to List
          </button>
        </div>

        {medList.length > 0 && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 py-1 px-2 rounded-md text-sm">{medList.length}</span>
              Medicines ready to save
            </h3>
            <ul className="space-y-3">
              {medList.map((med, idx) => (
                <li key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <p className="font-semibold text-slate-800">{med.medicineName} <span className="text-slate-500 font-normal text-sm">({med.dosage})</span></p>
                    <p className="text-xs text-slate-500 mt-1">
                      {med.frequency} • {med.duration}
                      {med.timing && ` • ${med.timing}`}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleRemoveFromList(idx)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          onClick={handleSubmitAll}
          disabled={loading || (medList.length === 0 && !manualForm.medicineName)}
          className={cn(
            "w-full btn-primary py-4 gap-2 text-lg mt-6",
            (medList.length === 0 && !manualForm.medicineName) ? "opacity-50 cursor-not-allowed" : ""
          )}
        >
          {loading ? <Loader2 className="animate-spin" /> : <Check size={20} />}
          {medList.length > 0 ? `Save ${medList.length} Medication(s)` : 'Save Medication'}
        </button>
      </motion.div>
    </div>
  );
}
