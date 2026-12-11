import { useState, useMemo, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { FormField, FormInput } from '@/components/common/FormField';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import { SearchInput } from '@/components/common/SearchInput';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  FolderOpen,
  Loader2,
  Package,
  Pencil,
  Plus,
  Tag,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/types';

const productSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  category: z.string().min(1, 'La categoría es requerida'),
  price: z.coerce.number().positive('El precio debe ser positivo'),
  minStock: z.coerce.number().int().nonnegative(),
  supplierId: z.string().uuid('Proveedor inválido'),
});

type FormData = z.infer<typeof productSchema>;

const priceFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

const isLowStock = (product: Product) => product.stock <= product.minStock;

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <div className="h-10 w-10 animate-pulse rounded-lg bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-36 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-5 w-14 animate-pulse rounded-full bg-muted" />
          </TableCell>
          <TableCell>
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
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
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-lg bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-36 animate-pulse rounded bg-muted" />
            <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
      </CardContent>
    </Card>
  );
}

export default function ProductsPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const limit = 10;

  const { data: productsData, isLoading } = useProducts({
    page,
    limit,
    search: search || undefined,
    category: category || undefined,
  });
  const { data: suppliersData } = useSuppliers({ limit: 100 });
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const products = useMemo(() => productsData?.products ?? [], [productsData]);
  const total = productsData?.total ?? 0;
  const suppliers = suppliersData?.suppliers ?? [];
  const mutating =
    createProductMutation.isPending ||
    updateProductMutation.isPending ||
    deleteProductMutation.isPending;

  const form = useForm<FormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      category: '',
      price: undefined as unknown as number,
      minStock: 5,
      supplierId: '',
    },
    mode: 'onSubmit',
  });
  const watchedSupplierId = useWatch({ control: form.control, name: 'supplierId' });

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))].sort(),
    [products]
  );

  const hasFilters = Boolean(search || category);

  const handleOpen = (product?: Product) => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (product) {
      setEditing(product);
      form.reset({
        name: product.name,
        category: product.category,
        price: Number(product.price),
        minStock: product.minStock,
        supplierId: product.supplierId,
      });
    } else {
      setEditing(null);
      form.reset({ name: '', category: '', price: 0, minStock: 5, supplierId: '' });
    }
    setOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        await updateProductMutation.mutateAsync({
          id: editing.id,
          data: { ...data, image: selectedFile },
        });
        toast.success('Producto actualizado');
      } else {
        await createProductMutation.mutateAsync({ ...data, image: selectedFile });
        toast.success('Producto creado');
      }
      setOpen(false);
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch {
      toast.error('Error al guardar producto');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProductMutation.mutateAsync(deleteTarget.id);
      toast.success('Producto eliminado');
      setDeleteTarget(null);
    } catch {
      toast.error('Error al eliminar producto');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setCategory(undefined);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        eyebrow="Catálogo"
        title="Productos"
        description="Gestioná tu catálogo, precios y niveles de stock."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpen()}>
                <Plus className="h-4 w-4" />
                Nuevo Producto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>{editing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
                <DialogDescription>
                  {editing
                    ? 'Actualizá la información del producto seleccionado.'
                    : 'Completá los datos para agregar un producto al catálogo.'}
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                key={editing?.id || 'new'}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Imagen del producto</p>
                  <div className="flex items-center gap-4 rounded-xl border border-dashed border-border bg-muted/30 p-3">
                    <ProductImageWithFallback
                      src={previewUrl || editing?.imageUrl}
                      alt={editing?.name || 'Producto'}
                      className="h-16 w-16"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {selectedFile
                          ? selectedFile.name
                          : editing?.imageUrl
                            ? 'Imagen actual'
                            : 'Sin imagen'}
                      </p>
                      <p className="text-xs text-muted-foreground">JPG, PNG o WebP. Máx 5MB.</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4" />
                          Subir imagen
                        </Button>
                        {previewUrl && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveImage}
                          >
                            <X className="h-4 w-4" />
                            Quitar
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    id="product-name"
                    label="Nombre"
                    required
                    error={form.formState.errors.name?.message}
                    className="sm:col-span-2"
                  >
                    <FormInput
                      id="product-name"
                      icon={Tag}
                      placeholder="Ej. Yerba Mate 1 kg"
                      invalid={Boolean(form.formState.errors.name)}
                      {...form.register('name')}
                    />
                  </FormField>

                  <FormField
                    id="product-category"
                    label="Categoría"
                    required
                    error={form.formState.errors.category?.message}
                  >
                    <FormInput
                      id="product-category"
                      icon={FolderOpen}
                      placeholder="Ej. Almacén"
                      invalid={Boolean(form.formState.errors.category)}
                      {...form.register('category')}
                    />
                  </FormField>

                  <FormField id="product-supplier" label="Proveedor" required>
                    <Select
                      value={watchedSupplierId}
                      onValueChange={(value: string) => form.setValue('supplierId', value)}
                    >
                      <SelectTrigger id="product-supplier">
                        <SelectValue placeholder="Seleccionar proveedor" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers
                          .filter((s) => s.active)
                          .map((supplier) => (
                            <SelectItem key={supplier.id} value={supplier.id}>
                              {supplier.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.supplierId?.message && (
                      <p className="text-xs font-medium text-destructive">
                        {form.formState.errors.supplierId.message}
                      </p>
                    )}
                  </FormField>

                  <FormField
                    id="product-price"
                    label="Precio"
                    required
                    error={form.formState.errors.price?.message}
                  >
                    <FormInput
                      id="product-price"
                      icon={DollarSign}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      invalid={Boolean(form.formState.errors.price)}
                      {...form.register('price')}
                    />
                  </FormField>

                  <FormField id="product-min-stock" label="Stock mínimo">
                    <FormInput
                      id="product-min-stock"
                      icon={Boxes}
                      type="number"
                      min="0"
                      {...form.register('minStock')}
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
                    {editing ? 'Guardar cambios' : 'Crear producto'}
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
            {isLoading ? 'Cargando…' : `${total} ${total === 1 ? 'producto' : 'productos'}`}
          </span>
        }
      >
        <SearchInput
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="sm:max-w-xs"
        />
        <Select
          value={category || 'all'}
          onValueChange={(v) => {
            setCategory(v === 'all' ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-52" aria-label="Filtrar por categoría">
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

      {!isLoading && products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? 'No encontramos productos' : 'Todavía no hay productos'}
          description={
            hasFilters
              ? 'Probá con otra búsqueda o quitá los filtros aplicados.'
              : 'Creá tu primer producto para empezar a controlar el inventario.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button onClick={() => handleOpen()}>
                <Plus className="h-4 w-4" />
                Crear producto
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
                  <TableHead className="w-16">
                    <span className="sr-only">Imagen</span>
                  </TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Proveedor</TableHead>
                  <TableHead className="w-24 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton />
                ) : (
                  products.map((product) => {
                    const low = isLowStock(product);
                    return (
                      <TableRow key={product.id}>
                        <TableCell>
                          <ProductImageWithFallback
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-10 w-10"
                          />
                        </TableCell>
                        <TableCell className="font-medium text-foreground">
                          {product.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-normal">
                            {product.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="tabular-nums text-foreground">
                          {priceFormatter.format(Number(product.price))}
                        </TableCell>
                        <TableCell>
                          <Badge variant={low ? 'warning' : 'secondary'}>
                            {low && <AlertTriangle className="h-3 w-3" />}
                            {product.stock} uds
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {product.supplier.name}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Editar ${product.name}`}
                                  onClick={() => handleOpen(product)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Editar producto</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Eliminar ${product.name}`}
                                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() => setDeleteTarget(product)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Eliminar producto</TooltipContent>
                            </Tooltip>
                          </div>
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
              products.map((product) => {
                const low = isLowStock(product);
                return (
                  <Card key={product.id} className="gap-0 py-0">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <ProductImageWithFallback
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-12 w-12"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-foreground">{product.name}</p>
                          <p className="text-sm text-muted-foreground">{product.category}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="font-semibold tabular-nums text-foreground">
                              {priceFormatter.format(Number(product.price))}
                            </span>
                            <Badge variant={low ? 'warning' : 'secondary'}>
                              {low && <AlertTriangle className="h-3 w-3" />}
                              {product.stock} uds
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-sm text-muted-foreground">
                        <Truck className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{product.supplier.name}</span>
                      </div>
                      <div className="mt-3 flex justify-end gap-2 border-t border-border pt-3">
                        <Button variant="outline" size="sm" onClick={() => handleOpen(product)}>
                          <Pencil className="h-4 w-4" />
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(product)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Eliminar
                        </Button>
                      </div>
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
            showing={products.length}
            itemLabel="productos"
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(value) => {
          if (!value) setDeleteTarget(null);
        }}
        title="Eliminar producto"
        description={
          deleteTarget
            ? `¿Querés eliminar "${deleteTarget.name}"? Esta acción no se puede deshacer.`
            : undefined
        }
        confirmLabel="Eliminar"
        destructive
        loading={deleteProductMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
