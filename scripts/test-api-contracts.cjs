/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS hooks load TypeScript without extra test dependencies. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(
    this,
    name.startsWith("@/")
      ? path.join(__dirname, "../src", name.slice(2))
      : name,
    ...args,
  );
};
require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        esModuleInterop: true,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
      },
    }).outputText,
    filename,
  );
process.env.NEXT_PUBLIC_API_URL = "/api/v1/";
process.env.NEXT_PUBLIC_USE_MOCKS = "false";
const { api, setUnauthorizedHandler } = require("../src/lib/api/client.ts");
const { servicesApi } = require("../src/lib/api/endpoints/services.ts");
const { dashboardApi } = require("../src/lib/api/endpoints/dashboard.ts");
const { broadcastsApi } = require("../src/lib/api/endpoints/broadcasts.ts");
const { jobsApi } = require("../src/lib/api/endpoints/jobs.ts");
const { mapBackendJob } = require("../src/lib/api/adapters/jobs.ts");
const { chatsApi } = require("../src/lib/api/endpoints/chats.ts");
const { usersApi } = require("../src/lib/api/endpoints/users.ts");
const { techniciansApi } = require("../src/lib/api/endpoints/technicians.ts");
const { authService } = require("../src/lib/auth-service.ts");
const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), { status });
function mockFetch(handler) {
  global.fetch = async (url, options) => {
    assert.equal(options.credentials, "include");
    assert.ok(!url.includes("//"));
    return handler(url, options);
  };
}
test("parallel expired requests share a refresh and retry with cookies", async () => {
  let refreshed = false,
    refreshCount = 0;
  mockFetch(async (url) => {
    if (url.endsWith("/refresh")) {
      refreshCount++;
      await new Promise((resolve) => setTimeout(resolve, 5));
      refreshed = true;
      return reply({});
    }
    return refreshed ? reply({ ok: true }) : reply({ message: "Expired" }, 401);
  });
  const responses = await Promise.all([
    api.get("/users"),
    api.get("/admin/jobs"),
  ]);
  assert.equal(refreshCount, 1);
  assert.ok(responses.every((response) => response.data.ok));
});
test("failed refresh ends the session without retry loops", async () => {
  let unauthorized = 0,
    count = 0;
  setUnauthorizedHandler(() => unauthorized++);
  mockFetch(() => {
    count++;
    return reply({ message: "Expired" }, 401);
  });
  assert.equal((await api.get("/users")).statusCode, 401);
  assert.equal(count, 2);
  assert.equal(unauthorized, 1);
  setUnauthorizedHandler(null);
});
test("invalid login preserves the 2FA flow and surfaces validation errors", async () => {
  let count = 0;
  mockFetch(() => {
    count++;
    return reply({ message: ["Invalid email", "Invalid password"] }, 401);
  });
  assert.equal(
    (await api.post("/auth/admin/login", {})).error,
    "Invalid email, Invalid password",
  );
  assert.equal(count, 1);
});
test("category writes preserve zero fees and metadata", async () => {
  mockFetch((url, options) => {
    assert.equal(url, "/api/v1/catalog/categories");
    const body = JSON.parse(options.body);
    assert.equal(body.bookingFee, 0);
    assert.equal(body.emergencyVisitFee, 0);
    assert.equal(body.description, "Fix leaks");
    assert.equal(body.isActive, false);
    return reply({ ...body, id: "category", createdAt: "2026-11-09" });
  });
  const service = await servicesApi.create({
    name: "Plumbing",
    category: "Mechanical",
    description: "Fix leaks",
    visitFee: 0,
    emergencyVisitFee: 0,
    isActive: false,
  });
  assert.equal(service.visitFee, 0);
  assert.equal(service.emergencyVisitFee, 0);
});
test("broadcasts use preview POST and paginated history", async () => {
  mockFetch((url, options) => {
    if (url.endsWith("/preview")) {
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), {
        roles: ["CUSTOMER"],
        status: "active",
      });
      return reply({ userCount: 2 });
    }
    return reply({ items: [{ id: "broadcast" }], total: 1 });
  });
  assert.equal(
    (await broadcastsApi.preview({ roles: ["CUSTOMER"], status: "active" }))
      .userCount,
    2,
  );
  assert.equal((await broadcastsApi.list())[0].id, "broadcast");
});
test("ratings are persisted and booking amounts are mapped", async () => {
  const rating = {
    overall: 4.6,
    quality: 5,
    professionalism: 4,
    arrival: 5,
    communication: 4,
    value: 5,
    comment: "Good",
  };
  mockFetch((url, options) => {
    assert.equal(url, "/api/v1/admin/jobs/job/rating");
    const body = JSON.parse(options.body);
    assert.equal(body.overall, 5);
    return reply({
      id: "job",
      status: "COMPLETED",
      rating: body,
      bookingPayment: { amount: 5000 },
    });
  });
  const job = await jobsApi.rate("job", rating);
  assert.equal(job.rating.overall, 5);
  assert.equal(job.visitFee, 5000);
});
test("completed job activity includes created and completed lifecycle entries", () => {
  const job = mapBackendJob({
    id: "completed-job",
    service: "Car repair",
    status: "COMPLETED",
    createdAt: "2026-11-26T10:00:00.000Z",
    updatedAt: "2026-11-27T14:00:00.000Z",
    completedAt: "2026-11-27T13:30:00.000Z",
    customer: { id: "customer", fullName: "Alex" },
  });

  assert.deepEqual(
    job.events.map(({ title, status, at }) => ({ title, status, at })),
    [
      {
        title: "Job created",
        status: "OPEN",
        at: "2026-11-26T10:00:00.000Z",
      },
      {
        title: "Job completed",
        status: "COMPLETED",
        at: "2026-11-27T13:30:00.000Z",
      },
    ],
  );
});
test("job creation includes payment and verified phone prerequisites", async () => {
  mockFetch((url, options) => {
    if (url.endsWith("/catalog/categories"))
      return reply([{ id: "category", name: "Plumbing" }]);
    const body = JSON.parse(options.body);
    assert.equal(body.paymentId, "payment");
    assert.equal(body.phoneVerificationId, "verification");
    assert.equal(body.priority, "HIGH");
    assert.equal(body.customerId, "customer");
    return reply({
      id: "job",
      status: "OPEN",
      location: { latitude: -1, longitude: 30 },
      offeredAmount: body.offeredAmount,
    });
  });
  const job = await jobsApi.create({
    customerId: "customer",
    service: "Plumbing",
    problem: "Fix leaking pipe",
    location: "Kigali",
    urgency: "Today",
    latitude: -1,
    longitude: 30,
    offeredAmount: 20000,
    paymentId: "payment",
    phoneVerificationId: "verification",
  });
  assert.equal(job.latitude, -1);
  assert.equal(job.offeredAmount, 20000);
});
test("admin job flow previews matches and proposes the selected technician", async () => {
  let requestCount = 0;
  mockFetch((url, options) => {
    requestCount++;
    if (url.startsWith("/api/v1/admin/jobs/matching-technicians")) {
      const parsed = new URL(url, "http://localhost");
      assert.equal(parsed.searchParams.get("serviceCategoryId"), "category");
      assert.equal(parsed.searchParams.get("includeOffline"), "true");
      return reply([
        {
          technicianId: "technician",
          availabilityStatus: "OFFLINE",
          company: { id: "company", name: "Fundi Ltd" },
        },
      ]);
    }

    assert.equal(url, "/api/v1/admin/jobs/job/propose-technician");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), {
      technicianId: "technician",
      availabilityStatus: "OFFLINE",
      companyId: "company",
    });
    return reply({
      id: "job",
      status: "OPEN",
      createdAt: "2026-11-27T13:00:00.000Z",
      updatedAt: "2026-11-27T13:00:00.000Z",
      location: { latitude: -1, longitude: 30 },
    });
  });

  const matches = await jobsApi.matchingTechnicians({
    serviceCategoryId: "category",
    latitude: -1,
    longitude: 30,
  });
  const job = await jobsApi.proposeTechnician(
    "job",
    matches[0].technicianId,
    matches[0].availabilityStatus,
    matches[0].company.id,
  );
  assert.equal(requestCount, 2);
  assert.equal(job.id, "job");
});
test("admin confirms completion through the customer-side job endpoint", async () => {
  mockFetch((url, options) => {
    assert.equal(url, "/api/v1/admin/jobs/job-1/confirm-completion");
    assert.equal(options.method, "POST");
    assert.equal(options.body, undefined);
    return reply({ id: "job-1" });
  });

  await jobsApi.confirmCompletion("job-1");
});
test("conversation filters use backend enums and omit empty search", async () => {
  mockFetch((url) => {
    assert.equal(url, "/api/v1/admin/conversations?status=AGREED");
    return reply({ data: [] });
  });
  assert.deepEqual(await chatsApi.list({ status: "agreed", search: "" }), []);
});
test("job detail loads the negotiation by job ID", async () => {
  mockFetch((url) => {
    if (url === "/api/v1/admin/conversations/by-job/job") {
      return reply({
        id: "conversation",
        jobId: "job",
        status: "NEGOTIATING",
        request: { service: "Plumbing", description: "Repair a leaking tap." },
        customer: { id: "customer", fullName: "Customer" },
        technician: { id: "technician", fullName: "Technician" },
        messages: [],
      });
    }
    assert.fail(`Unexpected request: ${url}`);
  });

  const negotiation = await chatsApi.getByJobId("job");

  assert.equal(negotiation.id, "conversation");
  assert.equal(negotiation.status, "negotiating");
});
test("admin chat merges room messages and negotiation offers into read-only completion", async () => {
  mockFetch((url) => {
    if (url === "/api/v1/admin/conversations/conversation") {
      return reply({
        id: "conversation",
        jobId: "job",
        jobReference: "FD-1126001",
        jobStatus: "COMPLETED",
        status: "AGREED",
        request: { service: "Plumbing", description: "Repair a leaking tap." },
        customer: { id: "customer", fullName: "Customer" },
        technician: { id: "technician", fullName: "Technician" },
        messages: [
          {
            id: "offer",
            senderRole: "TECHNICIAN",
            type: "PRICE_OFFER",
            createdAt: "2026-11-27T13:02:00.000Z",
            offer: {
              id: "offer1",
              amount: 20000,
              currency: "RWF",
              status: "ACCEPTED",
              senderRole: "TECHNICIAN",
              notes: "Parts included",
            },
          },
        ],
      });
    }
    if (url === "/api/v1/admin/chat/rooms/by-job/job") {
      return reply({
        id: "room",
        jobId: "job",
        status: "COMPLETED",
        job: { id: "job", status: "COMPLETED" },
      });
    }
    assert.equal(
      url,
      "/api/v1/admin/chat/rooms/room/messages?limit=100",
    );
    return reply({
      items: [
        {
          id: "chat-message",
          senderRole: "CUSTOMER",
          type: "TEXT",
          text: "Thank you.",
          createdAt: "2026-11-27T13:03:00.000Z",
        },
      ],
      nextCursor: null,
    });
  });

  const chat = await chatsApi.get("conversation");
  assert.equal(chat.status, "closed");
  assert.equal(chat.chatRoomId, "room");
  assert.deepEqual(
    chat.messages.map((message) => message.text),
    ["Price offer: RWF 20,000 (accepted) — Parts included", "Thank you."],
  );
  assert.deepEqual(chat.messages[0].offer, {
    id: "offer1",
    amount: 20000,
    currency: "RWF",
    status: "ACCEPTED",
    senderRole: "technician",
    notes: "Parts included",
  });
});
test("admin negotiation actions use customer-side endpoints and JSON bodies", async () => {
  const requests = [];
  mockFetch((url, options) => {
    requests.push({
      url,
      method: options.method,
      body: options.body ? JSON.parse(options.body) : undefined,
    });
    return reply({});
  });

  await chatsApi.sendPriceOffer("conversation", 30000, "Admin proposed price");
  await chatsApi.acceptPriceOffer("conversation", "offer1");
  await chatsApi.declinePriceOffer("conversation", "offer2", "Above budget");

  assert.deepEqual(requests, [
    {
      url: "/api/v1/admin/conversations/conversation/offers",
      method: "POST",
      body: { amount: 30000, notes: "Admin proposed price" },
    },
    {
      url: "/api/v1/admin/conversations/conversation/offers/offer1/accept",
      method: "POST",
      body: undefined,
    },
    {
      url: "/api/v1/admin/conversations/conversation/offers/offer2/decline",
      method: "POST",
      body: { reason: "Above budget" },
    },
  ]);
});
test("all-user pagination uses one backend page instead of merging role pages", async () => {
  mockFetch((url) => {
    assert.equal(url, "/api/v1/users?status=SUSPENDED&page=12&limit=10");
    return reply({ data: [], pagination: { total: 200, page: 12, limit: 10 } });
  });
  assert.equal(
    (await usersApi.list({ page: 12, pageSize: 10, status: "suspended" }))
      .total,
    200,
  );
});
test("technician identity updates target linked user ID", async () => {
  const profile = {
    id: "profile",
    user: {
      id: "user",
      fullName: "Jane Doe",
      phoneNumber: "+250788123456",
      status: "ACTIVE",
    },
    verificationStatus: "PENDING",
  };
  let updates = 0;
  mockFetch((url, options) => {
    if (options.method === "PATCH") {
      assert.equal(url, "/api/v1/users/user");
      assert.deepEqual(JSON.parse(options.body), { fullName: "Jane Doe" });
      updates++;
    }
    return reply(profile);
  });
  await techniciansApi.update("profile", { name: "Jane Doe" });
  assert.equal(updates, 1);
});
test("admin dashboard analytics use the matching period-aware API endpoints", async () => {
  const expected = [
    "/api/v1/admin/dashboard/overview?period=currentMonth&timezone=Africa%2FKigali",
    "/api/v1/admin/dashboard/trends?period=currentMonth&timezone=Africa%2FKigali",
    "/api/v1/admin/dashboard/breakdowns?period=currentMonth&timezone=Africa%2FKigali",
    "/api/v1/admin/dashboard/top-technicians?period=currentMonth&timezone=Africa%2FKigali",
    "/api/v1/admin/dashboard/activity?period=currentMonth&timezone=Africa%2FKigali&limit=8",
  ];
  const requested = [];
  mockFetch((url) => {
    requested.push(url);
    return reply({});
  });
  const query = { period: "currentMonth", timezone: "Africa/Kigali" };
  await Promise.all([
    dashboardApi.overview(query),
    dashboardApi.trends(query),
    dashboardApi.breakdowns(query),
    dashboardApi.topTechnicians(query),
    dashboardApi.activity({ ...query, limit: 8 }),
  ]);
  assert.deepEqual(requested.sort(), expected.sort());
});
test("admin password recovery requests, verifies, then consumes a reset grant", async () => {
  const requested = [];
  mockFetch((url, options) => {
    requested.push({ url, body: JSON.parse(options.body) });
    if (url.endsWith("/password/reset/verify")) {
      return reply({
        resetToken: "single-use-reset-token",
        expiresInSeconds: 300,
      });
    }
    return reply({ message: "If an active administrator account matches." });
  });
  await authService.requestPasswordReset("admin@fundi.rw");
  await authService.verifyPasswordResetOtp("admin@fundi.rw", "123456");
  await authService.resetPassword(
    "admin@fundi.rw",
    "single-use-reset-token",
    "NewAdmin@456",
  );
  assert.deepEqual(requested, [
    {
      url: "/api/v1/auth/admin/password/reset/request",
      body: { email: "admin@fundi.rw" },
    },
    {
      url: "/api/v1/auth/admin/password/reset/verify",
      body: { email: "admin@fundi.rw", otp: "123456" },
    },
    {
      url: "/api/v1/auth/admin/password/reset",
      body: {
        email: "admin@fundi.rw",
        resetToken: "single-use-reset-token",
        newPassword: "NewAdmin@456",
      },
    },
  ]);
});
test("multipart uploads let fetch generate the boundary", async () => {
  const form = new FormData();
  form.append("file", new Blob(["image"]), "image.png");
  mockFetch((_url, options) => {
    assert.equal(options.body, form);
    assert.equal(options.headers["Content-Type"], undefined);
    return reply({ id: "ad" });
  });
  assert.equal((await api.put("/admin/ads/ad/image", form)).data.id, "ad");
});
