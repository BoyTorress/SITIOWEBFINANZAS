import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign, Fuel } from "lucide-react";

interface DashboardData {
  brandon: {
    totalIncome: number;
    incomes: any[];
  };
  nadia: {
    totalIncome: number;
    incomes: any[];
  };
  expenses: {
    total: number;
    items: any[];
  };
  fuelPrice: {
    pricePerLiter: string;
    updatedAt: string;
  } | null;
  netProfit: number;
}

export default function Dashboard() {
  const { data: dashboardData, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-muted rounded w-2/3"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const brandonIncome = dashboardData?.brandon.totalIncome || 0;
  const nadiaIncome = dashboardData?.nadia.totalIncome || 0;
  const totalExpenses = dashboardData?.expenses.total || 0;
  const netProfit = dashboardData?.netProfit || 0;
  const fuelPrice = dashboardData?.fuelPrice ? parseFloat(dashboardData.fuelPrice.pricePerLiter) : 1650;

  const brandonProgress = nadiaIncome > 0 ? (brandonIncome / nadiaIncome) * 100 : 0;
  const hoursNeeded = nadiaIncome > 0 ? Math.max(0, (nadiaIncome - brandonIncome) / 10000) : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-8 animate-fade-in px-4 md:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-title-large font-bold mb-3 text-foreground">Dashboard Financiero</h1>
        <p className="text-body text-muted-foreground">Resumen comparativo Brandon vs Nadia - Optimización inteligente de ingresos</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Brandon's Income */}
        <Card className="apple-card animate-slide-up hover:scale-105 transition-all duration-300">
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-apple-green/20 to-apple-teal/20 rounded-3xl flex items-center justify-center shadow-sm">
                <TrendingUp className="h-8 w-8 text-apple-green" />
              </div>
              <div className="text-right">
                <div className="text-caption text-muted-foreground mb-1">Brandon</div>
                <div className="text-title font-bold text-apple-green">{formatCurrency(brandonIncome)}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-body text-foreground">Progreso vs Nadia</span>
                <span className="font-semibold text-apple-green">{brandonProgress.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-apple-gray-3 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-apple-green to-apple-teal h-3 rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${Math.min(100, brandonProgress)}%` }}
                ></div>
              </div>
              {hoursNeeded > 0 && (
                <div className="text-caption text-muted-foreground bg-apple-gray-1 dark:bg-apple-gray-1 p-3 rounded-xl">
                  Necesita <span className="font-semibold text-apple-orange">{hoursNeeded.toFixed(1)} horas más</span> para igualar a Nadia
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Nadia's Income */}
        <Card className="apple-card animate-slide-up hover:scale-105 transition-all duration-300" style={{animationDelay: '0.1s'}}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-apple-purple/20 to-apple-pink/20 rounded-3xl flex items-center justify-center shadow-sm">
                <DollarSign className="h-8 w-8 text-apple-purple" />
              </div>
              <div className="text-right">
                <div className="text-caption text-muted-foreground mb-1">Nadia</div>
                <div className="text-title font-bold text-apple-purple">{formatCurrency(nadiaIncome)}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-body text-foreground">Ingresos fijos</span>
                <span className="font-semibold text-apple-purple">Docencia</span>
              </div>
              <div className="w-full bg-apple-gray-3 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-apple-purple to-apple-pink h-3 rounded-full w-full"></div>
              </div>
              <div className="text-caption text-muted-foreground bg-apple-gray-1 dark:bg-apple-gray-1 p-3 rounded-xl">
                Meta mensual <span className="font-semibold text-apple-purple">establecida</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Expenses */}
        <Card className="apple-card animate-slide-up hover:scale-105 transition-all duration-300" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-apple-red/20 to-apple-orange/20 rounded-3xl flex items-center justify-center shadow-sm">
                <TrendingDown className="h-8 w-8 text-apple-red" />
              </div>
              <div className="text-right">
                <div className="text-caption text-muted-foreground mb-1">Gastos</div>
                <div className="text-title font-bold text-apple-red">{formatCurrency(totalExpenses)}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-body text-foreground">Gastos fijos</span>
                <span className="font-semibold text-apple-red">75%</span>
              </div>
              <div className="w-full bg-apple-gray-3 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-apple-red to-apple-orange h-3 rounded-full w-3/4"></div>
              </div>
              <div className="text-caption text-muted-foreground bg-apple-gray-1 dark:bg-apple-gray-1 p-3 rounded-xl">
                <span className="font-semibold text-apple-orange">75%</span> del presupuesto utilizado
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Net Profit */}
        <Card className="apple-card animate-slide-up hover:scale-105 transition-all duration-300" style={{animationDelay: '0.3s'}}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-apple-blue/20 to-apple-teal/20 rounded-3xl flex items-center justify-center shadow-sm">
                <Fuel className="h-8 w-8 text-apple-blue" />
              </div>
              <div className="text-right">
                <div className="text-caption text-muted-foreground mb-1">Beneficio Neto</div>
                <div className="text-title font-bold text-apple-blue">{formatCurrency(netProfit)}</div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-body text-foreground">Combustible</span>
                <span className="font-semibold text-apple-blue">${fuelPrice.toLocaleString()}/L</span>
              </div>
              <div className="w-full bg-apple-gray-3 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-apple-blue to-apple-teal h-3 rounded-full w-2/3"></div>
              </div>
              <div className="text-caption text-muted-foreground bg-apple-gray-1 dark:bg-apple-gray-1 p-3 rounded-xl">
                Después de <span className="font-semibold text-apple-blue">costos operativos</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Comparación de Ingresos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Brandon (Uber)</span>
                <span className="text-sm text-primary font-semibold">{formatCurrency(brandonIncome)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-primary to-blue-600 h-3 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(brandonProgress, 100)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Nadia (Docencia)</span>
                <span className="text-sm text-green-600 font-semibold">{formatCurrency(nadiaIncome)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
            {hoursNeeded > 0 && (
              <div className="mt-4 p-4 bg-primary/5 dark:bg-primary/10 rounded-xl">
                <p className="text-sm text-primary font-medium">
                  🎯 Objetivo: Brandon necesita {hoursNeeded.toFixed(1)} horas adicionales para igualar a Nadia
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle>Desglose de Gastos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Arriendo Depto</span>
              <span className="text-sm font-semibold">$335,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Arriendo Auto</span>
              <span className="text-sm font-semibold">$150,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Crédito</span>
              <span className="text-sm font-semibold">$270,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Combustible</span>
              <span className="text-sm font-semibold text-orange-600">
                ${Math.round((brandonIncome / 10000) * 14.5 * (fuelPrice / 14.5)).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Servicios Básicos</span>
              <span className="text-sm font-semibold">$180,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Otros Gastos</span>
              <span className="text-sm font-semibold">$102,500</span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between items-center font-semibold">
                <span>Total</span>
                <span className="text-red-600">{formatCurrency(totalExpenses)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fuel Price Update */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Precio Combustible Actualizado</CardTitle>
            <span className="text-xs text-muted-foreground">
              Última actualización: {dashboardData?.fuelPrice?.updatedAt 
                ? new Date(dashboardData.fuelPrice.updatedAt).toLocaleString('es-CL')
                : 'Hace 2 horas'
              }
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">${fuelPrice.toLocaleString()}/L</p>
              <p className="text-sm text-muted-foreground">Precio actual</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">14.5 km/L</p>
              <p className="text-sm text-muted-foreground">Rendimiento</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">${Math.round(fuelPrice / 14.5).toLocaleString()}/km</p>
              <p className="text-sm text-muted-foreground">Costo por km</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
