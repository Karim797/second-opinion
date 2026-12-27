# Devpost submission
**Deadline:** Jan 11, 2027, 16:00 UTC = 18:00 Cairo. Submit by Jan 9.

**Name:** Second Opinion
**Tagline:** Before an agent acts, have another one try to break the plan.
**Tags:** agentic-web, multi-agent, verification, JavaScript, open-source
**Website:** https://second-opinion-k797.e-shafea77.chatgpt.site/   **Video:** Add your public YouTube recording in Devpost.   **Code:** https://github.com/Karim797/second-opinion/tree/release/judge-review

## Description (paste)
Agents now propose actions quickly. A plan can look right for the forecast and fail when something else slips. Second Opinion is an open agentic website that tries to refute a plan before anyone acts on it.

In our synthetic call-desk example, sending 4 of 12 calls to desk A meets the deadline if A is delayed, but only 6 calls are guaranteed if B is delayed. Second Opinion shows the first missed call, proposes a 9/3 split (11 guaranteed) and finds the first deadline that covers all 12 (minute 47). Every verdict is computed two independent ways in the browser.

Other sites can ask too: the read-only verify_plan action is shared through the agent action bridge, so a caller on another origin gets a verdict and counter-proposal. Private replay data stays local. The agent network has a dispatcher, a planner and a skeptic whose job is to challenge the proposal. Chat needs the visitor's own model key; the verifier needs none.

Limits: synthetic data, two desks, fixed service times, one delayed desk in verify_plan. No calls are dispatched. We have not measured real-world impact.

## Final checks outside the description
1. Use the current public site and run python check_model.py on your computer with Chrome, Git, Python and Node 22+. Enter the Otari key locally only if free access is available. Check a real dispatcher turn and the skeptic trace. Provide your own Otari feedback if applicable.
2. Review the existing MIT contributor attribution and retain the Apache notices for the Cognizant runtime.
3. Record your browser and explain the example in your own voice in under two minutes. Upload to public YouTube. Use review/01-proposal.png, 02-repair.png and 03-deadline.png as submission screenshots.
4. Review https://cognizant-agenticweb.devpost.com/rules and submit personally.

## Disclosures
Developed with AI coding assistants including Claude and ChatGPT. runtime/ is Cognizant AI Lab code under Apache-2.0.
The earlier project simulated queues. RC29 added a read-only verify_plan action, a proof panel, cross-origin checks and a deployment build. The public release adds a policy endpoint alias and automated conformance checks.
