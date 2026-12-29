/** A small in-memory stand-in for Firestore, so tests need no Firebase project. */
type Data = Record<string, unknown>;

class DocRef {
  constructor(
    private store: Map<string, Data>,
    public id: string
  ) {}

  async get() {
    const data = this.store.get(this.id);
    return { id: this.id, ref: this, data: () => data };
  }

  async set(data: Data) {
    this.store.set(this.id, { ...data });
  }

  async update(data: Data) {
    // Like the app's Firestore settings, undefined fields are left alone.
    const defined = Object.entries(data).filter(([, v]) => v !== undefined);
    this.store.set(this.id, {
      ...this.store.get(this.id),
      ...Object.fromEntries(defined),
    });
  }

  async delete() {
    this.store.delete(this.id);
  }
}

class Collection {
  private store = new Map<string, Data>();
  private nextId = 1;

  doc(id?: string) {
    return new DocRef(this.store, id ?? `new-${this.nextId++}`);
  }

  where(field: string, _operator: "==", value: unknown) {
    return {
      get: async () => {
        const docs = [];
        for (const [id, data] of this.store) {
          if (data[field] === value) docs.push(await this.doc(id).get());
        }
        return { docs, empty: docs.length === 0 };
      },
    };
  }

  clear() {
    this.store.clear();
  }
}

export const collections = {
  boards: new Collection(),
  columns: new Collection(),
  jobApplications: new Collection(),
};

const transaction = {
  get: (target: { get: () => Promise<unknown> }) => target.get(),
  getAll: (...refs: DocRef[]) => Promise.all(refs.map((ref) => ref.get())),
  create: (ref: DocRef, data: Data) => ref.set(data),
  update: (ref: DocRef, data: Data) => ref.update(data),
};

export const db = {
  runTransaction: <T>(run: (tx: typeof transaction) => Promise<T>) =>
    run(transaction),
};

export function clearDatabase() {
  Object.values(collections).forEach((collection) => collection.clear());
}
