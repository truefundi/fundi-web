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
const { api, setUnauthorizedHandler, unwrap } = require("../src/lib/api/client.ts");
const { servicesApi } = require("../src/lib/api/endpoints/services.ts");
const { dashboardApi } = require("../src/lib/api/endpoints/dashboard.ts");
const { auditLogsApi } = require("../src/lib/api/endpoints/audit-logs.ts");
const { broadcastsApi } = require("../src/lib/api/endpoints/broadcasts.ts");
const { adsApi } = require("../src/lib/api/endpoints/ads.ts");
const { jobsApi } = require("../src/lib/api/endpoints/jobs.ts");
const {
  paymentsApi,
  customerPaymentsApi,
} = require("../src/lib/api/endpoints/payments.ts");
const {
  mapBackendJob,
  mapBackendJobListItem,
  jobListItemToJob,
} = require("../src/lib/api/adapters/jobs.ts");
const { QueryClient } = require("@tanstack/react-query");
const { jobKeys } = require("../src/hooks/useJobs.ts");
const {
  paymentKeys,
  invalidatePaymentDependents,
  useAdminPaymentProviders,
  useUpdatePaymentProvider,
} = require("../src/hooks/usePayments.ts");
const { chatsApi } = require("../src/lib/api/endpoints/chats.ts");
const { usersApi } = require("../src/lib/api/endpoints/users.ts");
const { staffApi } = require("../src/lib/api/endpoints/staff.ts");
const {
  roleDefaultsFor,
  ASSIGNABLE_PERMISSION_KEYS,
} = require("../src/types/staff.ts");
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
test("audit logs request server-side search and pagination", async () => {
  const expected = {
    items: [
      {
        id: "log-1",
        actor: { id: "actor-1", fullName: "Ada Admin", role: "ADMIN" },
      },
    ],
    total: 1,
    limit: 50,
    offset: 0,
  };
  mockFetch((url, options) => {
    assert.equal(url, "/api/v1/admin/audit-logs?search=Ada&limit=50&offset=0");
    assert.equal(options.method, "GET");
    return reply(expected);
  });

  assert.deepEqual(
    await auditLogsApi.list({ search: "Ada", limit: 50, offset: 0 }),
    expected,
  );
});
test("service writes preserve zero fees and metadata", async () => {
  mockFetch((url, options) => {
    if (options.method === "POST") {
      assert.equal(url, "/api/v1/catalog/services");
      const body = JSON.parse(options.body);
      assert.equal(body.categoryId, "cat-1");
      assert.equal(body.bookingFee, 0);
      assert.equal(body.emergencyVisitFee, 0);
      assert.equal(body.description, "Fix leaks");
      return reply({
        ...body,
        id: "service-1",
        isActive: true,
        createdAt: "2026-11-09",
        updatedAt: "2026-11-09",
        category: { id: "cat-1", name: "Mechanical" },
      });
    }
    assert.equal(url, "/api/v1/catalog/services/service-1");
    const body = JSON.parse(options.body);
    assert.equal(body.isActive, false);
    return reply({
      ...body,
      id: "service-1",
      createdAt: "2026-11-09",
      updatedAt: "2026-11-09",
      category: { id: "cat-1", name: "Mechanical" },
    });
  });
  const created = await servicesApi.create({
    name: "Plumbing",
    categoryId: "cat-1",
    category: "Mechanical",
    description: "Fix leaks",
    visitFee: 0,
    emergencyVisitFee: 0,
    isActive: false,
  });
  assert.equal(created.visitFee, 0);
  assert.equal(created.emergencyVisitFee, 0);
  const updated = await servicesApi.update("service-1", {
    name: "Plumbing",
    categoryId: "cat-1",
    category: "Mechanical",
    description: "Fix leaks",
    visitFee: 0,
    emergencyVisitFee: 0,
    isActive: false,
  });
  assert.equal(updated.isActive, false);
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
    if (url.endsWith("/catalog/admin/services"))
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
    urgency: "HIGH",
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
test("user list can request customer and technician roles in one paginated query", async () => {
  mockFetch((url) => {
    assert.equal(
      url,
      "/api/v1/users?roles=CUSTOMER%2CTECHNICIAN&page=1&limit=10",
    );
    return reply({ data: [], pagination: { total: 0, page: 1, limit: 10 } });
  });
  await usersApi.list({ roles: ["CUSTOMER", "TECHNICIAN"] });
});
test("technician identity updates use the admin profile endpoint", async () => {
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
      assert.equal(url, "/api/v1/admin/technicians/profile");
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

test("landing ads save their configured destination without assigning a product route", async () => {
  mockFetch((url, options) => {
    assert.equal(url, "/api/v1/admin/ads");
    const body = JSON.parse(options.body);
    assert.equal(body.targetUrl, "https://example.com/promotion");
    assert.equal("productId" in body, false);
    return reply({
      ...body,
      id: "ad-1",
      productId: null,
      imageUrl: body.imageUrl,
      isLive: true,
      status: "Live",
    });
  });
  const saved = await adsApi.save({
    title: "Promotion",
    description: "A new promotion for customers.",
    image: "https://cdn.example.com/promotion.png",
    imageAlt: "Promotion",
    status: "Live",
    callToAction: "Learn more",
    targetUrl: "https://example.com/promotion",
    isActive: true,
  });
  assert.equal(saved.targetUrl, "https://example.com/promotion");
});

const summaryJob = {
  id: "job-summary", reference: "FD-1126001", status: "OPEN",
  description: "Repair pipe", service: "Plumbing", priority: "HIGH",
  createdAt: "2026-11-26T10:00:00Z", updatedAt: "2026-11-26T10:00:00Z",
  customer: { id: "customer", fullName: "Customer" },
  currentTechnician: null, bookingPayment: { amount: 5000, status: "VALID" },
  dispute: { id: "dispute", resolvedAt: null },
};

test("job lists send one bounded server query and use server totals without re-filtering", async () => {
  let requests = 0;
  mockFetch((url) => {
    requests++;
    const params = new URL(url, "http://localhost").searchParams;
    assert.equal(params.get("page"), "3");
    assert.equal(params.get("limit"), "10");
    assert.equal(params.get("priority"), "HIGH");
    assert.equal(params.get("serviceCategoryId"), "service-uuid");
    assert.equal(params.get("search"), "FD-1126");
    assert.equal(params.get("group"), "disputed");
    assert.equal(params.get("sortBy"), "offeredAmount");
    assert.equal(params.get("sortOrder"), "asc");
    for (const name of ["pageSize", "urgency", "service"]) assert.equal(params.has(name), false);
    return reply({ data: [summaryJob], pagination: { page: 3, limit: 10, total: 41, totalPages: 5 } });
  });
  const page = await jobsApi.list({ page: 3, pageSize: 10, priority: "HIGH", serviceCategoryId: "service-uuid", search: " FD-1126 ", group: "disputed", sortBy: "offeredAmount", sortOrder: "asc" });
  assert.equal(requests, 1);
  assert.equal(page.items.length, 1);
  assert.deepEqual({ total: page.total, page: page.page, pageSize: page.pageSize, totalPages: page.totalPages }, { total: 41, page: 3, pageSize: 10, totalPages: 5 });
  assert.deepEqual(page.items[0].dispute, { id: "dispute", resolvedAt: null });
});

test("job list defaults opt into pagination, omit whitespace search and preserve empty pages", async () => {
  mockFetch((url) => {
    const params = new URL(url, "http://localhost").searchParams;
    assert.equal(params.get("page"), "1");
    assert.ok(Number(params.get("limit")) > 0);
    assert.equal(params.has("search"), false);
    return reply({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  });
  assert.equal((await jobsApi.list({ search: "   " })).totalPages, 0);
});

test("lightweight job mapper accepts resolved disputes and nullable relations without inventing detail fields", () => {
  const row = mapBackendJobListItem({ ...summaryJob, bookingPayment: null, customer: null, dispute: { id: "dispute", resolvedAt: "2026-11-26T12:00:00Z" } });
  assert.equal(row.dispute.resolvedAt, "2026-11-26T12:00:00Z");
  assert.equal(row.customer.name, "Unknown customer");
  assert.equal(row.technician, undefined);
  assert.equal(row.bookingPaymentStatus, "PENDING");
  for (const field of ["rating", "events", "quote", "cancellationReason"]) assert.equal(field in row, false);
});

test("opening a job after listing fetches its complete detail representation", async () => {
  const requests = [];
  mockFetch((url) => {
    requests.push(url);
    if (url.includes("?")) return reply({ data: [summaryJob], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } });
    return reply({ ...summaryJob, rating: { overall: 5, comment: "Great" }, dispute: { reason: "Late", openedBy: "TECHNICIAN", openedAt: "2026-11-26T10:00:00Z" } });
  });
  await jobsApi.list();
  const job = await jobsApi.get("job-summary");
  assert.equal(requests[1], "/api/v1/admin/jobs/job-summary");
  assert.equal(job.rating.overall, 5);
  assert.equal(job.dispute.openedBy, "technician");
});

test("payments send paging, effective-status filters and sorting to the backend", async () => {
  mockFetch((url) => {
    const params = new URL(url, "http://localhost").searchParams;
    assert.equal(params.get("page"), "2");
    assert.equal(params.get("limit"), "10");
    assert.equal(params.get("status"), "EXPIRED");
    assert.equal(params.get("sortBy"), "amount");
    assert.equal(params.get("sortOrder"), "asc");
    assert.equal(params.get("search"), "MOMO");
    return reply({ data: [{ id: "payment", status: "EXPIRED", amount: 5000, job: null }], pagination: { page: 2, limit: 10, total: 55, totalPages: 6 } });
  });
  const result = await paymentsApi.list({ page: 2, limit: 10, status: "EXPIRED", sortBy: "amount", sortOrder: "asc", search: " MOMO " });
  assert.equal(result.pagination.total, 55);
  assert.equal(result.data[0].status, "EXPIRED");
});

test("payment defaults are bounded and completed-payment pages use the paginated route", async () => {
  const requested = [];
  mockFetch((url) => {
    const parsed = new URL(url, "http://localhost");
    requested.push(parsed);
    assert.equal(parsed.pathname, "/api/v1/admin/payments");
    assert.equal(parsed.searchParams.get("page"), "1");
    assert.equal(parsed.searchParams.get("limit"), "20");
    assert.equal(parsed.searchParams.has("search"), false);
    return reply({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } });
  });
  await paymentsApi.list({ search: " " });
  await paymentsApi.list({ status: "COMPLETED" });
  assert.equal(requested[1].searchParams.get("status"), "COMPLETED");
});

test("checkout loads enabled payment methods and submits a claim using the configured method", async () => {
  const method = {
    code: "BANK_TRANSFER",
    name: "Bank transfer",
    paymentCode: null,
    instructions: "Transfer to the listed account and enter the reference.",
  };
  const claimInput = {
    serviceCategoryId: "category-1",
    requestType: "SOS",
    amount: 6000,
    paymentMethod: method.code,
    paymentNumber: "bank-ref-123",
  };

  mockFetch((url, options) => {
    const parsed = new URL(url, "http://localhost");
    if (parsed.pathname === "/api/v1/payments/methods") {
      assert.equal(options.method, "GET");
      return reply([method]);
    }

    assert.equal(parsed.pathname, "/api/v1/payments/claims");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), claimInput);
    return reply({
      id: "claim-1",
      ...claimInput,
      status: "PENDING",
      reviewNote: null,
      reviewedAt: null,
      bookingPayment: null,
      pricingDetails: null,
    });
  });

  const methods = await customerPaymentsApi.listMethods();
  assert.deepEqual(methods, [method]);
  const claim = await customerPaymentsApi.submitClaim(claimInput);
  assert.equal(claim.id, "claim-1");
  assert.equal(claim.paymentMethod, "BANK_TRANSFER");
  assert.equal(claim.status, "PENDING");
});

test("admin provider settings load and save through the provider endpoints", async () => {
  assert.equal(typeof useAdminPaymentProviders, "function");
  assert.equal(typeof useUpdatePaymentProvider, "function");

  const provider = {
    provider: "MTN",
    isEnabled: true,
    apiEnabled: false,
    mode: "MANUAL",
    apiAvailable: false,
    executionMode: "UNAVAILABLE",
    paymentCode: "1828",
    instructions: "Dial *1828#",
    updatedAt: null,
  };
  const body = {
    isEnabled: true,
    apiEnabled: false,
    paymentCode: "1828",
    instructions: "Dial *1828#",
  };

  mockFetch((url, options) => {
    const parsed = new URL(url, "http://localhost");
    if (options.method === "GET") {
      assert.equal(parsed.pathname, "/api/v1/admin/payment-providers");
      return reply([provider]);
    }
    assert.equal(parsed.pathname, "/api/v1/admin/payment-providers/MTN");
    assert.equal(options.method, "PATCH");
    assert.deepEqual(JSON.parse(options.body), body);
    return reply(provider);
  });

  assert.deepEqual(await paymentsApi.listProviders(), [provider]);
  assert.deepEqual(await paymentsApi.updateProvider("MTN", body), provider);
});

test("financial summary uses aggregate endpoint and retains totals beyond the displayed page", async () => {
  const totals = { total: 203, amount: 420000, currency: "RWF", generatedAt: "2026-11-26T12:00:00Z", byStatus: [{ status: "VALID", count: 203, amount: 420000 }] };
  mockFetch((url) => {
    const parsed = new URL(url, "http://localhost");
    assert.equal(parsed.pathname, "/api/v1/admin/payments/summary");
    assert.equal(parsed.searchParams.get("from"), "2026-11-01T00:00:00Z");
    assert.equal(parsed.searchParams.has("page"), false);
    return reply(totals);
  });
  assert.deepEqual(await paymentsApi.summary({ from: "2026-11-01T00:00:00Z" }), totals);
});

test("list query cache keys isolate filters/pages from full job details and payment summaries", () => {
  const client = new QueryClient();
  try {
    client.setQueryData(jobKeys.list({ page: 1 }), { items: [mapBackendJobListItem(summaryJob)] });
    assert.equal(client.getQueryData(jobKeys.detail(summaryJob.id)), undefined);
    client.setQueryData(paymentKeys.list({ page: 1, status: "VALID" }), { data: [{ id: "valid" }] });
    assert.equal(client.getQueryData(paymentKeys.list({ page: 2, status: "VALID" })), undefined);
    assert.equal(client.getQueryData(paymentKeys.list({ page: 1, status: "EXPIRED" })), undefined);
    assert.equal(client.getQueryData(paymentKeys.summary({})), undefined);
  } finally { client.clear(); }
});

test("payment mutations invalidate all list pages, financial summaries, job details and dashboard analytics", async () => {
  const client = new QueryClient();
  const keys = [paymentKeys.list({ page: 2 }), paymentKeys.summary({}), jobKeys.detail("job"), ["dashboard", "analytics", { period: "today" }]];
  try {
    keys.forEach((key) => client.setQueryData(key, { existing: true }));
    client.setQueryData(["unrelated"], true);
    await invalidatePaymentDependents(client);
    keys.forEach((key) => assert.equal(client.getQueryState(key).isInvalidated, true));
    assert.equal(client.getQueryState(["unrelated"]).isInvalidated, false);
  } finally { client.clear(); }
});

test("caller abort signals cancel requests instead of returning a timeout error", async () => {
  const controller = new AbortController();
  let seenSignal;
  mockFetch(async (_url, options) => {
    seenSignal = options.signal;
    await new Promise((resolve) => setTimeout(resolve, 25));
    return reply([]);
  });
  const pending = unwrap(api.get("/admin/jobs", { signal: controller.signal }));
  controller.abort();
  await assert.rejects(pending, (error) => error.name === "AbortError");
  assert.equal(seenSignal.aborted, true);
});

test("staff list sends supported filters and maps explicit grants to effective access", async () => {
  mockFetch((url) => {
    assert.equal(
      url,
      "/api/v1/admin/staff?page=2&limit=10&role=SUPPORT&search=Jane",
    );
    return reply({
      data: [
        {
          id: "staff-1",
          fullName: "Jane Doe",
          email: null,
          phoneNumber: "+250788123456",
          role: "SUPPORT",
          status: "ACTIVE",
          superAdmin: false,
          assignedPermissions: ["jobs.view", "not.a.permission", "chat.send"],
          effectivePermissions: ["jobs.view", "chat.send"],
        },
      ],
      pagination: { page: 2, limit: 10, total: 11, totalPages: 2 },
    });
  });

  const page = await staffApi.list({
    page: 2,
    limit: 10,
    role: "SUPPORT",
    search: "  Jane  ",
  });

  assert.equal(page.pagination.total, 11);
  assert.equal(page.data[0].email, null);
  assert.equal(page.data[0].status, "active");
  assert.deepEqual(page.data[0].assignedPermissions, ["jobs.view", "chat.send"]);
  assert.deepEqual(page.data[0].effectivePermissions, ["jobs.view", "chat.send"]);
});

test("staff list omits unsupported and blank query values", async () => {
  mockFetch((url) => {
    assert.equal(url, "/api/v1/admin/staff");
    return reply({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
  });
  await staffApi.list({ search: "   " });
});

test("staff access and catalog keep module definitions and typed keys", async () => {
  const requested = [];
  mockFetch((url) => {
    requested.push(url);
    if (url === "/api/v1/admin/permissions") {
      return reply([
        {
          module: "jobs",
          permissions: [
            {
              id: "perm-jobs-view",
              key: "jobs.view",
              module: "jobs",
              name: "View jobs",
              description: "Read jobs",
              sortOrder: 1,
              reserved: false,
            },
          ],
        },
      ]);
    }
    return reply({
      id: "staff-1",
      fullName: "Jane Doe",
      email: "jane@fundi.rw",
      phoneNumber: "+250788123456",
      role: "SUPPORT",
      status: "SUSPENDED",
      superAdmin: false,
      assignedPermissions: ["jobs.view"],
      effectivePermissions: [],
      modules: [
        {
          module: "jobs",
          permissions: [
            {
              id: "perm-jobs-view",
              key: "jobs.view",
              module: "jobs",
              name: "View jobs",
              description: "Read jobs",
              sortOrder: 1,
              reserved: false,
              enabled: true,
              locked: false,
            },
          ],
        },
      ],
    });
  });

  const catalog = await staffApi.catalog();
  const access = await staffApi.access("staff-1");

  assert.deepEqual(requested, [
    "/api/v1/admin/permissions",
    "/api/v1/admin/staff/staff-1/access",
  ]);
  assert.equal(catalog[0].permissions[0].key, "jobs.view");
  assert.equal(access.status, "suspended");
  assert.deepEqual(access.effectivePermissions, []);
  assert.equal(access.modules[0].permissions[0].enabled, true);
});

test("permission and role updates send the explicit staff payloads", async () => {
  const requests = [];
  mockFetch((url, options) => {
    requests.push({ url, method: options.method, body: JSON.parse(options.body) });
    return reply({
      id: "staff-1",
      fullName: "Jane Doe",
      email: "jane@fundi.rw",
      phoneNumber: "+250788123456",
      role: "ACCOUNTANT",
      status: "ACTIVE",
      superAdmin: false,
      assignedPermissions: ["payments.view"],
      effectivePermissions: ["payments.view"],
    });
  });

  await staffApi.updatePermissions("staff-1", [
    { key: "payments.manage", enabled: true },
    { key: "payments.approve", enabled: false },
  ]);
  await staffApi.updateRole("staff-1", "ACCOUNTANT");

  assert.deepEqual(requests, [
    {
      url: "/api/v1/admin/staff/staff-1/permissions",
      method: "PATCH",
      body: {
        permissions: [
          { key: "payments.manage", enabled: true },
          { key: "payments.approve", enabled: false },
        ],
      },
    },
    {
      url: "/api/v1/admin/staff/staff-1/role",
      method: "PATCH",
      body: { role: "ACCOUNTANT" },
    },
  ]);
});

test("role defaults never grant the reserved staff.manage permission", () => {
  for (const defaults of [
    roleDefaultsFor("SUPER_ADMIN"),
    roleDefaultsFor("ADMIN"),
    roleDefaultsFor("ACCOUNTANT"),
    roleDefaultsFor("SUPPORT"),
  ]) {
    assert.equal(defaults.includes("staff.manage"), false);
    assert.ok(defaults.every((key) => ASSIGNABLE_PERMISSION_KEYS.includes(key)));
  }
});

test("list rows seed the detail shell without claiming complete detail fields", () => {
  const row = mapBackendJobListItem(summaryJob);
  const shell = jobListItemToJob(row);
  assert.equal(shell.id, row.id);
  assert.equal(shell.reference, row.reference);
  assert.equal(shell.customer.name, row.customer.name);
  assert.deepEqual(shell.events, []);
  assert.equal(shell.rating, undefined);
  assert.equal(shell.dispute, undefined);
  assert.equal("resolvedAt" in shell, false);
});
