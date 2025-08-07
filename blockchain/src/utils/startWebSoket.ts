// utils/wsHandler.ts
import { Transaction } from '@/types/transactionTypes';
import { RefObject } from 'react';

export interface WSHandlerParams {
  isSubscribedRef: RefObject<boolean>;
  socketRef: RefObject<WebSocket | null>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  setTotal: React.Dispatch<React.SetStateAction<number>>;
}

export const startWebSocket = ({
  isSubscribedRef,
  socketRef,
  setTransactions,
  setTotal,
}: WSHandlerParams) => {
  if (isSubscribedRef.current) return;

  socketRef.current = new WebSocket('wss://ws.blockchain.info/inv');

  socketRef.current.onopen = () => {
    socketRef.current?.send(JSON.stringify({ op: 'unconfirmed_sub' }));
    isSubscribedRef.current = true;
  };

  socketRef.current.onmessage = (event: MessageEvent) => {
    const data = JSON.parse(event.data);
    const outputs = data.x.out ?? [];
    const txValue: number =
      outputs.reduce(
        (sum: number, output: { value: number }) => sum + output.value,
        0
      ) / 100000000;

    setTransactions((prev: Transaction[]) => [
      { hash: data.x.hash, amount: txValue },
      ...prev,
    ]);
    setTotal((prev: number) => prev + txValue);
  };

  socketRef.current.onclose = () => {
    isSubscribedRef.current = false;
  };
};

export const stopWebSocket = (
  socketRef: RefObject<WebSocket | null>,
  isSubscribedRef: RefObject<boolean>
) => {
  if (socketRef.current) {
    socketRef.current.close();
    isSubscribedRef.current = false;
  }
};
