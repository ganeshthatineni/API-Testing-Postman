# Event registration API testing

[Ganesh Thatineni](https://github.com/ganeshthatineni) · Postman collection · Newman · Node.js

Can a duplicate booking take the last seat? This collection tests a fictional two-seat workshop. It checks available capacity after rejected requests and proves that a member who was turned away can register after a cancellation.

[Collection](registration.postman_collection.json) · [Sample run](results.txt) · [Demo API](server.js)

## Run the suite

Install Node.js 22 or 24 with npm. Open a terminal in this folder.

```sh
npm ci
npm test
```

The runner launches a fresh local API on a temporary port, runs the requests in order, writes a JUnit report to `report.xml` and stops the server. A failed check or unexpected assertion count produces a nonzero exit code. The sample run used Node 24 and Newman 6.2.1. A dependency can emit an fs.F_OK deprecation warning on Node 24.

## Explore in Postman Desktop

1. Run `npm start` and leave the terminal open.
2. Import `registration.postman_collection.json`. Use the collection's default baseUrl and select no environment.
3. Run all requests in order, once. The collection saves the first booking ID as `a` for retrieval and cancellation.
4. Stop the server with Ctrl+C and restart it before another manual run. Data lives only in memory.

## Test design

| Requests | Scenario | Expected outcome |
| --- | --- | --- |
| 01–03 | Check inventory, submit member 0, then member 101 | Two seats initially. Invalid member returns 422. Valid booking returns 201. |
| 04–06 | Retrieve and repeat the first booking | GET returns the saved ID. Duplicate returns 409 with duplicate error. One seat remains. |
| 07–09 | Book member 102, then try member 103 | Zero seats remain. Member 103 receives 409 with full error. |
| 10–12 | Cancel member 101 and request the old ID | DELETE returns the cancelled ID. GET returns 404. One seat reopens. |
| 13–14 | Retry member 103 | Booking succeeds and availability returns to zero. |

Each request checks the HTTP status, JSON response format and business result. The 42 assertions cover sequential behavior on a local demo. Concurrent bookings, persistence and production traffic are outside this exercise.
