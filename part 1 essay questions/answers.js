/*
1.
The event loop is the mechanism that lets Node.js perform non-blocking I/O even though JavaScript runs on a single thread.
It continuously checks whether the call stack is empty and, if so, takes the next callback from the queues and pushes it onto the stack to run.
It runs in phases: timers (setTimeout/setInterval) -> pending callbacks -> idle/prepare -> poll (I/O events) -> check (setImmediate) -> close callbacks.
Between each phase, process.nextTick and Promise microtasks are drained.
*/

/*
2.
Libuv is a C library that gives Node.js its cross-platform asynchronous I/O capability. It provides:
- The event loop itself.
- A thread pool for operations that have no async OS API (file system, DNS lookup, crypto, zlib).
- Abstractions over OS async mechanisms (epoll on Linux, kqueue on macOS, IOCP on Windows) for networking, timers, child processes, and signals.
*/

/*
3.
1. Your JS code calls an async API (e.g. fs.readFile, http.get).
2. Node's C++ bindings hand the work to libuv.
3. Libuv either uses the OS's native async mechanism (network I/O) or sends the task to its thread pool (file I/O, crypto...).
4. The main thread keeps executing other code and is never blocked.
5. When the work finishes, the callback is placed in the appropriate queue.
6. The event loop picks up the callback when the call stack is empty and executes it.
*/

/*
4.
- Call Stack: LIFO structure that tracks the currently executing functions. JS runs one thing at a time here.
- Event Queue (Callback Queue): FIFO queue holding callbacks of finished async operations (timers, I/O, etc.) waiting to run.
- Event Loop: The process that watches the stack and the queue; when the stack is empty it moves the next callback from the queue to the stack.
*/

/*
5.
The thread pool is a set of worker threads managed by libuv that execute heavy or blocking tasks
(fs, dns.lookup, crypto.pbkdf2/scrypt/randomBytes, zlib) off the main thread.
The default size is 4, and the maximum is 1024.

Set it with the UV_THREADPOOL_SIZE environment variable before the pool is first used:

  Linux / macOS:   UV_THREADPOOL_SIZE=8 node index.js
  Windows (cmd):   set UV_THREADPOOL_SIZE=8 && node index.js

Or at the very top of the entry file:
  process.env.UV_THREADPOOL_SIZE = 8;
*/

/*
6.
- Blocking: the operation runs on the main thread and nothing else can execute until it finishes
  (e.g. fs.readFileSync, heavy loops, JSON.parse of a huge file). It stalls the event loop and delays all other requests.
- Non-blocking: the operation is delegated (to the OS or the libuv thread pool) and a callback/Promise/async-await
  handles the result later (e.g. fs.readFile, fs.promises.readFile). The main thread continues serving other work.

Example:

  // Blocking
  const data = fs.readFileSync("file.txt");
  console.log(data);
  console.log("after");   // runs AFTER the file is read

  // Non-blocking
  fs.readFile("file.txt", (err, data) => console.log(data));
  console.log("after");   // runs BEFORE the file is read
*/
