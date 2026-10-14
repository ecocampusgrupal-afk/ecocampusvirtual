import { z } from 'zod';

export const passwordSchema = z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.');

export function authErrorMessage(error: unknown): string {
  const details = error && typeof error === 'object' ? error as { code?: string; message?: string } : {};
  const code = details.code ?? '';
  const message = details.message?.toLowerCase() ?? '';
  if (code === 'weak_password' || message.includes('password')) {
    if (code === 'invalid_credentials' || message.includes('invalid login')) return 'El correo o la contraseña son incorrectos.';
    if (message.includes('known to be weak') || message.includes('easy to guess') || message.includes('pwned')) return 'No se pudo aceptar esta contraseña. Revisa las reglas de contraseña de la aplicación.';
    if (message.includes('different') || code === 'same_password') return 'La nueva contraseña debe ser diferente de la actual.';
    return 'No se pudo guardar la contraseña. Inténtalo nuevamente.';
  }
  if (code === 'invalid_credentials' || message.includes('invalid login')) return 'El correo o la contraseña son incorrectos.';
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) return 'Confirma tu correo electrónico antes de iniciar sesión.';
  if (code === 'user_already_exists' || code === 'email_exists' || message.includes('already registered')) return 'Este correo ya está registrado. Inicia sesión o recupera tu contraseña.';
  if (code.includes('rate_limit') || message.includes('too many') || message.includes('rate limit') || message.includes('security purposes')) return 'Has realizado varios intentos. Espera unos minutos y vuelve a intentarlo.';
  if (code === 'email_address_invalid' || message.includes('invalid email')) return 'Ingresa un correo electrónico válido.';
  if (code === 'signup_disabled') return 'El registro no está disponible en este momento.';
  if (message.includes('fetch') || message.includes('network')) return 'No se pudo conectar. Revisa tu conexión e inténtalo nuevamente.';
  if (code === 'otp_expired' || code === 'session_not_found') return 'El enlace ha vencido. Solicita uno nuevo para restablecer tu contraseña.';
  return 'No se pudo completar la solicitud. Inténtalo nuevamente.';
}