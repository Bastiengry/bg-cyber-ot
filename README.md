# BG Cyber OT

[🇫🇷 Version française](./README.fr.md)

Mobile app (React Native + Expo) for **OT (Operational Technology) cybersecurity training**,
built to prepare for a career in the field: OT cybersecurity, industrial SOC, ICS security
engineering, SCADA infrastructure auditing.

The focus is **field realism**: content based on the Purdue model, IEC 62443, NIST SP 800-82,
MITRE ATT&CK for ICS and real incidents (Stuxnet, Industroyer, TRITON, Oldsmar).

⚠️ Course content is currently written in French.

## Content

- **37 course modules** (123 lessons, in French): IT/OT fundamentals, industrial protocols
  (Modbus, DNP3, S7comm, OPC UA), landmark attacks, secure architecture, hardening,
  detection & response, standards (IEC 62443, NIS2, ATT&CK for ICS), plus deep dives on
  **Modbus/TCP**, **OPC UA security**, **IEC 62443** implementation, **S7comm & PROFINET**,
  **DNP3 & IEC 60870-5-104**, **BACnet & MQTT (BMS/IIoT)**, **PLC & HMI hardware security**,
  **remote maintenance & third-party access**, the **Cyber Resilience Act (CRA)** applied to OT,
  **risk assessment** (CyberPHA, IEC 62443-3-2, EBIOS RM), **vulnerability management** (ICS advisories,
  KEV, EPSS, SSVC, patching) and **recent threats** (Industroyer2, Pipedream, CyberAv3ngers,
  FrostyGoop, Volt Typhoon).
  Technical modules: **industrial DMZ in practice**, **networks & packet analysis**, **secure PLC programming**, **functional safety**,
  **EtherNet/IP & CIP**, **IEC 61850**, **virtualisation, cloud & 5G**. Professional modules:
  **OT forensics**, **detection engineering**, **audit & pentest**, **2025-2026 threats**, **French
  framework** (Résilience act, ANSSI classes), **project delivery**, **careers, certifications & interviews**.
  Certification modules: **security program & patching** (62443-2-1, 2-3), **3-3 requirements & ISASecure**,
  **Windows & Linux hardening**, **field wireless & sensors**.
- **2 timed mock exams** (IEC 62443 style: 40 questions, 60 min; GICSP style: 82 questions, 3 h) with
  per-topic scores and explanations. Original questions.
- **OT glossary** with search (Courses and Menu tabs).
- **Validation quizzes** (206 questions with shuffled options, explained answers, target score 80%).
- **27 hands-on labs**:
  - **Modbus console under attack**: simulation of a PLC over Modbus/TCP — asset inventory,
    baseline, detection of an unauthorized FC6 write, incident response (restore the tampered value + block the intruder).
  - **IT → OT pivot (attack + defense)**: replay how a phished workstation pivots to the process
    network through a dual-homed maintenance server, then switch to the defender's chair (containment,
    zone firewall deny IT→OT, bastion for maintenance access).
  - **Danfoss forced defrost (2026, real incident)**: replay the actual October 2026 attack on
    ~700 French supermarkets — internet-exposed controllers, auth bypass, command injection,
    unlimited defrost cycle — then the defense (remove exposure, patch/migrate EOL models, strict
    security level, temperature alerts outside the controller).
  - **Stuxnet: sabotaged centrifuges (attack + defense)**: replay the June 2010 weapon against the
    Natanz IR-1 cascades — air-gap breach via USB, S7-315/417 block injection with a Step 7 rootkit,
    data replay to blind the control room, rotor frequency swinging 1 410 / 2 Hz — then the defense
    (measurement independent from the controller, removable-media policy, signed program blocks).
  - **Log triage**: 12 logs from an industrial site to classify as normal / suspicious,
    with explanations.
  - **OPC UA gateway (attack + defense)**: exploit a SecurityPolicy=None server (endpoint
    discovery, clear-text reads, unauthenticated writes), then harden it: SignAndEncrypt,
    certificate trust, user roles, locked-down network conduit.
  - **IEC 62443 workshop**: run the full 62443-3-2 method on a flat-network plant — zones,
    named conduits, target Security Levels, and their translation into Cisco VLANs and ACLs.
  - **Cyber Resilience Act: OT product**: as a manufacturer, take an industrial switch/gateway to
    market — classification (class I), support period, SBOM and vulnerability monitoring,
    24 h / 72 h / 14-day reporting of an exploited flaw, substantial modification by an integrator.
  - **Purdue zoning**: place factory assets in the right levels (0-1, 2, 3, 3.5, 4-5).
  - **Triton: disarming the system that saves (attack + defense)**: replay the 2017 attack on a
    Triconex SIS — engineering workstation compromise, implant on the safety controller, the unexplained
    safety shutdowns that exposed the plot — then design the cyber-safety architecture
    (DCS/SIS separation, TriStation session monitoring).
  - **S7comm: STOP without a password (attack + defense)**: map an S7-1500 (port 102), read its DBs
    unauthenticated, replay an unauthenticated CPU stop — then close the doors: TIA Portal protection
    levels, connection integrity, restricted PUT/GET, RUN/PROGRAM key and a Cisco ACL reserving
    port 102 to engineering.
  - **Ransomware: IT is down, can the plant keep running? (crisis management)**: isolate the IT/OT
    conduit, assess the process impact, decide on production (Colonial Pipeline and Norsk Hydro lessons),
    restore from offline backups and notify (NIS2: 24 h / 72 h / 1 month).
  - **Industroyer2: IEC 104 against a substation (attack + defense)**: port 2404 discovery,
    unauthenticated commands, replay of the April 2022 attack (CaddyWiper), OT IDS detection, then
    IEC 62351 hardening, master allowlisting and manual recovery.
  - **Vulnerability prioritisation (scored)**: 8 vulnerabilities in a plant context — patch urgently,
    apply a compensating control, or schedule (exposure, KEV, process impact).
  - **OPC UA: certificate or password? (scored)**: which lock applies, with KEPServerEX as an example.
  - **Packet analysis (scored)**: decode 10 Modbus, S7, GOOSE, IEC 104 and CIP frames.
  - **Remote maintenance under control**: inventory, exposure, architecture, intervention, intrusion.
  - **Water plant risk assessment**: EBIOS RM and ANSSI v2 classification.
  - **Connected clinic**: BACnet priorities, MQTT broker, independent alarm.
  - **PLC-04 investigation**: evidence preservation, program comparison, UTC timeline.
  - **OT SOC analyst (scored)**: sensor placement, rules, alert triage.
  - **Auditing a glassworks**: authorisation, observation, proof on a test bench, reporting.
  - **Mock interview (scored)**: 10 recruiter questions.
  - **DMZ gatekeeper (scored)**: 8 flow requests to relay, refuse or fix.
  - **An OPC UA server in the DMZ**: place servers and firewalls, Reverse Connect, rules, certificates, tests.
  - **IEC 62443 auditor (scored)**: 8 findings on SLs, maturity, patches and certificates.
  - **Taking back an OT Windows domain**: separation, LAPS, NTLM, GPOs, rollout, Kerberos.
- **Progress persistence** (AsyncStorage): lessons read, best quiz scores, labs completed.
- **Bottom tab bar**: Home, Courses, Labs and Menu (app version), visible on every screen.
- **Course export**: download the full course (or a single module) as a PDF or a Word-compatible document directly from the app (Courses tab and module screens).

## Getting started

```bash
npm install
npm start          # Expo Dev Server
```

Then scan the QR code with the **Expo Go** app (Android/iOS), or:

```bash
npm run android    # Android emulator
npm run ios        # iOS simulator (macOS)
npm run web        # browser
```

### Building an APK

```bash
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

or via the cloud (requires an Expo account, free tier has a monthly quota):

```bash
npx eas-cli build -p android --profile preview
```

### Build the Windows app

```bash
npm run windows
# → desktop/release/BG-Cyber-OT-<version>.exe
```

Portable 64-bit Electron executable: no installation, works offline. It is not code-signed, so Windows
SmartScreen may warn on first launch.

## Checks

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
npm test           # unit tests (jest-expo)
```

## Tests

The app ships with a unit and integration test suite (jest + jest-expo, 357 tests across 26 suites):

- **Data integrity** — course modules, quiz questions, lab registry and lab datasets (unique ids, valid levels/answers, every module covered).
- **Export** — HTML/PDF/Word generation: table of contents, anchors, page breaks, per-module export, file sharing mocks.
- **Progression** — ProgressProvider against a mocked AsyncStorage: lessons, quiz best scores, labs, totals, corrupted-storage recovery.
- **UI kit** — Title, Pill, ProgressBar, PrimaryButton, Card, Screen.
- **Labs** — ChoiceLab engine (shuffle, wrong answers, command terminal, USB animation) plus full playthroughs of every lab; objectives/phases consistency for each scenario.
- **Mock exams** — per-topic draw, thresholds, timer, incomplete paper, best score.
- **Regressions** — double taps (quiz, labs), premature lab completion, quiz styles, export file name, dashboard resume card.
- **Navigation** — the real Expo Router routes: bottom tab bar visible on every screen, Courses and Labs stacks, back navigation.
- **Content quality** — no duplicated key points, Cisco ACL order and direction, corrected facts and typos.
- **Integration** (`__tests__/integration/`) — end-to-end journeys on the real screens and ProgressProvider: lessons → quiz → dashboard after restart, persisted scored lab, corrupted or stale storage, PDF/Word export.

Run `npm test` (add `-- --coverage` for a coverage report, ~99 % lines).

## Stack

- Expo (React Native, TypeScript, expo-router)
- AsyncStorage for progress
- Custom dark "control room" UI (no UI dependencies)

## Structure

```
src/
  app/            # expo-router routes: (tabs) = Home, (cours), (ateliers), Menu
  components/     # in-house UI kit
  constants/      # theme
  data/           # courses, quizzes, lab datasets
  labs/           # interactive labs
  lib/            # persisted progress, shared types
```
