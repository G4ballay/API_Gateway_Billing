import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import type { AppNotification, NotificationPage } from '../types';
import { Pagination } from './Pagination';
import { io } from 'socket.io-client';
import { API_BASE_URL, fetchWithAuth } from '../services/api';

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0); // sumarle 1 hace que se pida de nuevo
  const [data, setData] = useState<NotificationPage | null>(null);
  const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let current = true;

        fetchWithAuth(`/notifications?page=${page}`)
        .then((result: NotificationPage) => {
            if (!current) return; // ya se pidió otra cosa: esta respuesta quedó vieja
            setData(result);
            setError(null);
        })
        .catch((err: Error) => {
            if (current) setError(err.message);
        });

        return () => {
        current = false;
        };
    }, [page, version]);

    useEffect(() => {
        const refresh = () => setVersion((v) => v + 1);
        const socket = io(API_BASE_URL, {
        // Función y no objeto: en cada reconexión lee el token de ese momento
        auth: (send) => send({ token: localStorage.getItem('token') }),
        });

        socket.on('connect', refresh); // también al reconectar: pudo llegar algo mientras tanto
        socket.on('notification', refresh);
        socket.on('disconnect', (reason) => {
        // Nos cortó el servidor: venció el token. Este pedido da 401 y lleva al login
        if (reason === 'io server disconnect') refresh();
        });

        return () => {
        socket.disconnect();
        };
    }, []);

  const markAsRead = async (path: string) => {
    try {
      await fetchWithAuth(`/notifications/${path}`, { method: 'PATCH' });
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo marcar como leída');
    }
  };

  const handleOpen = (item: AppNotification) => {
    if (!item.read) markAsRead(`${item._id}/read`);
  };

  const unread = data?.unread ?? 0;

  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}>
      <button
        onClick={() => setIsOpen((open) => !open)}
        aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : 'Notificaciones'}
        aria-expanded={isOpen}
        className="relative p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -top-2 -right-2 min-w-5 px-1 py-0.5 bg-red-600 text-white text-xs font-medium rounded-full">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {isOpen && (
        <section className="fixed top-18 right-6 w-96 max-w-[calc(100vw-3rem)] max-h-[80vh] overflow-y-auto p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Notificaciones</h2>
            {unread > 0 && (
              <button
                onClick={() => markAsRead('read-all')}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {error && <p role="alert" className="mb-3 text-sm text-rose-400">{error}</p>}
          {data?.items.length === 0 && <p className="text-sm text-slate-500">No tenés notificaciones.</p>}

          <ul className="space-y-2">
            {data?.items.map((item) => (
              <li key={item._id}>
                <button
                  onClick={() => handleOpen(item)}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    item.read ? 'border-slate-800' : 'border-red-500/40 bg-slate-800/60 hover:bg-slate-800'
                  }`}
                >
                  <span className="block text-sm text-white">{item.title}</span>
                  <span className="block mt-1 text-xs text-slate-300">{item.body}</span>
                  <span className="block mt-2 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString('es-AR', { hourCycle: 'h23' })}
                    {!item.read && ' · Sin leer'}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
        </section>
      )}
    </div>
  );
};