export function createReport(fields, reports) {
  const title = fields.title.trim();
  const description = fields.description.trim();
  if (!title || !description) return null;

  const id = Math.max(0, ...reports.map(report => report.id)) + 1;
  return { ...fields, title, description, id, status: 'Abierta', owner: '' };
}

export function advanceReport(report, fields) {
  if (report.status === 'Abierta' && fields.owner?.trim()) {
    return { ...report, owner: fields.owner.trim(), status: 'En atención' };
  }

  if (report.status === 'En atención' && fields.resolution?.trim() && fields.evidence) {
    return {
      ...report,
      resolution: fields.resolution.trim(),
      evidence: fields.evidence,
      status: 'Resuelta',
    };
  }

  return null;
}
