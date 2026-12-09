CREATE TABLE branches (
    id          BIGSERIAL PRIMARY KEY,
    code        CHAR(4) NOT NULL UNIQUE,      -- যেমন '0101'
    name        TEXT NOT NULL
);

CREATE TABLE receipt_counters (
    branch_id   BIGINT PRIMARY KEY REFERENCES branches(id),
    last_seq    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE programs (
    id          BIGSERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE courses (
    id          BIGSERIAL PRIMARY KEY,
    program_id  BIGINT NOT NULL REFERENCES programs(id),
    name        TEXT NOT NULL,
    fee         INTEGER NOT NULL CHECK (fee >= 0)   -- current fee
);

CREATE TABLE students (
    id               BIGSERIAL PRIMARY KEY,
    name             TEXT NOT NULL,
    mobile           TEXT NOT NULL,
    program_id       BIGINT NOT NULL REFERENCES programs(id),
    discount_percent NUMERIC(5,2) NOT NULL CHECK (discount_percent BETWEEN 0 AND 100),
    total_fee        INTEGER NOT NULL,   -- Snapshot at the time of admission
    discount_amount  INTEGER NOT NULL,   -- Snapshot at the time of admission
    payable          INTEGER NOT NULL,   -- Snapshot at the time of admission
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE enrollments (
    student_id   BIGINT NOT NULL REFERENCES students(id),
    course_id    BIGINT NOT NULL REFERENCES courses(id),
    fee_snapshot INTEGER NOT NULL,       -- course fee at the time of admission
    PRIMARY KEY (student_id, course_id)
);

CREATE TABLE payments (
    id               BIGSERIAL PRIMARY KEY,
    student_id       BIGINT NOT NULL REFERENCES students(id),
    branch_id        BIGINT NOT NULL REFERENCES branches(id),
    amount           INTEGER NOT NULL CHECK (amount > 0),
    receipt_no       CHAR(10) NOT NULL UNIQUE,
    idempotency_key  UUID NOT NULL UNIQUE,      -- To stop double-click
    received_at      TIMESTAMPTZ NOT NULL,
    received_date    DATE NOT NULL,             -- Calculating the date/time for an 'insert' operation in the Asia/Dhaka timezone
    reversed_at      TIMESTAMPTZ NULL,
    reversed_date    DATE NULL,                 -- Asia/Dhaka's Date
    reverse_reason   TEXT NULL
);