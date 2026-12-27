import React, { useEffect, useState } from 'react';
import { CircleCheck, CircleX, Clock, LoaderCircle } from 'lucide-react';
import type { Payment } from '../types';
import { fetchWithAuth } from '../services/api';

const MAX_TRIES = 15;

const VIEWS = {
  pending: {
    icon: <LoaderCircle className="w-12 h-12 text-slate-400 animate-spin" />,
    title: 'Confirmando el pago',
    text: 'Estamos consultando a Mercado Pago. Tarda unos segundos.',
  },
  approved: {
    icon: <CircleCheck className="w-12 h-12 text-emerald-400" />,
    title: '¡Pago acreditado!',
    text: 'Ya podés usar tus créditos.',
  },
  rejected: {
    icon: <CircleX className="w-12 h-12 text-rose-400" />,
    title: 'El pago fue rechazado',
    text: 'No se acreditaron créditos. Podés elegir un pack e intentar con otra tarjeta.',
  },
  expired: {
    icon: <Clock className="w-12 h-12 text-amber-400" />,
    title: 'El pago venció',
    text: 'Pasó el plazo sin completarse. Podés elegir un pack de nuevo.',
  },
  slow: {
    icon: <Clock className="w-12 h-12 text-amber-400" />,
    title: 'Todavía no hay confirmación',
    text: 'Si ya pagaste, los créditos se suman solos cuando se confirme. Si no, podés elegir un pack de nuevo.',
  },
};

interface PaymentStatusProps {
  paymentId: string;
  onApproved: () => void;
  onClose: () => void;
}

export const PaymentStatus: React.FC<PaymentStatusProps> = ({ paymentId, onApproved, onClose }) => {
  const [view, setView] = useState<keyof typeof VIEWS>('pending');
  const [credits, setCredits] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const check = async (tries: number) => {
      const payment: Payment | null = await fetchWithAuth(`/payments/${paymentId}`).catch(() => null);
      if (cancelled) return;

      if (payment?.status === 'approved') {
        setCredits(payment.credits);
        setView('approved');
        onApproved(); // actualiza el saldo que está detrás
      } else if (payment?.cardRejected) {
        setView('rejected'); // ya se sabe el resultado: no hace falta seguir preguntando
      } else if (payment && payment.status !== 'pending') {
        setView(payment.status);
      } else if (tries >= MAX_TRIES) {
        setView('slow');
      } else {
        timer = setTimeout(() => check(tries + 1), 2000);
      }
    };

    check(1);

    // Si el popup se cierra, deja de preguntar
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [paymentId, onApproved]);

  const { icon, title, text } = VIEWS[view];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl text-center"
      >
        <div className="flex justify-center mb-4">{icon}</div>

        <div aria-live="polite">
          <h2 id="payment-title" className="text-xl font-semibold text-white mb-2">
            {title}
          </h2>
          {view === 'approved' && (
            <p className="text-lg font-medium text-emerald-400 mb-1">+{credits} créditos</p>
          )}
          <p className="text-sm text-slate-400 mb-6">{text}</p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {view === 'pending' ? 'Cerrar' : 'Entendido'}
        </button>
      </div>
    </div>
  );
};