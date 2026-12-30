import React, { useCallback, useState } from 'react';
import type { AdminPack, AdminService } from '../types';
import { AdminHistory } from '../components/AdminHistory';
import { AdminSection } from '../components/AdminSection';
import type { AdminField } from '../components/AdminSection';

const SERVICE_FIELDS: AdminField[] = [
  { name: 'slug', label: 'Slug', type: 'text', createOnly: true },
  { name: 'name', label: 'Nombre', type: 'text' },
  { name: 'description', label: 'Descripción', type: 'text', optional: true },
  { name: 'targetUrl', label: 'Dirección interna', type: 'url' },
  { name: 'costPerCall', label: 'Créditos por uso', type: 'number' },
];

const PACK_FIELDS: AdminField[] = [
  { name: 'name', label: 'Nombre', type: 'text' },
  { name: 'credits', label: 'Créditos', type: 'number' },
  { name: 'amount', label: 'Precio en pesos', type: 'money' },
];

const serviceNote = ({ keysRevokeAt }: AdminService): string | null => {
  if (!keysRevokeAt) return null;
  const date = new Date(keysRevokeAt);
  const verb = date > new Date() ? 'Claves activas hasta el' : 'Claves revocadas el';
  return `${verb} ${date.toLocaleDateString('es-AR')}`;
};

interface AdminPageProps {
  onBack: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onBack }) => {
  const [version, setVersion] = useState(0);
  const handleChanged = useCallback(() => setVersion((v) => v + 1), []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <button onClick={onBack} className="mb-2 text-xs text-slate-400 hover:text-white transition-colors">
            Volver a mi panel
          </button>
          <h1 className="text-2xl font-bold text-white">Administración</h1>
        </header>

        <AdminSection<AdminService>
          title="Servicios"
          endpoint="/admin/services"
          fields={SERVICE_FIELDS}
          disableWarning="No se van a poder crear claves nuevas, y las que existen se revocan al terminar el plazo."
          note={serviceNote}
          onChanged={handleChanged}
        />
        <AdminSection<AdminPack>
          title="Packs de créditos"
          endpoint="/admin/packs"
          fields={PACK_FIELDS}
          disableWarning="Deja de estar a la venta. Los pagos ya iniciados no cambian."
          onChanged={handleChanged}
        />
        <AdminHistory version={version} />
      </div>
    </div>
  );
};