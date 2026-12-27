import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutGrid, Building2, ClipboardList, CircleAlert, ArrowUpRight, ArrowRight, Plus, QrCode, Download, WifiOff, CheckCircle2, Clock3, X, Menu, ChevronRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import './style.css';

import { categories } from './adapters/demo-data.js';
import { listSpaces } from './adapters/spaces-api.js';
import { listIncidents, createIncident, assignIncident, resolveIncident } from './adapters/incidents-api.js';
import { readLocal, saveLocal } from './adapters/browser-storage.js';
const sections = [['Resumen', LayoutGrid], ['Espacios', Building2], ['Incidencias', CircleAlert], ['Inspecciones', ClipboardList]];

const folio = id => 'INC-' + String(id).slice(0, 8).toUpperCase();
const qrLink = id => new URL('?espacio=' + encodeURIComponent(id), location.href).href;
function App() {
  const [spaces, setSpaces] = useState([]);
  const [spacesState, setSpacesState] = useState('loading');
  const [reload, setReload] = useState(0);
  const qrId = new URLSearchParams(location.search).get('espacio');
  const spaceName = id => spaces.find(space => space.id === id)?.name || id;
  const [section, setSection] = useState(qrId ? 'Incidencias' : 'Resumen');
  const [reports, setReports] = useState([]);
  const [reportsState, setReportsState] = useState('loading');
  const [checks, setChecks] = useState(() => readLocal('sigi-checks', []));
  const [panel, setPanel] = useState(null);
  const [filter, setFilter] = useState('');
  const [mobile, setMobile] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [install, setInstall] = useState(null);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setSpacesState('loading');
    listSpaces(controller.signal).then(records => {
      setSpaces(records);
      setSpacesState('ready');
      if (qrId && records.some(item => item.id === qrId)) {
        setPanel({ kind: 'new', space: qrId });
      } else if (qrId) {
        setNotice('El espacio del QR no existe en el inventario.');
      }
    }).catch(error => {
      if (error.name !== 'AbortError') setSpacesState('error');
    });
    return () => controller.abort();
  }, [reload, qrId]);
  useEffect(() => {
    const controller = new AbortController();
    setReportsState('loading');
    listIncidents(controller.signal).then(records => {
      setReports(records);
      setReportsState('ready');
    }).catch(error => {
      if (error.name !== 'AbortError') setReportsState('error');
    });
    return () => controller.abort();
  }, [reload]);
  useEffect(() => {
    const connection = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) setReload(value => value + 1);
    };
    const prompt = event => { event.preventDefault(); setInstall(event); };
    const installed = () => setInstall(null);
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    window.addEventListener('beforeinstallprompt', prompt);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      window.removeEventListener('beforeinstallprompt', prompt);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);
  function go(next) { setSection(next); setFilter(''); setMobile(false); }
  async function addReport(event) {
    event.preventDefault();
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      const created = await createIncident(fields);
      setReports(current => [created, ...current]);
      setPanel(null);
      setNotice('Incidencia guardada en PostgreSQL.');
      go('Incidencias');
    } catch (error) {
      setNotice(error.message);
    }
  }
  async function updateReport(event, report) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    try {
      const updated = report.status === 'Abierta'
        ? await assignIncident(report.id, fields.get('owner'))
        : await resolveIncident(report.id, fields.get('resolution'));
      setReports(current => current.map(item => item.id === updated.id ? updated : item));
      setPanel(null);
      setNotice('Seguimiento guardado en PostgreSQL.');
      go('Incidencias');
    } catch (error) {
      setNotice(error.message);
    }
  }
  function saveCheck(event) {
    event.preventDefault();
    const next = [{ ...Object.fromEntries(new FormData(event.currentTarget)), id: Date.now() }, ...checks];
    try {
      saveLocal('sigi-checks', next);
      setChecks(next); setPanel(null); setNotice('Inspección guardada en este dispositivo.');
    } catch { setNotice('No se pudo guardar en el dispositivo.'); }
  }
  const report = reports.find(item => item.id === panel?.id);
  const space = spaces.find(item => item.id === panel?.space);
  const visible = filter ? reports.filter(item => item.status === filter) : reports;
  const stats = [
    ['Espacios registrados', spaces.length, Building2, 'mint', () => go('Espacios')],
    ['Incidencias abiertas', reports.filter(item => item.status === 'Abierta').length, CircleAlert, 'rose', () => { go('Incidencias'); setFilter('Abierta'); }],
    ['En atención', reports.filter(item => item.status === 'En atención').length, Clock3, 'amber', () => { go('Incidencias'); setFilter('En atención'); }],
    ['Resueltas', reports.filter(item => item.status === 'Resuelta').length, CheckCircle2, 'blue', () => { go('Incidencias'); setFilter('Resuelta'); }],
  ];
  return <div className="shell">
    <aside className={mobile ? 'sidebar expanded' : 'sidebar'}>
      <div className="brand"><div className="logo"><LayoutGrid size={22}/></div><div><strong>SIGI</strong><small>ITSFCP</small></div></div>
      <nav aria-label="Módulos">{sections.map(([name, Icon]) => <button key={name} className={section === name ? 'nav active' : 'nav'} aria-current={section === name ? 'page' : undefined} onClick={() => go(name)}><Icon size={19}/>{name}</button>)}</nav>
      <div className="sidebar-end"><button className="nav" onClick={async () => { if (install) { await install.prompt(); setInstall(null); } else { setPanel({ kind: 'install' }); } }}><Download size={19}/>Instalar aplicación</button><p>Prototipo de residencia</p></div>
    </aside>
    <main>
      <header className="top"><button aria-label="Menú" className="menu icon-button" onClick={() => setMobile(!mobile)}><Menu/></button><span>Gestión de instalaciones <ChevronRight size={15}/> <strong>{section}</strong></span><div className="avatar" title="Perfil de demostración">DE</div></header>
      <div className="content">
        {reportsState === 'loading' && <div className="banner" role="status">Cargando incidencias…</div>}
        {reportsState === 'error' && <div className="banner" role="alert">No se pudieron consultar las incidencias. <button className="text-button" onClick={() => setReload(value => value + 1)}>Reintentar</button></div>}
        {spacesState === 'loading' && <div className="banner" role="status">Cargando inventario…</div>}
        {spacesState === 'error' && <div className="banner" role="alert">No se pudo consultar el inventario. <button className="text-button" onClick={() => setReload(value => value + 1)}>Reintentar</button></div>}
        {spacesState === 'ready' && spaces.length === 0 && <div className="banner" role="status">La base de datos todavía no contiene espacios.</div>}
        {!online && <div className="banner"><WifiOff size={18}/> Sin conexión. Los cambios de la demo se guardan en este dispositivo.</div>}
        {notice && <div className="banner" role="status"><CheckCircle2 size={18}/>{notice}<button className="icon-button" aria-label="Cerrar aviso" onClick={() => setNotice('')}><X size={16}/></button></div>}
        {section === 'Resumen' ? <>
          <section className="hero"><div><p>INSTITUTO TECNOLÓGICO SUPERIOR DE FELIPE CARRILLO PUERTO</p><h1>Gestión de espacios</h1><span>Consulta el estado de las instalaciones y da seguimiento a las incidencias del piloto.</span><button className="primary" onClick={() => setPanel({ kind: 'new' })}><Plus size={18}/> Reportar incidencia</button></div><Building2 className="hero-art" size={228} strokeWidth={0.65}/></section>
          <div className="stats">{stats.map(([label, total, Icon, color, action]) => <button className="stat" key={label} onClick={action}><span className={'tile ' + color}><Icon size={20}/></span><ArrowUpRight className="stat-arrow" size={16}/><strong>{total}</strong><span>{label}</span></button>)}</div>
        </> : <div className="page-title"><div><h1>{section}</h1><p>{section === 'Espacios' ? 'Inventario de PostgreSQL' : section === 'Incidencias' ? 'Registro y seguimiento de reportes' : 'Listas de verificación por espacio'}</p></div>{section !== 'Espacios' && <button className="primary" onClick={() => setPanel({ kind: section === 'Incidencias' ? 'new' : 'check' })}><Plus size={18}/>{section === 'Incidencias' ? 'Reportar incidencia' : 'Nueva inspección'}</button>}</div>}
        {(section === 'Resumen' || section === 'Incidencias') && <section className="card">
          <div className="card-head"><h2>{section === 'Resumen' ? 'Incidencias recientes' : 'Listado de incidencias'}</h2>{section === 'Resumen' ? <button className="text-button" onClick={() => go('Incidencias')}>Ver todas <ArrowRight size={16}/></button> : <select aria-label="Filtrar por estado" value={filter} onChange={event => setFilter(event.target.value)}><option value="">Todos los estados</option>{['Abierta','En atención','Resuelta'].map(status => <option key={status}>{status}</option>)}</select>}</div>
          <div className="rows">{(section === 'Resumen' ? visible.slice(0, 4) : visible).map(item => <button className="row" key={item.id} onClick={() => setPanel({ kind: 'detail', id: item.id })}><div><strong>{item.title}</strong><small>{folio(item.id)} · {spaceName(item.space)}</small></div><span className={'badge ' + (item.status === 'Abierta' ? 'rose' : item.status === 'En atención' ? 'amber' : 'mint')}>{item.status}</span><ChevronRight size={18}/></button>)}{visible.length === 0 && <p className="empty">No hay incidencias con este estado.</p>}</div>
        </section>}
        {section === 'Espacios' && <div className="space-grid">{spaces.map(item => <article className="card space" key={item.id}><span className="tile mint"><Building2 size={22}/></span><h2>{item.name}</h2><p>{item.id} · {item.building}</p><p>{reports.filter(entry => entry.space === item.id).length} incidencias · {checks.filter(entry => entry.space === item.id).length} inspecciones</p><button className="text-button" onClick={() => setPanel({ kind: 'space', space: item.id })}><QrCode size={18}/> Ver QR e historial</button></article>)}</div>}
        {section === 'Inspecciones' && <section className="card"><div className="card-head"><h2>Inspecciones registradas</h2></div>{checks.length === 0 ? <p className="empty">Todavía no hay inspecciones. Registra una para probar la lista de verificación.</p> : checks.map(item => <div className="inspection" key={item.id}><strong>{spaceName(item.space)}</strong><p>Iluminación: {item.light} · Orden y limpieza: {item.order}</p>{item.notes && <p>{item.notes}</p>}</div>)}</section>}
      </div>
    </main>
    {panel && <Panel close={() => setPanel(null)} title={{ new: 'Reportar incidencia', detail: 'Detalle de incidencia', space: space?.name, check: 'Nueva inspección', install: 'Instalar SIGI' }[panel.kind]}>
      {panel.kind === 'new' && <form onSubmit={addReport}>
        {space && <p className="banner"><QrCode size={18}/> Espacio identificado mediante QR</p>}
        <SpaceSelect spaces={spaces} selected={space?.id}/><label>Ámbito de gestión<select name="category" required>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Título<input name="title" required maxLength="120" placeholder="Ej. Luminaria fuera de servicio"/></label>
        <label>Descripción<textarea name="description" required maxLength="1000" placeholder="Describe la condición del espacio"/></label>
        <button className="primary">Guardar incidencia</button>
      </form>}
      {panel.kind === 'detail' && report && <><p className="meta">{folio(report.id)} · {report.category} · {report.status}</p><h3>{report.title}</h3><p>{spaceName(report.space)} · {report.owner || 'Sin responsable asignado'}</p><p>{report.description}</p>
        {report.history?.length > 0 && <div className="inspection"><strong>Historial</strong>{report.history.map((entry, index) => <p key={index}>{entry.toStatus === 'OPEN' ? 'Abierta' : entry.toStatus === 'IN_PROGRESS' ? 'En atención' : 'Resuelta'} · {new Date(entry.changedAt).toLocaleString('es-MX')}{entry.note ? ' · ' + entry.note : ''}</p>)}</div>}
        {report.status === 'Resuelta' ? <div className="banner"><CheckCircle2 size={18}/><div>{report.resolution}{report.evidence && <p>Evidencia registrada en la demo: {report.evidence}</p>}</div></div> : <form onSubmit={event => updateReport(event, report)}>
          {report.status === 'Abierta' ? <label>Responsable<select required name="owner" defaultValue=""><option value="" disabled>Selecciona un área</option><option>Mantenimiento</option><option>Servicios generales</option><option>Infraestructura tecnológica</option></select></label> : <label>Acción realizada<textarea name="resolution" required maxLength="1000"/></label>}
          <button className="primary">{report.status === 'Abierta' ? 'Asignar y enviar a atención' : 'Marcar como resuelta'}</button>
        </form>}
      </>}
      {panel.kind === 'space' && space && <><p className="meta">{space.id} · {space.building}</p><div className="qr"><QRCodeSVG value={qrLink(space.id)} size={150} marginSize={2}/></div><a className="primary" href={qrLink(space.id)}>Abrir enlace del QR <ArrowUpRight size={17}/></a><h3>Historial del espacio</h3>{reports.filter(item => item.space === space.id).map(item => <button className="row" key={item.id} onClick={() => setPanel({ kind: 'detail', id: item.id })}><div><strong>{item.title}</strong><small>{folio(item.id)} · {item.status}</small></div><ChevronRight size={18}/></button>)}{checks.filter(item => item.space === space.id).map(item => <div className="inspection" key={item.id}><strong>Inspección</strong><p>Iluminación: {item.light} · Orden y limpieza: {item.order}</p>{item.notes && <p>{item.notes}</p>}</div>)}</>}
      {panel.kind === 'check' && <form onSubmit={saveCheck}><SpaceSelect spaces={spaces}/>{[['light','Iluminación'],['order','Orden y limpieza']].map(([name, label]) => <label key={name}>{label}<select name={name}><option>Conforme</option><option>Requiere atención</option><option>No aplica</option></select></label>)}<label>Observaciones<textarea name="notes" maxLength="1000"/></label><button className="primary">Guardar inspección</button></form>}
      {panel.kind === 'install' && <p>Si tu navegador admite la instalación, busca «Instalar aplicación» en su menú. En Safari para iPhone, abre Compartir y elige «Añadir a pantalla de inicio».</p>}
    </Panel>}
  </div>;
}
function SpaceSelect({ spaces, selected }) {
  return <label>Espacio<select name="space" defaultValue={selected || ''} required><option value="" disabled>Selecciona un espacio</option>{spaces.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>;
}
function Panel({ title, close, children }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    setSpacesState('loading');
    listSpaces(controller.signal).then(records => {
      setSpaces(records);
      setSpacesState('ready');
      if (qrId && records.some(item => item.id === qrId)) {
        setPanel({ kind: 'new', space: qrId });
      } else if (qrId) {
        setNotice('El espacio del QR no existe en el inventario.');
      }
    }).catch(error => {
      if (error.name !== 'AbortError') setSpacesState('error');
    });
    return () => controller.abort();
  }, [reload, qrId]);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby="panel-title" onCancel={close}><div className="panel-head"><h2 id="panel-title">{title}</h2><button className="icon-button" aria-label="Cerrar" onClick={close}><X size={21}/></button></div><div className="panel-body">{children}</div></dialog>;
}
createRoot(document.getElementById('root')).render(<App/>);
