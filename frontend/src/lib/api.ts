const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export type Branch = { id: number; code: string; name: string };
export type Course = { id: number; name: string; fee: number };
export type Program = { id: number; name: string; courses: Course[] };
export type Enrolled = { courseId: number; name: string; feeSnapshot: number };
export type Student = {
  id: number; name: string; mobile: string; programName: string;
  discountPercent: number; totalFee: number; discountAmount: number;
  payable: number; paid: number; due: number; courses: Enrolled[];
};
export type Payment = {
  id: number; studentId: number; branchId: number; receiptNo: string; amount: number;
  receivedAt: string; receivedDate: string;
  reversedAt: string | null; reverseReason: string | null;
};
export type Collection = {
  branchId: number; date: string; totalCollected: number; totalReversed: number;
  netCollection: number; paymentCount: number; reversalCount: number;
};

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
  } catch {
    throw new Error('সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না। Backend চালু আছে কি না দেখুন।');
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(data?.error ?? `সমস্যা হয়েছে (${res.status})`);
  }
  return data as T;
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'PATCH', body: JSON.stringify(body) });