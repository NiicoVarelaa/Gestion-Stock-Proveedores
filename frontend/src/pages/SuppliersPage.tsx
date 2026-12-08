import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSuppliers, useCreateSupplier, useUpdateSupplier, useDeactivateSupplier } from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormFieldError } from '@/components/FormFieldError';
import {
  Dialog,
  DialogContent,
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
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Search, Mail, Phone, MapPin } from 'lucide-react';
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

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><div className="h-4 w-32 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-40 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-24 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell className="hidden sm:table-cell"><div className="h-4 w-28 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-5 w-14 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-8 w-16 bg-muted rounded animate-pulse ml-auto" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function SuppliersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 10;

  const { data, isLoading } = useSuppliers({ page, limit, search: search || undefined });
  const createSupplierMutation = useCreateSupplier();
  const updateSupplierMutation = useUpdateSupplier();
  const deactivateSupplierMutation = useDeactivateSupplier();

  const suppliers = data?.suppliers ?? [];
  const total = data?.total ?? 0;
  const mutating = createSupplierMutation.isPending || updateSupplierMutation.isPending || deactivateSupplierMutation.isPending;

  const form = useForm<FormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: { name: '', email: '', phone: '', address: '' },
  });

  const handleOpen = (supplier?: Supplier) => {
    if (supplier) {
      setEditing(supplier);
      form.reset({ name: supplier.name, email: supplier.email, phone: supplier.phone || '', address: supplier.address || '' });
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

  const handleDeactivate = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas desactivar este proveedor?')) return;
    try {
      await deactivateSupplierMutation.mutateAsync(id);
      toast.success('Proveedor desactivado');
    } catch {
      toast.error('Error al desactivar proveedor');
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">Proveedores</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpen()}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Proveedor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} key={editing?.id || 'new'} className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input {...form.register('name')} placeholder="Nombre del proveedor" />
                <FormFieldError error={form.formState.errors.name} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input {...form.register('email')} type="email" placeholder="contacto@proveedor.com" className="pl-10" />
                </div>
                <FormFieldError error={form.formState.errors.email} />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input {...form.register('phone')} placeholder="+54 11 1234-5678" className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input {...form.register('address')} placeholder="Av. Corrientes 1234, CABA" className="pl-10" />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={mutating}>
                {editing ? 'Actualizar' : 'Crear'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 flex-1 max-w-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead className="hidden lg:table-cell">Dirección</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton />
            ) : suppliers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No hay proveedores registrados
                </TableCell>
              </TableRow>
            ) : (
              suppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.name}</TableCell>
                  <TableCell>{supplier.email}</TableCell>
                  <TableCell>{supplier.phone || '-'}</TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">{supplier.address || '-'}</TableCell>
                  <TableCell>
                    <Badge variant={supplier.active ? 'default' : 'destructive'}>
                      {supplier.active ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => handleOpen(supplier)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Editar proveedor</TooltipContent>
                      </Tooltip>
                      {supplier.active && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleDeactivate(supplier.id)}>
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
      </div>

      {/* Mobile cards */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg border p-4 space-y-3">
              <div className="h-5 w-32 bg-muted rounded animate-pulse" />
              <div className="h-4 w-40 bg-muted rounded animate-pulse" />
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-5 w-14 bg-muted rounded animate-pulse" />
            </div>
          ))
        ) : suppliers.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No hay proveedores registrados</p>
        ) : (
          suppliers.map((supplier) => (
            <Card key={supplier.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{supplier.name}</p>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" />
                        <span className="truncate">{supplier.email}</span>
                      </div>
                      {supplier.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          <span>{supplier.phone}</span>
                        </div>
                      )}
                      {supplier.address && (
                        <div className="flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                          <span className="text-xs">{supplier.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge variant={supplier.active ? 'default' : 'destructive'} className="flex-shrink-0">
                    {supplier.active ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
                <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-border">
                  <Button variant="ghost" size="sm" onClick={() => handleOpen(supplier)}>
                    <Pencil className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                  {supplier.active && (
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeactivate(supplier.id)}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Desactivar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Mostrando {suppliers.length} de {total} proveedores
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-foreground">
              Página {page} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
