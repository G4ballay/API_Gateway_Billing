import React from 'react';

interface AuthFormProps {
  title: string;
  subtitle: string;
  error: string | null;
  submitLabel: string;
  loading: boolean;
  onSubmit: () => void;
  onBack: () => void;
  children: React.ReactNode; // los campos
}

// La tarjeta centrada que comparten las dos pantallas de contraseña
export const AuthForm: React.FC<AuthFormProps> = ({
  title,
  subtitle,
  error,
  submitLabel,
  loading,
  onSubmit,
  onBack,
  children,
}) => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
      <h1 className="text-2xl font-bold text-white text-center mb-2">{title}</h1>
      <p className="text-sm text-slate-400 text-center mb-6">{subtitle}</p>

      {error && (
        <p role="alert" className="p-3 mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm text-center">
          {error}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        {children}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-50 mt-2"
        >
          {loading ? 'Procesando...' : submitLabel}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button type="button" onClick={onBack} className="text-xs text-slate-400 hover:text-white transition-colors underline">
          Volver a iniciar sesión
        </button>
      </div>
    </div>
  </div>
);

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
}

export const AuthField: React.FC<AuthFieldProps> = ({ id, label, ...input }) => (
  <div>
    <label htmlFor={id} className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
      {label}
    </label>
    <input
      id={id}
      required
      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-red-500 text-sm"
      {...input}
    />
  </div>
);