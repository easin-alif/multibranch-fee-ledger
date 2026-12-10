# Decisions

## Schema ও data model

- Table নাম snake_case, column নাম EF Core-এর ডিফল্ট PascalCase। Check constraint-এ column নাম double quote দিয়ে লেখা।
- Source of truth: EF Core migration। `docs/schema-draft.sql` শুধু reference।
- টাকা সব জায়গায় `integer` (পূর্ণ টাকা)। C#-এ discount-এর হিসাব `decimal` দিয়ে, কোথাও `double` নয়।
- Student-এর `total_fee`, `discount_amount`, `payable` ভর্তির সময়ে snapshot হয়। `enrollments.fee_snapshot` প্রতিটি course-এর ভর্তির fee রাখে। Course-এর fee বদলালে এগুলো বদলায় না।
- একই mobile নম্বর একাধিক student-এর হতে পারবে। একজন student একটাই program-এ ভর্তি হতে পারবে, এবং সব course সেই program-এর হতে হবে।
- Mobile নম্বর ৮-১৫ digit, অপশনাল `+`। ফাঁকা ও `-` বাদ দেওয়া হয়।
- একই program-এ একই নামের course আটকানো হয়েছে। একই নামের program অনুমোদিত, কারণ brief-এ এ নিয়ে নিষেধ নেই।

## Receipt ও concurrency

- Receipt নম্বর: ৪ digit branch code + ৬ digit sequence, মোট ১০ digit। `last_seq`-এ `CHECK (0..999999)` দিয়ে সীমা database-এ রক্ষা করা হয়।
- PostgreSQL `SEQUENCE` ব্যবহার করা হয়নি, কারণ rollback-এ নম্বর খরচ হয়ে যায় এবং gap তৈরি হয়। পরিবর্তে `receipt_counters`-এ branch-প্রতি একটি row রাখা হয়েছে, এবং `UPDATE ... RETURNING` একই transaction-এ চলে।
- Lock-এর ক্রম সব জায়গায় একই: আগে `students`, তারপর `receipt_counters`। এতে deadlock এড়ানো যায়।
- Payment ও reversal-এ student row `UPDATE` দিয়ে lock নেওয়া হয়। শুধু C#-এর `lock` বা `SemaphoreSlim` যথেষ্ট নয়, কারণ একাধিক instance চলতে পারে।
- Idempotency key lock নেওয়ার পরে যাচাই হয়, তাই একই key-এর retry একটিমাত্র payment তৈরি করে।
- Reversal `WHERE ReversedAt IS NULL` শর্তসহ `ExecuteUpdate` দিয়ে করা হয়, তাই একটি payment দুইবার reverse হয় না।
- Branch তৈরি ও তার receipt counter একই transaction-এ হয়।

## Due ও payment নিয়ম

- Due = Payable − চালু payment-এর যোগফল। Due আলাদা করে সংরক্ষণ করা হয় না, প্রতিবার হিসাব হয়।
- Due-এর বেশি টাকা নেওয়া যায় না (422)। যাচাই হয় lock নেওয়ার পরে।
- Discount = মোট fee × discountPercent ÷ 100, পূর্ণ টাকায় `AwayFromZero` round। ৮৭.৫ → ৮৮।
- Payment-এর `receivedAt` ভবিষ্যতে হতে পারবে না (১ মিনিটের সহনশীলতা)।

## Timezone ও report

- "দিন" বলতে Asia/Dhaka-র তারিখ। Linux-এ `Asia/Dhaka`, Windows-এ `Bangladesh Standard Time`, দুটোই চেষ্টা করা হয়।
- `received_date` ও `reversed_date` insert ও reverse-এর সময় একবার হিসাব হয়ে save হয়। পরে timezone বদলালেও পুরনো report বদলায় না।
- Collection report-এ reversal গোনা হয় reverse-এর দিনে, মূল payment-এর branch-এ।

## Redis

- Redis এখন শুধু infrastructure হিসেবে চালু আছে। Due, receipt নম্বর বা টাকার হিসাব Redis-এ রাখা হয়নি।
- ভবিষ্যতে branch ও program তালিকা cache করা যাবে। তখন fee বদলালে cache invalidate করতে হবে।

## UI

- Login নেই। Branch dropdown থেকে cashier branch বাছে।
- Double-click আটকানো হয়েছে `useRef` lock এবং server-এর idempotency key দিয়ে।
- Payment ব্যর্থ হলে idempotency key রাখা হয়, তাই retry নিরাপদ। সফল হলে নতুন key তৈরি হয়।
- সব তারিখ ও সময় Dhaka-তে দেখানো হয়।
- Error বাংলায় দেখানো হয়। Server বন্ধ থাকলে আলাদা বার্তা দেখানো হয়।

## Production-এ গেলে কী বদলাতাম

- Login ও role (cashier, admin) যোগ করতাম, কারণ এখন যে কেউ যেকোনো branch-এ টাকা নিতে পারে।
- Receipt ও payment-এর জন্য আলাদা audit log রাখতাম, এবং database trigger বা role দিয়ে `payments`-এ UPDATE/DELETE বন্ধ করতাম।
- Idempotency key-এর জন্য মেয়াদ (যেমন ২৪ ঘণ্টা) ও unique constraint সহ আলাদা table রাখতাম।
- Receipt sequence ৬ digit শেষ হলে নতুন format দরকার। Branch code ৪ digit ধরা হয়েছে, এটা বাড়লে format বদলাতে হবে।
- Redis cache-এ read-heavy ডেটা রাখতাম এবং cache invalidation event-based করতাম।
- Connection pool, read replica ও monitoring (metrics, alert) যোগ করতাম।
- Frontend-এ routing (React Router), form validation library, এবং আরও ভালো error boundary যোগ করতাম।