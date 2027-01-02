import mongoose from 'mongoose';
import { RunInTransaction } from '../interfaces/transaction.interface.js';

export const runInTransaction: RunInTransaction = (work) => mongoose.connection.transaction(work);
