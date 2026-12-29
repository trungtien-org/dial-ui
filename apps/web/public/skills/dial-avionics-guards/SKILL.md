---
name: dial-avionics-guards
description: Build high-stakes confirmation and mission telemetry panels with ToggleGuardSwitch and AnnunciatorPanel.
---

# Avionics Safety Guards & Annunciators

- Use `<ToggleGuardSwitch disarmOnClose />` whenever toggling an irreversible or production-impacting switch (e.g. Deploy, Tool Execution, Booster Arm).
- Pair guarded switches with `<AnnunciatorPanel />` so operators get immediate backlit nominal/caution/warning state plus a physical `LAMP TEST` verification button.
