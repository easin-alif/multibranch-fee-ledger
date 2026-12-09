export const money = (n: number) => `৳ ${n.toLocaleString('en-US')}`;

// Backend-এর সময় যেকোনো timezone-এ দেখালেও এটা সবসময় Dhaka সময়ে দেখাবে
export const dhakaDateTime = (iso: string) =>
  new Date(iso).toLocaleString('bn-BD', {
    timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short',
  });

// আজকের Dhaka তারিখ, YYYY-MM-DD
export const todayDhaka = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());