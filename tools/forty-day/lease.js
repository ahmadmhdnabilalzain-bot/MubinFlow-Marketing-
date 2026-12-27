      store: { get: (...a) => talks.get(...a),
        list: (...a) => talks.list(...a),
        create: (...a) => talks.create(...a),
        replace: (...a) => talks.replace(...a),
        transaction: (...a) => talks.transaction(...a),
        acquireRunLease: async (_r, c, o) => {
          const fs = await import('node:fs');
          const name = o.purpose.replace(/\W/g, '_');
          try {
            fs.mkdirSync(`${process.env.ORDER_DIR}/lease-${c}-${name}`);
            return { ok: true };
          } catch {
            return { ok: false, code: 'lease-held', message: 'held' };
          }
        },
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async (_r, c, o) => {
          const fs = await import('node:fs');
          const name = String(o?.purpose ?? o).replace(/\W/g, '_');
          fs.rmSync(`${process.env.ORDER_DIR}/lease-${c}-${name}`,
            { recursive: true, force: true });
          return { ok: true };
        }
