import React, { useState } from 'react';
import { AuthField, AuthForm } from '../components/AuthForm';
import { fetchWithAuth } from '../services/api';

interface ForgotPasswordPageProps {
  onDone: (notice: string) => void;
  onBack: () => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onDone, onBack }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchWithAuth('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      onDone(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo pedir el link');
      setLoading(false);
    }
  };

  return (
    <AuthForm
      title="¿Olvidaste tu contraseña?"
      subtitle="Te mandamos un link por mail para elegir otra"
      error={error}
      submitLabel="Mandar link"
      loading={loading}
      onSubmit={handleSubmit}
      onBack={onBack}
    >
      <AuthField
        id="forgot-email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="tu@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </AuthForm>
  );
};