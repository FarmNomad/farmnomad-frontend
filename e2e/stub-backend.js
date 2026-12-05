/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script, run outside the app */
// Test-only stand-in for the FarmNomad API, used by the end-to-end tests. Holds made-up data in
// memory: no real accounts, payments or secrets. POST /__reset restores the starting data.
const http = require("http");
const PORT = Number(process.env.STUB_PORT || 9010);

const products = {
  1: { id: 1, name: "Chantenay Carrots", price: 1.8, quantityAvailable: 40, category: "Vegetables", tags: ["Per kg"], farmerId: 1, farmerName: "Femi Farmer", pickupAddress: "1 Orchard Lane, Preston, PR1 2AB" },
  2: { id: 2, name: "Maris Piper Potatoes", price: 2.4, quantityAvailable: 30, category: "Vegetables", tags: ["2kg bag"], farmerId: 1, farmerName: "Femi Farmer", pickupAddress: "1 Orchard Lane, Preston, PR1 2AB" },
  3: { id: 3, name: "Whole milk", price: 1.5, quantityAvailable: 20, category: "Dairy", tags: ["2 litre"], farmerId: 1, farmerName: "Femi Farmer", pickupAddress: "1 Orchard Lane, Preston, PR1 2AB", allergens: ["MILK"] },
};
const at = "22 Market Street, Preston, PR1 3XY";
const order = (id, productId, quantity, extra = {}) => ({
  id, productId, productName: products[productId].name, quantity, customerId: 2, customerName: "Cara Customer", farmerId: 1, farmerName: "Femi Farmer",
  pickupAddress: products[productId].pickupAddress, deliveryAddress: at, status: "PENDING", paymentStatus: "PAID", deliveryFeePence: 400, createdAt: new Date().toISOString(), ...extra,
});
let orders, log;
function reset() {
  log = [];
  orders = [
    order(11, 1, 3),
    order(12, 2, 4),
    order(13, 3, 2),
    order(14, 1, 25, { deliveryAddress: "9 Other Road, Preston, PR2 2AA", deliveryFeePence: 950 }),
    order(15, 2, 1, { deliveryAddress: "9 Other Road, Preston, PR2 2AA", packageCount: 3, weightKg: 6 }),
  ];
}
reset();

const tokens = new Map();
let n = 0;
const ROLES = { farmer: 1, customer: 2, driver: 3 };
function issue(role) {
  const t = `t${++n}`;
  tokens.set(t, { id: ROLES[role] ?? 9, fullName: `Test ${role}`, email: `${role}@example.test`, role: role.toUpperCase(), active: true, postcode: "PR1 3XY" });
  return { token: t, refreshToken: `r${t}` };
}

http
  .createServer((req, res) => {
    const cors = { "Access-Control-Allow-Origin": req.headers.origin || "*", "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS" };
    const send = (s, b) => {
      res.writeHead(s, { ...cors, "Content-Type": "application/json" });
      res.end(b === undefined ? "" : JSON.stringify(b));
    };
    if (req.method === "OPTIONS") return send(200);
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const path = req.url.split("?")[0];
      const me = tokens.get((req.headers.authorization || "").replace("Bearer ", ""));
      log.push(`${req.method} ${path}${body ? " " + body : ""}`);
      if (path === "/__reset") return reset(), send(200, { ok: true });
      if (path === "/__log") return send(200, log);
      if (path === "/__orders") return send(200, orders);
      if (path === "/api/auth/login") return send(200, issue(JSON.parse(body).email.split("@")[0]));
      if (path === "/api/products" && req.method === "GET") return send(200, Object.values(products));
      const prod = /^\/api\/products\/(\d+)$/.exec(path);
      if (prod && req.method === "GET") return products[prod[1]] ? send(200, products[prod[1]]) : send(404, { message: "Not found" });
      if (!me) return send(401, { message: "Unauthorized" });
      if (path === "/api/users/me") return send(200, me);
      if (path === "/api/profile/me")
        return send(200, me.role === "DRIVER" ? { role: "DRIVER", profileComplete: true, missingFields: [], profile: { id: 7, vehicleType: "CAR", vehicleRegistration: "AB12CDE", capacityKg: 20, refrigerated: false, hasHireRewardInsurance: true } } : { role: me.role, profileComplete: true, missingFields: [], profile: { id: 1 } });
      if (path === "/api/orders/unassigned") return send(200, orders.filter((o) => o.status === "PENDING" && !o.driverId));
      if (path === "/api/orders/assigned") return send(200, orders.filter((o) => o.driverId === me.id));
      if (path === "/api/orders/my/farmer") return send(200, orders);
      if (path === "/api/orders/my") return send(200, orders.filter((o) => o.customerId === me.id));
      const one = /^\/api\/orders\/(\d+)$/.exec(path);
      if (one) return send(200, orders.find((x) => x.id === Number(one[1])));
      const assign = /^\/api\/orders\/(\d+)\/assign$/.exec(path);
      if (assign) {
        const o = orders.find((x) => x.id === Number(assign[1]));
        Object.assign(o, { driverId: me.id, driverName: me.fullName, status: "ASSIGNED" });
        return send(200, o);
      }
      const pack = /^\/api\/orders\/(\d+)\/packing$/.exec(path);
      if (pack) {
        const o = orders.find((x) => x.id === Number(pack[1]));
        Object.assign(o, JSON.parse(body));
        return send(200, o);
      }
      const issueRe = /^\/api\/orders\/(\d+)\/issues$/.exec(path);
      if (issueRe) {
        const o = orders.find((x) => x.id === Number(issueRe[1]));
        o.issue = { status: "OPEN", reason: JSON.parse(body).reason };
        return send(200, o);
      }
      send(200, []);
    });
  })
  .listen(PORT, () => console.log(`stub on ${PORT}`));
