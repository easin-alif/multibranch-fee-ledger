\# AI Usage



\## কোন AI tool

\- Claude (প্রজেক্টের পরিকল্পনা, কোড কাঠামো, debugging)



\## কোন অংশে ব্যবহার

\- Data model ও schema-র প্রাথমিক খসড়া, পরে নিজে যাচাই করে সমন্বয়।

\- Backend-এর service ও controller-এর কাঠামো।

\- Concurrency-র নকশা (student row lock, `UPDATE ... RETURNING`, idempotency key)।

\- React UI-এর component কাঠামো ও Tailwind class।

\- Error message ও README-র খসড়া।



\## AI কোথায় ভুল করেছিল ও আমি কীভাবে ধরলাম

1\. \*\*Check constraint-এ column নাম:\*\* `last\_seq` লেখা হয়েছিল, কিন্তু EF Core-এর column নাম `LastSeq`। Migration-এর সময় `column does not exist` error-এ ধরা পড়ে। ঠিক করা হয় double quote সহ PascalCase নাম দিয়ে।

2\. \*\*`SqlQuery` ও LINQ composition:\*\* `SqlQuery<int>`-এর উপর `.SingleAsync()` চালানো হয়েছিল। Runtime-এ 500 error এল, কারণ EF Core এই SQL-এর উপর query যোগ করতে দেয় না। ADO.NET command দিয়ে একই transaction-এ ঠিক করা হয়।

3\. \*\*অনুপস্থিত function:\*\* UI-র `PayForm`-এ `branchIdFromStorage()` লেখা হয়েছিল, কিন্তু এটা কোথাও ছিল না। `branchId` prop দিয়ে ঠিক করা হয়।

4\. \*\*Export ভুল:\*\* `SetupPage.tsx`-এ `export default` বাদ পড়েছিল। Vite-এর error থেকে ধরা পড়ে।



\## আমার নিজের যাচাই

\- প্রতিটা migration ও SQL database-এ `\\d` ও `\\dt` দিয়ে দেখা হয়েছে।

\- Concurrency পরীক্ষা: ২০টা আলাদা payment ও ১০টা একই key-এর request, receipt sequence-এ কোনো gap বা duplicate নেই।

\- Rounding: ৮৭.৫ → ৮৮ নিশ্চিত।

\- Timezone: `received\_date` Dhaka তারিখ অনুযায়ী।

