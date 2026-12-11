# HV One 2.0 — preview snapshot

Source: d2b50ccad4b6fac39835754a8174608c0f0ff514

Test only. Public editor files at repository root are untouched. This snapshot isolates localStorage keys (hv-one-preview:), IndexedDB database name, service worker scope/cache and manifest identity from the main editor. Browser site-data clearing affects both because they share an origin. Do not store irreplaceable work in the preview. Future preview snapshots must preserve these isolation changes. No personal photographs or tokens included.
