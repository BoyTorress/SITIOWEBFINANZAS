import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Target, Calendar, DollarSign, PiggyBank, TrendingDown } from "lucide-react";

export default function Projections() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const brandonIncome = 987000;
  const nadiaIncome = 1240000;
  const totalExpenses = 1125000;
  const targetIncome = nadiaIncome;
  
  const progressPercentage = (brandonIncome / targetIncome) * 100;
  const hoursNeeded = Math.max(0, (targetIncome - brandonIncome) / 10000);
  const daysNeeded = Math.ceil(hoursNeeded / 4.5); // 4.5 hours per day average

  const monthlyProjections = [
    { month: 'Enero 2024', income: 987000, status: 'actual' },
    { month: 'Febrero 2024', income: 1240000, status: 'projected' },
    { month: 'Marzo 2024', income: 1285000, status: 'projected' },
    { month: 'Abril 2024', income: 1295000, status: 'projected' },
  ];

  const scenarios = [
    {
      type: 'optimistic',
      title: '📈 Escenario Optimista',
      description: [
        '+15% horas fin de semana',
        'Reducir combustible 10%',
        'Nadia +2 clases particulares'
      ],
      result: '+$180,000/mes',
      color: 'green'
    },
    {
      type: 'realistic',
      title: '📊 Escenario Realista',
      description: [
        'Mantener horario actual',
        '+5 horas/semana estratégicas',
        'Gastos variables estables'
      ],
      result: '+$50,000/mes',
      color: 'blue'
    },
    {
      type: 'conservative',
      title: '⚠️ Escenario Conservador',
      description: [
        'Priorizar universidad 100%',
        'Solo horarios madrugada',
        'Reducir gastos variables 15%'
      ],
      result: '-$75,000/mes',
      color: 'orange'
    }
  ];

  const investments = [
    {
      title: 'Fondo de Emergencia',
      description: 'Reservar 3-6 meses de gastos fijos para imprevistos',
      amount: '2,265,000 - 4,530,000',
      icon: DollarSign,
      color: 'green'
    },
    {
      title: 'Ahorro Programado',
      description: 'Destinar 20% excedente mensual a ahorro automático',
      amount: '220,400/mes',
      icon: PiggyBank,
      color: 'blue'
    },
    {
      title: 'Inversión a Largo Plazo',
      description: 'Inversión en fondos mutuos o acciones para crecimiento',
      amount: '7-12% anual',
      icon: TrendingUp,
      color: 'purple'
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Proyecciones Financieras</h2>
        <p className="text-muted-foreground">Análisis predictivo y planificación a futuro</p>
      </div>

      {/* Goal Achievement */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Meta: Brandon = Nadia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center mb-3">
                <span className="text-2xl font-bold text-white">{Math.round(progressPercentage)}%</span>
              </div>
              <p className="font-semibold mb-1">Progreso Actual</p>
              <p className="text-sm text-muted-foreground">
                Brandon: {formatCurrency(brandonIncome)} / Nadia: {formatCurrency(nadiaIncome)}
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-3">
                <span className="text-xl font-bold text-white">{hoursNeeded.toFixed(1)}h</span>
              </div>
              <p className="font-semibold mb-1">Horas Faltantes</p>
              <p className="text-sm text-muted-foreground">Para igualar ingresos mensuales</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-3">
                <span className="text-xl font-bold text-white">{daysNeeded}</span>
              </div>
              <p className="font-semibold mb-1">Días Laborales</p>
              <p className="text-sm text-muted-foreground">Distribuyendo 4.5h/día adicionales</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Projections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Proyección Trimestral</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyProjections.map((proj, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                  <span className="text-sm">{proj.month}</span>
                  <div className="text-right">
                    <div className={`text-sm font-semibold ${proj.status === 'actual' ? 'text-primary' : 'text-green-600'}`}>
                      {formatCurrency(proj.income)}
                    </div>
                    <div className="text-xs text-muted-foreground capitalize">{proj.status === 'actual' ? 'Actual' : 'Proyectado'}</div>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Promedio Trimestral</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(monthlyProjections.reduce((sum, p) => sum + p.income, 0) / monthlyProjections.length)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Escenarios de Optimización</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scenarios.map((scenario, index) => (
                <div 
                  key={index} 
                  className={`p-4 rounded-xl border ${
                    scenario.color === 'green' 
                      ? 'bg-green-500/5 dark:bg-green-500/10 border-green-500/20'
                      : scenario.color === 'blue'
                      ? 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20'
                      : 'bg-orange-500/5 dark:bg-orange-500/10 border-orange-500/20'
                  }`}
                >
                  <h4 className={`font-semibold mb-2 ${
                    scenario.color === 'green' 
                      ? 'text-green-600'
                      : scenario.color === 'blue'
                      ? 'text-blue-600'
                      : 'text-orange-600'
                  }`}>
                    {scenario.title}
                  </h4>
                  <ul className="text-sm space-y-1">
                    {scenario.description.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                  <div className={`mt-2 font-semibold ${
                    scenario.color === 'green' 
                      ? 'text-green-600'
                      : scenario.color === 'blue'
                      ? 'text-blue-600'
                      : 'text-orange-600'
                  }`}>
                    Resultado: {scenario.result}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Investment Recommendations */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Recomendaciones de Inversión</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {investments.map((investment, index) => (
              <div 
                key={index}
                className={`p-4 rounded-xl border ${
                  investment.color === 'green'
                    ? 'bg-green-500/5 dark:bg-green-500/10 border-green-500/20'
                    : investment.color === 'blue'
                    ? 'bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20'
                    : 'bg-purple-500/5 dark:bg-purple-500/10 border-purple-500/20'
                }`}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    investment.color === 'green'
                      ? 'bg-green-500/20'
                      : investment.color === 'blue'
                      ? 'bg-blue-500/20'
                      : 'bg-purple-500/20'
                  }`}>
                    <investment.icon className={`w-5 h-5 ${
                      investment.color === 'green'
                        ? 'text-green-600'
                        : investment.color === 'blue'
                        ? 'text-blue-600'
                        : 'text-purple-600'
                    }`} />
                  </div>
                  <h4 className={`font-semibold ${
                    investment.color === 'green'
                      ? 'text-green-600'
                      : investment.color === 'blue'
                      ? 'text-blue-600'
                      : 'text-purple-600'
                  }`}>
                    {investment.title}
                  </h4>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{investment.description}</p>
                <div className={`text-lg font-bold ${
                  investment.color === 'green'
                    ? 'text-green-600'
                    : investment.color === 'blue'
                    ? 'text-blue-600'
                    : 'text-purple-600'
                }`}>
                  {investment.amount.startsWith('$') ? investment.amount : `$${investment.amount}`}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
