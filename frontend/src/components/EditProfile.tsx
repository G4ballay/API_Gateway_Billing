import React, { useState } from 'react';
import type { ProfileData, UserProfile } from '../types';
import { fetchWithAuth } from '../services/api';
import { ProfileFields } from './ProfileFields';

interface Props {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}

const inputClass =
  'w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-red-500 text-sm';
const labelClass = 'block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2';

const savedData = (profile: UserProfile): ProfileData => ({
    username: profile.username ?? '',
    firstName: profile.firstName ?? '',
    lastName: profile.lastName ?? '',
    dni: profile.dni ?? '',
  });

export const EditProfile: React.FC<Props> = ({ profile, onSaved }) => {
  const isIncomplete = !profile.username || !profile.dni; // cuenta vieja, sin los datos nuevos
  const [isOpen, setIsOpen] = useState(isIncomplete);
  const [data, setData] = useState<ProfileData>(() => savedData(profile));
  const [email, setEmail] = useState(profile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const emailChanged = email.trim().toLowerCase() !== profile.email;

  // Cada vez que se abre, arranca con lo que está guardado
  const open = () => {
    setData(savedData(profile));
    setEmail(profile.email);
    setCurrentPassword('');
    setError(null);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const saved: UserProfile = await fetchWithAuth('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ ...data, email, ...(emailChanged && { currentPassword }) }),
      });
      onSaved(saved);
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-8 p-6 bg-slate-900 border border-slate-800 rounded-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {isIncomplete ? 'Completá tu perfil' : 'Modificar perfil'}
          </h2>
          <p className="text-xs text-slate-500">
            Última modificación: {new Date(profile.updatedAt).toLocaleString('es-AR')}
          </p>
        </div>
        {!isIncomplete && (
          <button
            type="button"
            onClick={isOpen ? () => setIsOpen(false) : open}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
          >
            {isOpen ? 'Cancelar' : 'Modificar'}
          </button>
        )}
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <ProfileFields value={data} onChange={setData} />
          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          {emailChanged && (
            <div>
              <label htmlFor="currentPassword" className={labelClass}>Contraseña actual</label>
              <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="md:col-start-3 self-end py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          {error && <p className="md:col-span-3 text-sm text-rose-400">{error}</p>}
        </form>
      )}
    </section>
  );
};