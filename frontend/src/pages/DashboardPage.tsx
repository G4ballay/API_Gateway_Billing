import React, { useCallback, useEffect, useState } from 'react';
import type { ApiKey, UserProfile, CreateKeyResponse, Service } from '../types';
import { fetchWithAuth } from '../services/api';
import { CreditStats } from '../components/CreditStats';
import { ApiKeyTable } from '../components/ApiKeyTable';
import { CreateKeyModal } from '../components/CreateKeyModal';
import { BuyCredits } from '../components/BuyCredits';
import { PaymentStatus } from '../components/PaymentStatus';
import { EditProfile } from '../components/EditProfile';
import { UsageHistory } from '../components/UsageHistory';

interface DashboardPageProps {
  onOpenAdmin: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onOpenAdmin }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
    const [paymentId, setPaymentId] = useState(() => new URLSearchParams(window.location.search).get('payment'));
  
  const refreshProfile = useCallback(async () => {
    setProfile(await fetchWithAuth('/users/me'));
  }, []);

  const closePaymentStatus = () => {
    setPaymentId(null);
    // Saca ?payment=... de la dirección, para que al recargar no aparezca de nuevo
    window.history.replaceState(null, '', window.location.pathname);
  };

  const loadDashboardData = async () => {
    try {
      setProfile(await fetchWithAuth('/users/me'));
      setKeys(await fetchWithAuth('/keys'));
      setServices(await fetchWithAuth('/services'));
    } catch (err: any) {
      setError(err.message || 'Error al cargar los datos');
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCreateKey = async (name: string, serviceSlug: string): Promise<string | null> => {
    try {
      const res: CreateKeyResponse = await fetchWithAuth('/keys', {
        method: 'POST',
        body: JSON.stringify({ name, serviceSlug }),
      });

      setKeys((prev) => [res.keyInfo, ...prev]);
      return res.apiKey;
    } catch (err: any) {
      alert(err.message || 'No se pudo crear la clave');
      return null;
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm('¿Estás seguro de revocar esta API Key? Esta acción es irreversible.')) return;

    try {
      await fetchWithAuth(`/keys/${id}/revoke`, { method: 'PATCH' });
      setKeys((prev) =>
        prev.map((k) => (k._id === id ? { ...k, status: 'revoked' } : k))
      );
    } catch (err: any) {
      alert(err.message || 'Error al revocar la clave');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Panel de Desarrollador</h1>
            <p className="text-sm text-slate-400">
              {profile?.username && `${profile.firstName} ${profile.lastName} (@${profile.username}) · `}
              {profile?.email}
            </p>
          </div>
          <div className="flex gap-3 self-start sm:self-auto">
            {profile?.role === 'admin' && (
              <button
                onClick={onOpenAdmin}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm rounded-lg transition-colors"
              >
                Administración
              </button>
            )}
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-medium text-sm rounded-lg transition-colors shadow-lg shadow-red-900/20"
            >
              + Crear API Key
            </button>
          </div>
        </header>

        {error && (
          <div className="p-4 mb-6 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        {profile && <EditProfile profile={profile} onSaved={setProfile} />}

        <CreditStats
          credits={profile?.creditsBalance ?? 0}
          activeKeysCount={keys.filter((k) => k.status === 'active').length}
        />

        <BuyCredits />

        <section>
          <h2 className="text-lg font-semibold text-white mb-4">Claves de API</h2>
          <ApiKeyTable keys={keys} onRevoke={handleRevokeKey} />
        </section>

        <UsageHistory services={services} keys={keys} onRefresh={refreshProfile} />

        <CreateKeyModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateKey}
          services={services}
        />

        {paymentId && (
          <PaymentStatus
            paymentId={paymentId}
            onApproved={refreshProfile}
            onClose={closePaymentStatus}
          />
        )}
      </div>
    </div>
  );
};