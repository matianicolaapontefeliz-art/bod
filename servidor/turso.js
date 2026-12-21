/* Adaptador: hace que una base Turso (libSQL) se use igual que D1 (prepare/bind/run/first/all/batch). */
const val = v => (typeof v === 'bigint' ? Number(v) : v);
const fila = (r, row) => Object.fromEntries(r.columns.map((k, i) => [k, val(row[i])]));
export function turso(cliente) {
  const mk = (sql, args = []) => ({
    sql, args,
    bind: (...a) => mk(sql, a),
    async run() { return resultado(await cliente.execute({ sql, args })); },
    async all() { return resultado(await cliente.execute({ sql, args })); },
    async first(col) { const r = resultado(await cliente.execute({ sql, args })); const f = r.results[0] || null; return f && col ? f[col] : f; },
    async raw() { const r = await cliente.execute({ sql, args }); return r.rows.map(x => Array.from(x, val)); },
  });
  return {
    prepare: sql => mk(sql),
    async batch(lista) { return (await cliente.batch(lista.map(s => ({ sql: s.sql, args: s.args })), 'write')).map(resultado); },
  };
}
function resultado(r) {
  return { success: true, results: r.rows.map(x => fila(r, x)), meta: { last_row_id: r.lastInsertRowid == null ? 0 : Number(r.lastInsertRowid), changes: r.rowsAffected || 0, rows_read: r.rowsRead || 0 } };
}
