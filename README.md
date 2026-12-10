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

