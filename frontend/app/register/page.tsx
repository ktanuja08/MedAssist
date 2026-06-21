'use client';

import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Pill, Mail, Lock, User, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [strength, setStrength] = useState(0);

  // Password strength calculation
  useEffect(() => {
    let score = 0;
    const pass = formData.password;
    if (pass.length >= 8) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    
    // Only count length < 8 as strength 0
    if (pass.length > 0 && pass.length < 8) setStrength(1); // Weak
    else if (pass.length >= 8 && score < 3) setStrength(2); // Medium
    else if (pass.length >= 8 && score >= 3) setStrength(3); // Strong
    else setStrength(0);
  }, [formData.password]);

  const getStrengthColor = () => {
    if (strength === 1) return 'bg-rose-500';
    if (strength === 2) return 'bg-amber-500';
    if (strength === 3) return 'bg-emerald-500';
    return 'bg-slate-200';
  };

  const getStrengthText = () => {
    if (strength === 1) return 'Weak - At least 8 characters required';
    if (strength === 2) return 'Medium - Add numbers or symbols';
    if (strength === 3) return 'Strong Password';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const sanitizedData = {
        ...formData,
        email: formData.email.trim(),
        password: formData.password.trim(),
      };
      await authApi.register(sanitizedData);
      // Redirect to login page after successful registration
      router.push('/login?registered=true');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-blue-600 text-white mb-4">
            <Pill size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Account</h1>
          <p className="text-slate-500 mt-2 font-medium">Join MedAssist AI for precision healthcare.</p>
        </div>

        <div className="card-premium p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-rose-50 text-rose-600 p-4 rounded-xl text-sm flex items-center gap-3 border border-rose-100"
                >
                  <AlertCircle size={20} className="shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  required
                  className="w-full rounded-2xl border border-slate-200 pl-12 pr-4 py-4 focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email"
                  required
                  className="w-full rounded-2xl border border-slate-200 pl-12 pr-4 py-4 focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="password"
                  required
                  className="w-full rounded-2xl border border-slate-200 pl-12 pr-4 py-4 focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
              
              {/* Strength Indicator */}
              {formData.password.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2 pt-1"
                >
                  <div className="flex gap-1 h-1.5 w-full">
                    <div className={cn("flex-1 rounded-full transition-all duration-500", strength >= 1 ? getStrengthColor() : "bg-slate-100")} />
                    <div className={cn("flex-1 rounded-full transition-all duration-500", strength >= 2 ? getStrengthColor() : "bg-slate-100")} />
                    <div className={cn("flex-1 rounded-full transition-all duration-500", strength >= 3 ? getStrengthColor() : "bg-slate-100")} />
                  </div>
                  <p className={cn("text-[10px] font-bold uppercase tracking-wider", strength === 1 ? 'text-rose-500' : strength === 2 ? 'text-amber-500' : 'text-emerald-500')}>
                    {getStrengthText()}
                  </p>
                </motion.div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || (formData.password.length > 0 && formData.password.length < 8)}
              className="w-full btn-primary py-4 text-lg font-bold mt-4 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Create Account"}
              {!loading && <ArrowRight className="ml-2" size={20} />}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="text-blue-600 font-bold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
