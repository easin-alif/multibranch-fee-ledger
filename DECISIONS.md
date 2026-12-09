Column নাম EF Core-এর ডিফল্ট PascalCase রাখা হয়েছে (যেমন LastSeq, DiscountPercent), আর table নাম snake\_case। Check constraint-এ column নাম double quote দিয়ে লেখা হয়েছে। schema-draft.sql শুধু reference, source of truth হলো EF migration।

