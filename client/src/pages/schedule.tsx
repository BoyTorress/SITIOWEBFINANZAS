import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { Clock, Calendar, Target, TrendingUp } from "lucide-react";

interface ScheduleOptimization {
  recommendedHours: number;
  weeklyDistribution: Array<{
    day: string;
    hours: number;
    slots: string[];
  }>;
  projectedIncome: number;
  efficiency: number;
}

export default function Schedule() {
  const { users } = useAuth();
  const brandon = users?.find(u => u.role === 'brandon');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const { data: schedules, isLoading: schedulesLoading } = useQuery({
    queryKey: ["/api/schedules", brandon?.id],
    enabled: !!brandon?.id,
  });

  const { data: optimization, isLoading: optimizationLoading } = useQuery<ScheduleOptimization>({
    queryKey: ["/api/schedule/optimize", brandon?.id],
    enabled: !!brandon?.id,
  });

  const addScheduleMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/schedules', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedules"] });
      toast({
        title: "Horario registrado",
        description: "Las horas de trabajo se han registrado exitosamente.",
      });
      setStartTime('');
      setEndTime('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo registrar el horario.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandon || !startTime || !endTime) return;

    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay();

    addScheduleMutation.mutate({
      userId: brandon.id,
      type: 'uber',
      dayOfWeek,
      startTime,
      endTime,
      isRecurring: false,
      date: date.toISOString(),
      description: `Trabajo Uber registrado manualmente`
    });
  };

  const calculateHours = (start: string, end: string): number => {
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    return (endMinutes - startMinutes) / 60;
  };

  const weekDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  
  // University schedule blocks
  const universitySchedule = [
    { day: 1, start: '08:30', end: '16:00', label: 'Universidad' },
    { day: 2, start: '08:30', end: '10:00', label: 'Universidad' },
    { day: 2, start: '14:30', end: '17:45', label: 'Universidad' },
    { day: 3, start: '08:30', end: '11:45', label: 'Universidad' },
    { day: 3, start: '14:30', end: '17:45', label: 'Universidad' },
    { day: 4, start: '14:30', end: '19:30', label: 'Universidad' },
    { day: 5, start: '08:30', end: '10:00', label: 'Universidad' },
  ];

  // Recommended schedule
  const recommendedSchedule = [
    { day: 1, start: '05:00', end: '07:00', label: 'Uber (Recomendado)' },
    { day: 2, start: '05:00', end: '07:00', label: 'Uber (Recomendado)' },
    { day: 2, start: '10:00', end: '14:30', label: 'Uber (Recomendado)' },
    { day: 3, start: '05:00', end: '07:00', label: 'Uber (Recomendado)' },
    { day: 3, start: '11:45', end: '14:30', label: 'Uber (Recomendado)' },
    { day: 4, start: '05:00', end: '07:00', label: 'Uber (Recomendado)' },
    { day: 4, start: '19:30', end: '23:00', label: 'Uber (Recomendado)' },
    { day: 5, start: '05:00', end: '07:00', label: 'Uber (Recomendado)' },
    { day: 5, start: '10:00', end: '23:00', label: 'Uber (Recomendado)' },
    { day: 6, start: '05:00', end: '23:00', label: 'Uber (Recomendado)' },
    { day: 0, start: '05:00', end: '20:00', label: 'Uber (Recomendado)' },
  ];

  if (schedulesLoading || optimizationLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-muted rounded-xl"></div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Sistema de Horarios Inteligente</h2>
        <p className="text-muted-foreground">Optimización automática para maximizar ingresos respetando universidad</p>
      </div>

      {/* Schedule Optimization */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Recomendación Automática</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-green-500/5 dark:bg-green-500/10 rounded-xl border border-green-500/20">
              <h4 className="font-semibold text-green-600 mb-2">📅 Horarios Óptimos Esta Semana</h4>
              <ul className="space-y-2 text-sm">
                <li>• Lun-Vie: 05:00-07:00 (10 horas)</li>
                <li>• Martes: 10:00-14:30 (4.5 horas)</li>
                <li>• Miércoles: 11:45-14:30 (2.75 horas)</li>
                <li>• Jueves: 19:30-23:00 (3.5 horas)</li>
                <li>• Viernes: 10:00-23:00 (13 horas)</li>
                <li>• Sábado: 05:00-23:00 (18 horas)</li>
                <li>• Domingo: 05:00-20:00 (15 horas)</li>
              </ul>
              <div className="mt-3 p-2 bg-green-500/10 rounded">
                <p className="text-sm font-medium text-green-600">
                  Total recomendado: 66.75 horas = $667,500
                </p>
              </div>
            </div>

            <div className="p-4 bg-red-500/5 dark:bg-red-500/10 rounded-xl border border-red-500/20">
              <h4 className="font-semibold text-red-600 mb-2">🚫 Horarios Bloqueados</h4>
              <ul className="space-y-2 text-sm">
                <li>• Lunes: 08:30-16:00 (Universidad)</li>
                <li>• Martes: 08:30-10:00, 14:30-17:45</li>
                <li>• Miércoles: 08:30-11:45, 14:30-17:45</li>
                <li>• Jueves: 14:30-19:30 (Universidad)</li>
                <li>• Viernes: 08:30-10:00 (Universidad)</li>
                <li>• Todos los días: 23:00-05:00 (Descanso)</li>
              </ul>
              <div className="mt-3 p-2 bg-red-500/10 rounded">
                <p className="text-sm font-medium text-red-600">Horas bloqueadas: 35.25 horas/semana</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Schedule Visual */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Visualización Semanal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Time Headers */}
              <div className="grid grid-cols-8 gap-1 mb-2">
                <div className="text-xs font-medium text-center py-2"></div>
                {weekDays.slice(1).concat(weekDays.slice(0, 1)).map((day, index) => (
                  <div key={index} className="text-xs font-medium text-center py-2">{day.slice(0, 3)}</div>
                ))}
              </div>
              
              {/* Schedule Grid */}
              <div className="space-y-1">
                {/* Early Morning 05:00-08:00 */}
                <div className="grid grid-cols-8 gap-1">
                  <div className="text-xs py-1 text-center font-medium">05:00</div>
                  {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => {
                    const hasRecommended = recommendedSchedule.find(s => s.day === dayIndex && s.start === '05:00');
                    return (
                      <div 
                        key={dayIndex} 
                        className={`h-8 rounded border flex items-center justify-center ${
                          hasRecommended 
                            ? 'bg-green-500/20 border-green-500/40' 
                            : 'bg-muted'
                        }`}
                      >
                        {hasRecommended && (
                          <span className="text-xs font-medium text-green-600">Uber</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* University Hours 08:00-12:00 */}
                <div className="grid grid-cols-8 gap-1">
                  <div className="text-xs py-1 text-center font-medium">08:00</div>
                  {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => {
                    const hasUniversity = universitySchedule.find(s => s.day === dayIndex);
                    const hasRecommended = recommendedSchedule.find(s => s.day === dayIndex && s.start >= '08:00' && s.start < '12:00');
                    
                    if (hasUniversity) {
                      return (
                        <div 
                          key={dayIndex} 
                          className="h-8 bg-red-500/20 rounded border border-red-500/40 flex items-center justify-center"
                        >
                          <span className="text-xs font-medium text-red-600">Uni</span>
                        </div>
                      );
                    } else if (hasRecommended) {
                      return (
                        <div 
                          key={dayIndex} 
                          className="h-8 bg-green-500/20 rounded border border-green-500/40 flex items-center justify-center"
                        >
                          <span className="text-xs font-medium text-green-600">Uber</span>
                        </div>
                      );
                    }
                    
                    return <div key={dayIndex} className="h-8 bg-muted rounded"></div>;
                  })}
                </div>

                {/* Continue with more time slots would be added here... */}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Registro de Horas</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="date">Fecha</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="apple-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startTime">Hora Inicio</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="apple-input"
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">Hora Fin</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="apple-input"
                  />
                </div>
              </div>
              {startTime && endTime && (
                <div className="p-2 bg-primary/5 rounded">
                  <p className="text-sm text-primary">
                    Horas: {calculateHours(startTime, endTime).toFixed(2)} | 
                    Ingresos: ${(calculateHours(startTime, endTime) * 10000).toLocaleString()}
                  </p>
                </div>
              )}
              <Button 
                type="submit" 
                className="w-full apple-button"
                disabled={addScheduleMutation.isPending || !startTime || !endTime}
              >
                {addScheduleMutation.isPending ? "Registrando..." : "Registrar Horas"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Estadísticas Semanales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Horas Trabajadas</span>
                <span className="font-semibold text-primary">52.5 / 66.75</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '78.7%' }}></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Ingresos Generados</span>
                <span className="font-semibold text-green-600">$525,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Eficiencia vs Objetivo</span>
                <span className="font-semibold text-orange-600">78.7%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
