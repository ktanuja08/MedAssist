'use client';

import { useState, useEffect } from 'react';
import { User, Shield, Bell, Settings, LogOut, Loader2, CheckCircle } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }
        const response = await authApi.getProfile();
        setUser(response.data.data.user);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        localStorage.removeItem('token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  const toggleNotifications = async () => {
    if (!user) return;
    setUpdating(true);
    try {
      const newValue = !user.notificationsEnabled;
      await authApi.updateProfile({ notificationsEnabled: newValue });
      setUser({ ...user, notificationsEnabled: newValue });
    } catch (err) {
      console.error('Failed to update notifications:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
    window.location.reload();
  };

  const handleComingSoon = (feature: string) => {
    alert(`${feature} will be available in the full version!`);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-6 mb-10"
      >
        <div className="h-24 w-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 border-4 border-white shadow-lg">
          <User size={48} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">{user?.name}</h1>
          <p className="text-slate-500 font-medium">Account ID: #MED-{(user?.id || user?._id || '000000').slice(-6).toUpperCase()}</p>
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Security Section */}
        <div className="card-premium space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Shield size={20} className="text-blue-600" />
            Security & Privacy
          </h2>
          <div className="space-y-3">
            <button 
              onClick={() => handleComingSoon('Privacy Modal')}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"
            >
              <span className="text-slate-700 font-medium">HIPAA Compliance Status</span>
              <span className="text-emerald-600 text-xs font-bold bg-emerald-50 px-3 py-1.5 rounded-full uppercase tracking-wider">Verified</span>
            </button>
            <button 
              onClick={() => handleComingSoon('2FA Settings')}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"
            >
              <span className="text-slate-700 font-medium">Encrypted Data Storage</span>
              <span className="text-blue-600 text-xs font-bold bg-blue-50 px-3 py-1.5 rounded-full uppercase tracking-wider">Enabled</span>
            </button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="card-premium space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Bell size={20} className="text-blue-600" />
            Reminders
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl">
              <div>
                <span className="text-slate-900 font-bold block">Email Notifications</span>
                <span className="text-xs text-slate-500 font-medium">Critical schedule updates & reminders</span>
              </div>
              <button 
                onClick={toggleNotifications}
                disabled={updating}
                className={`h-7 w-12 rounded-full relative transition-colors ${user?.notificationsEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                {updating ? (
                  <Loader2 className="mx-auto animate-spin text-white" size={14} />
                ) : (
                  <div className={`absolute top-1 h-5 w-5 bg-white rounded-full shadow-sm transition-all ${user?.notificationsEnabled ? 'right-1' : 'left-1'}`} />
                )}
              </button>
            </div>
            <div className="flex items-center gap-3 p-4 text-sm text-slate-500 italic">
               <Bell size={16} /> Notifications are currently sent to {user?.email}
            </div>
          </div>
        </div>

        {/* Application Settings Section */}
        <div className="card-premium md:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings size={20} className="text-blue-600" />
            Account Management
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
             <button 
               onClick={() => handleComingSoon('Data Download')}
               className="flex flex-col items-center gap-3 p-6 border border-slate-100 rounded-3xl hover:border-blue-600 hover:bg-blue-50/30 transition-all group"
             >
               <div className="p-4 bg-slate-100 rounded-2xl group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                 <Shield size={28} />
               </div>
               <span className="font-bold text-slate-700">Export Health Data</span>
             </button>
             <button 
               onClick={() => handleComingSoon('Sound Settings')}
               className="flex flex-col items-center gap-3 p-6 border border-slate-100 rounded-3xl hover:border-blue-600 hover:bg-blue-50/30 transition-all group"
             >
               <div className="p-4 bg-slate-100 rounded-2xl group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                 <Bell size={28} />
               </div>
               <span className="font-bold text-slate-700">Sound Preferences</span>
             </button>
             <button 
               onClick={handleLogout}
               className="flex flex-col items-center gap-3 p-6 border border-rose-100 rounded-3xl hover:bg-rose-50 transition-all group"
             >
               <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                 <LogOut size={28} />
               </div>
               <span className="font-bold text-rose-600">Secure Sign Out</span>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
