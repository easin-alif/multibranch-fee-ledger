using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Ledger.Api.Data.Migrations;

/// <inheritdoc />
public partial class _20261209121216_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "branches",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Code = table.Column<string>(type: "char(4)", nullable: false),
                Name = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_branches", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "programs",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Name = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_programs", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "receipt_counters",
            columns: table => new
            {
                BranchId = table.Column<long>(type: "bigint", nullable: false),
                LastSeq = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_receipt_counters", x => x.BranchId);
                table.CheckConstraint("ck_receipt_last_seq", "\"LastSeq\" BETWEEN 0 AND 999999");
                table.ForeignKey(
                    name: "FK_receipt_counters_branches_BranchId",
                    column: x => x.BranchId,
                    principalTable: "branches",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "courses",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ProgramId = table.Column<long>(type: "bigint", nullable: false),
                Name = table.Column<string>(type: "text", nullable: false),
                Fee = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_courses", x => x.Id);
                table.CheckConstraint("ck_course_fee", "\"Fee\" >= 0");
                table.ForeignKey(
                    name: "FK_courses_programs_ProgramId",
                    column: x => x.ProgramId,
                    principalTable: "programs",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "students",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Name = table.Column<string>(type: "text", nullable: false),
                Mobile = table.Column<string>(type: "text", nullable: false),
                ProgramId = table.Column<long>(type: "bigint", nullable: false),
                DiscountPercent = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                TotalFee = table.Column<int>(type: "integer", nullable: false),
                DiscountAmount = table.Column<int>(type: "integer", nullable: false),
                Payable = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_students", x => x.Id);
                table.CheckConstraint("ck_student_discount", "\"DiscountPercent\" BETWEEN 0 AND 100");
                table.ForeignKey(
                    name: "FK_students_programs_ProgramId",
                    column: x => x.ProgramId,
                    principalTable: "programs",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "enrollments",
            columns: table => new
            {
                StudentId = table.Column<long>(type: "bigint", nullable: false),
                CourseId = table.Column<long>(type: "bigint", nullable: false),
                FeeSnapshot = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_enrollments", x => new { x.StudentId, x.CourseId });
                table.ForeignKey(
                    name: "FK_enrollments_courses_CourseId",
                    column: x => x.CourseId,
                    principalTable: "courses",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_enrollments_students_StudentId",
                    column: x => x.StudentId,
                    principalTable: "students",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "payments",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                StudentId = table.Column<long>(type: "bigint", nullable: false),
                BranchId = table.Column<long>(type: "bigint", nullable: false),
                Amount = table.Column<int>(type: "integer", nullable: false),
                ReceiptNo = table.Column<string>(type: "char(10)", nullable: false),
                IdempotencyKey = table.Column<Guid>(type: "uuid", nullable: false),
                ReceivedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                ReceivedDate = table.Column<DateOnly>(type: "date", nullable: false),
                ReversedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                ReversedDate = table.Column<DateOnly>(type: "date", nullable: true),
                ReverseReason = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_payments", x => x.Id);
                table.CheckConstraint("ck_payment_amount", "\"Amount\" > 0");
                table.ForeignKey(
                    name: "FK_payments_branches_BranchId",
                    column: x => x.BranchId,
                    principalTable: "branches",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_payments_students_StudentId",
                    column: x => x.StudentId,
                    principalTable: "students",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_branches_Code",
            table: "branches",
            column: "Code",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_courses_ProgramId",
            table: "courses",
            column: "ProgramId");

        migrationBuilder.CreateIndex(
            name: "IX_enrollments_CourseId",
            table: "enrollments",
            column: "CourseId");

        migrationBuilder.CreateIndex(
            name: "IX_payments_BranchId_ReceivedDate",
            table: "payments",
            columns: new[] { "BranchId", "ReceivedDate" });

        migrationBuilder.CreateIndex(
            name: "IX_payments_BranchId_ReversedDate",
            table: "payments",
            columns: new[] { "BranchId", "ReversedDate" });

        migrationBuilder.CreateIndex(
            name: "IX_payments_IdempotencyKey",
            table: "payments",
            column: "IdempotencyKey",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_payments_ReceiptNo",
            table: "payments",
            column: "ReceiptNo",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_payments_StudentId",
            table: "payments",
            column: "StudentId");

        migrationBuilder.CreateIndex(
            name: "IX_students_ProgramId",
            table: "students",
            column: "ProgramId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "enrollments");

        migrationBuilder.DropTable(
            name: "payments");

        migrationBuilder.DropTable(
            name: "receipt_counters");

        migrationBuilder.DropTable(
            name: "courses");

        migrationBuilder.DropTable(
            name: "students");

        migrationBuilder.DropTable(
            name: "branches");

        migrationBuilder.DropTable(
            name: "programs");
    }
}
