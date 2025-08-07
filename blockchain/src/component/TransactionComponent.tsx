'use client';

import { Transaction } from '@/types/transactionTypes';
import { startWebSocket, stopWebSocket } from '@/utils/startWebSoket';
import { useEffect, useRef, useState } from 'react';

const TransactionComponent = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const socketRef = useRef<WebSocket | null>(null);
  const isSubscribedRef = useRef(false);

  const handleStart = () => {
    startWebSocket({
      isSubscribedRef,
      socketRef,
      setTransactions,
      setTotal,
    });
  };

  const handleStop = () => {
    stopWebSocket(socketRef, isSubscribedRef);
  };

  const handleReset = () => {
    setTransactions([]);
    setTotal(0);
  };
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  return (
    <div className=' m-auto'>
      <h1 className=' mb-5'>BTC WebSocket Tracker</h1>
      <div className='flex flex-row gap-5 mb-6'>
        <button
          className=' border-2 p-3 bg-green-500 hover:bg-emerald-400 rounded-2xl w-28'
          onClick={handleStart}
        >
          Запуск
        </button>
        <button
          className=' border-2 p-3 bg-red-500 hover:bg-red-400 rounded-2xl w-28'
          onClick={handleStop}
        >
          Зупинка
        </button>
        <button
          className=' border-2 p-3 bg-gray-500 hover:bg-gray-400 rounded-2xl w-28'
          onClick={handleReset}
        >
          Скинути
        </button>
      </div>

      <h2>Сума транзакцій: {total.toFixed(8)} BTC</h2>
      <ul className=' max-h-96 overflow-y-scroll ov'>
        {transactions.map((tx, idx) => (
          <li key={idx}>
            Tx: {tx.hash} | Сума: {tx.amount.toFixed(8)} BTC
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TransactionComponent;
