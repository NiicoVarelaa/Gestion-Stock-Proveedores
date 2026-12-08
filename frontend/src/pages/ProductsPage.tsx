import { useState, useMemo, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormFieldError } from '@/components/FormFieldError';
import { ProductImageWithFallback } from '@/components/ProductImage';
import { Card, CardContent } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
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

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><div className="h-10 w-10 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-32 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-20 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-16 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-5 w-10 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-4 w-24 bg-muted rounded animate-pulse" /></TableCell>
          <TableCell><div className="h-8 w-16 bg-muted rounded animate-pulse ml-auto" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function ProductsPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const limit = 10;

  const { data: productsData, isLoading } = useProducts({ page, limit, search: search || undefined, category: category || undefined });
  const { data: suppliersData } = useSuppliers({ limit: 100 });
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const products = useMemo(() => productsData?.products ?? [], [productsData]);
  const total = productsData?.total ?? 0;
  const suppliers = suppliersData?.suppliers ?? [];
  const mutating = createProductMutation.isPending || updateProductMutation.isPending || deleteProductMutation.isPending;

  const form = useForm<FormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: '', category: '', price: undefined as unknown as number, minStock: 5, supplierId: '' },
    mode: 'onSubmit',
  });
  const watchedSupplierId = useWatch({ control: form.control, name: 'supplierId' });

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))].sort(),
    [products]
  );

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
        await updateProductMutation.mutateAsync({ id: editing.id, data: { ...data, image: selectedFile } });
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

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    try {
      await deleteProductMutation.mutateAsync(id);
      toast.success('Producto eliminado');
    } catch {
      toast.error('Error al eliminar producto');
    }
  };

  const isLowStock = useMemo(
    () => (product: Product) => product.stock <= product.minStock,
    []
  );

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">Productos</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpen()}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} key={editing?.id || 'new'} className="space-y-4">
              <div className="space-y-2">
                <Label>Imagen del Producto</Label>
                <div className="flex items-center gap-4">
                  <ProductImageWithFallback
                    src={previewUrl || editing?.imageUrl}
                    alt={editing?.name || 'Producto'}
                    className="h-20 w-20"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Subir imagen
                      </Button>
                      {previewUrl && (
                        <Button type="button" variant="ghost" size="sm" onClick={handleRemoveImage}>
                          <X className="mr-2 h-4 w-4" />
                          Quitar
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">JPG, PNG o WebP. Máx 5MB.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input {...form.register('name')} />
                <FormFieldError error={form.formState.errors.name} />
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Input {...form.register('category')} />
                <FormFieldError error={form.formState.errors.category} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio</Label>
                  <Input {...form.register('price')} type="number" step="0.01" />
                  <FormFieldError error={form.formState.errors.price} />
                </div>
                <div className="space-y-2">
                  <Label>Stock Mínimo</Label>
                  <Input {...form.register('minStock')} type="number" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Proveedor</Label>
                <Select
                  value={watchedSupplierId}
                  onValueChange={(value: string) => form.setValue('supplierId', value)}
                >
                  <SelectTrigger>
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
                <FormFieldError error={form.formState.errors.supplierId} />
              </div>
              <Button type="submit" className="w-full" disabled={mutating}>
                {editing ? 'Actualizar' : 'Crear'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select value={category || 'all'} onValueChange={(v) => { setCategory(v === 'all' ? undefined : v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14"></TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Proveedor</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton />
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No hay productos registrados
                </TableCell>
              </TableRow>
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
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={low ? 'destructive' : 'secondary'}>
                        {product.stock}
                      </Badge>
                    </TableCell>
                    <TableCell>{product.supplier.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpen(product)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-muted animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                </div>
              </div>
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-5 w-14 bg-muted rounded animate-pulse" />
            </div>
          ))
        ) : products.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No hay productos registrados</p>
        ) : (
          products.map((product) => {
            const low = isLowStock(product);
            return (
              <Card key={product.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <ProductImageWithFallback
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-12 w-12"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="font-semibold text-foreground">${Number(product.price).toFixed(2)}</span>
                        <Badge variant={low ? 'destructive' : 'secondary'}>
                          {product.stock} uds
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground truncate">{product.supplier.name}</p>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-border">
                    <Button variant="ghost" size="sm" onClick={() => handleOpen(product)}>
                      <Pencil className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(product.id)}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Eliminar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Mostrando {products.length} de {total} productos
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
