import { // 2FA: start of the import list
  HttpException, // 2FA: general HTTP error
  ServiceUnavailableException, // 2FA: error 503
  UnauthorizedException, // 2FA: error 401
} from "@nestjs/common"; // 2FA: Nest tools
import { AttemptLimiterService } from "./attempt-limiter.service"; // 2FA: counts the tries
import { TwoFactorService } from "./two-factor.service"; // 2FA: 2FA codes

jest.mock("../../prisma/prisma.service", () => ({ // 2FA: do not load the real database in the tests
  PrismaService: class {}, // 2FA: empty replacement
})); // 2FA: end of this block

type Row = { // 2FA: fake row of the table
  id: string; // 2FA: id of the row
  codeHash: string; // 2FA: hash of the code
  attempts: number; // 2FA: number of tries
  expiresAt: Date; // 2FA: end of validity
}; // 2FA: end of this block

describe("TwoFactorService", () => { // 2FA: group of 2FA tests
  const user = { id: "user-1", email: "fan@example.com", fullName: "Fan" }; // 2FA: fake user
  const originalSecret = process.env.TWO_FACTOR_CHALLENGE_SECRET; // 2FA: keep the real secret
  let rows: Map<string, Row>; // 2FA: fake table
  let sentCodes: string[]; // 2FA: codes sent by the fake mail
  let mailFails: boolean; // 2FA: true to simulate a mail error
  let service: TwoFactorService; // 2FA: service to test

  beforeEach(() => { // 2FA: before each test
    process.env.TWO_FACTOR_CHALLENGE_SECRET = "ab".repeat(32); // 2FA: fake secret with the right length
    rows = new Map(); // 2FA: empty table
    sentCodes = []; // 2FA: no code sent yet
    mailFails = false; // 2FA: the mail works

    const keyOf = (where: any) => { // 2FA: key of a row
      const key = where.userId_purpose ?? where; // 2FA: find the user and the purpose
      return `${key.userId}:${key.purpose}`; // 2FA: one row per user and purpose
    }; // 2FA: end of this block
    const prisma = { // 2FA: fake database
      twoFactorCode: { // 2FA: fake table of codes
        upsert: async ({ where, update }: any) => { // 2FA: fake create or update
          rows.set(keyOf(where), { id: keyOf(where), ...update }); // 2FA: save the row
        }, // 2FA: end of this block
        updateMany: async ({ where }: any) => { // 2FA: fake counter update
          const row = rows.get(keyOf(where)); // 2FA: find the row
          if ( // 2FA: refuse in these cases
            !row || // 2FA: no row
            row.attempts >= where.attempts.lt || // 2FA: too many tries
            row.expiresAt <= where.expiresAt.gt // 2FA: expired code
          ) { // 2FA: end of the parameters
            return { count: 0 }; // 2FA: nothing changed
          } // 2FA: end of this block
          row.attempts += 1; // 2FA: count this try
          return { count: 1 }; // 2FA: one row changed
        }, // 2FA: end of this block
        findUnique: async ({ where }: any) => rows.get(keyOf(where)) ?? null, // 2FA: fake search
        deleteMany: async ({ where }: any) => { // 2FA: fake delete
          const row = rows.get(where.id); // 2FA: find the row
          if (!row || row.codeHash !== where.codeHash) return { count: 0 }; // 2FA: unknown row or other code
          rows.delete(where.id); // 2FA: delete the row
          return { count: 1 }; // 2FA: one row changed
        }, // 2FA: end of this block
      }, // 2FA: end of this block
    }; // 2FA: end of this block
    const mail = { // 2FA: fake mail service
      sendTwoFactorCode: async (_: string, __: string, code: string) => { // 2FA: fake send
        if (mailFails) throw new Error("SMTP down"); // 2FA: simulate a mail error
        sentCodes.push(code); // 2FA: remember the code
      }, // 2FA: end of this block
    }; // 2FA: end of this block

    service = new TwoFactorService( // 2FA: create the service to test
      prisma as any, // 2FA: with the fake database
      mail as any, // 2FA: with the fake mail
      new AttemptLimiterService(), // 2FA: with the real counter
    ); // 2FA: end of this block
  }); // 2FA: end of this block

  afterAll(() => { // 2FA: after all the tests
    if (originalSecret === undefined) { // 2FA: there was no secret before
      delete process.env.TWO_FACTOR_CHALLENGE_SECRET; // 2FA: remove the fake secret
    } else { // 2FA: the other case
      process.env.TWO_FACTOR_CHALLENGE_SECRET = originalSecret; // 2FA: put back the real secret
    } // 2FA: end of this block
  }); // 2FA: end of this block

  const wrongCode = () => (sentCodes[0] === "000000" ? "000001" : "000000"); // 2FA: always different from the real code

  it("emails six digits and stores only a hash", async () => { // 2FA: test: 6 digits, and only a hash saved
    await service.sendCode(user, "LOGIN"); // 2FA: send a login code

    expect(sentCodes[0]).toMatch(/^\d{6}$/); // 2FA: exactly 6 digits
    expect(JSON.stringify([...rows.values()])).not.toContain( // 2FA: the saved row must not contain
      `"${sentCodes[0]}"`, // 2FA: the code itself
    ); // 2FA: end of this block
  }); // 2FA: end of this block

  it("accepts the code once", async () => { // 2FA: test: a code works once
    await service.sendCode(user, "LOGIN"); // 2FA: send a login code
    await service.consumeCode(user, "LOGIN", sentCodes[0]); // 2FA: the first use works

    await expect( // 2FA: this must fail
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
    ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
  }); // 2FA: end of this block

  it("lets only one of two simultaneous requests succeed", async () => { // 2FA: test: two requests at the same time
    await service.sendCode(user, "LOGIN"); // 2FA: send a login code

    const results = await Promise.allSettled([ // 2FA: start both together
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
    ]); // 2FA: end of this block

    expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength( // 2FA: count the successes
      1, // 2FA: only one succeeds
    ); // 2FA: end of this block
  }); // 2FA: end of this block

  it("refuses the right code after five wrong ones", async () => { // 2FA: test: 5 tries maximum
    await service.sendCode(user, "LOGIN"); // 2FA: send a login code

    for (let attempt = 0; attempt < 5; attempt += 1) { // 2FA: repeat 5 times
      await expect( // 2FA: this must fail
        service.consumeCode(user, "LOGIN", wrongCode()), // 2FA: try a wrong code
      ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
    } // 2FA: end of this block

    await expect( // 2FA: this must fail
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
    ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
  }); // 2FA: end of this block

  it("refuses an expired code", async () => { // 2FA: test: expired code
    await service.sendCode(user, "LOGIN"); // 2FA: send a login code
    [...rows.values()][0].expiresAt = new Date(Date.now() - 1); // 2FA: make the code expire

    await expect( // 2FA: this must fail
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
    ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
  }); // 2FA: end of this block

  it("refuses a code after the email changed or for another purpose", async () => { // 2FA: test: other email or other purpose
    await service.sendCode(user, "ENABLE"); // 2FA: send a code to turn 2FA on

    await expect( // 2FA: this must fail
      service.consumeCode( // 2FA: try the code
        { ...user, email: "other@example.com" }, // 2FA: same user with another email
        "ENABLE", // 2FA: same purpose
        sentCodes[0], // 2FA: the real code
      ), // 2FA: end of this block
    ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
    await expect( // 2FA: this must fail
      service.consumeCode(user, "LOGIN", sentCodes[0]), // 2FA: try the code
    ).rejects.toThrow(UnauthorizedException); // 2FA: with a 401 error
  }); // 2FA: end of this block

  it("limits the number of emails", async () => { // 2FA: test: number of emails
    for (let email = 0; email < 5; email += 1) { // 2FA: repeat 5 times
      await service.sendCode(user, "LOGIN"); // 2FA: send a login code
    } // 2FA: end of this block

    await expect(service.sendCode(user, "LOGIN")).rejects.toThrow( // 2FA: the next email must fail
      HttpException, // 2FA: general HTTP error
    ); // 2FA: end of this block
    expect(sentCodes).toHaveLength(5); // 2FA: only 5 emails were sent
  }); // 2FA: end of this block

  it("answers 503 when the email cannot be sent", async () => { // 2FA: test: mail error
    mailFails = true; // 2FA: the mail does not work

    await expect(service.sendCode(user, "LOGIN")).rejects.toThrow( // 2FA: the next email must fail
      ServiceUnavailableException, // 2FA: error 503
    ); // 2FA: end of this block
  }); // 2FA: end of this block
}); // 2FA: end of this block