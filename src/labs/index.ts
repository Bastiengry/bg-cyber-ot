import type { ComponentType } from 'react';
import type { LabResult } from '@/lib/labs';
import ModbusLab from '@/labs/modbus-lab';
import PivotLab from '@/labs/pivot-lab';
import DanfossLab from '@/labs/danfoss-lab';
import StuxnetLab from '@/labs/stuxnet-lab';
import TriageLab from '@/labs/triage-lab';
import ZonageLab from '@/labs/zonage-lab';
import OpcUaLab from '@/labs/opcua-lab';
import Zones62443Lab from '@/labs/zones62443-lab';
import CraLab from '@/labs/cra-lab';
import TritonLab from '@/labs/triton-lab';
import S7CommLab from '@/labs/s7comm-lab';
import RansomwareLab from '@/labs/ransomware-lab';
import Iec104Lab from '@/labs/iec104-lab';
import VulnsLab from '@/labs/vulns-lab';
import KepserverLab from '@/labs/kepserver-lab';
import TramesLab from '@/labs/trames-lab';
import TelemaintenanceLab from '@/labs/telemaintenance-lab';
import RisqueLab from '@/labs/risque-lab';
import BatimentLab from '@/labs/batiment-lab';
import ForensiqueLab from '@/labs/forensique-lab';
import DetectionLab from '@/labs/detection-lab';
import AuditLab from '@/labs/audit-lab';
import DmzLab from '@/labs/dmz-lab';
import OpcuaDmzLab from '@/labs/opcua-dmz-lab';
import EntretienLab from '@/labs/entretien-lab';
import Auditeur62443Lab from '@/labs/auditeur62443-lab';
import DomaineOtLab from '@/labs/domaine-ot-lab';

/** Atelier scénarisé : se termine sans score. */
export type ScenarioLabEntry = { kind: 'scenario'; Component: ComponentType<{ onCompleted: () => void }> };
/** Atelier noté : se termine avec un score (correct / total). */
export type ScoredLabEntry = { kind: 'scored'; Component: ComponentType<{ onComplete: (result: LabResult) => void }> };
export type LabEntry = ScenarioLabEntry | ScoredLabEntry;

/** Composant de chaque atelier, indexé par l'identifiant du registre LABS. */
export const LAB_COMPONENTS: Record<string, LabEntry> = {
  modbus: { kind: 'scenario', Component: ModbusLab },
  pivot: { kind: 'scenario', Component: PivotLab },
  danfoss: { kind: 'scenario', Component: DanfossLab },
  stuxnet: { kind: 'scenario', Component: StuxnetLab },
  triage: { kind: 'scored', Component: TriageLab },
  zonage: { kind: 'scored', Component: ZonageLab },
  opcua: { kind: 'scenario', Component: OpcUaLab },
  zones62443: { kind: 'scenario', Component: Zones62443Lab },
  cra: { kind: 'scenario', Component: CraLab },
  triton: { kind: 'scenario', Component: TritonLab },
  s7comm: { kind: 'scenario', Component: S7CommLab },
  ransomware: { kind: 'scenario', Component: RansomwareLab },
  iec104: { kind: 'scenario', Component: Iec104Lab },
  vulns: { kind: 'scored', Component: VulnsLab },
  kepserver: { kind: 'scored', Component: KepserverLab },
  trames: { kind: 'scored', Component: TramesLab },
  telemaintenance: { kind: 'scenario', Component: TelemaintenanceLab },
  risque: { kind: 'scenario', Component: RisqueLab },
  batiment: { kind: 'scenario', Component: BatimentLab },
  forensique: { kind: 'scenario', Component: ForensiqueLab },
  detection: { kind: 'scored', Component: DetectionLab },
  audit: { kind: 'scenario', Component: AuditLab },
  dmz: { kind: 'scored', Component: DmzLab },
  'opcua-dmz': { kind: 'scenario', Component: OpcuaDmzLab },
  entretien: { kind: 'scored', Component: EntretienLab },
  auditeur62443: { kind: 'scored', Component: Auditeur62443Lab },
  'domaine-ot': { kind: 'scenario', Component: DomaineOtLab },
};

/**
 * Composant enregistré pour un identifiant d'atelier, ou `undefined` si
 * l'identifiant est absent ou inconnu (y compris les clés héritées comme
 * `toString` ou `__proto__`).
 */
export function getLabEntry(id: string | undefined): LabEntry | undefined {
  return id && Object.prototype.hasOwnProperty.call(LAB_COMPONENTS, id) ? LAB_COMPONENTS[id] : undefined;
}
