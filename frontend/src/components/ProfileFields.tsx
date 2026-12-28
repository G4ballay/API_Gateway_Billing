import React from 'react';
import type { ProfileData } from '../types';

interface Props {
  value: ProfileData;
  onChange: (value: ProfileData) => void;
}

const FIELDS = [
  { key: 'username', label: 'Nombre de usuario', placeholder: 'ana_perez', autoComplete: 'username' },
  { key: 'firstName', label: 'Nombre', placeholder: 'Ana', autoComplete: 'given-name' },
  { key: 'lastName', label: 'Apellido', placeholder: 'Pérez', autoComplete: 'family-name' },
    { key: 'dni', label: 'DNI', placeholder: '12345678', autoComplete: 'off' },
] as const;

export const ProfileFields: React.FC<Props> = ({ value, onChange }) => (
  <>
    {FIELDS.map((field) => (
      <div key={field.key}>
        <label
          htmlFor={field.key}
          className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2"
        >
          {field.label}
        </label>
        <input
          id={field.key}
          type="text"
          value={value[field.key]}
          onChange={(e) => onChange({ ...value, [field.key]: e.target.value })}
          autoComplete={field.autoComplete}
          maxLength={field.key === 'username' ? 20 : 50}
          required
          className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-red-500 text-sm"
          placeholder={field.placeholder}
        />
      </div>
    ))}
  </>
);