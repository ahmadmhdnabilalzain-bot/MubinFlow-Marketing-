ROLE: WORKER

# CAP-BAKE-EXPORTS: a client order can ask for 4K, WebM and 120 fps

Read docs/briefs/w-cap-build.md first; its rules and its done-when
apply. Your unit is row capmap-t05 (website): scene-sequence. An order
reaches it only as a page clip (MP4, 640 wide, 24 fps). The 4K, WebM
and 120 fps outputs exist in the tool but no order field asks for them.

1. Add the export choice to the order's intake (format, size, frame
   rate) with honest limits. If a choice costs more time or money,
   say so in the client's words. Every new client-facing word goes
   through org/client-arabic (4me).
2. The website-build step passes the choice to the bake; the build
   files the extra exports in the hand-off package.
3. Live: one real order through the flow that asks for 4K WebM at
   120 fps. ffprobe proves each file. File it under
   docs/verification/bake-exports.txt.

Branch `claude/cap-bake-exports`. Time limit 120 minutes.

Report to the lead with send_message as the kickoff says: rows
closed or open with the failing condition, proof files, checks run
with results, and spend.
