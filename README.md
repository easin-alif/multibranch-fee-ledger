<img width="1710" height="1007" alt="localhost-frontend-fpscreenshot" src="https://github.com/user-attachments/assets/ad969470-8ef3-42ec-8808-cd081b2a62fa" />
<img width="1721" height="1400" alt="localhost-frontend-fpscreenshot (1)" src="https://github.com/user-attachments/assets/f1623f6d-d3c8-400d-b627-1d811d9b54aa" />
<img width="1690" height="801" alt="localhost-frontend-fpscreenshot (2)" src="https://github.com/user-attachments/assets/74495320-3bfa-42e4-b197-36c52de9a728" />
<img width="1734" height="1334" alt="localhost-frontend-fpscreenshot (3)" src="https://github.com/user-attachments/assets/5ce7fad0-5e16-4f82-9c8a-89ebc4aeac21" />
<img width="1920" height="1588" alt="localhost-frontend-fpscreenshot (4)" src="https://github.com/user-attachments/assets/b7a90cb6-6105-4430-b19a-d205938deca3" />
<img width="1920" height="1576" alt="localhost-frontend-fpscreenshot (5)" src="https://github.com/user-attachments/assets/ef06d968-cca3-4d27-a39c-1c0d6d148027" />
<img width="1710" height="791" alt="localhost-frontend-fpscreenshot (6)" src="https://github.com/user-attachments/assets/b002e075-2bfb-411c-9017-1532445c1ff9" />
<img width="1920" height="2005" alt="localhost-frontend-fpscreenshot (7)" src="https://github.com/user-attachments/assets/a7f2018a-e25d-4f3b-9518-8c0cc6b1947e" />

\# Student Fee ও Due Ledger



একটা IT প্রশিক্ষণ প্রতিষ্ঠানের branch-ভিত্তিক fee ও due ব্যবস্থাপনা। Backend: ASP.NET Core (.NET 8), PostgreSQL, Redis। Frontend: React + TypeScript + Tailwind।



\## প্রয়োজনীয় সফটওয়্যার



\- Docker Desktop

\- .NET 8 SDK বা নতুন

\- Node.js 20 বা নতুন



\## চালানোর নিয়ম



\### ১. Database ও Redis চালু করুন



Project root-এ:



```bash

docker compose up -d

```



\### ২. Backend



```bash

cd backend/Ledger.Api

dotnet ef database update

dotnet run

```



Backend চলবে `http://localhost:8080`-এ। Swagger: `http://localhost:8080/swagger`।



Connection string environment variable দিয়ে বদলানো যায়:

\- `ConnectionStrings\_\_Postgres`

\- `ConnectionStrings\_\_Redis`



\### ৩. Frontend



```bash

cd frontend

npm install

npm run dev

```



Browser-এ `http://localhost:5173`। Backend URL বদলাতে `frontend/.env`-এ `VITE\_API\_URL` সেট করুন।



\## Test চালানো



```bash

cd backend

dotnet test

```



\## Load test



`loadtest/` folder-এ script আছে। চালানো:



```bash

bash loadtest/run.sh

```



ফলাফল এই README-র নিচে লিখুন।



\## প্রধান endpoint



| Method | Path | কাজ |

|---|---|---|

| POST | /branches | Branch তৈরি |

| GET | /branches | Branch তালিকা |

| POST | /programs | Course সহ program |

| GET | /programs | Program ও course |

| PATCH | /courses/{id} | Fee বদল |

| POST | /students | ভর্তি |

| GET | /students | Student তালিকা (`?q=` দিয়ে খোঁজা) |

| GET | /students/{id} | Student-এর হিসাব |

| GET | /students/{id}/payments | Student-এর payment তালিকা |

| POST | /students/{id}/payments | টাকা নেওয়া |

| POST | /payments/{id}/reversal | Reverse |

| GET | /branches/{id}/collections?date= | দৈনিক collection |



\## নিয়মের সংক্ষেপ



\- সব টাকা পূর্ণ টাকায়। Discount `MidpointRounding.AwayFromZero` দিয়ে round হয়।

\- Due = Payable − চালু payment। Due-এর বেশি নেওয়া যায় না।

\- Receipt নম্বর: ৪ digit branch code + ৬ digit ধারাবাহিক sequence। `receipt\_counters`-এ `UPDATE ... RETURNING` দিয়ে বাড়ে।

\- Payment মোছা যায় না, শুধু reverse করা যায়। একবারই reverse হয়।

\- Payment ও reversal-এ student row lock নেওয়া হয়। Idempotency key দিয়ে double submit আটকানো হয়।

\- "দিন" মানে Asia/Dhaka। সব তারিখ `timestamptz` ও আলাদা `date` column-এ রাখা হয়।



বিস্তারিত সিদ্ধান্ত: `DECISIONS.md`। AI ব্যবহারের বিবরণ: `AI\_USAGE.md`।

