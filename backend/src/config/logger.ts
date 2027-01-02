import pino from 'pino';

// En producción sale JSON, una línea por log. En desarrollo, pino-pretty lo hace legible
export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport:
    process.env.NODE_ENV === 'production'
      ? undefined
      : { target: 'pino-pretty', options: { singleLine: true, ignore: 'pid,hostname,trace_flags,span_id' } },
});