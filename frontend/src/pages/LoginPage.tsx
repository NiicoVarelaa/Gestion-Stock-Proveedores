import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthField } from '@/components/auth/AuthField';
import { toast } from 'sonner';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, register: registerUser, loading } = useAuthStore();
  const navigate = useNavigate();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', name: '' },
  });

  const onSubmit = async (data: LoginFormData | RegisterFormData) => {
    try {
      if (isRegister) {
        const { name, email, password } = data as RegisterFormData;
        await registerUser(email, password, name);
        toast.success('Cuenta creada exitosamente');
      } else {
        const { email, password } = data as LoginFormData;
        await login(email, password);
        toast.success('Bienvenido');
      }
      navigate('/');
    } catch {
      toast.error(isRegister ? 'Error al crear cuenta' : 'Credenciales inválidas');
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setShowPassword(false);
    loginForm.reset();
    registerForm.reset();
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={showPassword}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <AuthShell>
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-600/15 bg-blue-600/[0.06] px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Acceso seguro
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
          {isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {isRegister
            ? 'Completa los datos para registrarte'
            : 'Ingresa tus credenciales para acceder'}
        </p>
      </div>

      <form
        onSubmit={
          isRegister ? registerForm.handleSubmit(onSubmit) : loginForm.handleSubmit(onSubmit)
        }
        className="space-y-5"
      >
        {isRegister && (
          <AuthField
            id="name"
            label="Nombre"
            icon={User}
            registration={registerForm.register('name')}
            placeholder="Tu nombre"
            autoComplete="name"
            error={registerForm.formState.errors.name?.message}
          />
        )}

        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          registration={
            isRegister ? registerForm.register('email') : loginForm.register('email')
          }
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          error={
            (isRegister
              ? registerForm.formState.errors.email
              : loginForm.formState.errors.email
            )?.message
          }
        />

        <AuthField
          id="password"
          label="Contraseña"
          icon={Lock}
          registration={
            isRegister ? registerForm.register('password') : loginForm.register('password')
          }
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          hint={isRegister ? 'Mínimo 8 caracteres.' : undefined}
          error={
            (isRegister
              ? registerForm.formState.errors.password
              : loginForm.formState.errors.password
            )?.message
          }
          labelAction={
            !isRegister ? (
              <Link
                to="/reset-password"
                className="text-xs font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            ) : undefined
          }
          trailing={passwordToggle}
        />

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-xl bg-linear-to-r from-blue-600 to-blue-700 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:from-blue-600 hover:to-blue-800 hover:shadow-blue-600/30 disabled:opacity-70"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Procesando...
            </>
          ) : (
            <>
              {isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-8 border-t border-border/70 pt-6">
        <p className="text-center text-sm text-muted-foreground">
          {isRegister ? '¿Ya tenés cuenta?' : '¿No tenés cuenta?'}{' '}
          <button
            type="button"
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
            onClick={toggleMode}
          >
            {isRegister ? 'Iniciar Sesión' : 'Registrarse'}
          </button>
        </p>
      </div>
    </AuthShell>
  );
}
