import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useSuppliers,
  useCreateSupplier,
  useUpdateSupplier,
  useDeactivateSupplier,
} from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { FormField, FormInput } from '@/components/common/FormField';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { SearchInput } from '@/components/common/SearchInput';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PaginationBar } from '@/components/common/PaginationBar';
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
import { Card, CardContent } from '@/components/ui/card';
import {
  Building2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Supplier } from '@/types';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const supplierSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type FormData = z.infer<typeof supplierSchema>;

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            </div>
          </TableCell>
          <TableCell>
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
          </TableCell>
          <TableCell>
            <div className="ml-auto h-8 w-16 animate-pulse rounded-lg bg-muted" />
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
        <div className="flex items-center justify-between gap-3">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-3 w-40 animate-pulse rounded bg-muted" />
        <div className="h-3 w-28 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
      </CardContent>
    </Card>
  );
}

export default function SuppliersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Supplier | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 10;

  const { data, isLoading } = useSuppliers({ page, limit, search: search || undefined });
  const createSupplierMutation = useCreateSupplier();
  const updateSupplierMutation = useUpdateSupplier();
  const deactivateSupplierMutation = useDeactivateSupplier();

  const suppliers = data?.suppliers ?? [];
  const total = data?.total ?? 0;
  const mutating =
    createSupplierMutation.isPending ||
    updateSupplierMutation.isPending ||
    deactivateSupplierMutation.isPending;

  const form = useForm<FormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: { name: '', email: '', phone: '', address: '' },
  });

  const handleOpen = (supplier?: Supplier) => {
    if (supplier) {
      setEditing(supplier);
      form.reset({
        name: supplier.name,
        email: supplier.email,
        phone: supplier.phone || '',
        address: supplier.address || '',
      });
    } else {
      setEditing(null);
      form.reset({ name: '', email: '', phone: '', address: '' });
    }
    setOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        await updateSupplierMutation.mutateAsync({ id: editing.id, data });
        toast.success('Proveedor actualizado');
      } else {
        await createSupplierMutation.mutateAsync(data);
        toast.success('Proveedor creado');
      }
      setOpen(false);
    } catch {
      toast.error('Error al guardar proveedor');
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await deactivateSupplierMutation.mutateAsync(deactivateTarget.id);
      toast.success('Proveedor desactivado');
      setDeactivateTarget(null);
    } catch {
      toast.error('Error al desactivar proveedor');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasFilters = Boolean(search);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Truck}
        eyebrow="Red de abastecimiento"
        title="Proveedores"
        description="Administrá tus proveedores y su información de contacto."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpen()}>
                <Plus className="h-4 w-4" />
                Nuevo Proveedor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}</DialogTitle>
                <DialogDescription>
                  {editing
                    ? 'Actualizá los datos de contacto del proveedor.'
                    : 'Completá los datos para registrar un nuevo proveedor.'}
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                key={editing?.id || 'new'}
                className="space-y-4"
              >
                <FormField
                  id="supplier-name"
                  label="Nombre"
                  required
                  error={form.formState.errors.name?.message}
                >
                  <FormInput
                    id="supplier-name"
                    icon={Building2}
                    placeholder="Nombre del proveedor"
                    invalid={Boolean(form.formState.errors.name)}
                    {...form.register('name')}
                  />
                </FormField>

                <FormField
                  id="supplier-email"
                  label="Email"
                  required
                  error={form.formState.errors.email?.message}
                >
                  <FormInput
                    id="supplier-email"
                    icon={Mail}
                    type="email"
                    placeholder="contacto@proveedor.com"
                    invalid={Boolean(form.formState.errors.email)}
                    {...form.register('email')}
                  />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="supplier-phone" label="Teléfono">
                    <FormInput
                      id="supplier-phone"
                      icon={Phone}
                      placeholder="+54 11 1234-5678"
                      {...form.register('phone')}
                    />
                  </FormField>

                  <FormField id="supplier-address" label="Dirección">
                    <FormInput
                      id="supplier-address"
                      icon={MapPin}
                      placeholder="Av. Corrientes 1234, CABA"
                      {...form.register('address')}
                    />
                  </FormField>
                </div>

                <DialogFooter className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={mutating}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={mutating}>
                    {mutating && <Loader2 className="h-4 w-4 animate-spin" />}
                    {editing ? 'Guardar cambios' : 'Crear proveedor'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <FilterBar
        actions={
          <span className="text-xs text-muted-foreground">
            {isLoading ? 'Cargando…' : `${total} ${total === 1 ? 'proveedor' : 'proveedores'}`}
          </span>
        }
      >
        <SearchInput
          placeholder="Buscar por nombre o email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="sm:max-w-xs"
        />
      </FilterBar>

      {!isLoading && suppliers.length === 0 ? (
        <EmptyState
          icon={Truck}
          title={hasFilters ? 'No encontramos proveedores' : 'Todavía no hay proveedores'}
          description={
            hasFilters
              ? 'Probá con otra búsqueda o quitá el filtro aplicado.'
              : 'Registrá tu primer proveedor para asociarlo a tus productos.'
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
              >
                Limpiar filtros
              </Button>
            ) : (
              <Button onClick={() => handleOpen()}>
                <Plus className="h-4 w-4" />
                Crear proveedor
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
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead className="hidden lg:table-cell">Dirección</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-24 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton />
                ) : (
                  suppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {getInitials(supplier.name)}
                          </span>
                          <span className="font-medium text-foreground">{supplier.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{supplier.email}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {supplier.phone || '—'}
                      </TableCell>
                      <TableCell className="hidden max-w-56 truncate text-sm text-muted-foreground lg:table-cell">
                        {supplier.address || '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={supplier.active ? 'success' : 'outline'}>
                          {supplier.active ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Editar ${supplier.name}`}
                                onClick={() => handleOpen(supplier)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Editar proveedor</TooltipContent>
                          </Tooltip>
                          {supplier.active && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Desactivar ${supplier.name}`}
                                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() => setDeactivateTarget(supplier)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Desactivar proveedor</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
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
              suppliers.map((supplier) => (
                <Card key={supplier.id} className="gap-0 py-0">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(supplier.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{supplier.name}</p>
                          <div className="mt-1 space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Mail className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{supplier.email}</span>
                            </div>
                            {supplier.phone && (
                              <div className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 shrink-0" />
                                <span>{supplier.phone}</span>
                              </div>
                            )}
                            {supplier.address && (
                              <div className="flex items-start gap-1.5">
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                <span className="text-xs">{supplier.address}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant={supplier.active ? 'success' : 'outline'}
                        className="shrink-0"
                      >
                        {supplier.active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                    <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                      <Button variant="outline" size="sm" onClick={() => handleOpen(supplier)}>
                        <Pencil className="h-4 w-4" />
                        Editar
                      </Button>
                      {supplier.active && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeactivateTarget(supplier)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Desactivar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            showing={suppliers.length}
            itemLabel="proveedores"
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onOpenChange={(value) => {
          if (!value) setDeactivateTarget(null);
        }}
        title="Desactivar proveedor"
        description={
          deactivateTarget
            ? `¿Querés desactivar "${deactivateTarget.name}"? Dejará de estar disponible para nuevos productos.`
            : undefined
        }
        confirmLabel="Desactivar"
        destructive
        loading={deactivateSupplierMutation.isPending}
        onConfirm={handleConfirmDeactivate}
      />
    </div>
  );
}
