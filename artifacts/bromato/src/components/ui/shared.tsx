import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { motion, useSpring, useTransform } from 'framer-motion';

export function GlassCard({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass rounded-2xl p-6", className)} {...props}>
      {children}
    </div>
  );
}

export function GradientButton({ 
  children, 
  className, 
  loading,
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      className={cn(
        "relative overflow-hidden rounded-xl bg-primary-gradient px-6 py-3 font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-primary/25 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none",
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      <div className="relative z-10 flex items-center justify-center gap-2">
        {loading && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
          />
        )}
        {children}
      </div>
      <div className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity" />
    </button>
  );
}

export function AnimatedCounter({ value, suffix = "" }: { value: number, suffix?: string }) {
  const spring = useSpring(0, { bounce: 0, duration: 1500 });
  
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString() + suffix);
  
  return <motion.span>{display}</motion.span>;
}

export function CircularProgress({ 
  value, 
  colorClass = "text-primary", 
  size = 120, 
  strokeWidth = 10,
  children
}: { 
  value: number; 
  colorClass?: string; 
  size?: number; 
  strokeWidth?: number;
  children?: React.ReactNode;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle 
          cx={size/2} cy={size/2} r={radius} 
          className="stroke-white/10" 
          strokeWidth={strokeWidth} 
          fill="transparent" 
        />
        <motion.circle
          cx={size/2} cy={size/2} r={radius}
          className={cn("transition-all duration-1000 ease-out", colorClass)}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children || (
          <span className="text-2xl font-bold tracking-tight">
            <AnimatedCounter value={value} />%
          </span>
        )}
      </div>
    </div>
  );
}

export function Badge({ children, className, variant = 'default' }: { children: React.ReactNode, className?: string, variant?: 'default' | 'outline' | 'primary' | 'destructive' | 'warning' | 'success' }) {
  const variants = {
    default: "bg-white/10 text-white/80",
    outline: "border border-white/20 text-white/80",
    primary: "bg-primary/20 text-primary border border-primary/30",
    destructive: "bg-destructive/20 text-destructive border border-destructive/30",
    warning: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
    success: "bg-green-500/20 text-green-400 border border-green-500/30",
  };
  
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", variants[variant], className)}>
      {children}
    </span>
  );
}
