'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap, Brain, Bell, Sparkles, Activity, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  return (
    <div className="flex flex-col gap-20 pb-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-[var(--primary)] text-sm font-bold mb-8 border border-blue-100"
          >
            <Sparkles size={16} /> <span>AI-Powered Wellness Intelligence</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto max-w-5xl text-6xl md:text-8xl font-black tracking-tighter text-slate-900 leading-[1.1]"
          >
            Your Health, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
              Perfectly Synchronized.
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-8 max-w-2xl text-xl text-slate-500 font-medium leading-relaxed"
          >
            MedAssist AI combines minute-level precision with smart prescription analysis. Never miss a dose, never doubt your schedule.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-6"
          >
            <Link href={isLoggedIn ? "/dashboard" : "/register"} className="btn-primary group">
              {isLoggedIn ? "Launch Dashboard" : "Get Started"} 
              <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            {!isLoggedIn && (
              <Link href="/login" className="btn-secondary">
                Sign In
              </Link>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-20 relative max-w-5xl mx-auto"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] rounded-[2.5rem] blur opacity-20" />
            <div className="relative rounded-[2rem] border bg-white p-3 shadow-2xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=2070" 
                alt="Dashboard Preview" 
                className="rounded-[1.5rem] object-cover w-full h-[500px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4">
        <div className="card-premium flex flex-wrap justify-around items-center gap-12 py-16 px-8 bg-white/50 backdrop-blur-sm">
          <StatItem icon={<Activity size={24} />} label="Doses Tracked" value="10k+" />
          <StatItem icon={<Heart size={24} />} label="Patient Trust" value="99.9%" />
          <StatItem icon={<ShieldCheck size={24} />} label="Precision Rate" value="100%" />
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-bold text-slate-900 tracking-tight">Zero-Doubt Adherence</h2>
          <p className="mt-4 text-slate-500 text-lg">Engineered for absolute accuracy and ease of use.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <FeatureCard 
            icon={<Zap size={32} />}
            title="Minute-Level Tracking"
            description="Whether it's 8:15 AM or 11:45 PM, our engine calculates dose windows with absolute precision."
            color="bg-blue-50 text-blue-600"
          />
          <FeatureCard 
            icon={<Brain size={32} />}
            title="Smart Extraction"
            description="Advanced AI that understands complex handwritten prescriptions and alternate-day cycles."
            color="bg-teal-50 text-teal-600"
          />
          <FeatureCard 
            icon={<ShieldCheck size={32} />}
            title="Medical-Grade Safety"
            description="Designed around HIPAA best practices to keep your sensitive medical data secure and private."
            color="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 mb-20">
        <div className="relative rounded-[3rem] bg-slate-900 overflow-hidden py-24 px-8 text-center text-white">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_#38bdf8_0%,_transparent_70%)]" />
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-4xl font-bold mb-8 relative z-10"
          >
            Ready to Perfect Your Health Journey?
          </motion.h2>
          <div className="flex flex-wrap justify-center gap-6 relative z-10">
            <Link href="/dashboard" className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-bold text-lg hover:bg-slate-100 transition-all shadow-xl">
              Get Started Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode, title: string, description: string, color: string }) {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="card-premium h-full group border-none bg-white/60 backdrop-blur-sm"
    >
      <div className={cn("w-16 h-16 rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 shadow-sm", color)}>
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-slate-900 mb-4">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium">{description}</p>
    </motion.div>
  );
}

function StatItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="text-[var(--primary)] mb-4 bg-slate-100 p-4 rounded-2xl">{icon}</div>
      <div className="text-4xl font-black text-slate-900 mb-1">{value}</div>
      <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</div>
    </div>
  );
}
