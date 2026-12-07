import { Fragment, useState } from 'react';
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
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

const emailSchema = z.object({
  email: z.string().email('Email inválido'),
});

const codeSchema = z.object({
  code: z.string().length(6, 'El código debe tener 6 dígitos'),
});

const passwordSchema = z
  .object({
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirmá tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

type EmailFormData = z.infer<typeof emailSchema>;
type CodeFormData = z.infer<typeof codeSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ResetPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { forgotPassword, verifyResetCode, resetPassword, loading } = useAuthStore();
  const navigate = useNavigate();

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });

  const codeForm = useForm<CodeFormData>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: '' },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onEmailSubmit = async (data: EmailFormData) => {
    try {
      await forgotPassword(data.email);
      setEmail(data.email);
      setStep(2);
      toast.success('Código enviado a tu email');
    } catch {
      toast.error('Error al enviar el código');
    }
  };

  const onCodeSubmit = async (data: CodeFormData) => {
    try {
      await verifyResetCode(email, data.code);
      setStep(3);
      toast.success('Código verificado');
    } catch {
      toast.error('Código inválido o expirado');
    }
  };

  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      const code = codeForm.getValues('code');
      await resetPassword(email, code, data.password);
      toast.success('Contraseña actualizada correctamente');
      navigate('/login');
    } catch {
      toast.error('Error al actualizar la contraseña');
    }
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

  const submitButton = (label: string, loadingLabel: string) => (
    <Button
      type="submit"
      size="lg"
      className="h-11 w-full rounded-xl bg-linear-to-r from-blue-600 to-blue-700 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:from-blue-600 hover:to-blue-800 hover:shadow-blue-600/30 disabled:opacity-70"
      disabled={loading}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </Button>
  );

  return (
    <AuthShell>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 h-9 w-9 shrink-0 rounded-full"
            aria-label={
              step > 1 ? 'Volver al paso anterior' : 'Volver al inicio de sesión'
            }
            onClick={() => (step > 1 ? setStep(step - 1) : navigate('/login'))}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-600/15 bg-blue-600/[0.06] px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Recuperación de acceso
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
          Recuperar contraseña
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === 1 && 'Ingresá tu email para recibir un código de verificación'}
          {step === 2 && 'Ingresá el código de 6 dígitos que enviamos a tu email'}
          {step === 3 && 'Ingresá tu nueva contraseña'}
        </p>

        <div
          className="mt-6 flex items-center gap-2"
          aria-label="Progreso de recuperación"
        >
          {[1, 2, 3].map((s) => (
            <Fragment key={s}>
              <div
                aria-current={step === s ? 'step' : undefined}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  step >= s
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'border border-border bg-muted/50 text-muted-foreground'
                }`}
              >
                {step > s ? <Check className="h-4 w-4" /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`h-px min-w-6 flex-1 transition-colors ${
                    step > s ? 'bg-blue-600' : 'bg-border'
                  }`}
                />
              )}
            </Fragment>
          ))}
        </div>
      </div>

      {step === 1 && (
        <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-5">
          <AuthField
            id="email"
            label="Email"
            icon={Mail}
            registration={emailForm.register('email')}
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            error={emailForm.formState.errors.email?.message}
          />
          {submitButton('Enviar código', 'Enviando...')}
        </form>
      )}

      {step === 2 && (
        <form onSubmit={codeForm.handleSubmit(onCodeSubmit)} className="space-y-5">
          <AuthField
            id="code"
            label="Código de verificación"
            registration={codeForm.register('code')}
            placeholder="000000"
            autoComplete="one-time-code"
            maxLength={6}
            inputMode="numeric"
            pattern="[0-9]*"
            inputClassName="text-center text-lg font-semibold tracking-[0.4em]"
            error={codeForm.formState.errors.code?.message}
          />

          <div className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-xs text-muted-foreground">
            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>
              Código enviado a{' '}
              <strong className="font-semibold text-foreground">{email}</strong>
            </p>
          </div>

          {submitButton('Verificar código', 'Verificando...')}
        </form>
      )}

      {step === 3 && (
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-5">
          <AuthField
            id="password"
            label="Nueva contraseña"
            icon={Lock}
            registration={passwordForm.register('password')}
            type={showPassword ? 'text' : 'password'}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            hint="Usá al menos 8 caracteres."
            error={passwordForm.formState.errors.password?.message}
            trailing={passwordToggle}
          />
          <AuthField
            id="confirmPassword"
            label="Confirmar contraseña"
            icon={Lock}
            registration={passwordForm.register('confirmPassword')}
            type="password"
            placeholder="Repetí tu contraseña"
            autoComplete="new-password"
            error={passwordForm.formState.errors.confirmPassword?.message}
          />
          {submitButton('Actualizar contraseña', 'Actualizando...')}
        </form>
      )}

      <div className="mt-8 border-t border-border/70 pt-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al login
        </Link>
      </div>
    </AuthShell>
  );
}
