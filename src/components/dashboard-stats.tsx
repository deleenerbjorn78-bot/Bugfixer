'use client';

import { Bug, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';

interface StatsProps {
  total: number;
  newBugs: number;
  inProgress: number;
  fixed: number;
}

export function DashboardStats({ total, newBugs, inProgress, fixed }: StatsProps) {
  const stats = [
    {
      title: 'Total Bugs',
      value: total,
      icon: Bug,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      title: 'New',
      value: newBugs,
      icon: AlertCircle,
      color: 'text-destructive',
      bg: 'bg-destructive/10',
    },
    {
      title: 'In Progress',
      value: inProgress,
      icon: Clock,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      title: 'Fixed',
      value: fixed,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="overflow-hidden border-none shadow-md bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`${stat.bg} p-2 rounded-lg`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.title === 'Fixed' ? 'Resolved issues' : 'Active reports'}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
