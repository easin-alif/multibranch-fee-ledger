Column নাম EF Core-এর ডিফল্ট PascalCase রাখা হয়েছে (যেমন LastSeq, DiscountPercent), আর table নাম snake\_case। Check constraint-এ column নাম double quote দিয়ে লেখা হয়েছে। schema-draft.sql শুধু reference, source of truth হলো EF migration।



Branch তৈরির সময় branch ও receipt counter একই transaction-এ তৈরি হয়, যাতে counter ছাড়া branch না থাকে। Branch code-এর unique নিশ্চয়তা database index-এ রাখা হয়েছে, service-এর check শুধু ভালো error message-এর জন্য।



Course-এর fee বদলালে শুধু courses table আপডেট হয়। আগে ভর্তি হওয়া student-এর total\_fee, discount\_amount, payable আর enrollments.fee\_snapshot অপরিবর্তিত থাকে। একই program-এ একই নামের দুটো course আটকানো হয়েছে। একই নামের দুটো program আপাতত অনুমোদিত, কারণ brief-এ এ নিয়ে কিছু বলা নেই।



একই mobile নম্বর একাধিক student-এর হতে পারবে। একজন student একটাই program-এ ভর্তি হতে পারবে, এবং সব course সেই program-এর হতে হবে। Mobile নম্বর ৮-১৫ digit, অপশনাল + সহ, ফাঁকা ও - বাদ দেওয়া হয়। Discount দশমিকের পর সর্বোচ্চ ২ ঘর। Discount MidpointRounding.AwayFromZero দিয়ে পূর্ণ টাকায় round হয়। Due = payable − চালু payment-এর যোগফল, তাই due ধরে রাখা হয় না, প্রতিবার হিসাব হয়।

