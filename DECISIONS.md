Column নাম EF Core-এর ডিফল্ট PascalCase রাখা হয়েছে (যেমন LastSeq, DiscountPercent), আর table নাম snake\_case। Check constraint-এ column নাম double quote দিয়ে লেখা হয়েছে। schema-draft.sql শুধু reference, source of truth হলো EF migration।



Branch তৈরির সময় branch ও receipt counter একই transaction-এ তৈরি হয়, যাতে counter ছাড়া branch না থাকে। Branch code-এর unique নিশ্চয়তা database index-এ রাখা হয়েছে, service-এর check শুধু ভালো error message-এর জন্য।



Course-এর fee বদলালে শুধু courses table আপডেট হয়। আগে ভর্তি হওয়া student-এর total\_fee, discount\_amount, payable আর enrollments.fee\_snapshot অপরিবর্তিত থাকে। একই program-এ একই নামের দুটো course আটকানো হয়েছে। একই নামের দুটো program আপাতত অনুমোদিত, কারণ brief-এ এ নিয়ে কিছু বলা নেই।



একই mobile নম্বর একাধিক student-এর হতে পারবে। একজন student একটাই program-এ ভর্তি হতে পারবে, এবং সব course সেই program-এর হতে হবে। Mobile নম্বর ৮-১৫ digit, অপশনাল + সহ, ফাঁকা ও - বাদ দেওয়া হয়। Discount দশমিকের পর সর্বোচ্চ ২ ঘর। Discount MidpointRounding.AwayFromZero দিয়ে পূর্ণ টাকায় round হয়। Due = payable − চালু payment-এর যোগফল, তাই due ধরে রাখা হয় না, প্রতিবার হিসাব হয়।



Payment-এর আগে student row lock নেওয়া হয়, তারপর due যাচাই ও receipt নম্বর। Receipt নম্বর receipt\_counters-এর UPDATE ... RETURNING দিয়ে বাড়ানো হয়, যাতে rollback-এ নম্বর নষ্ট না হয়। Idempotency key lock নেওয়ার পরে যাচাই হয়, তাই একই key-এর retry একটাই payment তৈরি করে। Reversal-এ ReversedAt IS NULL শর্ত সহ update হয়, তাই একটা payment একবারই reverse হয়। Reversal-এর তারিখ ও branch মূল payment থেকে আসে। Collection report-এ reversal গোনা হয় reverse-এর দিনে।



"দিন" বলতে Asia/Dhaka-র তারিখ। receivedDate ও reversedDate payment insert ও reverse-এর সময় একবার হিসাব হয়ে save হয়, তাই পরে server বা timezone বদলালেও পুরনো report বদলায় না। Collection report-এ reversal গোনা হয় reverse-এর দিনে, মূল payment-এর branch-এ।



UI-তে সব টাকার কাজে double-click আটকানো হয়েছে useRef দিয়ে। Payment-এর idempotency key সফল হওয়ার আগে একই থাকে, তাই network error-এর পরে retry নিরাপদ। সব তারিখ ও সময় Asia/Dhaka-তে দেখানো হয়। Error বাংলায় দেখানো হয়, blank page বা শুধু console-এ error নয়।

