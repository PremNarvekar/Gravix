'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Activity, Zap, ArrowRight, CheckCircle2, Trophy, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const features = [
  {
    icon: Activity,
    title: 'Smart Tracking',
    desc: 'Precision tracking for every run, walk, and gym session with live GPS metrics.'
  },
  {
    icon: Brain,
    title: 'AI Intelligence',
    desc: 'Gravix analyzes your performance data to build your next 30-day strategy.'
  },
  {
    icon: Sparkles,
    title: 'Performance Analytics',
    desc: 'Deep insights into your strength, endurance, and consistency levels.'
  }
];

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div className="min-h-screen bg-[#0E0F12] text-[#F5F5F7] selection:bg-primary/30 selection:text-primary">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0E0F12]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-12">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground text-xl font-bold italic">
              G
            </div>
            <span className="text-xl font-bold tracking-tight">GRAVIX</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Button asChild size="sm">
              <Link href="/register">Start Free</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs font-bold tracking-widest text-primary uppercase">
                <Zap className="h-3 w-3 fill-primary" />
                Performance OS
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
                Train Smarter. <br />
                <span className="text-muted-foreground">Perform Better.</span>
              </h1>
              <p className="max-w-lg text-lg lg:text-xl text-muted-foreground leading-relaxed">
                Gravix analyzes your gym and cardio data with AI to build your next 30-day strategy. Expert insight, zero guesswork.
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-4 pt-4">
                <Button size="lg" className="w-full sm:w-auto text-lg px-10 rounded-2xl group shadow-2xl shadow-primary/20" asChild>
                  <Link href="/register">
                    Start Free
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-10 rounded-2xl border-white/10 hover:bg-white/5" asChild>
                  <Link href="/#how-it-works">See How It Works</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Animated Character / Abstract Fitness Visual */}
              <div className="relative aspect-square w-full max-w-[500px] ml-auto">
                <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full" />
                <div className="relative z-10 w-full h-full flex items-center justify-center p-12 bg-white/[0.02] border border-white/[0.05] rounded-[40px] shadow-2xl backdrop-blur-3xl overflow-hidden">
                  <motion.div
                    animate={{
                      y: [0, -20, 0],
                      rotate: [0, 2, 0]
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative"
                  >
                    <svg viewBox="0 0 200 200" className="w-64 h-64 text-primary">
                      <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10 20" className="opacity-20 translate-middle" />
                      <path d="M60 140 L100 60 L140 140" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="100" cy="40" r="12" fill="currentColor" />
                      <motion.circle
                        cx="100" cy="100" r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        animate={{ r: [40, 60, 40], opacity: [0.5, 0.1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </svg>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary blur-[50px] opacity-30" />
                  </motion.div>

                  {/* Abstract Data Cards Overlay */}
                  <motion.div
                    animate={{ x: [0, 10, 0], y: [0, -10, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-10 right-10 bg-white shadow-2xl p-4 rounded-2xl border border-white/10"
                  >
                    <Trophy className="h-6 w-6 text-primary" />
                  </motion.div>
                  <motion.div
                    animate={{ x: [0, -10, 0], y: [0, 10, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-20 left-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10"
                  >
                    <Zap className="h-6 w-6 text-primary" />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 lg:py-40 bg-white/[0.01]">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Card className="p-10 h-full border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all group rounded-[32px]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-8 border border-primary/20 group-hover:scale-110 transition-transform">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                    <p className="text-muted-foreground leading-relaxed text-lg">
                      {f.desc}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Insight Section */}
      <section className="py-32 lg:py-48 border-y border-white/[0.05]">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1 relative">
              <Card className="p-8 bg-card border-white/10 rounded-[40px] shadow-2xl transform -rotate-2 relative z-10 h-80 flex flex-col justify-center items-center text-center overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 blur-3xl" />
                <Brain className="h-16 w-16 text-primary mb-6 relative z-10" />
                <h4 className="text-2xl font-bold relative z-10">AI Performance Review</h4>
                <div className="mt-6 flex gap-2 relative z-10">
                  <div className="h-2 w-12 rounded-full bg-primary" />
                  <div className="h-2 w-24 rounded-full bg-white/10" />
                  <div className="h-2 w-8 rounded-full bg-white/10" />
                </div>
              </Card>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/20 blur-[100px] rounded-full" />
            </div>
            <div className="order-1 lg:order-2 space-y-8">
              <h2 className="text-4xl lg:text-6xl font-bold tracking-tight">Expert Intelligence. <br /><span className="text-muted-foreground">Every Session.</span></h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Gravix doesnt just track reps. It understands your workload, flags recovery needs, and optimizes your progressive overload automatically.
              </p>
              <ul className="space-y-4">
                {[
                  'Volume analysis across body parts',
                  'Recovery & strain monitoring',
                  'Dynamic 30-day performance goals'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-lg font-medium">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-32 lg:py-48 text-center px-6">
        <div className="mx-auto max-w-4xl space-y-12">
          <h2 className="text-5xl lg:text-7xl font-bold tracking-tight">Start Your Performance Upgrade.</h2>
          <Button size="lg" className="h-16 px-16 text-xl rounded-2xl" asChild>
            <Link href="/register">Get Started</Link>
          </Button>
        </div>
      </section>

      <footer className="py-12 border-t border-white/[0.05] text-center">
        <p className="text-muted-foreground font-medium opacity-50">&copy; {new Date().getFullYear()} GRAVIX PERFORMANCE. Premium SaaS OS.</p>
      </footer>
    </div>
  );
}
