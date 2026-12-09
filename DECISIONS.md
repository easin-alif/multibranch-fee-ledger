Column নাম EF Core-এর ডিফল্ট PascalCase রাখা হয়েছে (যেমন LastSeq, DiscountPercent), আর table নাম snake\_case। Check constraint-এ column নাম double quote দিয়ে লেখা হয়েছে। schema-draft.sql শুধু reference, source of truth হলো EF migration।



Branch তৈরির সময় branch ও receipt counter একই transaction-এ তৈরি হয়, যাতে counter ছাড়া branch না থাকে। Branch code-এর unique নিশ্চয়তা database index-এ রাখা হয়েছে, service-এর check শুধু ভালো error message-এর জন্য।

