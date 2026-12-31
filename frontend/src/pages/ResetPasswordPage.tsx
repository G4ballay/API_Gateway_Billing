import React, { useState } from 'react';
import { AuthField, AuthForm } from '../components/AuthForm';
import { fetchWithAuth } from '../services/api';

interface ResetPasswordPageProps {
  resetToken: string;
  onDone: (notice: string) => void;
  onBack: () => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ resetToken, onDone, onBack }) => {
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (password !== repeated) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const data = await fetchWithAuth('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, password }),
      });
      onDone(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña');
      setLoading(false);
    }
  };

  return (
    <AuthForm
      title="Contraseña nueva"
      subtitle="Al cambiarla se cierran todas tus sesiones"
      error={error}
      submitLabel="Cambiar contraseña"
      loading={loading}
      onSubmit={handleSubmit}
      onBack={onBack}
    >
      <AuthField
        id="new-password"
        label="Contraseña nueva"
        type="password"
        autoComplete="new-password"
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <AuthField
        id="repeat-password"
        label="Repetila"
        type="password"
        autoComplete="new-password"
        minLength={8}
        value={repeated}
        onChange={(e) => setRepeated(e.target.value)}
      />
    </AuthForm>
  );
};