import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMovements, useCreateMovement } from '@/hooks/useMovements';
import { useProducts } from '@/hooks/useProducts';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { FormField, FormInput } from '@/components/common/FormField';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { EmptyState } from '@/components/common/EmptyState';
import { PaginationBar } from '@/components/common/PaginationBar';
import { ProductImageWithFallback } from '@/components/ProductImage';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Calendar,
  Hash,
  Loader2,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const movementSchema = z.object({
  type: z.enum(['IN', 'OUT']),
  quantity: z.coerce.number().int().positive('La cantidad debe ser mayor a 0'),
  productId: z.string().uuid('Producto inválido'),
  reason: z.string().optional(),
});

type FormData = z.infer<typeof movementSchema>;

const dateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function formatDate(iso: string) {
  return dateTimeFormatter.format(new Date(iso));
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-20 animate-pulse rounded bg-muted" />
              </div>
            </div>
          </TableCell>
          <TableCell>
            <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-12 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function MobileCardSkeleton() {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="h-5 w-full animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}

export default function MovementsPage() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const [supplierFilter, setSupplierFilter] = useState<string | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>(undefined);
  const limit = 10;

  const { data, isLoading } = useMovements({
    page,
    limit,
    type: (typeFilter as 'IN' | 'OUT') || undefined,
    supplierId: supplierFilter || undefined,
    category: categoryFilter || undefined,
  });
  const createMovementMutation = useCreateMovement();
  const { data: productsData } = useProducts({ limit: 100 });
  const { data: suppliersData } = useSuppliers({ limit: 100 });
  const movements = data?.movements ?? [];
  const total = data?.total ?? 0;
  const products = productsData?.products ?? [];
  const suppliers = suppliersData?.suppliers ?? [];

  const categories = [...new Set(products.map((p) => p.category))].sort();
  const hasFilters = Boolean(typeFilter || supplierFilter || categoryFilter);

  const form = useForm<FormData>({
    resolver: zodResolver(movementSchema),
    defaultValues: { type: 'IN', quantity: 1, productId: '', reason: '' },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createMovementMutation.mutateAsync(data);
      toast.success('Movimiento registrado');
      setOpen(false);
      form.reset({ type: 'IN', quantity: 1, productId: '', reason: '' });
    } catch {
      toast.error('Error al registrar movimiento');
    }
  };

  const resetForm = () => form.reset({ type: 'IN', quantity: 1, productId: '', reason: '' });

  const clearFilters = () => {
    setTypeFilter(undefined);
    setSupplierFilter(undefined);
    setCategoryFilter(undefined);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const watchedType = useWatch({ control: form.control, name: 'type' });
  const watchedProductId = useWatch({ control: form.control, name: 'productId' });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ArrowLeftRight}
        eyebrow="Trazabilidad"
        title="Movimientos de Stock"
        description="Registrá entradas y salidas y revisá el historial del inventario."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4" />
                Nuevo Movimiento
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Registrar Movimiento</DialogTitle>
                <DialogDescription>
                  Indicá el tipo, el producto y la cantidad a mover.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField id="movement-type" label="Tipo de movimiento">
                  <div
                    id="movement-type"
                    role="radiogroup"
                    aria-label="Tipo de movimiento"
                    className="grid grid-cols-2 gap-2"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={watchedType === 'IN'}
                      onClick={() => form.setValue('type', 'IN', { shouldValidate: true })}
                      className={cn(
                        'flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors',
                        watchedType === 'IN'
                          ? 'border-success/40 bg-success/10 text-success'
                          : 'border-border bg-background text-muted-foreground hover:bg-muted'
                      )}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                      Entrada
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={watchedType === 'OUT'}
                      onClick={() => form.setValue('type', 'OUT', { shouldValidate: true })}
                      className={cn(
                        'flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors',
                        watchedType === 'OUT'
                          ? 'border-destructive/40 bg-destructive/10 text-destructive'
                          : 'border-border bg-background text-muted-foreground hover:bg-muted'
                      )}
                    >
                      <ArrowDownRight className="h-4 w-4" />
                      Salida
                    </button>
                  </div>
                </FormField>

                <FormField
                  id="movement-product"
                  label="Producto"
                  required
                  error={form.formState.errors.productId?.message}
                >
                  <Select
                    value={watchedProductId}
                    onValueChange={(value: string) => form.setValue('productId', value)}
                  >
                    <SelectTrigger id="movement-product">
                      <SelectValue placeholder="Seleccionar producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} (Stock: {product.stock})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    id="movement-quantity"
                    label="Cantidad"
                    required
                    error={form.formState.errors.quantity?.message}
                  >
                    <FormInput
                      id="movement-quantity"
                      icon={Hash}
                      type="number"
                      min="1"
                      invalid={Boolean(form.formState.errors.quantity)}
                      {...form.register('quantity')}
                    />
                  </FormField>

                  <FormField id="movement-reason" label="Motivo (opcional)">
                    <FormInput
                      id="movement-reason"
                      icon={MessageSquare}
                      placeholder="Ej. Reposición de proveedor"
                      {...form.register('reason')}
                    />
                  </FormField>
                </div>

                <DialogFooter className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={createMovementMutation.isPending}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createMovementMutation.isPending}>
                    {createMovementMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Registrar
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <FilterBar
        actions={
          <>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Limpiar
              </Button>
            )}
            <span className="text-xs text-muted-foreground">
              {isLoading ? 'Cargando…' : `${total} ${total === 1 ? 'movimiento' : 'movimientos'}`}
            </span>
          </>
        }
      >
        <Select
          value={typeFilter || 'all'}
          onValueChange={(v) => {
            setTypeFilter(v === 'all' ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filtrar por tipo">
            <SelectValue placeholder="Todos los tipos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="IN">Entradas</SelectItem>
            <SelectItem value="OUT">Salidas</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={supplierFilter || 'all'}
          onValueChange={(v) => {
            setSupplierFilter(v === 'all' ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-52" aria-label="Filtrar por proveedor">
            <SelectValue placeholder="Todos los proveedores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los proveedores</SelectItem>
            {suppliers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={categoryFilter || 'all'}
          onValueChange={(v) => {
            setCategoryFilter(v === 'all' ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48" aria-label="Filtrar por categoría">
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      {!isLoading && movements.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={hasFilters ? 'No encontramos movimientos' : 'Todavía no hay movimientos'}
          description={
            hasFilters
              ? 'Probá con otros filtros o limpialos para ver todo el historial.'
              : 'Registrá una entrada o salida para empezar a ver el historial.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button
                onClick={() => {
                  resetForm();
                  setOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Registrar movimiento
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="hidden gap-0 overflow-hidden py-0 xl:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton />
                ) : (
                  movements.map((movement) => {
                    const isIn = movement.type === 'IN';
                    const Icon = isIn ? ArrowUpRight : ArrowDownRight;
                    return (
                      <TableRow key={movement.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <ProductImageWithFallback
                              src={movement.product.imageUrl}
                              alt={movement.product.name}
                              className="h-9 w-9"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {movement.product.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {movement.product.category}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={isIn ? 'success' : 'destructive-soft'}>
                            <Icon className="h-3 w-3" />
                            {isIn ? 'Entrada' : 'Salida'}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className={cn(
                            'font-semibold tabular-nums',
                            isIn ? 'text-success' : 'text-destructive'
                          )}
                        >
                          {isIn ? '+' : '-'}
                          {movement.quantity}
                        </TableCell>
                        <TableCell className="max-w-56 truncate text-muted-foreground">
                          {movement.reason || '—'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatDate(movement.createdAt)}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Card>

          <div className="space-y-3 xl:hidden">
            {isLoading ? (
              <>
                <MobileCardSkeleton />
                <MobileCardSkeleton />
                <MobileCardSkeleton />
              </>
            ) : (
              movements.map((movement) => {
                const isIn = movement.type === 'IN';
                const Icon = isIn ? ArrowUpRight : ArrowDownRight;
                return (
                  <Card key={movement.id} className="gap-0 py-0">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                            isIn
                              ? 'bg-success/10 text-success'
                              : 'bg-destructive/10 text-destructive'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-foreground">
                            {movement.product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {movement.product.category}
                          </p>
                        </div>
                        <Badge variant={isIn ? 'success' : 'destructive-soft'} className="shrink-0">
                          {isIn ? 'Entrada' : 'Salida'}
                        </Badge>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                        <span
                          className={cn(
                            'text-lg font-bold tabular-nums',
                            isIn ? 'text-success' : 'text-destructive'
                          )}
                        >
                          {isIn ? '+' : '-'}
                          {movement.quantity} uds
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(movement.createdAt)}
                        </span>
                      </div>
                      {movement.reason && (
                        <p className="mt-2 text-sm text-muted-foreground">{movement.reason}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            showing={movements.length}
            itemLabel="movimientos"
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
