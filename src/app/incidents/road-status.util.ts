import { Incident, IncidentActivity, RawIncident } from './incident.model';

const CLOSED_KEYWORDS = ['ΔΙΑΚΟΠΗ', 'ΑΠΟΚΛΕΙΣΜ', 'ΑΠΑΓΟΡΕΥΣΗ', 'ΕΚΤΡΟΠ'];
const FLOW_OK = 'ΚΥΚΛΟΦΟΡΙΑ ΔΙΕΞΑΓΕΤΑΙ ΚΑΝΟΝΙΚΑ';

export function getRoadStatus(incident: RawIncident | Incident): 'open' | 'closed' {
  const text = `${incident.trafficMeasures || ''} ${incident.status || ''}`
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (text.includes(FLOW_OK)) {
    return 'open';
  }

  if (CLOSED_KEYWORDS.some((kw) => text.includes(kw))) {
    return 'closed';
  }

  return 'open';
}
