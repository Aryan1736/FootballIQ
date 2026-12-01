const MAX_CACHE_ENTRIES = 100;

const cache = new Map();
const inFlight = new Map();

const createCanceledError = () => {
    const error = new Error("Request canceled");
    error.name = "CanceledError";
    error.code = "ERR_CANCELED";
    return error;
};

const pruneExpiredEntries = (now = Date.now()) => {
    for (const [key, entry] of cache.entries()) {
        if (now >= entry.expiresAt) {
            cache.delete(key);
        }
    }
};

const evictIfNeeded = () => {
    while (cache.size > MAX_CACHE_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey === undefined) {
            break;
        }
        cache.delete(oldestKey);
    }
};

export const getCachedEntry = (key) => {
    const entry = cache.get(key);
    if (!entry) {
        return null;
    }

    if (Date.now() >= entry.expiresAt) {
        cache.delete(key);
        return null;
    }

    return entry.data;
};

export const invalidateCacheEntry = (key) => {
    cache.delete(key);
};

export const clearApiCache = () => {
    cache.clear();
    inFlight.clear();
};

const withAbortSignal = (promise, signal) => {
    if (!signal) {
        return promise;
    }

    if (signal.aborted) {
        return Promise.reject(createCanceledError());
    }

    return new Promise((resolve, reject) => {
        const onAbort = () => {
            reject(createCanceledError());
        };

        signal.addEventListener("abort", onAbort, { once: true });

        promise.then(
            (value) => {
                signal.removeEventListener("abort", onAbort);
                resolve(value);
            },
            (error) => {
                signal.removeEventListener("abort", onAbort);
                reject(error);
            }
        );
    });
};

export const fetchWithCache = (key, ttlMs, requestFn, config = {}) => {
    const { signal, forceRefresh = false } = config;

    if (signal?.aborted) {
        return Promise.reject(createCanceledError());
    }

    if (forceRefresh) {
        cache.delete(key);
    } else {
        const cachedData = getCachedEntry(key);
        if (cachedData !== null) {
            return Promise.resolve({ data: cachedData });
        }
    }

    let sharedPromise = inFlight.get(key);

    if (!sharedPromise) {
        sharedPromise = Promise.resolve()
            .then(() => requestFn())
            .then((response) => {
                const now = Date.now();
                pruneExpiredEntries(now);
                cache.delete(key);
                cache.set(key, {
                    data: response.data,
                    expiresAt: now + ttlMs
                });
                evictIfNeeded();
                return { data: response.data };
            })
            .finally(() => {
                inFlight.delete(key);
            });

        inFlight.set(key, sharedPromise);
    }

    return withAbortSignal(sharedPromise, signal);
};
