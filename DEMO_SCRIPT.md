# Narration guide for the entrant
Use your own voice over a browser recording. Keep keys, account details and personal data out of the video.

| Time | Say |
|---|---|
| 0:00 | This plan looks safe. If desk A slips, all 12 calls finish on time. |
| 0:04 | But if desk B slips instead, only 6 do. Half the queue misses. |
| 0:11 | Second Opinion proposes a better split: 9 and 3. Now 11 are guaranteed. |
| 0:18 | And it finds the smallest safe deadline: minute 47. All 12 hold. |
| 0:25 | Each verdict is calculated two independent ways. No model, no key, no upload. |
| 0:31 | Now a different origin has a plan. Its page calls ours through the agent action bridge. |
| 0:36 | Only the read-only verifier is shared. The caller gets a verdict and a counter-proposal. |
| 0:47 | Deeper tests stay available: shared delays split between both desks, |
| 0:55 | late transfers, and replay of past shifts. |
| 1:01 | The agent network lets a dispatcher ask a skeptic to challenge any plan. It needs your own model key; this recording uses none. |
| 1:10 | All numbers are synthetic. Before an agent acts, get a second opinion. |

Record voice.m4a on your phone, then:

    ffmpeg -i Second-Opinion-Demo-silent.mp4 -i voice.m4a -map 0:v -map 1:a -c:v copy -c:a aac -shortest Second-Opinion-Final-Demo.mp4

After the live model test passes, it is worth re-recording with a real dispatcher question in place of the line saying no key is used.
