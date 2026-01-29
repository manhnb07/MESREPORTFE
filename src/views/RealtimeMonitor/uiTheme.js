export const theme = {
  bg: '#0b1220',
  panel: '#0f172a',
  card: '#111827',
  border: '#1f2937',
  text: '#e5e7eb',
  dim: '#9ca3af',
  accent: '#22d3ee',
};

export const rtmStyles = {
  page: {
    color: theme.text,
    background: 'linear-gradient(180deg, #0a0f1a 0%, #0b1220 100%)',
    minHeight: '100%',
    padding: '30px 5px 40px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  header: { display: 'flex', flexDirection: 'column', gap: 6 },
  title: { margin: 0, fontSize: 20, letterSpacing: 0.3 },
  subtitle: { color: theme.dim, fontSize: 12 },

  toolbar: {
    display: 'flex', gap: 12, alignItems: 'center',
    background: theme.panel, border: `1px solid ${theme.border}`,
    borderRadius: 10, padding: '10px 12px'
  },
  input: {
    background: theme.card, color: theme.text, border: `1px solid ${theme.border}`,
    borderRadius: 8, padding: '8px 10px', outline: 'none', width: '100%'
  },
  select: {
    background: theme.card, color: theme.text, border: `1px solid ${theme.border}`,
    borderRadius: 8, padding: '8px 10px', outline: 'none', minWidth: 140
  },
  button: {
    background: theme.card, color: theme.text, border: `1px solid ${theme.border}`,
    borderRadius: 8, padding: '8px 10px', cursor: 'pointer'
  },
  updated: { color: theme.dim, fontSize: 12 },

  content: {
    display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start'
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12
  },
  card: {
    background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 12,
    display: 'flex', flexDirection: 'column', gap: 10,
    transition: 'border-color 120ms ease, transform 120ms ease'
  },
  cardSelected: { borderColor: theme.accent, boxShadow: '0 0 0 1px rgba(34,211,238,.25) inset' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontWeight: 600 },
  kvRow: { display: 'flex', justifyContent: 'space-between', color: theme.dim, fontSize: 12 },
  kvStrong: { color: theme.text, fontWeight: 600 },
  badge: {
    color: '#0b1220', fontWeight: 700, textTransform: 'capitalize', padding: '2px 8px', borderRadius: 999,
    fontSize: 11
  },
  sparkline: { display: 'flex', gap: 2, height: 32, alignItems: 'flex-end' },
  sparkBar: { width: 3, display: 'inline-block', borderRadius: 2, opacity: .9, background: theme.accent },
  sparklineLg: { height: 80, gap: 3 },

  details: { background: theme.panel, border: `1px solid ${theme.border}`, borderRadius: 12, overflow: 'hidden' },
  detailsHeader: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: `1px solid ${theme.border}` },
  detailsTitle: { fontWeight: 600 },
  closeBtn: { marginLeft: 'auto', background: 'transparent', color: theme.text, border: 'none', fontSize: 18, cursor: 'pointer' },
  tabsWrap: { display: 'flex', gap: 6, marginLeft: 'auto' },
  tab: { background: theme.card, color: theme.text, border: `1px solid ${theme.border}`, borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 12 },
  tabActive: { borderColor: theme.accent },
  detailsBody: { padding: 12 },
  detailsEmpty: { color: theme.dim, fontSize: 12, padding: 12 },
  detailsSection: { display: 'flex', flexDirection: 'column', gap: 8 },
  detailsRow: { display: 'flex', justifyContent: 'space-between', color: theme.dim, fontSize: 12 },
  detailsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 },
  kpi: { background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 10, padding: 10, display: 'flex', justifyContent: 'space-between' },

  state: { background: theme.panel, border: `1px dashed ${theme.border}`, borderRadius: 12, padding: 16, color: theme.dim, textAlign: 'center' },
  error: { color: '#fecaca', borderColor: '#7f1d1d', background: '#1f0b0b' },
  loading: { color: '#bae6fd', borderColor: '#0c4a6e', background: '#0b1220' },
  empty: { color: '#c7d2fe', borderColor: '#1e1b4b', background: '#111827' },
};


