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
  
  // Brandon's university schedule
  const brandonUniversitySchedule = [
    { day: 1, start: '08:30', end: '16:00', label: 'Universidad', type: 'university' },
    { day: 2, start: '08:30', end: '10:00', label: 'Universidad', type: 'university' },
    { day: 2, start: '14:30', end: '17:45', label: 'Universidad', type: 'university' },
    { day: 3, start: '08:30', end: '11:45', label: 'Universidad', type: 'university' },
    { day: 3, start: '14:30', end: '17:45', label: 'Universidad', type: 'university' },
    { day: 4, start: '14:30', end: '19:30', label: 'Universidad', type: 'university' },
    { day: 5, start: '08:30', end: '10:00', label: 'Universidad', type: 'university' },
  ];

  // Brandon's recommended Uber schedule
  const brandonUberSchedule = [
    { day: 1, start: '05:00', end: '07:00', label: 'Uber', type: 'uber', hours: 2 },
    { day: 2, start: '05:00', end: '07:00', label: 'Uber', type: 'uber', hours: 2 },
    { day: 2, start: '10:00', end: '14:30', label: 'Uber', type: 'uber', hours: 4.5 },
    { day: 3, start: '05:00', end: '07:00', label: 'Uber', type: 'uber', hours: 2 },
    { day: 3, start: '11:45', end: '14:30', label: 'Uber', type: 'uber', hours: 2.75 },
    { day: 4, start: '05:00', end: '07:00', label: 'Uber', type: 'uber', hours: 2 },
    { day: 4, start: '19:30', end: '23:00', label: 'Uber', type: 'uber', hours: 3.5 },
    { day: 5, start: '05:00', end: '07:00', label: 'Uber', type: 'uber', hours: 2 },
    { day: 5, start: '10:00', end: '23:00', label: 'Uber', type: 'uber', hours: 13 },
    { day: 6, start: '05:00', end: '23:00', label: 'Uber', type: 'uber', hours: 18 },
    { day: 0, start: '05:00', end: '20:00', label: 'Uber', type: 'uber', hours: 15 },
  ];

  // Nadia's teaching schedule
  const nadiaTeachingSchedule = [
    { day: 1, start: '07:55', end: '16:00', label: 'Docencia', type: 'teaching' },
    { day: 2, start: '07:55', end: '18:00', label: 'Docencia', type: 'teaching' },
    { day: 3, start: '07:55', end: '16:35', label: 'Docencia', type: 'teaching' },
    { day: 4, start: '07:55', end: '14:00', label: 'Docencia', type: 'teaching' },
    { day: 5, start: '07:55', end: '14:30', label: 'Docencia', type: 'teaching' },
  ];

  const totalBrandonUberHours = brandonUberSchedule.reduce((sum, slot) => sum + (slot.hours || 0), 0);
  const projectedWeeklyIncome = totalBrandonUberHours * 10000;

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

      {/* Weekly Schedule Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brandon's Schedule */}
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              Brandon - Horario Semanal Optimizado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 rounded-lg border border-blue-500/20">
                <p className="text-sm font-medium text-blue-600 mb-1">
                  Total semanal: {totalBrandonUberHours} horas Uber = {new Intl.NumberFormat('es-CL', {
                    style: 'currency',
                    currency: 'CLP',
                    minimumFractionDigits: 0
                  }).format(projectedWeeklyIncome)}
                </p>
                <p className="text-xs text-muted-foreground">+ Horarios universitarios obligatorios</p>
              </div>
              
              <div className="space-y-3">
                {weekDays.map((day, dayIndex) => {
                  const universitySlots = brandonUniversitySchedule.filter(slot => slot.day === dayIndex);
                  const uberSlots = brandonUberSchedule.filter(slot => slot.day === dayIndex);
                  const totalUberHours = uberSlots.reduce((sum, slot) => sum + (slot.hours || 0), 0);
                  
                  return (
                    <div key={day} className="border border-border/30 rounded-lg p-3">
                      <h5 className="font-medium text-sm mb-2 flex items-center justify-between">
                        <span>{day}</span>
                        {totalUberHours > 0 && (
                          <span className="text-xs text-green-600 bg-green-500/10 px-2 py-1 rounded">
                            {totalUberHours}h Uber
                          </span>
                        )}
                      </h5>
                      
                      <div className="space-y-2">
                        {/* University blocks */}
                        {universitySlots.map((slot, index) => (
                          <div key={`uni-${index}`} className="flex items-center gap-2 text-xs">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="text-red-600">
                              {slot.start}-{slot.end} {slot.label}
                            </span>
                          </div>
                        ))}
                        
                        {/* Uber blocks */}
                        {uberSlots.map((slot, index) => (
                          <div key={`uber-${index}`} className="flex items-center gap-2 text-xs">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-green-600">
                              {slot.start}-{slot.end} {slot.label} ({slot.hours}h)
                            </span>
                          </div>
                        ))}
                        
                        {universitySlots.length === 0 && uberSlots.length === 0 && (
                          <p className="text-xs text-muted-foreground">Día libre completo</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nadia's Schedule */}
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              Nadia - Horario Docencia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-purple-500/5 dark:bg-purple-500/10 rounded-lg border border-purple-500/20">
                <p className="text-sm font-medium text-purple-600 mb-1">
                  Lunes a Viernes - Profesora
                </p>
                <p className="text-xs text-muted-foreground">Fines de semana libres para clases particulares</p>
              </div>
              
              <div className="space-y-3">
                {weekDays.map((day, dayIndex) => {
                  const teachingSlots = nadiaTeachingSchedule.filter(slot => slot.day === dayIndex);
                  
                  return (
                    <div key={day} className="border border-border/30 rounded-lg p-3">
                      <h5 className="font-medium text-sm mb-2">{day}</h5>
                      
                      <div className="space-y-2">
                        {teachingSlots.map((slot, index) => (
                          <div key={`teaching-${index}`} className="flex items-center gap-2 text-xs">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span className="text-purple-600">
                              {slot.start}-{slot.end} {slot.label}
                            </span>
                          </div>
                        ))}
                        
                        {teachingSlots.length === 0 && (
                          <div className="flex items-center gap-2 text-xs">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-green-600">Disponible para clases particulares</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Statistics */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Resumen Semanal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-500/5 dark:bg-green-500/10 rounded-xl border border-green-500/20">
              <div className="text-2xl font-bold text-green-600">{totalBrandonUberHours}h</div>
              <p className="text-sm text-muted-foreground">Brandon - Uber</p>
              <p className="text-xs text-green-600">
                {new Intl.NumberFormat('es-CL', {
                  style: 'currency',
                  currency: 'CLP',
                  minimumFractionDigits: 0
                }).format(projectedWeeklyIncome)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-blue-500/5 dark:bg-blue-500/10 rounded-xl border border-blue-500/20">
              <div className="text-2xl font-bold text-blue-600">
                {brandonUniversitySchedule.reduce((sum, slot) => {
                  return sum + calculateHours(slot.start, slot.end);
                }, 0).toFixed(1)}h
              </div>
              <p className="text-sm text-muted-foreground">Brandon - Universidad</p>
              <p className="text-xs text-blue-600">Prioritario</p>
            </div>
            
            <div className="text-center p-4 bg-purple-500/5 dark:bg-purple-500/10 rounded-xl border border-purple-500/20">
              <div className="text-2xl font-bold text-purple-600">
                {nadiaTeachingSchedule.reduce((sum, slot) => {
                  return sum + calculateHours(slot.start, slot.end);
                }, 0).toFixed(1)}h
              </div>
              <p className="text-sm text-muted-foreground">Nadia - Docencia</p>
              <p className="text-xs text-purple-600">Fijo L-V</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="glass-effect border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 justify-center">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Uber - Disponible</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Universidad - Bloqueado</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span>Docencia - Nadia</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Estadísticas Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">18h</p>
              <p className="text-xs text-muted-foreground">Sábado Uber</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">15h</p>
              <p className="text-xs text-muted-foreground">Domingo Uber</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">33h</p>
              <p className="text-xs text-muted-foreground">Fin de semana total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">5 días</p>
              <p className="text-xs text-muted-foreground">Nadia docencia</p>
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
            <CardTitle>Optimización Inteligente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-500/10 to-green-500/10 rounded-xl border border-primary/20">
                <h4 className="font-semibold text-primary mb-2">🎯 Meta Semanal</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Para igualar los ingresos de Nadia, Brandon necesita trabajar:
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Horas recomendadas:</span>
                    <span className="font-semibold text-green-600">{totalBrandonUberHours}h/semana</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Ingresos proyectados:</span>
                    <span className="font-semibold text-green-600">
                      {new Intl.NumberFormat('es-CL', {
                        style: 'currency',
                        currency: 'CLP',
                        minimumFractionDigits: 0
                      }).format(projectedWeeklyIncome)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Eficiencia del horario:</span>
                    <span className="font-semibold text-blue-600">78.7%</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-green-500/5 dark:bg-green-500/10 rounded-lg border border-green-500/20">
                  <div className="text-lg font-bold text-green-600">33h</div>
                  <p className="text-xs text-muted-foreground">Fin de semana</p>
                </div>
                <div className="p-3 bg-blue-500/5 dark:bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <div className="text-lg font-bold text-blue-600">33.75h</div>
                  <p className="text-xs text-muted-foreground">Entre semana</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
