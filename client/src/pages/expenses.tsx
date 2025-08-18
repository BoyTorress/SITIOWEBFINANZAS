import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Home, Car, CreditCard, Fuel, Zap, Wifi, ShoppingBag, Heart, Dumbbell } from "lucide-react";

interface Expense {
  id: string;
  category: string;
  amount: string;
  description: string;
  date: string;
  isFixed: boolean;
}

export default function Expenses() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [kilometers, setKilometers] = useState('');
  const [fuelPrice, setFuelPrice] = useState('1650');

  const { data: expenses, isLoading } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: currentFuelPrice } = useQuery({
    queryKey: ["/api/fuel/price"],
  });

  const addExpenseMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/expenses', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      toast({
        title: "Gasto registrado",
        description: "El gasto se ha registrado exitosamente.",
      });
      setCategory('');
      setAmount('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo registrar el gasto.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !amount) return;

    addExpenseMutation.mutate({
      category,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      description: `Gasto en ${category}`,
      isFixed: false
    });
  };

  const calculateFuelCost = () => {
    if (!kilometers || !fuelPrice) return 0;
    const km = parseFloat(kilometers);
    const pricePerL = parseFloat(fuelPrice);
    const efficiency = 14.5; // km/L
    const litersNeeded = km / efficiency;
    return litersNeeded * pricePerL;
  };

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(num);
  };

  const fixedExpenses = [
    { name: 'Arriendo Departamento', amount: 335000, icon: Home, color: 'text-purple-600' },
    { name: 'Arriendo Auto Semanal', amount: 150000, icon: Car, color: 'text-blue-600' },
    { name: 'Crédito', amount: 270000, icon: CreditCard, color: 'text-orange-600' },
  ];

  const variableExpenses = [
    { name: 'Luz, Agua, Gas', amount: 85000, icon: Zap, color: 'text-green-600' },
    { name: 'Internet & Teléfono', amount: 45000, icon: Wifi, color: 'text-purple-600' },
    { name: 'Supermercado', amount: 120000, icon: ShoppingBag, color: 'text-red-600' },
    { name: 'Farmacia & Salud', amount: 35000, icon: Heart, color: 'text-blue-600' },
    { name: 'Gimnasio', amount: 25000, icon: Dumbbell, color: 'text-green-600' },
  ];

  const totalFixed = fixedExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalVariable = variableExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const fuelCost = calculateFuelCost();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-muted rounded-xl"></div>
          <div className="h-64 bg-muted rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Gestión de Gastos</h2>
        <p className="text-muted-foreground">Control detallado de gastos fijos y variables</p>
      </div>

      {/* Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fixed Expenses */}
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle className="text-red-600">Gastos Fijos Mensuales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {fixedExpenses.map((expense, index) => (
                <div key={index} className="flex justify-between items-center py-3 border-b border-border last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <expense.icon className={`w-4 h-4 ${expense.color}`} />
                    </div>
                    <span className="font-medium">{expense.name}</span>
                  </div>
                  <span className="font-semibold text-red-600">{formatCurrency(expense.amount)}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total Gastos Fijos</span>
                  <span className="font-bold text-red-600 text-lg">{formatCurrency(totalFixed)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Variable Expenses */}
        <Card className="glass-effect border-border/50">
          <CardHeader>
            <CardTitle className="text-orange-600">Gastos Variables</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {variableExpenses.map((expense, index) => (
                <div key={index} className="flex justify-between items-center py-3 border-b border-border last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <expense.icon className={`w-4 h-4 ${expense.color}`} />
                    </div>
                    <span className="font-medium">{expense.name}</span>
                  </div>
                  <span className="font-semibold text-orange-600">{formatCurrency(expense.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center py-3 border-b border-border">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Fuel className="w-4 h-4 text-orange-600" />
                  </div>
                  <span className="font-medium">Combustible</span>
                </div>
                <span className="font-semibold text-orange-600">{formatCurrency(87500)}</span>
              </div>
              <div className="pt-3 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total Gastos Variables</span>
                  <span className="font-bold text-orange-600 text-lg">{formatCurrency(totalVariable + 87500)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Expense */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Registrar Nuevo Gasto</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="category">Categoría</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="apple-input">
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="groceries">Supermercado</SelectItem>
                  <SelectItem value="pharmacy">Farmacia</SelectItem>
                  <SelectItem value="utilities">Servicios</SelectItem>
                  <SelectItem value="fuel">Combustible</SelectItem>
                  <SelectItem value="other">Otros</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="amount">Monto</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="apple-input"
              />
            </div>
            <div>
              <Label htmlFor="date">Fecha</Label>
              <Input
                id="date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="apple-input"
              />
            </div>
            <div className="flex items-end">
              <Button 
                type="submit" 
                className="w-full apple-button bg-green-600 hover:bg-green-700"
                disabled={addExpenseMutation.isPending || !category || !amount}
              >
                {addExpenseMutation.isPending ? "Agregando..." : "Agregar"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Fuel Cost Tracker */}
      <Card className="glass-effect border-border/50">
        <CardHeader>
          <CardTitle>Calculadora de Combustible</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="kilometers">Kilómetros Recorridos</Label>
                <Input
                  id="kilometers"
                  type="number"
                  placeholder="0"
                  value={kilometers}
                  onChange={(e) => setKilometers(e.target.value)}
                  className="apple-input"
                />
              </div>
              <div>
                <Label htmlFor="fuelPrice">Precio por Litro</Label>
                <Input
                  id="fuelPrice"
                  type="number"
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(e.target.value)}
                  className="apple-input"
                />
              </div>
              <Button 
                className="w-full apple-button bg-orange-600 hover:bg-orange-700"
                onClick={() => {
                  if (kilometers && fuelPrice) {
                    toast({
                      title: "Cálculo realizado",
                      description: `Costo estimado: ${formatCurrency(fuelCost)}`,
                    });
                  }
                }}
              >
                Calcular Costo
              </Button>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-primary/5 dark:bg-primary/10 rounded-xl">
                <p className="text-sm text-muted-foreground">Rendimiento del vehículo</p>
                <p className="text-2xl font-bold text-primary">14.5 km/L</p>
              </div>
              <div className="p-4 bg-orange-500/5 dark:bg-orange-500/10 rounded-xl">
                <p className="text-sm text-muted-foreground">Costo estimado</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(fuelCost)}</p>
              </div>
              {kilometers && fuelPrice && (
                <div className="p-4 bg-green-500/5 dark:bg-green-500/10 rounded-xl">
                  <p className="text-sm text-muted-foreground">Litros necesarios</p>
                  <p className="text-2xl font-bold text-green-600">
                    {(parseFloat(kilometers) / 14.5).toFixed(2)}L
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
