import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Calculator, TrendingUp, TrendingDown, IndianRupee, Percent, RefreshCcw, Info } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

export default function Home() {
  // State for inputs
  const [costPrice, setCostPrice] = useState<string>("");
  const [sellingPrice, setSellingPrice] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [taxRate, setTaxRate] = useState<string>("0");
  const [fixedCosts, setFixedCosts] = useState<string>("0");

  // State for calculations
  const [results, setResults] = useState({
    totalRevenue: 0,
    totalCost: 0,
    netProfit: 0,
    profitMargin: 0,
    roi: 0,
    breakEven: 0,
    isProfit: true,
    taxAmount: 0
  });

  // Calculate on input change
  useEffect(() => {
    const cp = parseFloat(costPrice) || 0;
    const sp = parseFloat(sellingPrice) || 0;
    const qty = parseFloat(quantity) || 1;
    const tax = parseFloat(taxRate) || 0;
    const fixed = parseFloat(fixedCosts) || 0;

    const totalRevenue = sp * qty;
    const productCost = cp * qty;
    const taxAmount = (totalRevenue * tax) / 100;
    const totalCost = productCost + fixed + taxAmount;
    
    const netProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const roi = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
    
    // Break even point (units) = Fixed Costs / (Selling Price - Variable Cost per unit)
    // Variable cost per unit here roughly assumes CP + tax per unit roughly? 
    // Let's keep it simple: Break even QTY = Fixed Costs / (SP - CP)
    // Ignoring tax in break even for simplicity or treating it as variable cost
    // Unit Contribution = SP - CP - (Tax per unit approx)
    const taxPerUnit = (sp * tax) / 100;
    const unitContribution = sp - cp - taxPerUnit;
    const breakEven = unitContribution > 0 ? fixed / unitContribution : 0;

    setResults({
      totalRevenue,
      totalCost,
      netProfit,
      profitMargin,
      roi,
      breakEven: breakEven > 0 ? Math.ceil(breakEven) : 0,
      isProfit: netProfit >= 0,
      taxAmount
    });
  }, [costPrice, sellingPrice, quantity, taxRate, fixedCosts]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(val);
  };

  const formatPercent = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }).format(val / 100);
  };

  const resetFields = () => {
    setCostPrice("");
    setSellingPrice("");
    setQuantity("1");
    setTaxRate("0");
    setFixedCosts("0");
  };

  // Chart Data
  const chartData = [
    { name: 'Product Cost', value: (parseFloat(costPrice) || 0) * (parseFloat(quantity) || 1), color: '#94a3b8' }, // muted
    { name: 'Fixed Costs', value: parseFloat(fixedCosts) || 0, color: '#64748b' }, // slate-500
    { name: 'Tax', value: results.taxAmount, color: '#475569' }, // slate-600
    { name: 'Net Profit', value: results.netProfit > 0 ? results.netProfit : 0, color: '#10b981' }, // emerald-500
  ];
  
  // Filter out zero values for cleaner chart
  const activeChartData = chartData.filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col items-center justify-center font-sans">
      
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        
        {/* Header / Title Area - Mobile Only or Top */}
        <div className="lg:col-span-12 mb-2 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-xl text-primary">
                <Calculator className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-heading tracking-tight">Profit & Loss</h1>
                <p className="text-muted-foreground text-sm">Calculate your margins instantly</p>
              </div>
           </div>
           <Button variant="ghost" size="icon" onClick={resetFields} className="hover:bg-muted/50" title="Reset">
             <RefreshCcw className="w-4 h-4 text-muted-foreground" />
           </Button>
        </div>

        {/* Input Section */}
        <Card className="lg:col-span-5 border-none shadow-xl bg-card/50 backdrop-blur-sm ring-1 ring-white/5">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Inputs</CardTitle>
            <CardDescription>Enter your product details below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cost-price" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cost Price</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="cost-price" 
                    type="number" 
                    placeholder="0.00"
                    className="pl-9 bg-background/50 border-muted focus:border-primary transition-all"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    data-testid="input-cost-price"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="selling-price" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Selling Price</Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="selling-price" 
                    type="number" 
                    placeholder="0.00"
                    className="pl-9 bg-background/50 border-muted focus:border-primary transition-all"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    data-testid="input-selling-price"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quantity Sold</Label>
              <Input 
                id="quantity" 
                type="number" 
                placeholder="1"
                className="bg-background/50 border-muted focus:border-primary transition-all"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                data-testid="input-quantity"
              />
            </div>

            <Separator className="my-2 bg-muted/50" />

            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="fixed-costs" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fixed Costs</Label>
                  <TooltipProvider>
                    <UiTooltip>
                      <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground/50" /></TooltipTrigger>
                      <TooltipContent><p>Rent, marketing, or one-time fees.</p></TooltipContent>
                    </UiTooltip>
                  </TooltipProvider>
                </div>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="fixed-costs" 
                    type="number" 
                    placeholder="0.00"
                    className="pl-9 bg-background/50 border-muted focus:border-primary transition-all"
                    value={fixedCosts}
                    onChange={(e) => setFixedCosts(e.target.value)}
                    data-testid="input-fixed-costs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                 <div className="flex items-center gap-2">
                  <Label htmlFor="tax-rate" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tax Rate (%)</Label>
                 </div>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="tax-rate" 
                    type="number" 
                    placeholder="0"
                    className="pl-9 bg-background/50 border-muted focus:border-primary transition-all"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    data-testid="input-tax-rate"
                  />
                </div>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Output Section */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Main Result Card */}
          <Card className={`border-none shadow-2xl transition-all duration-500 overflow-hidden relative ${results.isProfit ? 'bg-gradient-to-br from-card to-background' : 'bg-gradient-to-br from-card to-background'}`}>
             {/* Background Glow */}
             <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${results.isProfit ? 'from-success/10' : 'from-destructive/10'} to-transparent blur-3xl -z-10 rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none`} />

             <CardContent className="p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                   <div className="space-y-1">
                      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Net Result</h3>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={results.netProfit}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className={`text-5xl md:text-6xl font-bold font-heading tracking-tighter ${results.isProfit ? 'text-success' : 'text-destructive'}`}
                          data-testid="text-net-profit"
                        >
                          {results.netProfit < 0 ? '-' : ''}{formatCurrency(Math.abs(results.netProfit))}
                        </motion.div>
                      </AnimatePresence>
                      <div className="flex items-center gap-2 text-sm font-medium">
                         {results.isProfit ? (
                           <span className="flex items-center text-success bg-success/10 px-2 py-0.5 rounded-full">
                             <TrendingUp className="w-3 h-3 mr-1" /> Profit
                           </span>
                         ) : (
                           <span className="flex items-center text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                             <TrendingDown className="w-3 h-3 mr-1" /> Loss
                           </span>
                         )}
                         <span className="text-muted-foreground">•</span>
                         <span className={results.isProfit ? 'text-success' : 'text-destructive'}>
                           {results.profitMargin.toFixed(1)}% Margin
                         </span>
                      </div>
                   </div>

                   {/* Circular Chart (Visual Aid) */}
                   <div className="h-32 w-32 md:h-40 md:w-40 relative shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={activeChartData.length > 0 ? activeChartData : [{name: 'Empty', value: 1, color: '#334155'}]}
                            cx="50%"
                            cy="50%"
                            innerRadius={activeChartData.length > 0 ? 45 : 45}
                            outerRadius={activeChartData.length > 0 ? 60 : 60}
                            paddingAngle={2}
                            dataKey="value"
                            stroke="none"
                          >
                            {activeChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                            {activeChartData.length === 0 && <Cell fill="hsl(var(--muted))" />}
                          </Pie>
                          <Tooltip 
                             contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--popover-foreground))' }}
                             itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                             formatter={(value: number) => formatCurrency(value)}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <span className="text-xs font-medium text-muted-foreground">
                           {results.roi.toFixed(0)}% ROI
                         </span>
                      </div>
                   </div>
                </div>
             </CardContent>
          </Card>

          {/* Detailed Breakdown Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <Card className="bg-card/40 border-white/5 shadow-lg">
               <CardContent className="p-4 pt-5">
                 <p className="text-xs text-muted-foreground font-medium uppercase">Revenue</p>
                 <p className="text-xl font-bold mt-1 text-foreground" data-testid="text-revenue">{formatCurrency(results.totalRevenue)}</p>
               </CardContent>
             </Card>
             <Card className="bg-card/40 border-white/5 shadow-lg">
               <CardContent className="p-4 pt-5">
                 <p className="text-xs text-muted-foreground font-medium uppercase">Total Cost</p>
                 <p className="text-xl font-bold mt-1 text-foreground" data-testid="text-total-cost">{formatCurrency(results.totalCost)}</p>
               </CardContent>
             </Card>
             <Card className="bg-card/40 border-white/5 shadow-lg">
               <CardContent className="p-4 pt-5">
                 <p className="text-xs text-muted-foreground font-medium uppercase">Break Even</p>
                 <p className="text-xl font-bold mt-1 text-foreground">{results.breakEven} <span className="text-xs font-normal text-muted-foreground">units</span></p>
               </CardContent>
             </Card>
             <Card className="bg-card/40 border-white/5 shadow-lg">
               <CardContent className="p-4 pt-5">
                 <p className="text-xs text-muted-foreground font-medium uppercase">Tax</p>
                 <p className="text-xl font-bold mt-1 text-foreground">{formatCurrency(results.taxAmount)}</p>
               </CardContent>
             </Card>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
