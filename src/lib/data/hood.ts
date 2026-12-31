export const heading = "Discover the hidden logic behind everyday life.";
export const subtitle =
  "From live cricket scores to online payments, see how the technology you use every day actually works.";
export type Story = {
  slug: string;
  title: string;
  topics: string[];
  minutes: number;
  intro: string;
  steps: string[];
  detail: string;
  check: string[];
  related: string[];
};
export const stories: Story[] = [
  {
    slug: "concert-seat",
    title: "Two people, one seat. Who gets the ticket?",
    topics: ["Databases", "Transactions", "Row locking"],
    minutes: 2,
    intro:
      "Two fans tap Buy for seat A12 at the same instant. Both screens show green.",
    steps: [
      "Both requests identify the same concert and seat. A green seat map is only a recent snapshot.",
      "One transaction locks the seat row, checks availability, records a short hold and commits. The database then releases the lock.",
      "The other request checks the updated row and sees the hold. Only its owner can confirm before expiry.",
    ],
    detail:
      "A database transaction groups changes into one outcome. A row lock serialises competing writers. Keep the lock short by recording a timed hold before contacting the payment provider. A uniqueness rule on confirmed bookings gives another line of defence.",
    check: [
      "What should decide the winner?",
      "An atomic seat claim",
      "The first green screen",
      "A display cannot prevent another request from changing the same record.",
    ],
    related: [
      "dbms-sql/transactions",
      "system-design/ticket-booking",
      "operating-systems/race-conditions",
    ],
  },
  {
    slug: "cricket-score",
    title: "One six, millions of screens. How does the score travel?",
    topics: ["Real time", "Pub/sub", "WebSockets"],
    minutes: 2,
    intro:
      "A six takes the score from 120 to 126. How can fans see it without refreshing?",
    steps: [
      "A scorer confirms the delivery and a processor updates the match total once.",
      "A publisher sends the new score and a sequence number to a match topic. Each subscribed gateway gets the update.",
      "Gateways push the event through open WebSocket connections to their own viewers.",
    ],
    detail:
      "Publish-subscribe separates the source from its audience. One event can reach many subscribers, a pattern called fan-out. If a phone reconnects after missing a delivery, a fresh snapshot and version number bring it up to date.",
    check: [
      "What lets the phone ignore a delayed older update?",
      "A score version",
      "The larger run total",
      "Corrections can lower the total. A version identifies which update is newer.",
    ],
    related: [
      "system-design/pub-sub",
      "system-design/scoreboard",
      "system-design/realtime",
    ],
  },
  {
    slug: "upi",
    title: "Why doesn’t your UPI payment happen twice?",
    topics: ["Payments", "Reliability", "Idempotency"],
    minutes: 3,
    intro:
      "Your connection drops after you tap Pay. A spinning icon gives no clue whether money moved.",
    steps: [
      "A payment app can give one intended payment a unique reference and keep it across retries.",
      "The processing service records the reference and request details atomically. It can return an earlier outcome or report that work is pending.",
      "After a timeout, check the status against the provider and reconcile the records before initiating another payment.",
    ],
    detail:
      "Idempotency means repeating one operation preserves its intended effect. A separate new payment can still debit again. This example illustrates a reliability pattern rather than a guarantee about any particular UPI app.",
    check: [
      "What should stay the same on a retry?",
      "Operation reference",
      "Network connection",
      "The reference ties the retry to a durable record even across connections.",
    ],
    related: ["system-design/idempotency", "system-design/payments"],
  },
  {
    slug: "maps",
    title: "How does Google Maps find the fastest route?",
    topics: ["Algorithms", "Graphs", "Routing"],
    minutes: 3,
    intro:
      "The shorter road is jammed. A longer path could get you there five minutes earlier.",
    steps: [
      "Represent junctions as nodes and allowed road segments as directed edges.",
      "Assign estimated travel times. A direct road takes 14 minutes, while two connecting roads take 4 and 5.",
      "A shortest-path search can compare totals and select the nine-minute route. Recompute when traffic changes.",
    ],
    detail:
      "Dijkstra’s algorithm repeatedly finalises the least known travel time for nonnegative edge costs. Real routing can also account for turns, time of day and precomputed shortcuts. This small model illustrates the problem, not Google’s internal implementation.",
    check: [
      "Which edge weight optimises arrival time?",
      "Travel minutes",
      "Road length alone",
      "Congestion can make a short road slow.",
    ],
    related: ["cpp-dsa/dijkstra", "cpp-dsa/graph-bfs"],
  },
  {
    slug: "streaming",
    title: "Why doesn’t Netflix buffer all the time?",
    topics: ["Networking", "Streaming", "CDNs"],
    minutes: 3,
    intro:
      "Your train enters a tunnel. The picture softens before playback finally pauses.",
    steps: [
      "A streaming service can encode each video in aligned chunks at several quality levels.",
      "Nearby servers in a content delivery network (CDN) cache popular chunks. The player stores a few seconds ahead.",
      "When downloads slow down, request a smaller next chunk to keep the buffer from running dry.",
    ],
    detail:
      "Adaptive streaming trades detail for continuity. A buffer buys time, while nearby caches reduce repeated trips to the source. This is a common streaming design. It cannot hide an indefinite outage.",
    check: [
      "What lets playback continue briefly offline?",
      "Downloaded buffer",
      "A higher resolution",
      "Previously received frames are already on the device.",
    ],
    related: ["system-design/streaming", "computer-networks/edge-networks"],
  },
  {
    slug: "messages",
    title: "How does a message reach the other side of the world?",
    topics: ["Networking", "Messaging", "Reliability"],
    minutes: 3,
    intro:
      "You send a photo from Mumbai to a friend in London whose phone is asleep.",
    steps: [
      "Your phone sends data in packets. Routers forward each packet toward a service through interconnected networks.",
      "A messaging service can store a pending message with a unique ID and acknowledge acceptance.",
      "When your friend reconnects, their phone fetches missed messages and acknowledges delivery.",
    ],
    detail:
      "Transport acknowledgements cover bytes on one connection. An app can track server acceptance, device delivery and reading as separate states. Retried messages need IDs so a repeated delivery appears once.",
    check: [
      "Does server acceptance mean your friend read it?",
      "No",
      "Yes",
      "The recipient may still be offline.",
    ],
    related: ["computer-networks/routing", "system-design/chat"],
  },
  {
    slug: "traffic",
    title: "Why do websites crash when millions visit?",
    topics: ["Scaling", "Reliability", "Queues"],
    minutes: 3,
    intro:
      "A sale opens at noon. Requests arrive faster than checkout can finish them.",
    steps: [
      "A load balancer spreads requests over healthy servers. Shared dependencies can still saturate.",
      "At 1,000 arrivals and 700 completions per second, a queue grows by 300 jobs every second.",
      "Limit the backlog, reject excess work early and add capacity at the bottleneck.",
    ],
    detail:
      "When slow responses cause retries, the extra traffic can spread failures. Delayed retries with random spacing help avoid another simultaneous wave. A waiting room can protect the checkout service.",
    check: [
      "After ten seconds at these rates, how many extra jobs accumulate?",
      "3,000",
      "700",
      "The net arrival rate is 300 every second.",
    ],
    related: [
      "system-design/load-balancing",
      "system-design/message-queues",
      "system-design/scaling",
    ],
  },
  {
    slug: "login",
    title: "How does an app remember you’re logged in?",
    topics: ["Security", "Sessions", "Authentication"],
    minutes: 2,
    intro:
      "You sign in once, then open your dashboard without entering your password again.",
    steps: [
      "After verifying identity, a service can issue an unpredictable session ID linked to server-side state.",
      "A browser stores it in a cookie and sends it with matching requests over HTTPS.",
      "The server checks expiry and validity, identifies the account and checks permission for the requested action.",
    ],
    detail:
      "The cookie can hold a reference instead of a password. Secure and HttpOnly attributes limit how it travels and who can read it. Signing out should invalidate the session as well as clear the browser cookie.",
    check: [
      "What does the server still need to check after identifying you?",
      "Permission for the action",
      "Your display theme",
      "Authentication identifies a user. Authorization determines what they can do.",
    ],
    related: [
      "system-design/authz",
      "system-design/oauth",
      "computer-networks/cookies",
    ],
  },
  {
    slug: "autocomplete",
    title: "How does autocomplete predict what you’re typing?",
    topics: ["Algorithms", "Indexing", "Tries"],
    minutes: 2,
    intro:
      "Type ca and the search box offers cat, camera and café before you finish.",
    steps: [
      "Index words in a tree of characters called a trie. Words with the same beginning share edges.",
      "Follow c and then a. The remaining branches under that point contain possible completions.",
      "Rank candidates using signals such as popularity and show a small list.",
    ],
    detail:
      "Finding the prefix and ranking the results are separate tasks. A busy service might store popular completions at each prefix to reduce lookup time, trading memory for speed.",
    check: [
      "What can share the same path as camera through ca?",
      "cat",
      "dog",
      "Both camera and cat begin with c followed by a.",
    ],
    related: ["cpp-dsa/tries", "cpp-dsa/top-k", "system-design/db-indexes"],
  },
  {
    slug: "address",
    title: "What happens when you type a website’s address?",
    topics: ["Networking", "DNS", "HTTP"],
    minutes: 3,
    intro:
      "You enter a domain name. A moment later the browser has text, colours and images.",
    steps: [
      "On a cold visit a DNS resolver finds an address for the host name.",
      "For HTTPS over TCP, connect to the server and complete a TLS handshake that verifies the server identity.",
      "Send an HTTP request. Parse the returned HTML and fetch the additional resources needed to render the page.",
    ],
    detail:
      "DNS handles naming, while HTTP defines requests and responses. Cached answers or an existing connection can shorten the journey. HTTP/3 uses QUIC instead of TCP.",
    check: [
      "What translates the host name to an address?",
      "DNS",
      "HTML",
      "DNS returns address records. HTML describes the document.",
    ],
    related: [
      "computer-networks/dns",
      "computer-networks/http",
      "computer-networks/opening-a-site",
    ],
  },
  {
    slug: "rider",
    title: "How does a delivery app track your rider?",
    topics: ["Real time", "Location", "WebSockets"],
    minutes: 2,
    intro:
      "The scooter icon glides across a map, even though the phone sends occasional updates.",
    steps: [
      "With location permission, the rider’s app samples a position, timestamp and accuracy estimate.",
      "A service checks the delivery assignment and forwards recent updates to authorised viewers.",
      "The map can interpolate between samples. If data goes stale, show the last update time.",
    ],
    detail:
      "More frequent samples can improve freshness but consume data and battery. A smooth path is a visual estimate. Restrict access to the active delivery and limit location retention.",
    check: [
      "Does smooth motion prove continuous measurement?",
      "No",
      "Yes",
      "The client can draw intermediate positions.",
    ],
    related: ["system-design/realtime", "system-design/authz"],
  },
  {
    slug: "collaboration",
    title: "How can thousands of people edit one shared document?",
    topics: ["Real time", "Concurrency", "Collaboration"],
    minutes: 4,
    intro:
      "You insert a word while a teammate deletes the preceding sentence. Both changes start from an older copy.",
    steps: [
      "Each client describes its edit and the document version it started from.",
      "In one approach, a server orders edits and adjusts positions for earlier changes. Removing three preceding characters moves a later insertion left by three.",
      "Clients reconcile pending local edits with the accepted operations until they agree.",
    ],
    detail:
      "Operational transformation adjusts concurrent edits to account for each other. Another family of designs uses mergeable structures called CRDTs. A live connection transports operations, but the merge rules determine convergence.",
    check: [
      "What keeps concurrent edits consistent in this example?",
      "Ordering and transforming edits",
      "A fast connection alone",
      "Both clients can edit before receiving the other change, even on a fast link.",
    ],
    related: [
      "operating-systems/race-conditions",
      "system-design/consistency",
      "system-design/realtime",
    ],
  },
];
