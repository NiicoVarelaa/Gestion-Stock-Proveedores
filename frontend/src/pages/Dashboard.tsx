import { useContext, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useLowStock } from '@/hooks/useProducts';
import { useMovements } from '@/hooks/useMovements';
import { useSuppliers } from '@/hooks/useSuppliers';
import { useDashboardMetrics } from '@/hooks/useDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { StatCard } from '@/components/common/StatCard';
import { ProductImageWithFallback } from '@/components/ProductImage';
import { ThemeContext } from '@/components/theme-context';
import { cn } from '@/lib/utils';
import { getChartTheme, lineChartOptions, barChartOptions, doughnutChartOptions } from '@/lib/chart-theme';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const numberFormatter = new Intl.NumberFormat('es-AR');
const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short' });

function StatCardSkeleton() {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-9 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="mt-4 h-7 w-16 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-3 w-32 animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}

function ChartEmpty() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 px-4 text-center">
      <BarChart3 className="h-8 w-8 text-muted-foreground/50" />
      <p className="text-sm font-medium text-foreground">Sin datos para mostrar</p>
      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
        Registrá productos y movimientos para ver el análisis.
      </p>
    </div>
  );
}

interface ChartCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  loading: boolean;
  hasData: boolean;
  children: ReactNode;
}

function ChartCard({ title, description, icon: Icon, loading, hasData, children }: ChartCardProps) {
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex flex-row items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <CardTitle className="text-base">{title}</CardTitle>
          <CardDescription className="mt-1">{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-64 animate-pulse rounded-xl bg-muted/60" />
        ) : hasData ? (
          children
        ) : (
          <ChartEmpty />
        )}
      </CardContent>
    </Card>
  );
}

function formatDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}

export default function Dashboard() {
  const { data: lowStockData, isLoading: loadingProducts } = useLowStock();
  const { data: movementsData, isLoading: loadingMovements } = useMovements({ limit: 5 });
  const { data: suppliersData, isLoading: loadingSuppliers } = useSuppliers({ limit: 100 });
  const { data: metrics, isLoading: loadingMetrics } = useDashboardMetrics();

  const themeContext = useContext(ThemeContext);
  const resolvedTheme = themeContext?.resolvedTheme ?? 'light';
  const chartTheme = useMemo(() => getChartTheme(resolvedTheme), [resolvedTheme]);

  const lowStock = lowStockData ?? [];
  const movements = movementsData?.movements ?? [];
  const suppliers = suppliersData?.suppliers ?? [];

  const isLoading = loadingProducts || loadingMovements || loadingSuppliers || loadingMetrics;

  const totalIn = useMemo(
    () => metrics?.typeDistribution?.find((t) => t.type === 'IN')?.totalQuantity || 0,
    [metrics]
  );
  const totalOut = useMemo(
    () => metrics?.typeDistribution?.find((t) => t.type === 'OUT')?.totalQuantity || 0,
    [metrics]
  );
  const inCount = metrics?.typeDistribution?.find((t) => t.type === 'IN')?.count || 0;
  const outCount = metrics?.typeDistribution?.find((t) => t.type === 'OUT')?.count || 0;

  const hasTrendData = (metrics?.movementsTrend?.length ?? 0) > 0;
  const hasCategoryData = (metrics?.categoryDistribution?.length ?? 0) > 0;
  const hasTypeData = (metrics?.typeDistribution?.length ?? 0) > 0;

  const categoryChartData = useMemo(() => {
    if (!metrics?.categoryDistribution) return null;
    return {
      labels: metrics.categoryDistribution.map((c) => c.category),
      datasets: [
        {
          label: 'Productos por categoría',
          data: metrics.categoryDistribution.map((c) => c.count),
          backgroundColor: chartTheme.paletteSoft,
          borderColor: chartTheme.palette,
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [metrics, chartTheme]);

  const trendChartData = useMemo(() => {
    if (!metrics?.movementsTrend) return null;
    return {
      labels: metrics.movementsTrend.map((m) => {
        const date = new Date(m.date);
        return date.toLocaleDateString('es-AR', { weekday: 'short' });
      }),
      datasets: [
        {
          label: 'Entradas',
          data: metrics.movementsTrend.map((m) => m.IN),
          borderColor: chartTheme.success,
          backgroundColor: chartTheme.isDark
            ? 'hsla(160, 84.1%, 45%, 0.14)'
            : 'hsla(160, 84.1%, 39.4%, 0.12)',
          pointBackgroundColor: chartTheme.success,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Salidas',
          data: metrics.movementsTrend.map((m) => m.OUT),
          borderColor: chartTheme.destructive,
          backgroundColor: chartTheme.isDark
            ? 'hsla(0, 72.2%, 56%, 0.14)'
            : 'hsla(0, 72.2%, 50.6%, 0.12)',
          pointBackgroundColor: chartTheme.destructive,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [metrics, chartTheme]);

  const stockByCategoryData = useMemo(() => {
    if (!metrics?.categoryDistribution) return null;
    return {
      labels: metrics.categoryDistribution.map((c) => c.category),
      datasets: [
        {
          label: 'Stock total',
          data: metrics.categoryDistribution.map((c) => c.stock),
          backgroundColor: chartTheme.paletteSoft[0],
          borderColor: chartTheme.primary,
          borderWidth: 1,
          borderRadius: 8,
          maxBarThickness: 42,
        },
      ],
    };
  }, [metrics, chartTheme]);

  const typeDistributionData = useMemo(() => {
    if (!metrics?.typeDistribution) return null;
    const success = chartTheme.isDark ? 'hsla(160, 84.1%, 45%, 0.75)' : 'hsla(160, 84.1%, 39.4%, 0.75)';
    const destructive = chartTheme.isDark
      ? 'hsla(0, 72.2%, 56%, 0.75)'
      : 'hsla(0, 72.2%, 50.6%, 0.75)';
    return {
      labels: metrics.typeDistribution.map((t) => (t.type === 'IN' ? 'Entradas' : 'Salidas')),
      datasets: [
        {
          data: metrics.typeDistribution.map((t) => t.totalQuantity),
          backgroundColor: [success, destructive],
          borderColor: [chartTheme.success, chartTheme.destructive],
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [metrics, chartTheme]);

  const trendOptions = useMemo(() => lineChartOptions(chartTheme), [chartTheme]);
  const stockOptions = useMemo(() => barChartOptions(chartTheme), [chartTheme]);
  const doughnutOptions = useMemo(() => doughnutChartOptions(chartTheme), [chartTheme]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow="Resumen general"
        title="Dashboard"
        description="Estado del inventario, alertas y actividad de los últimos días."
        actions={
          <>
            <div className="hidden items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs shadow-sm xl:flex">
              <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Inventario</span>
              <span className="font-semibold tabular-nums text-foreground">
                {currencyFormatter.format(metrics?.totalInventoryValue ?? 0)}
              </span>
            </div>
            <Button asChild>
              <Link to="/movements">
                <ArrowLeftRight className="h-4 w-4" />
                Registrar movimiento
              </Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Productos"
            value={numberFormatter.format(metrics?.totalProducts ?? 0)}
            icon={Package}
            tone="brand"
            hint={`${numberFormatter.format(metrics?.totalSuppliers ?? suppliers.length)} proveedores`}
          />
          <StatCard
            label="Stock bajo"
            value={numberFormatter.format(metrics?.lowStockCount ?? lowStock.length)}
            icon={AlertTriangle}
            tone={(metrics?.lowStockCount ?? lowStock.length) > 0 ? 'warning' : 'success'}
            hint={`${numberFormatter.format(metrics?.totalStockUnits ?? 0)} unidades en inventario`}
          />
          <StatCard
            label="Entradas"
            value={numberFormatter.format(totalIn)}
            icon={ArrowUpRight}
            tone="success"
            hint={`${numberFormatter.format(inCount)} movimientos`}
          />
          <StatCard
            label="Salidas"
            value={numberFormatter.format(totalOut)}
            icon={ArrowDownRight}
            tone="destructive"
            hint={`${numberFormatter.format(outCount)} movimientos`}
          />
        </div>
      )}

      {lowStock.length > 0 && (
        <Card className="border-warning/30">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <CardTitle className="text-base text-foreground">Alertas de Stock Bajo</CardTitle>
                <CardDescription className="mt-1">
                  {lowStock.length === 1
                    ? '1 producto por debajo del mínimo'
                    : `${lowStock.length} productos por debajo del mínimo`}
                </CardDescription>
              </div>
            </div>
            <Link
              to="/products"
              className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {lowStock.map((product) => {
                const ratio = Math.min(
                  100,
                  Math.round((product.stock / Math.max(product.minStock, 1)) * 100)
                );
                return (
                  <Link
                    key={product.id}
                    to="/products"
                    className="flex items-center gap-3 rounded-xl border border-warning/20 bg-card p-3 transition-colors hover:border-warning/40 hover:bg-warning/5"
                  >
                    <ProductImageWithFallback
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-10 w-10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {product.supplier.name}
                      </p>
                      <div className="mt-2 h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-warning"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <Badge variant="warning">{product.stock} uds</Badge>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Mínimo {product.minStock}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Tendencia de Movimientos (7 días)"
          description="Entradas y salidas de la última semana"
          icon={TrendingUp}
          loading={loadingMetrics}
          hasData={hasTrendData}
        >
          <div className="h-64">
            {trendChartData && <Line data={trendChartData} options={trendOptions} />}
          </div>
        </ChartCard>

        <ChartCard
          title="Productos por Categoría"
          description="Distribución del catálogo"
          icon={Package}
          loading={loadingMetrics}
          hasData={hasCategoryData}
        >
          <div className="h-64">
            {categoryChartData && <Doughnut data={categoryChartData} options={doughnutOptions} />}
          </div>
        </ChartCard>

        <ChartCard
          title="Stock por Categoría"
          description="Unidades disponibles por categoría"
          icon={Boxes}
          loading={loadingMetrics}
          hasData={hasCategoryData}
        >
          <div className="h-64">
            {stockByCategoryData && <Bar data={stockByCategoryData} options={stockOptions} />}
          </div>
        </ChartCard>

        <ChartCard
          title="Distribución Entradas/Salidas"
          description="Movimientos acumulados por tipo"
          icon={ArrowLeftRight}
          loading={loadingMetrics}
          hasData={hasTypeData}
        >
          <div className="mx-auto h-64 max-w-xs">
            {typeDistributionData && (
              <Doughnut data={typeDistributionData} options={doughnutOptions} />
            )}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ArrowLeftRight className="h-5 w-5" />
              </span>
              <div>
                <CardTitle className="text-base text-foreground">Últimos Movimientos</CardTitle>
                <CardDescription className="mt-1">Actividad más reciente del inventario</CardDescription>
              </div>
            </div>
            <Link
              to="/movements"
              className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {loadingMovements ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-9 w-9 animate-pulse rounded-xl bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                    </div>
                    <div className="h-5 w-12 animate-pulse rounded-full bg-muted" />
                  </div>
                ))}
              </div>
            ) : movements.length === 0 ? (
              <EmptyState
                icon={ArrowLeftRight}
                title="Sin movimientos todavía"
                description="Cuando registres entradas o salidas vas a verlas acá."
                className="border-0 bg-transparent px-0 py-10"
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/movements">Registrar movimiento</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {movements.map((movement) => {
                  const isIn = movement.type === 'IN';
                  const Icon = isIn ? ArrowUpRight : ArrowDownRight;
                  return (
                    <Link
                      key={movement.id}
                      to="/movements"
                      className="flex items-center gap-3 py-3 transition-opacity first:pt-0 last:pb-0 hover:opacity-80"
                    >
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          isIn
                            ? 'bg-success/10 text-success'
                            : 'bg-destructive/10 text-destructive'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {movement.product.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {movement.reason || 'Sin motivo'} · {formatDate(movement.createdAt)}
                        </p>
                      </div>
                      <Badge variant={isIn ? 'success' : 'destructive-soft'} className="shrink-0">
                        {isIn ? '+' : '-'}
                        {movement.quantity}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="flex flex-row items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Boxes className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <CardTitle className="text-base text-foreground">Productos con Mayor Stock</CardTitle>
              <CardDescription className="mt-1">Los que más unidades concentran</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {loadingMetrics ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-7 w-7 animate-pulse rounded-lg bg-muted" />
                    <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : metrics?.topProducts && metrics.topProducts.length > 0 ? (
              <div className="space-y-1">
                {metrics.topProducts.slice(0, 6).map((product, index) => (
                  <div key={product.id} className="flex items-center gap-3 rounded-xl px-1 py-2.5">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold',
                        index === 0
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {index + 1}
                    </span>
                    <ProductImageWithFallback
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-9 w-9"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{product.category}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums text-foreground">
                        {numberFormatter.format(product.stock)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">unidades</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Package}
                title="Todavía no hay productos"
                description="Creá tu primer producto para empezar a controlar el stock."
                className="border-0 bg-transparent px-0 py-10"
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/products">Crear producto</Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
