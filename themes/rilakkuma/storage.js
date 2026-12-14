const channel = new BroadcastChannel("rilakkuma-settings");
const subscriptions = new Map();

const database = new Promise((resolve, reject) => {
  const request = indexedDB.open("rilakkuma", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("settings");
  request.onsuccess = () => {
    const db = request.result;
    db.onversionchange = () => db.close();
    resolve(db);
  };
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error("The settings database is blocked."));
});

async function readPreference(key) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const request = db.transaction("settings").objectStore("settings").get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function refresh(key) {
  const subscription = subscriptions.get(key);
  if (!subscription) return;

  const revision = ++subscription.revision;
  try {
    const value = await readPreference(key);
    if (revision === subscription.revision) subscription.render(value);
  } catch (error) {
    if (revision === subscription.revision) subscription.onError(error);
  }
}

channel.addEventListener("message", ({ data }) => refresh(data));

export function observePreference(key, render, onError) {
  const ready = new Promise((resolve) => {
    subscriptions.set(key, {
      revision: 0,
      render(value) {
        render(value);
        resolve();
      },
      onError(error) {
        onError(error);
        resolve();
      },
    });
  });
  refresh(key);
  return ready;
}

export async function updatePreference(key, change) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("settings", "readwrite");
    const settings = transaction.objectStore("settings");
    const request = settings.get(key);
    let value;
    let failure;

    request.onsuccess = () => {
      try {
        value = change(request.result);
        if (value === undefined) settings.delete(key);
        else settings.put(value, key);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.onabort = () => reject(failure ?? transaction.error);
    transaction.oncomplete = () => {
      const subscription = subscriptions.get(key);
      if (subscription) {
        subscription.revision++;
        subscription.render(value);
      }
      channel.postMessage(key);
      resolve(value);
    };
  });
}
