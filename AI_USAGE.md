# AI Usage

## AI tool ও তাদের ব্যবহার

- **Claude:** কাজের পরিকল্পনা ও কোড কাঠামো। প্রাথমিক data model ও schema-র খসড়া (পরে যাচাই ও সমন্বয় করা হয়েছে), backend-এর কাঠামো (service, controller, `DbContext`), concurrency-র নকশা (student row lock, `UPDATE ... RETURNING`, idempotency key), error message ও README-র প্রাথমিক খসড়া।
- **Gemini:** React UI-র layout ও Tailwind styling। বিশেষ করে Admission page-এর fee summary, course selection card, সফল ভর্তির result card, এবং tab navigation-এর ডিজাইন। Gemini-এর তৈরি UI-কে ভিত্তি হিসেবে নিয়ে বাকি কাজ সম্পন্ন করেছি।

## AI-এর ভুল ও কীভাবে ধরা হলো

1. **Check constraint-এ column নাম:** SQL-এ `last_seq` লেখা হয়েছিল, কিন্তু EF Core-এর column নাম ছিল `LastSeq`। Migration চালানোর সময় `column does not exist` error থেকে ধরা পড়ে। Double quote সহ সঠিক PascalCase নাম দিয়ে ঠিক করা হয়।
2. **`SqlQuery` ও LINQ composition:** `SqlQuery<int>`-এর ওপর `.SingleAsync()` চালানোয় runtime-এ `500` error আসে, কারণ EF Core এ ধরনের SQL-এর ওপর query compose করতে দেয় না। একই transaction-এর ভেতরে ADO.NET command ব্যবহার করে ঠিক করা হয়।
3. **অনুপস্থিত function:** UI-র `PayForm`-এ `branchIdFromStorage()` কল করা হয়েছিল, কিন্তু ফাংশনটি কোথাও ছিল না। `branchId` prop পাস করে ঠিক করা হয়।
4. **Export ভুল:** `SetupPage.tsx`-এ `export default` বাদ পড়েছিল। Vite-এর error থেকে ধরা পড়ে এবং ঠিক করা হয়।

## যাচাই ও পরীক্ষা

- **Database ও migration:** প্রতিটি migration চালিয়ে PostgreSQL-এ `\d` ও `\dt` দিয়ে table ও constraint দেখা হয়েছে।
- **Concurrency ও idempotency:** ২০টি আলাদা payment request এবং একই idempotency key দিয়ে ১০টি request পাঠিয়ে পরীক্ষা করা হয়েছে। Receipt sequence-এ gap বা duplicate পাওয়া যায়নি।
- **Calculation ও timezone:** `87.5` → `88` rounding এবং Asia/Dhaka অনুযায়ী `received_date` যাচাই করা হয়েছে।
- **Gemini UI ও backend-এর মিল:** Fee summary-র live preview এবং ভর্তির পরের মান মিলিয়ে দেখা হয়েছে। উদাহরণ: ৮,০০০ টাকায় ৫% discount, ৪০০ বাদ দিয়ে payable ৭,৬০০। Frontend নিজে টাকার হিসাব নির্ধারণ করে না, server-এর response দেখায়।